import Link from "next/link";
import {
  ArrowLeft, ArrowRight, BriefcaseBusiness, Building2, GraduationCap,
  Handshake, HeartHandshake, MapPin, ShieldCheck, Sparkles, Wrench
} from "lucide-react";

const pathways = [
  { title: "First jobs & paid work experience", detail: "Entry-level roles that help young adults build confidence, dependable work habits and a first professional reference.", icon: BriefcaseBusiness },
  { title: "Apprenticeships & skilled trades", detail: "Connect with employers offering hands-on training in trades, technology, operations and other career fields.", icon: Wrench },
  { title: "Internships & career exploration", detail: "Try a career, learn from experienced workers and understand what different industries are really like.", icon: GraduationCap },
  { title: "Mentorship & career coaching", detail: "Get guidance on resumes, interviews, workplace expectations, financial basics and next steps.", icon: HeartHandshake },
];

const principles = [
  ["Paid opportunity first", "Clearly label pay, hours, work location, employment type and any training compensation."],
  ["Employer-owned listing accuracy", "Employers verify and approve their own listings through their HR teams. ULW handles user reports and platform-rule enforcement, not routine HR approval."],
  ["Safe, respectful workplaces", "Provide clear reporting routes, anti-harassment expectations and appropriate supervision."],
  ["Privacy by default", "Never expose a young person's contact details, school information or application materials publicly."],
];

