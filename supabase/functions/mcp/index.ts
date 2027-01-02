import "jsr:@supabase/functions-js/edge-runtime.d.ts";

import { createMcpHandler, McpServer } from "npm:@modelcontextprotocol/server@^2.0.0";
import { pipeline } from "npm:@supabase/middleware@1";
import { withOAuthProtectedResource, withSupabase } from "npm:@supabase/server@1";
import { z } from "npm:zod@^4.3.6";

const handler = pipeline(
  [withOAuthProtectedResource(), withSupabase({ auth: "user" })],
  async (request, { supabase }) => {
    const { data: authData, error: authError } = await supabase.auth.getUser();
    if (authError || !authData.user) return new Response("Unauthorized", { status: 401 });

    const userId = authData.user.id;
    const mcp = createMcpHandler(() => {
      const server = new McpServer({ name: "unionlinkware", version: "0.2.0" });

      server.registerTool(
        "ulw_get_my_profile",
        {
          title: "Get my ULW profile",
          description: "Read only your own basic UnionLinkWare profile.",
          inputSchema: z.object({}),
          annotations: { readOnlyHint: true },
        },
        async () => {
          const { data, error } = await supabase
            .from("profiles")
            .select("id, full_name, work_email, job_title, work_phone, work_location")
            .eq("id", userId)
            .maybeSingle();
          if (error) throw new Error("Unable to read your ULW profile.");
          return { content: [{ type: "text", text: JSON.stringify(data) }] };
        },
      );

      server.registerTool(
        "ulw_list_my_organizations",
        {
          title: "List my ULW organizations",
          description: "List only your active ULW organization memberships and the organizations you belong to.",
          inputSchema: z.object({}),
          annotations: { readOnlyHint: true },
        },
        async () => {
          const { data: memberships, error } = await supabase
            .from("organization_memberships")
            .select("organization_id, role, department")
            .eq("user_id", userId)
            .eq("active", true);
          if (error) throw new Error("Unable to read your ULW memberships.");

          const ids = (memberships ?? []).map((membership) => membership.organization_id);
          const { data: organizations, error: organizationError } = ids.length
            ? await supabase.from("organizations").select("id, name, slug").in("id", ids)
            : { data: [], error: null };
          if (organizationError) throw new Error("Unable to read your ULW organizations.");

          const byId = new Map((organizations ?? []).map((organization) => [organization.id, organization]));
          const result = (memberships ?? []).map((membership) => ({
            ...membership,
            organization: byId.get(membership.organization_id) ?? null,
          }));
          return { content: [{ type: "text", text: JSON.stringify(result) }] };
        },
      );

      server.registerTool(
        "ulw_list_my_ai_action_requests",
        {
          title: "List my ULW AI action requests",
          description: "Read only the approval requests you personally submitted through an external AI connection.",
          inputSchema: z.object({ limit: z.number().int().min(1).max(50).default(20) }),
          annotations: { readOnlyHint: true },
        },
        async ({ limit }) => {
          const { data, error } = await supabase
            .from("approval_requests")
            .select("id, subject_type, action_summary, reason, status, created_at, decided_at, decision_note")
            .eq("requester_id", userId)
            .like("subject_type", "external_ai_%")
            .order("created_at", { ascending: false })
            .limit(limit);
          if (error) throw new Error("Unable to read your ULW AI action requests.");
          return { content: [{ type: "text", text: JSON.stringify(data ?? []) }] };
        },
      );

      server.registerTool(
        "ulw_request_organization_action",
        {
          title: "Request a ULW organization action",
          description: "Submit a pending request for an authorized ULW approver to review. This tool does not execute or approve the requested change.",
          inputSchema: z.object({
            organization_id: z.string().uuid(),
            action_type: z.enum(["reservation", "expense_report", "schedule", "profile", "resource_request", "other"]),
            summary: z.string().trim().min(5).max(500),
            reason: z.string().trim().max(1000).optional(),
          }),
          annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false },
        },
        async ({ organization_id, action_type, summary, reason }) => {
          const { data: membership, error: membershipError } = await supabase
            .from("organization_memberships")
            .select("id")
            .eq("organization_id", organization_id)
            .eq("user_id", userId)
            .eq("active", true)
            .maybeSingle();

          if (membershipError || !membership) {
            return {
              isError: true,
              content: [{ type: "text", text: "You do not have an active membership in that organization. No request was created." }],
            };
          }

          const { data: approval, error: approvalError } = await supabase
            .from("approval_requests")
            .insert({
              organization_id,
              requester_id: userId,
              subject_type: `external_ai_${action_type}`,
              subject_id: "mcp_gateway",
              action_summary: summary,
              reason: reason || "Submitted through an authorized external AI connection.",
              status: "pending",
            })
            .select("id, status, created_at")
            .single();

          if (approvalError || !approval) {
            return {
              isError: true,
              content: [{ type: "text", text: "ULW could not create the approval request. No organization change was made." }],
            };
          }

          return {
            content: [{
              type: "text",
              text: JSON.stringify({
                approval_request: approval,
                message: "Your request is pending review in UnionLinkWare. The requested change has not been executed.",
              }),
            }],
          };
        },
      );

      return server;
    });

    return mcp.fetch(request);
  },
);

Deno.serve(handler);
