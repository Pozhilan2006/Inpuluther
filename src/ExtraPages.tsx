import { useState } from "react";
import { BadgeCheck, Download, Eye, Heart, MessageSquareText, Plus, Search, Send, Target, TrendingUp, Users, WalletCards } from "lucide-react";
import { getDemoStore, submitDeliverable, updateApplicationStatus, getConversation, sendDemoMessage, markConversationRead } from "./demoStore";

function Header({ eyebrow, title, description, action }: { eyebrow:string; title:string; description:string; action?:React.ReactNode }) {
  return <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-indigo-500">{eyebrow}</p><h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#121936] sm:text-[30px]">{title}</h1><p className="mt-1.5 text-sm text-slate-500">{description}</p></div>{action}</section>;
}
function Metric({ label,value,change }: {label:string;value:string;change:string}) {
  return <div className="rounded-[20px] border border-slate-200 bg-white p-5"><p className="text-[10px] font-semibold text-slate-400">{label}</p><p className="mt-2 text-2xl font-bold text-[#17214e]">{value}</p><p className="mt-2 text-[10px] font-bold text-emerald-600">{change}</p></div>;
}

export function ContentAnalytics({onToast}:{onToast:(m:string)=>void}) {
  const [platform,setPlatform]=useState("All"); const [sort,setSort]=useState("Views");
  const posts=[["Smart desk setup","YouTube","Aug 10","428K","310K","18K","420","3.8%"],["My 5-minute morning routine","Instagram","Aug 6","286K","224K","24K","1.1K","8.2%"],["Tech I use to travel","TikTok","Jul 29","714K","590K","62K","2.8K","11.4%"]];
  const filtered=posts.filter(p=>platform==="All"||p[1]===platform);
  return <><Header eyebrow="Content performance" title="Content analytics" description="Demo post and video performance across your connected accounts."/><div className="mt-7 flex gap-3"><select value={platform} onChange={e=>setPlatform(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs"><option>All</option><option>YouTube</option><option>Instagram</option><option>TikTok</option></select><select value={sort} onChange={e=>setSort(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs"><option>Views</option><option>Engagement</option><option>Recent</option></select></div><div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">{filtered.map(p=><button key={p[0]} onClick={()=>onToast(`${p[0]} analytics opened.`)} className="overflow-hidden rounded-[22px] border border-slate-200 bg-white text-left hover:shadow-lg"><div className="relative h-36 bg-gradient-to-br from-indigo-200 via-cyan-100 to-amber-100"><span className="absolute left-3 top-3 rounded-full bg-white/90 px-2 py-1 text-[9px] font-bold">{p[1]}</span></div><div className="p-5"><h3 className="text-sm font-bold text-[#17214e]">{p[0]}</h3><p className="mt-1 text-[9px] text-slate-400">Published {p[2]}</p><div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-100 pt-4"><div><b className="text-xs">{p[3]}</b><p className="text-[8px] text-slate-400">Views</p></div><div><b className="text-xs">{p[5]}</b><p className="text-[8px] text-slate-400">Likes</p></div><div><b className="text-xs">{p[7]}</b><p className="text-[8px] text-slate-400">Engagement</p></div></div></div></button>)}</div></>;
}

export function Promotions({onToast}:{onToast:(m:string)=>void}) {
  const promotions=[["Nourish Beauty","Summer Glow Collection","₹2.4L","428K","6.8%","Paid"],["Stride Wear","Everyday Movement","₹1.8L","310K","7.4%","Approved"],["HomeOne","Future of Home","₹2.1L","286K","5.9%","Paid"]];
  return <><Header eyebrow="Collaboration history" title="Past promotions" description="Track earnings and performance from completed brand campaigns."/><div className="mt-7 grid gap-4 sm:grid-cols-3"><Metric label="Historical reach" value="12.6M" change="+22.4%"/><Metric label="Campaign earnings" value="₹18.4L" change="+16.8%"/><Metric label="Avg. engagement" value="7.1%" change="+0.9%"/></div><div className="mt-5 overflow-hidden rounded-[22px] border border-slate-200 bg-white">{promotions.map(p=><div key={p[0]} className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-[1.2fr_1.5fr_.7fr_.7fr_.7fr_.6fr] md:items-center"><div><b className="text-xs text-[#17214e]">{p[0]}</b><p className="mt-1 text-[9px] text-slate-400">{p[1]}</p></div><span className="text-xs text-slate-500">Instagram · Aug 2026</span><b className="text-xs">{p[2]}</b><span className="text-xs">{p[3]} views</span><b className="text-xs">{p[4]}</b><button onClick={()=>onToast(`${p[0]} promotion report opened.`)} className={`w-fit rounded-full px-2.5 py-1 text-[9px] font-bold ${p[5]==="Paid"?"bg-emerald-50 text-emerald-600":"bg-indigo-50 text-indigo-600"}`}>{p[5]}</button></div>)}</div></>;
}

export function Applications({creatorMode,onToast,creatorId="c-aarav"}:{creatorMode?:boolean;onToast:(m:string)=>void;creatorId?:string}) {
  const [,setVersion]=useState(0);
  const [deliverableUrl,setDeliverableUrl]=useState("");
  const store=getDemoStore();
  const items=creatorMode
    ? store.applications.filter(app=>app.creatorId===creatorId)
    : store.applications;
  function update(id:string,status:"Under Review"|"Shortlisted"|"Accepted"|"Rejected"){updateApplicationStatus(id,status);setVersion(v=>v+1);onToast(`Application marked ${status.toLowerCase()}.`)}
  function submit(id:string){
    const input=document.getElementById("deliverable-url") as HTMLInputElement|null;
    const url=(input?.value||deliverableUrl).trim();
    if(!url){onToast("Enter a promotional content URL.");return}
    submitDeliverable(id,url);
    setDeliverableUrl("");
    setVersion(v=>v+1);
    onToast("Promotional content submitted for review.");
  }
  return <><Header eyebrow="Application pipeline" title={creatorMode?"My applications":"Creator applications"} description="Manage application progress and creator proposals."/><div className="mt-7 overflow-hidden rounded-[22px] border border-slate-200 bg-white">{items.length?items.map(app=><div key={app.id} className="grid gap-3 border-b border-slate-100 p-5 last:border-0 md:grid-cols-[1.2fr_1.5fr_.7fr_.7fr_1fr] md:items-center"><b className="text-xs text-[#17214e]">{app.creatorName}</b><span className="text-xs text-slate-500">{app.campaignName}</span><b className="text-xs">₹{(app.proposedPayment/100000).toFixed(1)}L</b><span className="text-[10px] text-slate-400">{app.submittedAt}</span>{creatorMode?<div>{app.status==="Accepted"?<div className="flex gap-2"><input id="deliverable-url" value={deliverableUrl} onChange={e=>setDeliverableUrl(e.target.value)} placeholder="Content URL" className="min-w-0 flex-1 rounded-lg border border-slate-200 px-2 py-2 text-[9px]"/><button onClick={()=>submit(app.id)} className="rounded-lg bg-[#17214e] px-2 py-2 text-[9px] font-bold text-white">Submit</button></div>:<span className="w-fit rounded-full bg-indigo-50 px-2.5 py-1 text-[9px] font-bold text-indigo-600">{app.status}</span>}</div>:<select value={app.status} onChange={e=>update(app.id,e.target.value as "Under Review"|"Shortlisted"|"Accepted"|"Rejected")} className="rounded-lg border border-slate-200 px-2 py-2 text-[10px] font-bold"><option>Applied</option><option>Under Review</option><option>Shortlisted</option><option>Accepted</option><option>Rejected</option></select>}</div>):<div className="p-10 text-center text-sm text-slate-400">No applications yet.</div>}</div></>;
}

export function Earnings({onToast,creatorId="c-aarav"}:{onToast:(m:string)=>void;creatorId?:string}) {
  const [approved,setApproved]=useState(false);
  const payments=getDemoStore().payments.filter(p=>p.creatorId===creatorId);
  const paid=payments.filter(p=>p.status==="Paid").reduce((sum,p)=>sum+p.amount,0);
  const pending=payments.filter(p=>p.status!=="Paid").reduce((sum,p)=>sum+p.amount,0);
  return <><Header eyebrow="Creator finance" title="Earnings & payouts" description="Review campaign payments and downloadable receipts." action={<button onClick={()=>onToast("Payout report exported.")} className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold"><Download size={14}/>Export</button>}/><div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"><Metric label="Total earnings" value={`₹${((paid+pending)/100000).toFixed(1)}L`} change="+14.2%"/><Metric label="Available balance" value={`₹${(paid/100000).toFixed(1)}L`} change="Ready"/><Metric label="Pending earnings" value={`₹${(pending/100000).toFixed(1)}L`} change={`${payments.length} transaction(s)`}/><Metric label="Next payout" value="₹1.6L" change="Aug 18"/></div><div className="mt-5 overflow-hidden rounded-[22px] border border-slate-200 bg-white"><div className="grid grid-cols-[1.4fr_1fr_.7fr_.7fr] border-b border-slate-100 p-5 text-[9px] font-bold uppercase text-slate-400"><span>Campaign</span><span>Payment</span><span>Status</span><span>Action</span></div>{payments.length?payments.map(p=><div key={p.id} className="grid grid-cols-[1.4fr_1fr_.7fr_.7fr] items-center border-b border-slate-100 p-5 last:border-0"><b className="text-xs text-[#17214e]">{p.campaignName}</b><b className="text-xs">₹{(p.amount/100000).toFixed(1)}L</b><span className="text-[10px] text-slate-500">{p.status}</span><button onClick={()=>{setApproved(true);onToast(`${p.campaignName} receipt opened.`)}} className="text-[10px] font-bold text-indigo-600">{approved?"Receipt":"View"}</button></div>):<div className="p-10 text-center text-sm text-slate-400">No transactions yet.</div>}</div></>;
}

export function Messages({account,onToast}:{account:{username:string;role:"creator"|"brand";name:string};onToast:(m:string)=>void}) {
  const people=[
    {id:"c-maya",name:"Maya Chen"},
    {id:"c-alex",name:"Alex Rivera"},
    {id:"c-sofia",name:"Sofia Patel"},
  ];
  const creatorId=account.role==="creator"
    ? (account.username==="influencer2"?"c-maya":account.username==="influencer3"?"c-sofia":"c-aarav")
    : "c-maya";
  const brandId=account.username==="promoter2"?"brand-promoter2":"brand-promoter1";
  const [selected,setSelected]=useState(creatorId);
  const [text,setText]=useState("");
  const [,setVersion]=useState(0);
  const activeCreator=account.role==="creator"?creatorId:selected;
  const conversation=getConversation(brandId,activeCreator);
  const readerId=account.role==="brand"?brandId:activeCreator;
  if(!conversation.length) markConversationRead(brandId,activeCreator,readerId);
  function choose(id:string){setSelected(id);markConversationRead(brandId,id,readerId);setVersion(v=>v+1)}
  function send(){
    const input=document.getElementById("message-composer") as HTMLInputElement|null;
    const value=(input?.value||text).trim();
    if(!value)return;
    sendDemoMessage(brandId,activeCreator,account.role==="brand"?brandId:activeCreator,value);
    setText("");
    setVersion(v=>v+1);
    onToast("Message sent and saved.");
  }
  const unreadCount=(creatorIdValue:string)=>getConversation(brandId,creatorIdValue).filter(message=>!message.readBy.includes(readerId)).length;
  return <><Header eyebrow="Collaboration inbox" title="Messages" description="Persistent campaign discussions across creator and brand accounts."/><div className="mt-7 grid min-h-[560px] overflow-hidden rounded-[24px] border border-slate-200 bg-white lg:grid-cols-[280px_1fr]"><aside className="border-b border-slate-200 lg:border-r lg:border-b-0">{(account.role==="brand"?people:[{id:creatorId,name:account.name}]).map(person=><button key={person.id} onClick={()=>choose(person.id)} className={`flex w-full gap-3 border-b border-slate-100 p-4 text-left ${activeCreator===person.id?"bg-indigo-50":"hover:bg-slate-50"}`}><div className="grid size-10 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold">{person.name.slice(0,2).toUpperCase()}</div><div className="min-w-0 flex-1"><b className="text-xs text-[#17214e]">{person.name}</b><p className="mt-1 truncate text-[9px] text-slate-400">{getConversation(brandId,person.id).at(-1)?.text||"Start a conversation"}</p></div>{unreadCount(person.id)>0&&<span className="grid size-5 place-items-center rounded-full bg-indigo-600 text-[8px] font-bold text-white">{unreadCount(person.id)}</span>}</button>)}</aside><div className="flex min-h-[430px] flex-col"><div className="border-b border-slate-100 p-4"><b className="text-sm text-[#17214e]">{account.role==="brand"?people.find(p=>p.id===activeCreator)?.name||"Creator":account.name}</b><p className="mt-1 text-[9px] text-emerald-600">Persistent campaign conversation</p></div><div className="flex-1 space-y-3 bg-slate-50/50 p-5">{conversation.map(message=><div key={message.id} className={`${message.senderId===readerId?"ml-auto":"mr-auto"} max-w-[75%] rounded-2xl p-3 text-xs ${message.senderId===readerId?"rounded-tr-sm bg-indigo-600 text-white":"rounded-tl-sm bg-white text-slate-700 shadow-sm"}`}><p>{message.text}</p><p className={`mt-1 text-[8px] ${message.senderId===readerId?"text-indigo-200":"text-slate-400"}`}>{new Date(message.timestamp).toLocaleString()}</p></div>)}</div><div className="flex gap-2 border-t border-slate-100 p-4"><input id="message-composer" value={text} onChange={e=>setText(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Write a message..." className="flex-1 rounded-xl bg-slate-50 px-4 py-3 text-xs outline-none"/><button onClick={send} className="grid size-11 place-items-center rounded-xl bg-[#17214e] text-white"><Send size={16}/></button></div></div></div></>;
}

export function CreatorSettings({onToast}:{onToast:(m:string)=>void}) {
  const [name,setName]=useState("Aarav Mehta"); const [bio,setBio]=useState("Lifestyle and technology creator helping audiences make smarter everyday choices.");
  return <><Header eyebrow="Account settings" title="Creator settings" description="Manage your public profile and collaboration preferences."/><div className="mt-7 grid gap-5 lg:grid-cols-[1fr_280px]"><div className="rounded-[22px] border border-slate-200 bg-white p-6"><h2 className="text-sm font-bold text-[#17214e]">Profile information</h2><div className="mt-5 grid gap-4 sm:grid-cols-2"><label className="text-[10px] font-bold text-slate-500">Name<input value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs"/></label><label className="text-[10px] font-bold text-slate-500">Location<input defaultValue="Bengaluru, India" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs"/></label><label className="sm:col-span-2 text-[10px] font-bold text-slate-500">Biography<textarea value={bio} onChange={e=>setBio(e.target.value)} rows={4} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-xs"/></label></div><button onClick={()=>onToast("Creator profile saved.")} className="mt-6 rounded-xl bg-[#17214e] px-5 py-3 text-xs font-bold text-white">Save changes</button></div><aside className="rounded-[22px] border border-slate-200 bg-white p-6"><p className="text-xs font-bold text-[#17214e]">Profile completion</p><p className="mt-3 text-3xl font-bold text-indigo-600">86%</p><div className="mt-3 h-2 rounded-full bg-slate-100"><div className="h-full w-[86%] rounded-full bg-indigo-600"/></div></aside></div></>;
}
