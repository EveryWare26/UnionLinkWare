
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "../../../lib/supabase/server";
import { createSupabaseAdminClient } from "../../../lib/supabase/admin";
import { createInvitation, revokeInvitation } from "./actions";

export default async function InvitationsPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: membership, error: membershipError } = await supabase
    .from("organization_memberships")
    .select("organization_id, role")
    .eq("user_id", user.id)
    .eq("active", true)
    .limit(1)
    .maybeSingle();

  if (
    membershipError ||
    !membership ||
    !["owner", "admin"].includes(membership.role)
  ) {
    redirect("/organization-admin");
  }

    const { data: organization, error: organizationError } = await supabase
    .from("organizations")
    .select("id, name")
    .eq("id", membership.organization_id)
    .single();

  if (organizationError || !organization) {
    throw new Error(
      `Organization could not be loaded: ${
        organizationError?.message || "No matching organization found."
      }`
    );
  }

  const admin = createSupabaseAdminClient();

  const { data: invitations, error: invitationsError } = await admin
    .from("organization_invitations")
    .select(
      "id, invited_email, role, created_at, expires_at, accepted_at, revoked_at"
    )
    .eq("organization_id", organization.id)
    .order("created_at", { ascending: false });

  if (invitationsError) {
    throw new Error("Invitations could not be loaded.");
  }

  return (
    <main className="mx-auto max-w-5xl space-y-8 p-6">
      <div>
        <a
          href="/organization-admin"
          className="text-sm text-blue-600 hover:underline"
        >
          ← Organization Management
        </a>

        <h1 className="mt-3 text-2xl font-bold">
          Organization Invitations
        </h1>

        <p className="mt-1 text-gray-600">
          {organization.name}
        </p>
      </div>

      <section className="rounded-xl border p-6">
        <h2 className="text-lg font-semibold">
          Invite a Member
        </h2>

        <p className="mt-1 text-sm text-gray-600">
          Assign the organization role before sending an invitation.
        </p>

        <form action={createInvitation} className="mt-5 space-y-4">
          <input
            type="hidden"
            name="organizationId"
            value={organization.id}
          />

          <div>
            <label className="mb-1 block text-sm font-medium">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              required
              maxLength={320}
              placeholder="person@example.com"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">
              Organization Role
            </label>

            <select
              name="role"
              required
              defaultValue="employee"
              className="w-full rounded-lg border p-3"
            >
              <option value="employee">Employee</option>
              <option value="manager">Manager</option>
              <option value="student">Student</option>
              <option value="employer">Employer</option>
              <option value="counselor">Counselor</option>
              <option value="viewer">Viewer</option>

              {membership.role === "owner" && (
                <>
                  <option value="admin">Administrator</option>
                  <option value="owner">Owner</option>
                </>
              )}
            </select>
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-3 font-medium text-white"
          >
            Create Invitation
          </button>
        </form>
      </section>

      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold">
            Invitation History
          </h2>
          <p className="text-sm text-gray-600">
            Review invitations and revoke outstanding invitations.
          </p>
        </div>

        {!invitations?.length ? (
          <div className="rounded-xl border p-6 text-gray-600">
            No invitations have been created yet.
          </div>
        ) : (
          invitations.map((invitation) => {
            const status = invitation.accepted_at
              ? "Accepted"
              : invitation.revoked_at
              ? "Revoked"
              : new Date(invitation.expires_at).getTime() < Date.now()
              ? "Expired"
              : "Pending";

            return (
              <div
                key={invitation.id}
                className="rounded-xl border p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-semibold">
                      {invitation.invited_email}
                    </p>
                    <p className="mt-1 text-sm text-gray-600">
                      Role: {invitation.role}
                    </p>
                    <p className="text-sm text-gray-600">
                      Status: {status}
                    </p>
                    <p className="text-xs text-gray-500">
                      Expires:{" "}
                      {new Date(invitation.expires_at).toLocaleString()}
                    </p>
                  </div>

                  {status === "Pending" && (
                    <form action={revokeInvitation}>
                      <input
                        type="hidden"
                        name="organizationId"
                        value={organization.id}
                      />
                      <input
                        type="hidden"
                        name="invitationId"
                        value={invitation.id}
                      />
                      <button
                        type="submit"
                        className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700"
                      >
                        Revoke
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })
        )}
      </section>
    </main>
  );
}
