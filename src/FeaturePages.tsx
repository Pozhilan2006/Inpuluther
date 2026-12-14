import { useMemo, useState } from "react";
import { BadgeCheck, Download, ShieldAlert, TrendingUp, Users, WalletCards } from "lucide-react";
import { getDemoStore, saveBudgetAllocation } from "./demoStore";

function Header({ eyebrow,title,description,action }: {eyebrow:string;title:string;description:string;action?:React.ReactNode}) {
  return <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="text-[10px] font-bold uppercase tracking-[.18em] text-indigo-500">{eyebrow}</p><h1 className="mt-1.5 text-2xl font-bold tracking-tight text-[#121936] sm:text-[30px]">{title}</h1><p className="mt-1.5 text-sm text-slate-500">{description}</p></div>{action}</section>;
}

const creatorProfiles = [
  { id:"c-maya", name:"Maya Chen", handle:"@mayamakes", followers:1200000, reach:1860000, views:428000, engagement:6.8, price:240000, age:"18–34 71%", location:"India 58%", history:428000, growth:12.4, risk:"Low" },
  { id:"c-alex", name:"Alex Rivera", handle:"@alexexplores", followers:842000, reach:1420000, views:310000, engagement:7.4, price:180000, age:"25–44 64%", location:"Portugal 42%", history:310000, growth:8.1, risk:"Low" },
  { id:"c-noah", name:"Noah Williams", handle:"@noahtech", followers:614000, reach:1180000, views:225000, engagement:5.9, price:210000, age:"18–34 76%", location:"India 61%", history:225000, growth:18.8, risk:"Medium" },
  { id:"c-sofia", name:"Sofia Patel", handle:"@sofiastudio", followers:488000, reach:1180000, views:286000, engagement:8.2, price:160000, age:"18–34 68%", location:"UK 46%", history:286000, growth:31.6, risk:"Medium" },
];

export function CreatorComparison({onToast}:{onToast:(m:string)=>void}) {
  const [selected,setSelected]=useState<string[]>(["c-maya","c-alex"]);
  function toggle(id:string){
    setSelected(current=>current.includes(id)?current.filter(item=>item!==id):current.length<3?[...current,id]:current);
  }
  const chosen=creatorProfiles.filter(c=>selected.includes(c.id));
  const compact=(n:number)=>n>=1000000?`${(n/1000000).toFixed(1)}M`:n>=1000?`${(n/1000).toFixed(0)}K`:String(n);
  const lakhs=(n:number)=>`₹${(n/100000).toFixed(1)}L`;
  const rupees=(n:number)=>`₹${Math.round(n).toLocaleString("en-IN")}`;
  return <><Header eyebrow="Creator comparison" title="Compare creators" description="Select up to three creators for a deterministic demo comparison." action={<button onClick={()=>onToast("Comparison saved for this workspace.")} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold">Save comparison</button>}/><div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{creatorProfiles.map(c=><button key={c.id} onClick={()=>toggle(c.id)} className={`rounded-[20px] border p-4 text-left ${selected.includes(c.id)?"border-indigo-500 bg-indigo-50/60":"border-slate-200 bg-white"}`}><div className="flex justify-between"><b className="text-sm text-[#17214e]">{c.name}</b>{selected.includes(c.id)&&<BadgeCheck size={16} className="text-indigo-600"/>}</div><p className="mt-1 text-[10px] text-slate-400">{c.handle}</p></button>)}</div><div className="mt-5 overflow-x-auto rounded-[22px] border border-slate-200 bg-white"><table className="w-full min-w-[700px] text-left"><thead><tr className="border-b border-slate-100 bg-slate-50 text-[9px] uppercase text-slate-400"><th className="p-4">Metric</th>{chosen.map(c=><th key={c.id} className="p-4">{c.name}</th>)}</tr></thead><tbody>{[
    ["Followers",...chosen.map(c=>compact(c.followers))],["Average views",...chosen.map(c=>compact(c.views))],["Average reach",...chosen.map(c=>compact(c.reach))],["Engagement",...chosen.map(c=>`${c.engagement}%`)],["Pricing",...chosen.map(c=>lakhs(c.price))],["Primary audience",...chosen.map(c=>c.location)],["Age range",...chosen.map(c=>c.age)],["Historical promotion views",...chosen.map(c=>compact(c.history))],    ["CPM",...chosen.map(c=>rupees(c.price/(c.reach/1000)))],["Cost per engagement",...chosen.map(c=>rupees(c.price/(c.reach*c.engagement/100)))]
  ].map(row=><tr key={row[0]} className="border-b border-slate-100 last:border-0"><td className="p-4 text-xs font-bold text-[#17214e]">{row[0]}</td>{row.slice(1).map((value,i)=><td key={i} className="p-4 text-xs text-slate-600">{value}</td>)}</tr>)}</tbody></table></div><div className="mt-5 grid gap-4 md:grid-cols-3">{chosen.map(c=><div key={c.id} className="rounded-[20px] border border-slate-200 bg-white p-5"><p className="text-xs font-bold text-[#17214e]">{c.name}</p><div className="mt-4 h-3 rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-500" style={{width:`${Math.min(100,c.engagement*10)}%`}}/></div><p className="mt-2 text-[10px] text-slate-400">Engagement index {c.engagement}%</p></div>)}</div></>;
}

