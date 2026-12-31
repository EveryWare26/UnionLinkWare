import Link from "next/link";
import {redirect} from "next/navigation";
import {getOrganizationContext} from "@/lib/supabase/organization-context";
import {setTravelPermission} from "./actions";
type PermissionRow={user_id:string;permission_key:string};
export default async function TravelPermissionsPage(){
 const {supabase,user,membership}=await getOrganizationContext();
 if(!user) redirect("/login"); if(!membership) redirect("/");
 if(!["owner","admin"].includes(membership.role)) redirect("/organization-admin");
 const [{data:members,error:memberError},{data:permissions,error:permissionError}]=await Promise.all([
  supabase.from("organization_memberships").select("user_id,role,active").eq("organization_id",membership.organization_id).eq("active",true).order("role"),
  supabase.from("organization_permissions").select("user_id,permission_key").eq("organization_id",membership.organization_id)
 ]);
 if(memberError||permissionError) throw new Error("Unable to load organization travel permissions.");
 const ids=[...new Set((members??[]).map(m=>m.user_id))];
 const {data:profiles,error:profileError}=ids.length?await supabase.from("profiles").select("id,full_name,work_email,job_title").in("id",ids):{data:[],error:null};
 if(profileError) throw new Error("Unable to load member profiles.");
 const profileMap=new Map((profiles??[]).map(p=>[p.id,p]));
 const granted=new Set((permissions??[]).map((p:PermissionRow)=>`${p.user_id}:${p.permission_key}`));
 const definitions=[
  {key:"travel.approve",title:"Approve travel changes",description:"Review and approve, deny or request clarification on employee flight and hotel change requests."},
  {key:"travel.manage",title:"Manage travel arrangements",description:"Delegated authority for direct travel-management workflows. Supplier booking changes still require connected provider capabilities and company policy."}
 ];
 return <main className="min-h-screen bg-slate-950 px-5 py-8 text-white"><div className="mx-auto max-w-5xl">
  <Link href="/organization-admin/permissions" className="text-sm text-sky-400 hover:text-sky-300">← Permissions & Roles</Link>
  <header className="mt-7"><p className="text-xs uppercase tracking-[.2em] text-sky-400">UnionLinkWare · Delegated access</p><h1 className="mt-2 text-3xl font-semibold">Travel permissions</h1><p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">Travel authority is assigned to individual active members. Owner, Admin and Manager roles do not automatically grant travel approval or travel-management access.</p></header>
  <section className="mt-7 rounded-2xl border border-slate-800 bg-slate-900 p-5"><h2 className="text-lg font-semibold">Permission definitions</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{definitions.map(d=><article key={d.key} className="rounded-xl border border-slate-800 bg-slate-950 p-4"><h3 className="font-semibold">{d.title}</h3><p className="mt-2 text-sm leading-6 text-slate-400">{d.description}</p><p className="mt-3 text-xs font-mono text-cyan-300">{d.key}</p></article>)}</div></section>
  <section className="mt-7"><h2 className="text-xl font-semibold">Assign access by member</h2><p className="mt-2 text-sm text-slate-400">Only organization Owners and Admins can grant or revoke these permissions. Every change is recorded in the organization audit log.</p><div className="mt-4 space-y-3">
   {(members??[]).map(member=>{const profile=profileMap.get(member.user_id);const name=profile?.full_name||profile?.work_email||"Member";return <article key={member.user_id} className="rounded-2xl border border-slate-800 bg-slate-900 p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold">{name}{member.user_id===user.id?" (You)":""}</h3><p className="mt-1 text-xs text-slate-400">{profile?.job_title||member.role} · {profile?.work_email||"No work email listed"}</p></div><span className="rounded-full border border-slate-700 px-3 py-1 text-xs capitalize text-slate-300">{member.role}</span></div><div className="mt-4 grid gap-3 md:grid-cols-2">{definitions.map(d=>{const active=granted.has(`${member.user_id}:${d.key}`);return <form key={d.key} action={setTravelPermission} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-3"><div><p className="text-sm font-medium">{d.title}</p><p className={`mt-1 text-xs ${active?"text-emerald-300":"text-slate-500"}`}>{active?"Explicitly granted":"Not assigned"}</p></div><input type="hidden" name="userId" value={member.user_id}/><input type="hidden" name="permissionKey" value={d.key}/><input type="hidden" name="granted" value={active?"false":"true"}/><button type="submit" className={`shrink-0 rounded-lg px-3 py-2 text-xs font-semibold ${active?"border border-rose-400/30 text-rose-200 hover:bg-rose-400/10":"bg-cyan-300 text-slate-950 hover:bg-cyan-200"}`}>{active?"Revoke":"Grant"}</button></form>})}</div></article>})}
   {!members?.length&&<p className="rounded-xl border border-dashed border-slate-700 p-5 text-sm text-slate-400">No active organization members were found.</p>}
  </div></section></div></main>;
}