export default function HireUsPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#d9f7ff_0%,_#e9e8ff_32%,_#fff1df_68%,_#fce7f3_100%)] text-slate-950">
      <header className="border-b border-white/70 bg-white/75 px-5 py-5 shadow-sm backdrop-blur-xl md:px-10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-blue-700"><ArrowLeft size={17}/> ULW workspace</Link>
          <Link href="/careers" className="text-sm font-semibold text-slate-600 hover:text-blue-700">Browse published jobs</Link>
        </div>
      </header>

      <section className="relative overflow-hidden bg-gradient-to-br from-[#10234d] via-[#254b83] to-[#5b3c91] px-5 py-16 text-white shadow-[0_22px_70px_rgba(35,48,110,.25)] md:px-10 md:py-20"><div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-cyan-300/20 blur-3xl"/><div className="pointer-events-none absolute -bottom-28 left-1/4 h-72 w-72 rounded-full bg-fuchsia-400/20 blur-3xl"/>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1.35fr_.65fr] lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1.5 text-xs font-semibold uppercase tracking-widest text-blue-200"><Handshake size={14}/> UnionLinkWare community initiative</div>
            <h1 className="mt-6 text-5xl font-bold tracking-tight sm:text-6xl">Hire <span className="text-blue-300">US.</span></h1>
            <p className="mt-5 max-w-2xl text-xl font-medium leading-8 text-slate-100">Local opportunity. Real careers. Stronger communities.</p>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">A bridge between local employers and the next generation of talent. Hire US helps graduating young adults discover paid work, apprenticeships, internships and career paths that do not require a four-year college degree.</p><p className="mt-4 max-w-2xl text-sm font-semibold leading-6 text-blue-200">The more companies that participate, the more people and young people we can impact—building stronger communities and a brighter future for everyone.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/careers" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-500">Explore opportunities <ArrowRight size={16}/></Link>
              <Link href="/hire-us/matching" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Explore career paths <ArrowRight size={16}/></Link>
              <Link href="/hire-us/education" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Education & career support <ArrowRight size={16}/></Link>
              <Link href="/hire-us/student-dashboard" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">Student opportunity dashboard <ArrowRight size={16}/></Link>
              <a href="#employers" className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10">I’m an employer</a>
            </div>
          </div>
          <div className="relative min-h-[360px] overflow-hidden rounded-3xl border border-white/15 shadow-[0_24px_70px_rgba(0,0,0,.38)]">
            <img src="https://images.unsplash.com/photo-1790339773800-d6f5581bd740?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=85&w=2000" alt="A diverse group of students in graduation caps and gowns celebrating their academic milestone" className="absolute inset-0 h-full w-full object-cover"/>
            <div className="absolute inset-0 bg-gradient-to-t from-[#071326] via-[#071326]/15 to-transparent"/>
            <div className="absolute inset-x-0 bottom-0 p-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-slate-950/40 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-cyan-100 backdrop-blur"><Sparkles size={13}/> People make possibility</div>
              <h2 className="mt-3 text-2xl font-bold text-white">Talent is everywhere.</h2>
              <p className="mt-2 max-w-md text-sm leading-6 text-white/90">Opportunity should be, too. Hire US brings schools, families, community partners and responsible employers into one coordinated pathway.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto max-w-6xl px-5 py-12 md:px-10">
        <section>
          <div className="max-w-2xl"><p className="text-xs font-semibold uppercase tracking-widest text-fuchsia-700">More than a job board</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight">Build a path forward.</h2><p className="mt-3 text-sm leading-6 text-slate-600">Not every young adult wants college right after graduation. Hire US recognizes that success can begin with a first paycheck, a mentor, a trade, a certificate or a chance to prove what you can do.</p></div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {pathways.map(({title,detail,icon:Icon})=>(
              <article key={title} className="rounded-2xl border border-white/80 bg-gradient-to-br from-white via-sky-50 to-indigo-50 p-5 shadow-[0_12px_32px_rgba(15,35,65,.08)] transition hover:-translate-y-1 hover:shadow-lg">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-blue-700"><Icon size={21}/></div>
                <h3 className="mt-4 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-700">{detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-10 overflow-hidden rounded-3xl border border-white/80 bg-white/90 shadow-[0_18px_50px_rgba(15,35,65,.10)] backdrop-blur md:grid md:grid-cols-[.9fr_1.1fr]">
          <div className="relative min-h-[300px]"><img src="https://images.unsplash.com/photo-1759852692971-a2abc6799cbd?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=85&w=1800" alt="A smiling young student carrying books and a backpack on campus" className="absolute inset-0 h-full w-full object-cover"/></div>
          <div className="flex flex-col justify-center p-7 md:p-9">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-fuchsia-700">A place to begin</p>
            <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950">Your next chapter starts with a connection.</h2>
            <p className="mt-3 text-sm leading-7 text-slate-700">Meet people who see your potential, discover opportunities close to home and build the confidence to take your next step.</p>
            <Link href="/careers" className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-800">Find your next opportunity <ArrowRight size={16}/></Link>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <Link href="/hire-us/education" className="group rounded-2xl border border-white/80 bg-white/85 p-6 shadow-sm backdrop-blur transition hover:-translate-y-1 hover:border-blue-200 hover:bg-white hover:shadow-lg">
            <GraduationCap size={23} className="text-blue-700"/>
            <h2 className="mt-3 text-lg font-semibold">For students & parents</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Explore employers with education benefits, career-development tools, training and future college options.</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open Education & Career Center <ArrowRight size={15}/></span>
          </Link>
          <Link href="/hire-us/talent" className="group rounded-2xl border border-white/80 bg-white/90 p-6 shadow-[0_16px_45px_rgba(50,60,110,.08)] backdrop-blur transition hover:border-blue-200 hover:shadow-sm">
            <GraduationCap size={23} className="text-blue-700"/>
            <h2 className="mt-3 text-lg font-semibold">I’m looking for an opportunity</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Explore the young adult talent profile, skills, interests, resume and introduction-video pathway.</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open Talent Center <ArrowRight size={15}/></span>
          </Link>
          <Link href="/hire-us/reviews" className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-sm"><ShieldCheck size={23} className="text-blue-700"/><h2 className="mt-3 text-lg font-semibold">Company reviews & reporting</h2><p className="mt-2 text-sm leading-6 text-slate-600">Share honest company feedback and report misleading, inaccurate, discriminatory or abusive content for ULW moderation.</p><span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">View review & reporting standards <ArrowRight size={15}/></span></Link>
          <Link href="/hire-us/employers" className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-sm">
            <Building2 size={23} className="text-blue-700"/>
            <h2 className="mt-3 text-lg font-semibold">I’m an employer</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Review business verification, local hiring and responsible youth-opportunity standards.</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open Employer Center <ArrowRight size={15}/></span>
          </Link>
        </section>

        <section id="employers" className="mt-12 rounded-3xl border border-slate-200 bg-white p-6 md:p-8">
          <div className="grid gap-8 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-blue-700">For employers</p>
              <h2 className="mt-2 text-2xl font-semibold">Hire local. Grow local.</h2>
              <p className="mt-3 text-sm leading-6 text-slate-600">Build a stronger workforce by discovering motivated local candidates, creating entry-level opportunities and investing in the next generation of talent.</p>
              <ul className="mt-5 space-y-3 text-sm text-slate-700">
                <li>• Publish local entry-level jobs and paid training opportunities.</li>
                <li>• Identify skills, interests and readiness—not just degrees.</li>
                <li>• Partner with schools and community organizations.</li>
                <li>• Offer structured mentorship and clear advancement paths.</li>
              </ul>
              <p className="mt-5 text-xs text-slate-500">Employer registration and opportunity publishing will be added after verification and hiring workflows are ready.</p>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 p-6">
              <Building2 className="text-blue-700" size={24}/>
              <h3 className="mt-4 font-semibold">A better local talent pipeline</h3>
              <div className="mt-4 space-y-3">
                {["Create an employer profile and verify the organization","Describe roles, pay, hours, location and requirements","Connect with school and community partners","Review applications and coordinate interviews","Support onboarding, mentorship and career growth"].map((item,i)=>(
                  <div key={item} className="flex gap-3"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">{i+1}</span><p className="text-sm leading-5 text-slate-600">{item}</p></div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <GraduationCap size={23} className="text-blue-700"/>
            <h2 className="mt-3 text-lg font-semibold">For young adults</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Build a private candidate profile, show your skills and interests, add a resume or introduction video, and explore opportunities that match your goals.</p>
            <Link href="/careers" className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">View opportunities <ArrowRight size={15}/></Link>
          </article>
          <Link href="/hire-us/partners" className="group rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-blue-200 hover:shadow-sm">
            <HeartHandshake size={23} className="text-blue-700"/>
            <h2 className="mt-3 text-lg font-semibold">For schools & community partners</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">Help students explore options, prepare for work, connect with verified employers and receive support through the transition after graduation.</p>
            <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-700">Open Partner Center <ArrowRight size={15}/></span>
          </Link>
        </section>

        <section className="mt-8 rounded-2xl border border-white/80 bg-white/90 p-6 shadow-[0_16px_45px_rgba(50,60,110,.08)] backdrop-blur md:p-8">
          <div className="flex items-center gap-2"><ShieldCheck size={21} className="text-blue-700"/><h2 className="text-lg font-semibold">Safety, fairness & trust come first</h2></div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {principles.map(([title,detail])=><div key={title}><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{detail}</p></div>)}
          </div>
          <p className="mt-5 border-t border-slate-100 pt-4 text-xs leading-5 text-slate-500">Hire US must include age-appropriate safeguards, applicable work-permit and labor-law checks for minors, guardian consent where required, verified employer contacts, moderated communication and a clear way to report unsafe or misleading opportunities. Applicant profiles and videos are private—not public social posts.</p>
        </section>

        <section className="mt-8 rounded-3xl bg-gradient-to-r from-[#0b2444] via-[#123f70] to-[#0b2444] p-7 text-white shadow-[0_20px_55px_rgba(10,39,74,.22)] md:p-9">
          <h2 className="text-2xl font-semibold">A first opportunity can change a future.</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-blue-100">When local businesses invest in local young people, communities gain skilled workers, stronger relationships and more reasons to believe in what comes next.</p>
          <p className="mt-5 text-xs font-semibold uppercase tracking-widest text-blue-100">Hire US · Local opportunity. Real careers. Stronger communities.</p>
        </section>
      </div>
    </main>
  );
}