export function BudgetOptimizer({onToast}:{onToast:(m:string)=>void}) {
  const store=getDemoStore();
  const campaign=store.campaigns.find(c=>c.status==="Active")||store.campaigns[0];
  const [budget,setBudget]=useState(campaign?.budget||1800000);
  const [allocations,setAllocations]=useState<Record<string,number>>({
    "c-maya":240000,"c-alex":180000,"c-sofia":160000
  });
  const total=Object.values(allocations).reduce((sum,value)=>sum+value,0);
  const remaining=budget-total;
  const creatorById=creatorProfiles.filter(c=>allocations[c.id]!==undefined);
  function setAllocation(id:string,value:number){setAllocations(current=>({...current,[id]:Math.max(0,Math.min(budget,value))}))}
  function save(){creatorById.forEach(c=>saveBudgetAllocation(campaign?.id||"camp-glow",c.id,c.name,allocations[c.id]||0));onToast("Campaign budget allocation saved.");}
  return <><Header eyebrow="Budget optimizer" title="Campaign budget optimizer" description="Deterministic projections based on seeded creator reach and engagement."/><div className="mt-7 grid gap-5 lg:grid-cols-[1fr_320px]"><div className="rounded-[22px] border border-slate-200 bg-white p-6"><label className="text-xs font-bold text-slate-600">Total campaign budget (₹)<input type="number" min="0" value={budget} onChange={e=>setBudget(Math.max(0,Number(e.target.value)||0))} className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm"/></label><div className="mt-6 space-y-4">{creatorById.map(c=><div key={c.id} className="rounded-xl bg-slate-50 p-4"><div className="flex items-center justify-between"><div><b className="text-xs text-[#17214e]">{c.name}</b><p className="mt-1 text-[9px] text-slate-400">{compact(c.views)} avg views · {c.engagement}% engagement</p></div><input aria-label={`Allocation for ${c.name}`} type="number" min="0" max={budget} value={allocations[c.id]} onChange={e=>setAllocation(c.id,Number(e.target.value)||0)} className="w-28 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"/></div></div>)}</div><button onClick={save} disabled={remaining<0} className="mt-6 rounded-xl bg-[#17214e] px-5 py-3 text-xs font-bold text-white disabled:opacity-40">Save allocation</button></div><aside className="rounded-[22px] border border-slate-200 bg-white p-6"><p className="text-xs font-bold text-[#17214e]">Allocation summary</p><div className="mt-5 space-y-4 text-xs"><div className="flex justify-between"><span className="text-slate-400">Allocated</span><b>₹{(total/100000).toFixed(1)}L</b></div><div className="flex justify-between"><span className="text-slate-400">Remaining</span><b className={remaining<0?"text-rose-600":"text-emerald-600"}>₹{(remaining/100000).toFixed(1)}L</b></div></div><div className="mt-6 border-t border-slate-100 pt-5"><p className="text-[10px] font-bold text-slate-500">Projected portfolio</p><div className="mt-3 space-y-2 text-xs"><p>Impressions: <b>{compact(creatorById.reduce((sum,c)=>sum+c.reach*1.2,0))}</b></p><p>Views: <b>{compact(creatorById.reduce((sum,c)=>sum+c.views*1.1,0))}</b></p><p>Engagement: <b>{(creatorById.reduce((sum,c)=>sum+c.engagement,0)/creatorById.length).toFixed(1)}%</b></p></div></div></aside></div></>;
}

const compact=(n:number)=>n>=1000000?`${(n/1000000).toFixed(1)}M`:n>=1000?`${(n/1000).toFixed(0)}K`:String(n);

export function IntegrityIndicators({onToast}:{onToast:(m:string)=>void}) {
  return <><Header eyebrow="Performance integrity" title="Anomaly indicators" description="Simulated integrity signals are screening indicators, not proof of fraud."/><div className="mt-7 grid gap-4 md:grid-cols-2">{creatorProfiles.map(c=>{const high=c.engagement>=8.2;const spike=c.growth>25;const risk=c.risk==="Medium"?"Medium":"Low";return <article key={c.id} className="rounded-[22px] border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><div><b className="text-sm text-[#17214e]">{c.name}</b><p className="mt-1 text-[10px] text-slate-400">{c.handle}</p></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${risk==="Medium"?"bg-amber-50 text-amber-700":"bg-emerald-50 text-emerald-700"}`}>{risk} risk</span></div><div className="mt-5 space-y-3">{[high&&"Abnormally high engagement compared with the creator cohort.",spike&&"Sudden audience growth spike detected in the sample window.","Views remain consistent with historical averages."].filter(Boolean).map((reason,i)=><div key={i} className="flex gap-2 rounded-xl bg-slate-50 p-3 text-[10px] text-slate-600"><ShieldAlert size={14} className={risk==="Medium"?"text-amber-500":"text-emerald-500"} />{reason}</div>)}</div><button onClick={()=>onToast(`Integrity review for ${c.name} opened.`)} className="mt-4 text-[10px] font-bold text-indigo-600">View explanation</button></article>})}</div></>;
}

export function CampaignHealth({onToast}:{onToast:(m:string)=>void}) {
  const store=getDemoStore();
  const campaign=store.campaigns.find(c=>c.status==="Active")||store.campaigns[0];
  const apps=store.applications.filter(app=>app.campaignId===campaign?.id);
  const accepted=apps.filter(app=>app.status==="Accepted").length;
  const approved=apps.filter(app=>app.deliverableStatus==="Approved").length;
  const submitted=apps.filter(app=>app.deliverableStatus==="Submitted").length;
  const spendRatio=campaign?campaign.spent/campaign.budget:0;
  const deadline=campaign?new Date(campaign.deadline).getTime():Date.now();
  const deadlineProgress=Math.max(0,Math.min(100,100-(deadline-Date.now())/86400000));
  const completion=apps.length?(approved/apps.length)*100:0;
  const engagement=apps.length>=2?7.2:5.8;
  const score=Math.round(Math.min(100,completion*.35+(accepted>0?20:0)+(engagement>=7?15:8)+(spendRatio<.8?15:8)+(deadlineProgress<90?15:8)));
  const status=score>=75?"Healthy":score>=55?"Needs attention":"At risk";
  const reasons=[
    apps.length===0?"No creators are assigned.":`${submitted+approved} of ${apps.length} deliverables are submitted or approved.`,
    deadlineProgress>90?"Deadline is approaching.":"Delivery schedule has adequate time remaining.",
    spendRatio>.8?"Budget utilization is above 80%.":"Budget utilization is within the planned range.",
  ];
  function printReport(){window.print()}
  return <><Header eyebrow="Campaign health" title="Campaign health score" description="Deterministic score derived from shared campaign state." action={<button onClick={printReport} className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold">Print report</button>}/><div className="mt-7 grid gap-5 lg:grid-cols-[300px_1fr]"><div className="rounded-[24px] border border-slate-200 bg-white p-6 text-center"><p className="text-xs font-bold text-slate-500">Health score</p><p className="mt-3 text-5xl font-bold text-indigo-600">{score}</p><span className={`mt-4 inline-block rounded-full px-3 py-1 text-[10px] font-bold ${score>=75?"bg-emerald-50 text-emerald-700":score>=55?"bg-amber-50 text-amber-700":"bg-rose-50 text-rose-700"}`}>{status}</span></div><div className="rounded-[24px] border border-slate-200 bg-white p-6"><p className="text-sm font-bold text-[#17214e]">Warnings and reasons</p><div className="mt-4 space-y-3">{reasons.map((reason,i)=><div key={i} className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600">{reason}</div>)}</div><button onClick={()=>onToast("Recommended actions saved for the campaign review.")} className="mt-5 rounded-xl bg-[#17214e] px-4 py-3 text-xs font-bold text-white">Apply recommendations</button></div></div></>;
}

export function CampaignReport({onToast}:{onToast:(m:string)=>void}) {
  const store=getDemoStore();
  const campaign=store.campaigns.find(c=>c.status==="Active")||store.campaigns[0];
  const apps=campaign?store.applications.filter(app=>app.campaignId===campaign.id):[];
  const payments=campaign?store.payments.filter(p=>p.campaignId===campaign.id):[];
  const approved=apps.filter(app=>app.deliverableStatus==="Approved").length;
  const reach=apps.reduce((sum,app)=>sum+(app.creatorId==="c-maya"?1860000:app.creatorId==="c-sofia"?1180000:1420000),0);
  const views=apps.reduce((sum,app)=>sum+(app.creatorId==="c-maya"?428000:app.creatorId==="c-sofia"?286000:310000),0);
  const spending=payments.reduce((sum,p)=>sum+p.amount,0);
  const estimatedRevenue=spending*3.4;
  function print(){window.print();onToast("Print dialog opened.");}
  return <><Header eyebrow="Campaign report" title="Printable campaign report" description="Printable summary using shared campaign and payment state." action={<button onClick={print} className="rounded-xl bg-[#17214e] px-4 py-3 text-xs font-bold text-white">Print report</button>}/><div id="campaign-report" className="mt-7 rounded-[24px] border border-slate-200 bg-white p-6 print:border-0 print:p-0"><div className="border-b border-slate-100 pb-5"><p className="text-[10px] font-bold uppercase tracking-widest text-indigo-500">Northstar Labs</p><h2 className="mt-2 text-2xl font-bold text-[#17214e]">{campaign?.name||"Campaign"}</h2><p className="mt-1 text-xs text-slate-400">Status: {campaign?.status||"Draft"} · Demo campaign report</p></div><div className="mt-5 grid gap-4 sm:grid-cols-4"><div><p className="text-[9px] text-slate-400">Reach</p><b className="text-sm">{compact(reach)}</b></div><div><p className="text-[9px] text-slate-400">Views</p><b className="text-sm">{compact(views)}</b></div><div><p className="text-[9px] text-slate-400">Deliverables</p><b className="text-sm">{approved}/{apps.length}</b></div><div><p className="text-[9px] text-slate-400">Spending</p><b className="text-sm">₹{(spending/100000).toFixed(1)}L</b></div></div><div className="mt-6 overflow-x-auto"><table className="w-full min-w-[600px] text-left"><thead className="border-y border-slate-100 text-[9px] uppercase text-slate-400"><tr><th className="py-3">Creator</th><th>Status</th><th>Payment</th><th>Deliverable</th></tr></thead><tbody>{apps.map(app=><tr key={app.id} className="border-b border-slate-100 text-xs"><td className="py-3 font-bold">{app.creatorName}</td><td>{app.status}</td><td>₹{(app.proposedPayment/100000).toFixed(1)}L</td><td>{app.deliverableStatus}</td></tr>)}</tbody></table></div><div className="mt-6 rounded-xl bg-slate-50 p-4"><p className="text-xs font-bold text-[#17214e]">Estimated ROI: {spending?`${(estimatedRevenue/spending).toFixed(1)}x`: "0.0x"}</p><p className="mt-1 text-[10px] leading-5 text-slate-500">Assumes ₹3.40 in demo attributed value per ₹1 spent. Estimated ROI is not verified revenue attribution.</p></div></div></>;
}
