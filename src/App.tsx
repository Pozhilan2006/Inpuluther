import { FormEvent, useEffect, useMemo, useState } from "react";
import {
  BarChart3, Bell, BriefcaseBusiness, ChevronDown, CircleDollarSign, Compass,
  Eye, Heart, LayoutDashboard, LogOut, Menu, MessageSquareText,
  Plus, Search, Settings, Sparkles, Target, TrendingUp, Users, WalletCards,
  X, BadgeCheck, Link2, ReceiptText, Send, SlidersHorizontal, ShieldAlert,
  Check, Clock3, Download, ExternalLink, MapPin, Share2, UserRound,
} from "lucide-react";
import { Applications, ContentAnalytics, CreatorSettings, Earnings, Messages, Promotions } from "./ExtraPages";
import { BrandCampaigns as BrandCampaignsPage, CampaignTracking as CampaignTrackingPage, BrandAnalytics as BrandAnalyticsPage, BrandPayments as BrandPaymentsPage, Team as TeamPage, BrandSettings as BrandSettingsPage } from "./BrandPages";
import { applyToCampaign, getDemoStore, connectSocialAccount, syncSocialAccount } from "./demoStore";
import { BudgetOptimizer, CampaignHealth, CampaignReport, CreatorComparison, IntegrityIndicators } from "./FeaturePages";

type Role = "creator" | "brand";
type Account = { username: string; password: string; role: Role; name: string };
type Creator = { id: number; name: string; handle: string; niche: string; location: string; followers: number; views: number; engagement: number; price: number; initials: string; verified: boolean; match: number };

const accounts: Account[] = [
  { username: "influencer1", password: "influ12@", role: "creator", name: "Aarav Mehta" },
  { username: "influencer2", password: "influ12@", role: "creator", name: "Maya Chen" },
  { username: "influencer3", password: "influ12@", role: "creator", name: "Sofia Patel" },
  { username: "promoter1", password: "promo12@", role: "brand", name: "Olivia Martin" },
  { username: "promoter2", password: "promo12@", role: "brand", name: "Marcus Lee" },
];

const creators: Creator[] = [
  { id: 1, name: "Maya Chen", handle: "@mayamakes", niche: "Lifestyle", location: "Mumbai, India", followers: 1200000, views: 420000, engagement: 6.8, price: 240000, initials: "MC", verified: true, match: 98 },
  { id: 2, name: "Alex Rivera", handle: "@alexexplores", niche: "Travel", location: "Lisbon, Portugal", followers: 842000, views: 310000, engagement: 7.4, price: 180000, initials: "AR", verified: true, match: 95 },
  { id: 3, name: "Noah Williams", handle: "@noahtech", niche: "Technology", location: "Bengaluru, India", followers: 614000, views: 225000, engagement: 5.9, price: 210000, initials: "NW", verified: true, match: 93 },
  { id: 4, name: "Sofia Patel", handle: "@sofiastudio", niche: "Beauty", location: "London, UK", followers: 488000, views: 180000, engagement: 8.2, price: 160000, initials: "SP", verified: true, match: 91 },
  { id: 5, name: "Jordan Kim", handle: "@jordaneats", niche: "Food", location: "Seoul, Korea", followers: 390000, views: 195000, engagement: 9.1, price: 120000, initials: "JK", verified: false, match: 89 },
  { id: 6, name: "Amara Okafor", handle: "@moveamara", niche: "Fitness", location: "Toronto, Canada", followers: 728000, views: 265000, engagement: 7.7, price: 190000, initials: "AO", verified: true, match: 88 },
];

const compact = (n: number) => n >= 1000000 ? `${(n / 1000000).toFixed(1)}M` : n >= 1000 ? `${(n / 1000).toFixed(n < 100000 ? 1 : 0)}K` : String(n);
const inr = (n: number) => `₹${n >= 100000 ? `${(n / 100000).toFixed(n % 100000 ? 1 : 0)}L` : n.toLocaleString("en-IN")}`;

