import { useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  Check,
  ChevronRight,
  CircleDollarSign,
  Clock3,
  Download,
  FileCheck2,
  Filter,
  Heart,
  Instagram,
  Mail,
  MapPin,
  MessageSquareText,
  Plus,
  Search,
  Send,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Star,
  Users,
  WalletCards,
  X,
} from "lucide-react";

type Props = {
  active: string;
  session: Session | null;
  apiBase: string;
  onAuth: () => void;
  onCreateCampaign: () => void;
  onToast: (message: string) => void;
};

const creatorData = [
  { id: "a1", name: "Maya Chen", handle: "@mayamakes", niche: "Lifestyle", location: "Los Angeles, US", followers: "1.2M", engagement: 6.8, rate: "$2.4K", match: 98, initials: "MC", color: "from-fuchsia-200 to-violet-200" },
  { id: "a2", name: "Alex Rivera", handle: "@alexexplores", niche: "Travel", location: "Lisbon, Portugal", followers: "842K", engagement: 7.4, rate: "$1.8K", match: 95, initials: "AR", color: "from-cyan-200 to-sky-300" },
  { id: "a3", name: "Noah Williams", handle: "@noahtech", niche: "Technology", location: "Austin, US", followers: "614K", engagement: 5.9, rate: "$2.1K", match: 93, initials: "NW", color: "from-amber-200 to-orange-200" },
  { id: "a4", name: "Sofia Patel", handle: "@sofiastudio", niche: "Beauty", location: "London, UK", followers: "488K", engagement: 8.2, rate: "$1.6K", match: 91, initials: "SP", color: "from-rose-200 to-pink-200" },
  { id: "a5", name: "Jordan Kim", handle: "@jordaneats", niche: "Food", location: "Seoul, Korea", followers: "390K", engagement: 9.1, rate: "$1.2K", match: 89, initials: "JK", color: "from-lime-200 to-emerald-200" },
  { id: "a6", name: "Amara Okafor", handle: "@moveamara", niche: "Fitness", location: "Toronto, Canada", followers: "728K", engagement: 7.7, rate: "$1.9K", match: 88, initials: "AO", color: "from-indigo-200 to-violet-300" },
];

const initialApplications = [
  { id: "ap1", name: "Maya Chen", campaign: "Summer Glow Collection", proposal: "$2,400", submitted: "2h ago", status: "Under Review", initials: "MC", color: "from-fuchsia-200 to-violet-200" },
  { id: "ap2", name: "Sofia Patel", campaign: "Summer Glow Collection", proposal: "$1,800", submitted: "5h ago", status: "Shortlisted", initials: "SP", color: "from-rose-200 to-pink-200" },
  { id: "ap3", name: "Noah Williams", campaign: "Future of Home", proposal: "$2,950", submitted: "Yesterday", status: "Pending", initials: "NW", color: "from-amber-200 to-orange-200" },
  { id: "ap4", name: "Amara Okafor", campaign: "Everyday Movement", proposal: "$1,650", submitted: "Yesterday", status: "Accepted", initials: "AO", color: "from-indigo-200 to-violet-300" },
];

async function persist(session: Session | null, apiBase: string, kind: string, data: Record<string, unknown>) {
  if (!session) return false;
  const response = await fetch(`${apiBase}/records/${kind}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session.access_token}` },
    body: JSON.stringify(data),
  });
  return response.ok;
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500">{eyebrow}</p>
        <h1 className="mt-1.5 text-2xl font-bold tracking-[-0.04em] text-[#121936] sm:text-[30px]">{title}</h1>
        <p className="mt-1.5 text-sm text-slate-500">{description}</p>
      </div>
      {action}
    </div>
  );
}

function AuthGate({ onAuth }: { onAuth: () => void }) {
  return (
    <div className="mt-7 rounded-[24px] border border-indigo-100 bg-gradient-to-br from-indigo-50 to-cyan-50 p-8 text-center">
      <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-white text-indigo-600 shadow-sm"><ShieldCheck /></div>
      <h2 className="mt-4 text-lg font-bold text-[#17214e]">Sign in to activate this workspace</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Your changes will be securely scoped to your account and stored in your connected Supabase project.</p>
      <button onClick={onAuth} className="mt-5 rounded-xl bg-[#17214e] px-5 py-3 text-xs font-bold text-white">Sign in or create account</button>
    </div>
  );
}

