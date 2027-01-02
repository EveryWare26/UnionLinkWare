import { createClient } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PROTOCOL_VERSION = "2025-03-26";
const MAX_BODY_BYTES = 32 * 1024;

type JsonRpcRequest = {
  jsonrpc?: string;
  id?: string | number | null;
  method?: string;
  params?: Record<string, unknown>;
};

function rpcResult(id: JsonRpcRequest["id"], result: unknown) {
  return NextResponse.json({ jsonrpc: "2.0", id, result }, {
    headers: { "Cache-Control": "no-store", "MCP-Protocol-Version": PROTOCOL_VERSION },
  });
}

function rpcError(id: JsonRpcRequest["id"], code: number, message: string) {
  return NextResponse.json({ jsonrpc: "2.0", id, error: { code, message } }, {
    status: 200,
    headers: { "Cache-Control": "no-store", "MCP-Protocol-Version": PROTOCOL_VERSION },
  });
}

function toolText(value: unknown) {
  return { content: [{ type: "text", text: JSON.stringify(value) }] };
}

const tools = [
  {
    name: "ulw_get_my_profile",
    description: "Read the authenticated user's own basic UnionLinkWare profile. Only the caller's profile is returned.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "ulw_list_my_organizations",
    description: "List the active UnionLinkWare organizations the authenticated user belongs to, with their own membership role.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
  },
  {
    name: "ulw_request_organization_action",
    description: "Submit an organization-scoped action request to the existing ULW approval queue. This creates a pending request only; it does not execute the requested change. An authorized ULW approver must review it.",
    inputSchema: {
      type: "object",
      properties: {
        organization_id: { type: "string", format: "uuid", description: "Organization ID from ulw_list_my_organizations." },
        action_type: {
          type: "string",
          enum: ["reservation", "expense_report", "schedule", "profile", "resource_request", "other"],
        },
        summary: { type: "string", minLength: 5, maxLength: 500 },
        reason: { type: "string", maxLength: 1000 },
      },
      required: ["organization_id", "action_type", "summary"],
      additionalProperties: false,
    },
  },
];