function Logo() {
  return <div className="flex items-center gap-3"><div className="relative grid size-9 place-items-center rounded-xl bg-[#17214e] text-white"><Sparkles size={17} /><span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border-2 border-white bg-cyan-400" /></div><div className="text-[17px] font-bold tracking-tight text-[#17214e]">Collabry<span className="ml-1.5 rounded-full bg-indigo-50 px-1.5 py-0.5 text-[8px] font-extrabold text-indigo-600">AI</span></div></div>;
}

function IconButton({ children, onClick, label }: { children: React.ReactNode; onClick?: () => void; label: string }) {
  return <button aria-label={label} onClick={onClick} className="grid size-9 place-items-center rounded-full border border-slate-200 bg-white text-slate-500 hover:bg-slate-50">{children}</button>;
}

function Metric({ label, value, change, icon: Icon, tone = "indigo" }: { label: string; value: string; change: string; icon: typeof TrendingUp; tone?: string }) {
  const colors: Record<string, string> = { indigo: "bg-indigo-50 text-indigo-600", cyan: "bg-cyan-50 text-cyan-600", emerald: "bg-emerald-50 text-emerald-600", amber: "bg-amber-50 text-amber-600", rose: "bg-rose-50 text-rose-600" };
  return <div className="rounded-[20px] border border-slate-200/80 bg-white p-5"><div className={`grid size-9 place-items-center rounded-xl ${colors[tone]}`}><Icon size={17} /></div><p className="mt-5 text-[11px] font-semibold text-slate-400">{label}</p><div className="mt-1 flex items-end justify-between gap-2"><p className="text-2xl font-bold tracking-tight text-[#17214e]">{value}</p><span className="mb-1 text-[10px] font-bold text-emerald-600">{change}</span></div></div>;
}

function PageHeader({ eyebrow, title, description, action }: { eyebrow: string; title: string; description: string; action?: React.ReactNode }) {
  return <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[0.18em] text-indigo-500">{eyebrow}</p><h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#121936] sm:text-[30px]">{title}</h1><p className="mt-1.5 text-sm text-slate-500">{description}</p></div>{action}</section>;
}

function SparkLine({ values, color = "#6366f1" }: { values: number[]; color?: string }) {
  const max = Math.max(...values), min = Math.min(...values);
  const points = values.map((v, i) => `${(i / (values.length - 1)) * 100},${42 - ((v - min) / (max - min || 1)) * 34}`).join(" ");
  return <svg viewBox="0 0 100 44" className="h-32 w-full overflow-visible" preserveAspectRatio="none"><defs><linearGradient id={`fill-${color.replace("#", "")}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".18"/><stop offset="100%" stopColor={color} stopOpacity="0"/></linearGradient></defs><polygon points={`0,44 ${points} 100,44`} fill={`url(#fill-${color.replace("#", "")})`}/><polyline points={points} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg>;
}

function BarChart({ values }: { values: number[] }) {
  return <div className="mt-5 flex h-32 items-end gap-2">{values.map((v, i) => <div key={i} className="flex flex-1 flex-col items-center gap-2"><div className={`w-full rounded-t-md ${i === values.length - 1 ? "bg-indigo-600" : "bg-indigo-100"}`} style={{ height: `${v}%` }}/><span className="text-[8px] text-slate-400">{["Jan","Feb","Mar","Apr","May","Jun"][i]}</span></div>)}</div>;
}

function Login({ onLogin }: { onLogin: (account: Account) => void }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  function submit(e: FormEvent) {
    e.preventDefault();
    const account = accounts.find(a => a.username === username.trim() && a.password === password);
    if (!account) { setError("Invalid demo username or password."); return; }
    onLogin(account);
  }
  return <div className="grid min-h-screen bg-[#f7f8fc] lg:grid-cols-[1.05fr_.95fr]"><div className="hidden items-center justify-center overflow-hidden bg-[#151d49] p-12 lg:flex"><div className="max-w-xl text-white"><div className="mb-16 scale-125 origin-left invert"><Logo /></div><p className="text-xs font-bold uppercase tracking-[.22em] text-cyan-300">The creator collaboration network</p><h1 className="mt-5 text-5xl font-bold leading-[1.08] tracking-tight">Great campaigns start with great people.</h1><p className="mt-6 max-w-md text-sm leading-7 text-indigo-200">Discover talent, manage collaborations and measure every result in one workspace.</p></div></div><div className="flex items-center justify-center p-5"><div className="w-full max-w-md"><div className="mb-10 lg:hidden"><Logo /></div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-indigo-500">Welcome back</p><h2 className="mt-2 text-3xl font-bold text-[#121936]">Sign in to Collabry</h2><p className="mt-2 text-sm text-slate-500">Choose a creator or brand demo account.</p><form onSubmit={submit} className="mt-8 space-y-4"><label className="block text-xs font-bold text-slate-600">Username<input value={username} onChange={e => setUsername(e.target.value)} required className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" placeholder="influencer1 or promoter1"/></label><label className="block text-xs font-bold text-slate-600">Password<div className="relative"><input value={password} onChange={e => setPassword(e.target.value)} required type={show ? "text" : "password"} className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 pr-12 text-sm outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50" placeholder="Enter password"/><button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 mt-1 -translate-y-1/2 text-xs font-bold text-slate-400">{show ? "Hide" : "Show"}</button></div></label>{error && <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>}<button className="w-full rounded-xl bg-[#17214e] py-3 text-sm font-bold text-white hover:bg-indigo-700">Sign in</button></form><div className="mt-7 rounded-2xl border border-slate-200 bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Demo credentials</p><div className="mt-3 grid gap-2 text-xs text-slate-600"><p><b>Creator:</b> influencer1 / influ12@</p><p><b>Brand:</b> promoter1 / promo12@</p></div></div></div></div></div>;
}

export default function App() {
  const [account, setAccount] = useState<Account | null>(() => {
    try { return JSON.parse(localStorage.getItem("collabry-account") || "null"); } catch { return null; }
  });
  const [page, setPage] = useState("Overview");
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState("");
  const [notifications, setNotifications] = useState(false);
  const [profileMenu, setProfileMenu] = useState(false);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 3000);
    return () => clearTimeout(id);
  }, [toast]);

  function login(next: Account) {
    setAccount(next);
    localStorage.setItem("collabry-account", JSON.stringify(next));
    setPage("Overview");
  }
  function logout() {
    setAccount(null);
    localStorage.removeItem("collabry-account");
  }

  if (!account) return <Login onLogin={login}/>;

  const role = account.role;
  const creatorNav = [
    ["Overview", LayoutDashboard], ["Discover", Compass], ["My Profile", UserRound], ["Social Accounts", Link2],
    ["Content", BarChart3], ["Promotions", BriefcaseBusiness], ["Applications", Target], ["Earnings", WalletCards],
    ["Messages", MessageSquareText], ["Settings", Settings],
  ] as const;
  const brandNav = [
    ["Overview", LayoutDashboard], ["Discover", Compass], ["Campaigns", Target], ["Applications", BriefcaseBusiness],
    ["Tracking", Eye], ["Analytics", BarChart3], ["Compare Creators", Users], ["Budget Optimizer", WalletCards],
    ["Integrity", ShieldAlert], ["Campaign Health", Target], ["Report", Download],
    ["Payments", CircleDollarSign], ["Messages", MessageSquareText],
    ["Team", Users], ["Settings", Settings],
  ] as const;
  const nav = role === "creator" ? creatorNav : brandNav;
  const navTo = (name: string) => { setPage(name); setMobile(false); };

  return <div className="min-h-screen bg-[#f7f8fc] text-slate-700">
    {mobile && <button aria-label="Close navigation" onClick={() => setMobile(false)} className="fixed inset-0 z-30 bg-slate-900/30 lg:hidden"/>}
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[238px] flex-col border-r border-slate-200/80 bg-white px-4 py-5 transition-transform lg:translate-x-0 ${mobile ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="flex items-center justify-between px-2"><Logo/><button onClick={() => setMobile(false)} className="lg:hidden"><X size={18}/></button></div>
      <nav className="mt-8 space-y-1 overflow-y-auto">
        <p className="mb-3 px-3 text-[9px] font-extrabold uppercase tracking-[.2em] text-slate-400">{role === "creator" ? "Creator workspace" : "Brand workspace"}</p>
        {nav.map(([label, Icon]) => <button key={label} onClick={() => navTo(label)} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-semibold ${page === label ? "bg-[#eef0ff] text-indigo-700" : "text-slate-500 hover:bg-slate-50 hover:text-slate-800"}`}><Icon size={17}/><span>{label}</span></button>)}
      </nav>
      <div className="mt-auto rounded-2xl bg-[#141c46] p-4 text-white"><Sparkles size={16} className="text-cyan-300"/><p className="mt-3 text-xs font-bold">AI campaign copilot</p><p className="mt-1 text-[10px] leading-4 text-indigo-200">Match the right people and optimize every brief.</p></div>
    </aside>
    <main className="min-h-screen lg:ml-[238px]">
      <header className="sticky top-0 z-20 flex h-[72px] items-center gap-4 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-xl sm:px-7 lg:px-9">
        <button onClick={() => setMobile(true)} className="rounded-lg border border-slate-200 p-2 lg:hidden"><Menu size={18}/></button>
        <div className="relative hidden max-w-[390px] flex-1 md:block"><Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => { if (e.key === "Enter") setToast(`Searching for “${query}”`); }} placeholder={role === "creator" ? "Search campaigns..." : "Search creators, campaigns..."} className="w-full rounded-xl bg-slate-100/80 py-2.5 pl-10 pr-4 text-xs outline-none focus:bg-white focus:ring-2 focus:ring-indigo-100"/></div>
        <div className="ml-auto flex items-center gap-3">
          <div className="relative"><IconButton label="Notifications" onClick={() => setNotifications(!notifications)}><Bell size={16}/></IconButton>{notifications && <div className="absolute right-0 top-12 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl"><div className="flex justify-between p-3"><b className="text-xs text-[#17214e]">Notifications</b><button onClick={() => setNotifications(false)} className="text-[9px] font-bold text-indigo-600">Mark read</button></div>{["Application status updated","New campaign brief received","Payment approved"].map((n,i)=><button key={n} onClick={() => navTo(i === 0 ? "Applications" : i === 1 ? "Discover" : "Payments")} className="block w-full rounded-xl p-3 text-left hover:bg-slate-50"><b className="text-[11px] text-[#17214e]">{n}</b><p className="mt-1 text-[9px] text-slate-400">{i === 0 ? "Summer Glow Collection" : "Just now"}</p></button>)}</div>}</div>
          <div className="relative"><button onClick={() => setProfileMenu(!profileMenu)} className="flex items-center gap-2 rounded-full p-1 pr-2 hover:bg-slate-50"><div className="grid size-9 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{account.name.split(" ").map(n=>n[0]).join("")}</div><div className="hidden text-left sm:block"><p className="text-[11px] font-bold text-[#17214e]">{account.name}</p><p className="text-[9px] capitalize text-slate-400">{role}</p></div><ChevronDown size={13}/></button>{profileMenu && <div className="absolute right-0 top-12 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-xl"><button onClick={() => navTo("Settings")} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs hover:bg-slate-50"><Settings size={14}/>Account settings</button><button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-xs text-rose-600 hover:bg-rose-50"><LogOut size={14}/>Log out</button></div>}</div>
        </div>
      </header>
      <div className="mx-auto max-w-[1450px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
        {role === "creator" ? <CreatorPage account={account} page={page} onPage={navTo} toast={setToast}/> : <BrandPage account={account} page={page} onPage={navTo} toast={setToast}/>}
      </div>
    </main>
    {toast && <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-2xl bg-[#17214e] px-4 py-3 text-xs font-semibold text-white shadow-2xl"><Check size={15} className="text-emerald-300"/>{toast}<button onClick={() => setToast("")}><X size={14}/></button></div>}
  </div>;
}

function CreatorPage({ page, onPage, toast, account }: { page: string; onPage: (page: string) => void; toast: (message: string) => void; account: Account }) {
  if (page === "Overview") return <><PageHeader eyebrow="Creator workspace" title={`Good morning, ${account.name.split(" ")[0]}`} description="Your creator performance at a glance." action={<button onClick={() => onPage("Discover")} className="flex items-center gap-2 rounded-xl bg-[#17214e] px-4 py-3 text-xs font-bold text-white"><Compass size={15}/>Discover campaigns</button>}/><section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[
    ["Followers","1.24M","+12.4%",Users,"indigo"],["Audience reach","4.8M","+18.2%",Eye,"cyan"],["Video views","8.6M","+21.6%",TrendingUp,"emerald"],["Engagement","6.8%", "+0.7%",Heart,"rose"],["Total earnings","₹12.8L","+14.2%",CircleDollarSign,"amber"],["Pending payments","₹2.4L","3 approvals",Clock3,"indigo"]
  ].map(([l,v,c,I,t]: any)=><Metric key={l} label={l} value={v} change={c} icon={I} tone={t}/>)}</section><section className="mt-5 grid gap-5 xl:grid-cols-[1.6fr_1fr]"><div className="rounded-[24px] border border-slate-200 bg-white p-6"><div className="flex justify-between"><div><p className="text-sm font-bold text-[#17214e]">Audience growth</p><p className="mt-1 text-[10px] text-slate-400">Followers over the last six months</p></div><b className="text-sm text-emerald-600">+12.4%</b></div><SparkLine values={[68,72,78,76,88,96]}/></div><div className="rounded-[24px] border border-slate-200 bg-white p-6"><p className="text-sm font-bold text-[#17214e]">Platform distribution</p>{[["Instagram","48%","bg-fuchsia-500"],["YouTube","32%","bg-red-500"],["TikTok","14%","bg-slate-800"],["Facebook","6%","bg-blue-500"]].map(([n,v,c])=> <div key={n} className="mt-4"><div className="mb-1 flex justify-between text-[10px]"><span>{n}</span><b>{v}</b></div><div className="h-2 rounded-full bg-slate-100"><div className={`h-full rounded-full ${c}`} style={{width:v}}/></div></div>)}</div></section><section className="mt-5 grid gap-5 lg:grid-cols-2"><DataCard title="Recent collaborations" rows={[["Summer Glow","Nourish Beauty","₹2.4L","Active"],["Everyday Movement","Stride Wear","₹1.8L","Approved"],["Future of Home","HomeOne","₹2.1L","Paid"]]}/><DataCard title="Upcoming deadlines" rows={[["Script approval","Nourish Beauty","Aug 16"],["Vertical cut","Stride Wear","Aug 19"],["Final delivery","HomeOne","Aug 22"]]}/></section></>;
  if (page === "Discover") return <CampaignList creatorMode creatorId={account.username==="influencer2"?"c-maya":account.username==="influencer3"?"c-sofia":"c-aarav"} creatorName={account.name} toast={toast}/>;
  if (page === "My Profile") return <MediaKit accountName={account.name} onToast={toast}/>;
  if (page === "Social Accounts") return <SocialAccounts onToast={toast}/>;
  if (page === "Content") return <ContentAnalytics onToast={toast}/>;
  if (page === "Promotions") return <Promotions onToast={toast}/>;
  if (page === "Applications") return <Applications creatorMode creatorId={account.username==="influencer2"?"c-maya":account.username==="influencer3"?"c-sofia":"c-aarav"} onToast={toast}/>;
  if (page === "Earnings") return <Earnings creatorId={account.username==="influencer2"?"c-maya":account.username==="influencer3"?"c-sofia":"c-aarav"} onToast={toast}/>;
  if (page === "Messages") return <Messages account={account} onToast={toast}/>;
  if (page === "Settings") return <CreatorSettings onToast={toast}/>;
  return null;
}

function BrandPage({ page, onPage, toast, account }: { page: string; onPage: (page: string) => void; toast: (message: string) => void; account: Account }) {
  if (page === "Overview") return <><PageHeader eyebrow="Brand workspace" title={`Good morning, ${account.name.split(" ")[0]}`} description="Your campaign portfolio is performing 18% above last month." action={<button onClick={() => onPage("Campaigns")} className="flex items-center gap-2 rounded-xl bg-[#17214e] px-4 py-3 text-xs font-bold text-white"><Plus size={15}/>Create campaign</button>}/><section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[
    ["Active campaigns","8","+2 this month",Target,"indigo"],["Creators hired","64","+12.4%",Users,"cyan"],["Campaign reach","4.8M","+18.2%",Eye,"emerald"],["Expenditure","₹42.6L","72% utilized",CircleDollarSign,"amber"]
  ].map(([l,v,c,I,t]:any)=><Metric key={l} label={l} value={v} change={c} icon={I} tone={t}/>)}</section><section className="mt-5 grid gap-5 xl:grid-cols-[1.65fr_1fr]"><div className="rounded-[24px] bg-gradient-to-br from-[#17214e] via-[#202a68] to-[#343f8d] p-7 text-white"><div className="flex items-center gap-2 text-cyan-300"><Sparkles size={14}/><span className="text-[9px] font-bold uppercase">AI recommendation</span></div><h2 className="mt-4 max-w-md text-2xl font-bold">32 high-fit creators are ready for your next brief.</h2><p className="mt-2 max-w-lg text-xs leading-5 text-indigo-200">We ranked creators by niche, audience, engagement and budget fit.</p><button onClick={() => onPage("Discover")} className="mt-5 flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-[11px] font-bold text-[#17214e]">Explore matches <ChevronDown size={13} className="-rotate-90"/></button></div><div className="rounded-[24px] border border-slate-200 bg-white p-6"><p className="text-sm font-bold text-[#17214e]">Campaign spend</p><p className="mt-1 text-[10px] text-slate-400">Last six months</p><BarChart values={[38,52,44,68,56,82]}/></div></section><section className="mt-5"><CreatorGrid onToast={toast} onPage={onPage}/></section></>;
  if (page === "Discover") return <CreatorMarketplace onToast={toast}/>;
  if (page === "Campaigns") return <BrandCampaignsPage onToast={toast}/>;
  if (page === "Applications") return <Applications onToast={toast}/>;
  if (page === "Tracking") return <CampaignTrackingPage onToast={toast}/>;
  if (page === "Analytics") return <BrandAnalyticsPage onToast={toast}/>;
  if (page === "Compare Creators") return <CreatorComparison onToast={toast}/>;
  if (page === "Budget Optimizer") return <BudgetOptimizer onToast={toast}/>;
  if (page === "Integrity") return <IntegrityIndicators onToast={toast}/>;
  if (page === "Campaign Health") return <CampaignHealth onToast={toast}/>;
  if (page === "Report") return <CampaignReport onToast={toast}/>;
  if (page === "Payments") return <BrandPaymentsPage onToast={toast}/>;
  if (page === "Messages") return <Messages account={account} onToast={toast}/>;
  if (page === "Team") return <TeamPage onToast={toast}/>;
  if (page === "Settings") return <BrandSettingsPage onToast={toast}/>;
  return null;
}

function DataCard({ title, rows }: { title: string; rows: string[][] }) {
  return <div className="rounded-[24px] border border-slate-200 bg-white p-5"><h2 className="text-sm font-bold text-[#17214e]">{title}</h2><div className="mt-3">{rows.map((row,i)=><div key={i} className="grid grid-cols-[1.4fr_1fr_.6fr] gap-2 border-b border-slate-100 py-3 last:border-0 text-xs"><b className="text-[#17214e]">{row[0]}</b><span className="text-slate-500">{row[1]}</span><span className="text-right font-bold text-slate-600">{row[2]}</span></div>)}</div></div>;
}

function CreatorGrid({ onToast, onPage }: { onToast:(m:string)=>void; onPage:(p:string)=>void }) {
  return <><div className="mb-4 flex items-end justify-between"><div><h2 className="text-lg font-bold text-[#17214e]">Creators picked for you</h2><p className="mt-1 text-xs text-slate-400">Ranked against your brand profile and active briefs.</p></div><button onClick={()=>onPage("Discover")} className="text-xs font-bold text-indigo-600">View all</button></div><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{creators.slice(0,4).map(c=><article key={c.id} className="rounded-[22px] border border-slate-200 bg-white p-4"><div className="flex items-start justify-between"><div className="grid size-12 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{c.initials}</div><button onClick={()=>onToast(`${c.name} saved to shortlist.`)} className="text-slate-400"><Heart size={15}/></button></div><div className="mt-4 flex items-center gap-1.5"><h3 className="text-sm font-bold text-[#17214e]">{c.name}</h3>{c.verified&&<BadgeCheck size={14} className="text-indigo-600"/>}</div><p className="mt-1 text-[10px] text-slate-400">{c.handle} · {c.niche}</p><div className="my-4 grid grid-cols-2 border-y border-slate-100 py-3"><div><b className="text-sm text-[#17214e]">{compact(c.followers)}</b><p className="mt-1 text-[8px] uppercase text-slate-400">Followers</p></div><div><b className="text-sm text-[#17214e]">{c.engagement}%</b><p className="mt-1 text-[8px] uppercase text-slate-400">Engagement</p></div></div><div className="flex justify-between"><span className="text-[10px] font-bold text-emerald-600">{c.match}% match</span><button onClick={()=>onPage("Discover")} className="text-[10px] font-bold text-indigo-600">View profile</button></div></article>)}</div></>;
}

function CreatorMarketplace({ onToast }: { onToast:(m:string)=>void }) {
  const [search,setSearch]=useState(""); const [niche,setNiche]=useState("All"); const [saved,setSaved]=useState<number[]>([]);
  const items=creators.filter(c=>(niche==="All"||c.niche===niche)&&`${c.name} ${c.handle}`.toLowerCase().includes(search.toLowerCase()));
  return <><PageHeader eyebrow="Creator network" title="Discover creators" description="Search verified creators by audience, niche and campaign fit."/><div className="mt-7 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-3 sm:flex-row"><div className="relative flex-1"><Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search creators or handles" className="w-full rounded-xl bg-slate-50 py-3 pl-10 pr-4 text-xs outline-none"/></div><select value={niche} onChange={e=>setNiche(e.target.value)} className="rounded-xl border border-slate-200 px-4 py-3 text-xs"><option>All</option>{["Lifestyle","Travel","Technology","Beauty","Food","Fitness"].map(n=><option key={n}>{n}</option>)}</select></div><div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{items.map(c=><article key={c.id} className="rounded-[22px] border border-slate-200 bg-white p-5"><div className="flex items-start gap-3"><div className="grid size-12 place-items-center rounded-full bg-indigo-100 text-xs font-extrabold text-indigo-700">{c.initials}</div><div className="flex-1"><div className="flex gap-1.5 items-center"><b className="text-sm text-[#17214e]">{c.name}</b>{c.verified&&<BadgeCheck size={14} className="text-indigo-600"/>}</div><p className="mt-1 text-[10px] text-slate-400">{c.handle} · {c.niche}</p></div><button onClick={()=>setSaved(s=>s.includes(c.id)?s.filter(i=>i!==c.id):[...s,c.id])} className={saved.includes(c.id)?"text-rose-500":"text-slate-400"}><Heart size={15} fill={saved.includes(c.id)?"currentColor":"none"}/></button></div><p className="mt-4 flex items-center gap-1 text-[10px] text-slate-500"><MapPin size={12}/>{c.location}</p><div className="my-4 grid grid-cols-3 divide-x divide-slate-100 border-y border-slate-100 py-3 text-center"><div><b className="text-xs">{compact(c.followers)}</b><p className="text-[8px] text-slate-400">Followers</p></div><div><b className="text-xs">{compact(c.views)}</b><p className="text-[8px] text-slate-400">Avg views</p></div><div><b className="text-xs">{c.engagement}%</b><p className="text-[8px] text-slate-400">Engagement</p></div></div><div className="flex justify-between"><span className="rounded-full bg-emerald-50 px-2 py-1 text-[9px] font-bold text-emerald-600">{c.match}% match</span><button onClick={()=>onToast(`Campaign invitation sent to ${c.name}.`)} className="rounded-lg bg-[#17214e] px-3 py-2 text-[10px] font-bold text-white">Invite</button></div></article>)}</div></>;
}

function CampaignList({ creatorMode, toast, creatorId = "c-aarav", creatorName = "Aarav Mehta" }: { creatorMode?:boolean; toast:(m:string)=>void; creatorId?:string; creatorName?:string }) {
  const [saved,setSaved]=useState<string[]>([]);
  const [,setStoreVersion]=useState(0);
  const campaigns=getDemoStore().campaigns.filter(c=>c.status==="Active"||c.status==="Draft");
  function apply(campaign:(typeof campaigns)[number]){const applied=applyToCampaign(campaign,creatorId,creatorName);setStoreVersion(v=>v+1);toast(applied?`Application submitted to ${campaign.name}.`:`You already applied to ${campaign.name}.`)}
  return <><PageHeader eyebrow="Campaign discovery" title="Explore campaigns" description="Find briefs that fit your niche and audience."/><div className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{campaigns.map(c=><article key={c.id} className="rounded-[22px] border border-slate-200 bg-white p-5"><div className="flex justify-between"><div className="grid size-10 place-items-center rounded-xl bg-indigo-100 text-xs font-bold text-indigo-700">{c.brandName.slice(0,2).toUpperCase()}</div><button onClick={()=>setSaved(s=>s.includes(c.id)?s.filter(x=>x!==c.id):[...s,c.id])} className={saved.includes(c.id)?"text-rose-500":"text-slate-400"}><Heart size={15} fill={saved.includes(c.id)?"currentColor":"none"}/></button></div><p className="mt-4 text-[9px] font-bold uppercase tracking-wider text-indigo-500">{c.brandName}</p><h2 className="mt-1 text-base font-bold text-[#17214e]">{c.name}</h2><p className="mt-2 text-xs leading-5 text-slate-500">Create authentic educational content for a highly engaged brand audience.</p><div className="mt-4 grid grid-cols-2 border-y border-slate-100 py-3"><div><p className="text-[8px] uppercase text-slate-400">Budget</p><b className="mt-1 block text-xs">₹{(c.budget/100000).toFixed(1)}L</b></div><div><p className="text-[8px] uppercase text-slate-400">Deadline</p><b className="mt-1 block text-xs">{c.deadline}</b></div></div><button onClick={()=>apply(c)} className="mt-4 w-full rounded-xl bg-[#17214e] py-2.5 text-xs font-bold text-white">Apply now</button></article>)}</div></>;
}

function MediaKit({ accountName, onToast }: {accountName:string;onToast:(m:string)=>void}) {
  const initials=accountName.split(" ").map(n=>n[0]).join("");
  return <><PageHeader eyebrow="Public media kit" title={accountName} description="@creator · Lifestyle and technology creator" action={<button onClick={()=>onToast("Public media kit link copied.")} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold"><Share2 size={14} className="mr-2 inline"/>Share profile</button>}/><div className="mt-7 grid gap-5 lg:grid-cols-[280px_1fr]"><aside className="rounded-[24px] border border-slate-200 bg-white p-6 text-center"><div className="mx-auto grid size-24 place-items-center rounded-full bg-gradient-to-br from-indigo-200 to-cyan-200 text-2xl font-bold text-indigo-800">{initials}</div><div className="mt-4 flex justify-center items-center gap-2"><h2 className="text-lg font-bold text-[#17214e]">{accountName}</h2><BadgeCheck size={16} className="text-indigo-600"/></div><p className="mt-1 text-xs text-slate-400">@creator</p><p className="mt-4 flex justify-center gap-1 text-[10px] text-slate-500"><MapPin size={12}/>Bengaluru, India</p><p className="mt-5 text-xs leading-6 text-slate-500">Lifestyle creator making smart everyday tech simple, useful and beautiful.</p></aside><div className="grid gap-5 sm:grid-cols-3"><Metric label="Followers" value="1.24M" change="+12.4%" icon={Users}/><Metric label="Avg. views" value="420K" change="+18.2%" icon={Eye}/><Metric label="Engagement" value="6.8%" change="+0.7%" icon={Heart}/><div className="sm:col-span-3 rounded-[24px] border border-slate-200 bg-white p-6"><h3 className="text-sm font-bold text-[#17214e]">Audience demographics</h3><div className="mt-5 grid gap-5 md:grid-cols-3">{[["Primary location","India · 58%"],["Age range","18–34 · 71%"],["Languages","Hindi, English"]].map(r=><div key={r[0]} className="rounded-xl bg-slate-50 p-4"><p className="text-[9px] text-slate-400">{r[0]}</p><b className="mt-2 block text-xs text-[#17214e]">{r[1]}</b></div>)}</div></div></div></div></>;
}

function SocialAccounts({ onToast }: {onToast:(m:string)=>void}) {
  const [sync,setSync]=useState<string>("");
  const [,setVersion]=useState(0);
  const items=getDemoStore().socialAccounts;
  function syncNow(platform:typeof items[number]["platform"]){setSync(platform);setTimeout(()=>{syncSocialAccount(platform);setSync("");setVersion(v=>v+1);onToast(`${platform} demo analytics synchronized.`)},400)}
  return <><PageHeader eyebrow="Social connections" title="Social accounts" description="Demo analytics only. No live private platform data is accessed."/><div className="mt-7 grid gap-4 md:grid-cols-2">{items.map(account=><article key={account.platform} className="rounded-[22px] border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><div className="flex items-center gap-3"><div className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Link2 size={18}/></div><div><h3 className="text-sm font-bold text-[#17214e]">{account.platform}</h3><p className="mt-1 text-[9px] text-slate-400">{account.username||"Not connected"}</p></div></div><span className={`rounded-full px-2 py-1 text-[9px] font-bold ${account.status==="Connected"?"bg-emerald-50 text-emerald-600":"bg-slate-100 text-slate-500"}`}>{account.status}</span></div><div className="my-5 grid grid-cols-3 border-y border-slate-100 py-4 text-center"><div><b className="text-xs">{account.followers?compact(account.followers):"—"}</b><p className="mt-1 text-[8px] text-slate-400">Followers</p></div><div><b className="text-xs">{account.views?compact(account.views):"—"}</b><p className="mt-1 text-[8px] text-slate-400">Avg views</p></div><div><b className="text-xs">{account.engagement?`${account.engagement}%`:"—"}</b><p className="mt-1 text-[8px] text-slate-400">Engagement</p></div></div><p className="mb-3 text-[9px] text-slate-400">{account.lastSync?`Last synchronized ${new Date(account.lastSync).toLocaleString()}`:"Never synchronized"}</p><div className="flex gap-2"><button onClick={()=>{const handle=account.username||`@aarav${account.platform.toLowerCase()}`;connectSocialAccount(account.platform,handle);setVersion(v=>v+1);onToast(`${account.platform} demo account connected.`)}} className="flex-1 rounded-xl border border-slate-200 py-2.5 text-[10px] font-bold">{account.status==="Connected"?"Connected":"Connect account"}</button><button disabled={account.status!=="Connected"||sync===account.platform} onClick={()=>syncNow(account.platform)} className="flex-1 rounded-xl bg-[#17214e] py-2.5 text-[10px] font-bold text-white disabled:opacity-40">{sync===account.platform?"Syncing...":"Sync analytics"}</button></div></article>)}</div></>;
}