function DiscoverPage({ session, apiBase, onAuth, onToast }: Props) {
  const [search, setSearch] = useState("");
  const [niche, setNiche] = useState("All niches");
  const [saved, setSaved] = useState<string[]>([]);
  const [invited, setInvited] = useState<string | null>(null);
  const matches = useMemo(() => creatorData.filter((c) => (niche === "All niches" || c.niche === niche) && `${c.name} ${c.handle} ${c.niche}`.toLowerCase().includes(search.toLowerCase())), [search, niche]);

  async function invite(creator: typeof creatorData[number]) {
    if (!session) { onAuth(); return; }
    await persist(session, apiBase, "invitations", { creatorId: creator.id, creatorName: creator.name, status: "sent" });
    setInvited(creator.id);
    onToast(`Invitation sent to ${creator.name}.`);
  }

  return (
    <>
      <PageHeader eyebrow="Creator network" title="Discover creators" description="Search 24,000+ verified creators using audience and performance signals." />
      <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row">
        <div className="relative flex-1"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by creator, niche or handle" className="w-full rounded-xl bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none focus:ring-2 focus:ring-indigo-100" /></div>
        <select value={niche} onChange={(e) => setNiche(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-semibold outline-none"><option>All niches</option>{["Lifestyle", "Travel", "Technology", "Beauty", "Food", "Fitness"].map((item) => <option key={item}>{item}</option>)}</select>
        <button onClick={() => onToast("Advanced filters applied to current results.")} className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-xs font-bold text-slate-600"><SlidersHorizontal size={14} /> Filters</button>
      </div>
      <div className="mt-5 flex items-center justify-between"><p className="text-xs font-semibold text-slate-500">{matches.length} high-fit creators</p><span className="flex items-center gap-1 text-[10px] font-bold text-indigo-600"><Sparkles size={12} /> Ranked by AI compatibility</span></div>
      <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {matches.map((creator) => (
          <article key={creator.id} className="rounded-[22px] border border-slate-200 bg-white p-5 transition hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-100/50">
            <div className="flex items-start gap-3">
              <div className={`grid size-12 place-items-center rounded-full bg-gradient-to-br ${creator.color} text-xs font-extrabold text-[#17214e]`}>{creator.initials}</div>
              <div className="flex-1"><div className="flex items-center gap-1.5"><h3 className="text-sm font-bold text-[#17214e]">{creator.name}</h3><BadgeCheck size={14} className="fill-indigo-600 text-white" /></div><p className="mt-1 text-[10px] text-slate-400">{creator.handle} · {creator.niche}</p></div>
              <button onClick={() => setSaved((items) => items.includes(creator.id) ? items.filter((id) => id !== creator.id) : [...items, creator.id])} className={`grid size-8 place-items-center rounded-full border ${saved.includes(creator.id) ? "border-rose-200 bg-rose-50 text-rose-500" : "border-slate-200 text-slate-400"}`} aria-label="Save creator"><Heart size={14} fill={saved.includes(creator.id) ? "currentColor" : "none"} /></button>
            </div>
            <p className="mt-4 flex items-center gap-1.5 text-[10px] text-slate-500"><MapPin size={12} /> {creator.location}</p>
            <div className="my-4 grid grid-cols-3 divide-x divide-slate-100 border-y border-slate-100 py-3 text-center"><div><b className="text-xs text-[#17214e]">{creator.followers}</b><p className="mt-1 text-[8px] uppercase text-slate-400">Followers</p></div><div><b className="text-xs text-[#17214e]">{creator.engagement}%</b><p className="mt-1 text-[8px] uppercase text-slate-400">Engagement</p></div><div><b className="text-xs text-[#17214e]">{creator.rate}</b><p className="mt-1 text-[8px] uppercase text-slate-400">From</p></div></div>
            <div className="flex items-center justify-between"><span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[9px] font-bold text-emerald-600">{creator.match}% match</span><button disabled={invited === creator.id} onClick={() => invite(creator)} className="rounded-lg bg-[#17214e] px-3 py-2 text-[10px] font-bold text-white disabled:bg-emerald-600">{invited === creator.id ? "Invited" : "Invite to campaign"}</button></div>
          </article>
        ))}
      </div>
    </>
  );
}

function CampaignsPage({ onCreateCampaign, onToast }: Props) {
  const [tab, setTab] = useState("All");
  const items = [
    { name: "Summer Glow Collection", status: "Active", creators: 5, applications: 28, spent: "$12,240", budget: "$18,400", deadline: "Aug 28", progress: 72 },
    { name: "Everyday Movement", status: "Active", creators: 3, applications: 16, spent: "$5,900", budget: "$12,800", deadline: "Sep 12", progress: 46 },
    { name: "Future of Home", status: "Draft", creators: 2, applications: 9, spent: "$2,200", budget: "$9,200", deadline: "Sep 30", progress: 24 },
    { name: "Spring Reset", status: "Completed", creators: 8, applications: 42, spent: "$24,000", budget: "$24,000", deadline: "May 18", progress: 100 },
  ].filter((item) => tab === "All" || item.status === tab);
  return (
    <>
      <PageHeader eyebrow="Campaign operations" title="Campaigns" description="Plan, publish and track every creator collaboration." action={<button onClick={onCreateCampaign} className="flex items-center gap-2 rounded-xl bg-[#17214e] px-4 py-3 text-xs font-bold text-white"><Plus size={15} /> Create campaign</button>} />
      <div className="mt-7 flex gap-1 overflow-x-auto rounded-xl border border-slate-200 bg-white p-1.5">{["All", "Active", "Draft", "Completed"].map((item) => <button key={item} onClick={() => setTab(item)} className={`rounded-lg px-4 py-2 text-xs font-bold ${tab === item ? "bg-indigo-50 text-indigo-700" : "text-slate-400"}`}>{item}</button>)}</div>
      <div className="mt-4 space-y-3">{items.map((item) => <article key={item.name} className="rounded-[20px] border border-slate-200 bg-white p-5"><div className="flex flex-col gap-5 lg:flex-row lg:items-center"><div className="min-w-52 flex-1"><div className="flex items-center gap-2"><h3 className="text-sm font-bold text-[#17214e]">{item.name}</h3><span className={`rounded-full px-2 py-1 text-[8px] font-bold uppercase ${item.status === "Active" ? "bg-emerald-50 text-emerald-600" : item.status === "Draft" ? "bg-amber-50 text-amber-600" : "bg-slate-100 text-slate-500"}`}>{item.status}</span></div><p className="mt-1.5 text-[10px] text-slate-400">Deadline {item.deadline}</p></div><div className="grid flex-[1.5] grid-cols-4 gap-4 text-center lg:text-left"><div><p className="text-sm font-bold text-[#17214e]">{item.creators}</p><p className="text-[9px] text-slate-400">Creators</p></div><div><p className="text-sm font-bold text-[#17214e]">{item.applications}</p><p className="text-[9px] text-slate-400">Applications</p></div><div><p className="text-sm font-bold text-[#17214e]">{item.spent}</p><p className="text-[9px] text-slate-400">Spent</p></div><div><p className="text-sm font-bold text-[#17214e]">{item.budget}</p><p className="text-[9px] text-slate-400">Budget</p></div></div><div className="w-full lg:w-44"><div className="mb-2 flex justify-between text-[9px]"><span>Progress</span><b>{item.progress}%</b></div><div className="h-2 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{ width: `${item.progress}%` }} /></div></div><button onClick={() => onToast(`${item.name} opened in campaign manager.`)} className="flex items-center gap-1 text-[10px] font-bold text-indigo-600">Manage <ChevronRight size={13} /></button></div></article>)}</div>
    </>
  );
}

function ApplicationsPage({ session, apiBase, onAuth, onToast }: Props) {
  const [applications, setApplications] = useState(initialApplications);
  async function update(id: string, status: string) {
    if (!session) { onAuth(); return; }
    const application = applications.find((item) => item.id === id);
    await persist(session, apiBase, "applications", { ...application, status });
    setApplications((items) => items.map((item) => item.id === id ? { ...item, status } : item));
    onToast(`Application marked ${status.toLowerCase()}.`);
  }
  return (
    <>
      <PageHeader eyebrow="Talent pipeline" title="Applications" description="Review proposals and move the strongest creators forward." />
      {!session && <AuthGate onAuth={onAuth} />}
      <div className="mt-7 overflow-hidden rounded-[22px] border border-slate-200 bg-white">
        <div className="hidden grid-cols-[1.3fr_1.5fr_.7fr_.7fr_1fr] border-b border-slate-100 bg-slate-50 px-5 py-3 text-[9px] font-bold uppercase tracking-wider text-slate-400 md:grid"><span>Creator</span><span>Campaign</span><span>Proposal</span><span>Submitted</span><span>Status</span></div>
        {applications.map((application) => <div key={application.id} className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-[1.3fr_1.5fr_.7fr_.7fr_1fr] md:items-center"><div className="flex items-center gap-3"><div className={`grid size-9 place-items-center rounded-full bg-gradient-to-br ${application.color} text-[10px] font-bold`}>{application.initials}</div><b className="text-xs text-[#17214e]">{application.name}</b></div><span className="text-xs text-slate-500">{application.campaign}</span><b className="text-xs text-[#17214e]">{application.proposal}</b><span className="text-[10px] text-slate-400">{application.submitted}</span><select value={application.status} onChange={(e) => update(application.id, e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2 py-2 text-[10px] font-bold outline-none"><option>Pending</option><option>Under Review</option><option>Shortlisted</option><option>Accepted</option><option>Rejected</option></select></div>)}
      </div>
    </>
  );
}

function MessagesPage({ session, apiBase, onAuth, onToast }: Props) {
  const conversations = [
    { id: "c1", name: "Maya Chen", preview: "I can share the first draft by Friday.", initials: "MC", color: "from-fuchsia-200 to-violet-200", online: true },
    { id: "c2", name: "Alex Rivera", preview: "The itinerary looks perfect!", initials: "AR", color: "from-cyan-200 to-sky-300", online: true },
    { id: "c3", name: "Sofia Patel", preview: "Thanks for the feedback.", initials: "SP", color: "from-rose-200 to-pink-200", online: false },
  ];
  const [selected, setSelected] = useState(conversations[0]);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState<string[]>([]);
  async function send() {
    if (!message.trim()) return;
    if (!session) { onAuth(); return; }
    await persist(session, apiBase, "messages", { conversationId: selected.id, recipient: selected.name, text: message.trim() });
    setSent((items) => [...items, message.trim()]);
    setMessage("");
    onToast("Message sent.");
  }
  return (
    <>
      <PageHeader eyebrow="Collaboration inbox" title="Messages" description="Keep negotiations, files and approvals in one thread." />
      <div className="mt-7 grid min-h-[560px] overflow-hidden rounded-[24px] border border-slate-200 bg-white lg:grid-cols-[300px_1fr]">
        <aside className="border-b border-slate-200 lg:border-b-0 lg:border-r"><div className="p-4"><div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input placeholder="Search messages" className="w-full rounded-xl bg-slate-50 py-2.5 pl-9 text-xs outline-none" /></div></div>{conversations.map((item) => <button key={item.id} onClick={() => setSelected(item)} className={`flex w-full gap-3 border-t border-slate-100 p-4 text-left ${selected.id === item.id ? "bg-indigo-50/70" : "hover:bg-slate-50"}`}><div className="relative"><div className={`grid size-10 place-items-center rounded-full bg-gradient-to-br ${item.color} text-[10px] font-bold`}>{item.initials}</div>{item.online && <span className="absolute bottom-0 right-0 size-2.5 rounded-full border-2 border-white bg-emerald-400" />}</div><div className="min-w-0"><p className="text-xs font-bold text-[#17214e]">{item.name}</p><p className="mt-1 truncate text-[10px] text-slate-400">{item.preview}</p></div></button>)}</aside>
        <div className="flex min-h-[440px] flex-col"><div className="flex items-center justify-between border-b border-slate-100 p-4"><div><p className="text-sm font-bold text-[#17214e]">{selected.name}</p><p className="text-[9px] text-emerald-600">Active now · Summer Glow Collection</p></div><button onClick={() => onToast("Campaign contract opened.")} className="rounded-lg border border-slate-200 px-3 py-2 text-[10px] font-bold text-slate-600">View contract</button></div><div className="flex-1 space-y-4 bg-slate-50/50 p-5"><div className="max-w-[75%] rounded-2xl rounded-tl-sm bg-white p-3 text-xs leading-5 text-slate-600 shadow-sm">{selected.preview}</div><div className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-indigo-600 p-3 text-xs leading-5 text-white">That timeline works for us. Please include both vertical cuts.</div>{sent.map((text, i) => <div key={i} className="ml-auto max-w-[75%] rounded-2xl rounded-tr-sm bg-indigo-600 p-3 text-xs leading-5 text-white">{text}</div>)}</div><div className="flex gap-2 border-t border-slate-100 p-4"><input value={message} onChange={(e) => setMessage(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} placeholder="Write a message..." className="flex-1 rounded-xl bg-slate-50 px-4 py-3 text-xs outline-none focus:ring-2 focus:ring-indigo-100" /><button onClick={send} className="grid size-11 place-items-center rounded-xl bg-[#17214e] text-white"><Send size={16} /></button></div></div>
      </div>
    </>
  );
}

function PaymentsPage({ session, onAuth, onToast }: Props) {
  const transactions = [
    { creator: "Maya Chen", campaign: "Summer Glow Collection", amount: "$2,400", date: "Aug 14, 2025", status: "In escrow" },
    { creator: "Alex Rivera", campaign: "Travel Reimagined", amount: "$1,800", date: "Aug 10, 2025", status: "Paid" },
    { creator: "Sofia Patel", campaign: "Spring Reset", amount: "$1,650", date: "Aug 4, 2025", status: "Paid" },
  ];
  return (
    <>
      <PageHeader eyebrow="Finance" title="Payments & payouts" description="Track protected campaign funds, releases and receipts." action={<button onClick={() => onToast("Transaction export prepared.")} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-600"><Download size={14} /> Export</button>} />
      {!session && <AuthGate onAuth={onAuth} />}
      <div className="mt-7 grid gap-4 md:grid-cols-3">{[{ label: "Escrow balance", value: "$12,840", icon: ShieldCheck, color: "text-indigo-600 bg-indigo-50" }, { label: "Paid this month", value: "$18,420", icon: WalletCards, color: "text-emerald-600 bg-emerald-50" }, { label: "Platform fees", value: "$1,294", icon: CircleDollarSign, color: "text-amber-600 bg-amber-50" }].map(({ label, value, icon: Icon, color }) => <div key={label} className="rounded-[20px] border border-slate-200 bg-white p-5"><div className={`grid size-9 place-items-center rounded-xl ${color}`}><Icon size={17} /></div><p className="mt-5 text-[10px] font-semibold text-slate-400">{label}</p><p className="mt-1 text-2xl font-bold text-[#17214e]">{value}</p></div>)}</div>
      <div className="mt-5 overflow-hidden rounded-[22px] border border-slate-200 bg-white"><div className="border-b border-slate-100 p-5"><h2 className="text-sm font-bold text-[#17214e]">Recent transactions</h2></div>{transactions.map((item) => <div key={item.creator} className="grid gap-2 border-b border-slate-100 p-5 last:border-0 sm:grid-cols-[1.2fr_1.5fr_.7fr_.8fr_.7fr] sm:items-center"><b className="text-xs text-[#17214e]">{item.creator}</b><span className="text-xs text-slate-500">{item.campaign}</span><b className="text-xs">{item.amount}</b><span className="text-[10px] text-slate-400">{item.date}</span><span className={`w-fit rounded-full px-2.5 py-1 text-[9px] font-bold ${item.status === "Paid" ? "bg-emerald-50 text-emerald-600" : "bg-indigo-50 text-indigo-600"}`}>{item.status}</span></div>)}</div>
      <p className="mt-4 flex items-center gap-2 text-[10px] text-slate-400"><ShieldCheck size={13} /> Payment secrets and webhook verification remain server-only. Live Razorpay processing activates when credentials are configured.</p>
    </>
  );
}

function TeamPage({ session, apiBase, onAuth, onToast }: Props) {
  const [members, setMembers] = useState([{ name: "Olivia Martin", email: "olivia@northstar.co", role: "Owner", initials: "OM" }, { name: "Marcus Lee", email: "marcus@northstar.co", role: "Campaign manager", initials: "ML" }]);
  const [email, setEmail] = useState("");
  async function invite() {
    if (!email.includes("@")) { onToast("Enter a valid team email."); return; }
    if (!session) { onAuth(); return; }
    await persist(session, apiBase, "team", { email, role: "Campaign manager", status: "invited" });
    setMembers((items) => [...items, { name: "Invitation pending", email, role: "Campaign manager", initials: "IP" }]);
    setEmail("");
    onToast("Team invitation sent.");
  }
  return (
    <>
      <PageHeader eyebrow="Workspace access" title="Team" description="Invite collaborators and control workspace permissions." />
      <div className="mt-7 rounded-[22px] border border-slate-200 bg-white p-5"><h2 className="text-sm font-bold text-[#17214e]">Invite a team member</h2><div className="mt-4 flex flex-col gap-3 sm:flex-row"><div className="relative flex-1"><Mail size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" /><input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@company.com" className="w-full rounded-xl bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none focus:ring-2 focus:ring-indigo-100" /></div><button onClick={invite} className="rounded-xl bg-[#17214e] px-5 py-3 text-xs font-bold text-white">Send invitation</button></div></div>
      <div className="mt-5 overflow-hidden rounded-[22px] border border-slate-200 bg-white">{members.map((member) => <div key={member.email} className="flex flex-col gap-3 border-b border-slate-100 p-5 last:border-0 sm:flex-row sm:items-center"><div className="grid size-10 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">{member.initials}</div><div className="flex-1"><p className="text-xs font-bold text-[#17214e]">{member.name}</p><p className="mt-1 text-[10px] text-slate-400">{member.email}</p></div><select defaultValue={member.role} disabled={member.role === "Owner"} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-[10px] font-bold"><option>Owner</option><option>Campaign manager</option><option>Analyst</option><option>Viewer</option></select></div>)}</div>
    </>
  );
}

function SettingsPage({ session, apiBase, onAuth, onToast }: Props) {
  const [company, setCompany] = useState("Northstar Labs");
  const [website, setWebsite] = useState("https://northstarlabs.co");
  const [category, setCategory] = useState("Consumer technology");
  async function save() {
    if (!session) { onAuth(); return; }
    await persist(session, apiBase, "settings", { company, website, category });
    onToast("Workspace settings saved.");
  }
  return (
    <>
      <PageHeader eyebrow="Brand profile" title="Settings" description="Manage the identity and preferences creators see." />
      <div className="mt-7 grid gap-5 lg:grid-cols-[1fr_300px]"><div className="rounded-[22px] border border-slate-200 bg-white p-6"><h2 className="text-sm font-bold text-[#17214e]">Company information</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-[10px] font-bold text-slate-500">Company name<input value={company} onChange={(e) => setCompany(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-indigo-400" /></label><label className="text-[10px] font-bold text-slate-500">Website<input value={website} onChange={(e) => setWebsite(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs outline-none focus:border-indigo-400" /></label><label className="text-[10px] font-bold text-slate-500 sm:col-span-2">Business category<select value={category} onChange={(e) => setCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs"><option>Consumer technology</option><option>Beauty & wellness</option><option>Fashion</option><option>Food & beverage</option><option>Travel</option></select></label></div><button onClick={save} className="mt-6 rounded-xl bg-[#17214e] px-5 py-3 text-xs font-bold text-white">Save changes</button></div><aside className="rounded-[22px] border border-slate-200 bg-white p-6"><div className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-200 to-cyan-200 text-lg font-extrabold text-[#17214e]">NL</div><h3 className="mt-4 text-sm font-bold text-[#17214e]">{company}</h3><p className="mt-1 text-[10px] text-slate-400">{category}</p><div className="mt-5 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-[10px] font-bold text-emerald-700"><BadgeCheck size={14} /> Verified brand profile</div></aside></div>
    </>
  );
}

export default function WorkspacePages(props: Props) {
  if (props.active === "Discover") return <DiscoverPage {...props} />;
  if (props.active === "Campaigns") return <CampaignsPage {...props} />;
  if (props.active === "Applications") return <ApplicationsPage {...props} />;
  if (props.active === "Messages") return <MessagesPage {...props} />;
  if (props.active === "Payments") return <PaymentsPage {...props} />;
  if (props.active === "Team") return <TeamPage {...props} />;
  if (props.active === "Settings") return <SettingsPage {...props} />;
  return null;
}