export async function POST(request: NextRequest) {
  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > MAX_BODY_BYTES) {
    return NextResponse.json({ error: "Request body too large." }, { status: 413 });
  }

  const authorization = request.headers.get("authorization") ?? "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    return NextResponse.json(
      { error: "A valid ULW delegated access token is required." },
      { status: 401, headers: { "WWW-Authenticate": 'Bearer realm="UnionLinkWare MCP"' } },
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) {
    return NextResponse.json({ error: "The ULW integration gateway is not configured." }, { status: 503 });
  }

  let body: JsonRpcRequest;
  try {
    body = await request.json() as JsonRpcRequest;
  } catch {
    return NextResponse.json({ error: "A valid JSON-RPC request is required." }, { status: 400 });
  }

  if (body.jsonrpc !== "2.0" || typeof body.method !== "string") {
    return rpcError(body.id, -32600, "Invalid JSON-RPC request.");
  }

  const supabase = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: `Bearer ${match[1]}` } },
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });

  const { data: authData, error: authError } = await supabase.auth.getUser(match[1]);
  const user = authData.user;
  if (authError || !user) {
    return NextResponse.json(
      { error: "The delegated ULW access token is invalid or expired." },
      { status: 401, headers: { "WWW-Authenticate": 'Bearer error="invalid_token"' } },
    );
  }

  if (body.method === "initialize") {
    return rpcResult(body.id, {
      protocolVersion: PROTOCOL_VERSION,
      capabilities: { tools: {} },
      serverInfo: { name: "unionlinkware-ai-gateway", version: "0.1.0" },
      instructions: "ULW data is always scoped to the authenticated user's active organization memberships. Action requests are queued for approval and are not executed by this gateway.",
    });
  }

  if (body.method === "notifications/initialized") {
    return new NextResponse(null, { status: 202, headers: { "Cache-Control": "no-store" } });
  }

  if (body.method === "ping") return rpcResult(body.id, {});

  if (body.method === "tools/list") {
    return rpcResult(body.id, { tools });
  }

  if (body.method !== "tools/call") {
    return rpcError(body.id, -32601, "Method not found.");
  }

  const params = body.params ?? {};
  const name = params.name;
  const args = (params.arguments && typeof params.arguments === "object" ? params.arguments : {}) as Record<string, unknown>;

  if (name === "ulw_get_my_profile") {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, work_email, job_title, work_phone, work_location")
      .eq("id", user.id)
      .maybeSingle();
    if (error) return rpcError(body.id, -32000, "Unable to read the caller's ULW profile.");
    return rpcResult(body.id, toolText(data));
  }

  if (name === "ulw_list_my_organizations") {
    const { data: memberships, error } = await supabase
      .from("organization_memberships")
      .select("organization_id, role, department")
      .eq("user_id", user.id)
      .eq("active", true);
    if (error) return rpcError(body.id, -32000, "Unable to read active organization memberships.");

    const ids = (memberships ?? []).map((item) => item.organization_id);
    const { data: organizations, error: organizationError } = ids.length
      ? await supabase.from("organizations").select("id, name, slug").in("id", ids)
      : { data: [], error: null };
    if (organizationError) return rpcError(body.id, -32000, "Unable to read organization details.");

    const byId = new Map((organizations ?? []).map((org) => [org.id, org]));
    const result = (memberships ?? []).map((membership) => ({
      ...membership,
      organization: byId.get(membership.organization_id) ?? null,
    }));
    return rpcResult(body.id, toolText(result));
  }

  if (name === "ulw_request_organization_action") {
    const organizationId = typeof args.organization_id === "string" ? args.organization_id : "";
    const actionType = typeof args.action_type === "string" ? args.action_type : "";
    const summary = typeof args.summary === "string" ? args.summary.trim() : "";
    const reason = typeof args.reason === "string" ? args.reason.trim() : "";

    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(organizationId)
      || !["reservation", "expense_report", "schedule", "profile", "resource_request", "other"].includes(actionType)
      || summary.length < 5 || summary.length > 500 || reason.length > 1000) {
      return rpcResult(body.id, { ...toolText({ error: "Invalid action request. Check the organization, action type, summary, and reason." }), isError: true });
    }

    const { data: membership, error: membershipError } = await supabase
      .from("organization_memberships")
      .select("id")
      .eq("organization_id", organizationId)
      .eq("user_id", user.id)
      .eq("active", true)
      .maybeSingle();

    if (membershipError || !membership) {
      return rpcResult(body.id, { ...toolText({ error: "You do not have active membership in that organization." }), isError: true });
    }

    const { data: approval, error: approvalError } = await supabase
      .from("approval_requests")
      .insert({
        organization_id: organizationId,
        requester_id: user.id,
        subject_type: `external_ai_${actionType}`,
        subject_id: "mcp_gateway",
        action_summary: summary,
        reason: reason || "Submitted through an authorized external AI connection.",
        status: "pending",
      })
      .select("id, status, created_at")
      .single();

    if (approvalError || !approval) {
      return rpcResult(body.id, { ...toolText({ error: "ULW could not create the approval request. No organization change was made." }), isError: true });
    }

    return rpcResult(body.id, toolText({
      approval_request: approval,
      message: "Your request is pending review in UnionLinkWare. The requested change has not been executed.",
    }));
  }

  return rpcError(body.id, -32602, "Unknown ULW tool.");
}

export async function GET() {
  return NextResponse.json({
    name: "UnionLinkWare AI Integration Gateway",
    protocol: "Model Context Protocol (Streamable HTTP)",
    endpoint: "/api/mcp",
    authentication: "Bearer token delegated by UnionLinkWare",
    status: "limited-preview",
    note: "OAuth client registration and consent-based connection management are not yet enabled.",
  }, { headers: { "Cache-Control": "no-store" } });
}
