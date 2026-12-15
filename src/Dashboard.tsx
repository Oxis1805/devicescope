import {useEffect,useRef,useState} from 'react';
import {collect,compare,load,persist,wipe,SCENARIOS,Sig,Snap} from './fp';
type Cur={signals:Sig[];preview:string|null;hash:string|null};
const GROUPS=[['Device','Device overview'],['Canvas','Canvas fingerprint'],['WebGL','WebGL fingerprint'],['Audio','Audio capabilities'],['Fonts','Font detection (approximate)'],['Features','Features & APIs (approximate)']];
const Card=({title,children,cls=''}:{title:string;children:React.ReactNode;cls?:string})=><section className={`rounded-xl border border-slate-800 bg-slate-900 p-4 ${cls}`}><h2 className="text-xs uppercase tracking-wider text-sky-400 mb-3">{title}</h2>{children}</section>;
const Row=({s}:{s:Sig})=><div className="flex justify-between gap-3 py-1 text-sm border-b border-slate-800/60"><span className="text-slate-400 shrink-0">{s.id.split('.').slice(1).join('.')}</span><span className={'font-mono text-right break-all max-h-24 overflow-auto '+(s.value===null?'text-amber-400':'text-slate-100')}>{s.value??'unavailable'}</span></div>;
const ST={same:'bg-emerald-500/10 text-emerald-300',diff:'bg-red-500/10 text-red-300',na:'bg-slate-700/30 text-slate-500'};

export default function Dashboard(){
  const [cur,setCur]=useState<Cur|null>(null),[busy,setBusy]=useState(false),[snaps,setSnaps]=useState<Snap[]>(load);
  const [scenario,setScenario]=useState(SCENARIOS[0]),[label,setLabel]=useState(''),[ia,setIa]=useState(''),[ib,setIb]=useState(''),[msg,setMsg]=useState('');
  const file=useRef<HTMLInputElement>(null);
  useEffect(()=>persist(snaps),[snaps]);
  const run=async()=>{setBusy(true);try{setCur(await collect());}finally{setBusy(false);}};
  const sigs=cur?.signals||[],ok=sigs.filter(s=>s.value!==null).length,missing=sigs.filter(s=>s.value===null);
  const save=()=>{if(!cur)return;setSnaps([{id:crypto.randomUUID(),label:label.trim()||scenario,scenario,at:new Date().toISOString(),...cur},...snaps]);setLabel('');};
  const exp=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(snaps,null,2)],{type:'application/json'}));a.download='devicescope-snapshots.json';a.click();URL.revokeObjectURL(a.href);};
  const imp=async(f?:File)=>{if(!f)return;try{const d=JSON.parse(await f.text());if(!Array.isArray(d)||d.some(x=>!x.id||!Array.isArray(x.signals)))throw 0;
    const ids=new Set(snaps.map(s=>s.id));setSnaps([...d.filter((x:Snap)=>!ids.has(x.id)),...snaps]);setMsg(`Imported ${d.length} snapshot(s).`);}catch{setMsg('Invalid snapshot file.');}};
  const nuke=()=>{if(confirm('Delete ALL local DeviceScope data (snapshots, storage)?')){wipe();setSnaps([]);setCur(null);setIa('');setIb('');setMsg('All local data deleted.');}};
  const A=snaps.find(s=>s.id===ia),B=snaps.find(s=>s.id===ib),cmp=A&&B?compare(A,B):null;
  const btn='rounded-md px-3 py-1.5 text-sm font-medium ';const sel='rounded-md bg-slate-950 border border-slate-700 px-2 py-1.5 text-sm text-slate-100';
  return <div className="min-h-screen bg-slate-950 text-slate-200 antialiased"><div className="max-w-6xl mx-auto p-4 sm:p-6 space-y-4">
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-semibold text-slate-100">Device<span className="text-emerald-400">Scope</span></h1><p className="text-sm text-slate-400">Local browser-environment fingerprint diagnostics. Nothing leaves this browser.</p></div>
      <div className="flex gap-2"><button onClick={run} disabled={busy} className={btn+'bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-50'}>{busy?'Running…':'Run fingerprint test'}</button>
      <button onClick={nuke} className={btn+'border border-red-500/50 text-red-300 hover:bg-red-500/10'}>Delete all local data</button></div></header>
    {msg&&<p className="text-sm text-sky-300">{msg}</p>}
    {!cur?<Card title="Ready"><p className="text-sm text-slate-400">Press “Run fingerprint test” to collect signals. No collection happens until you do.</p></Card>:<>
    <Card title="Fingerprint (SHA-256)" cls="border-emerald-500/30">
      <p className="font-mono text-emerald-400 break-all text-sm sm:text-base">{cur.hash??'unavailable (Web Crypto needs HTTPS or localhost)'}</p>
      <div className="mt-3 grid grid-cols-3 gap-3 text-center">{[['Signals',sigs.length],['Available',ok],['Missing / blocked',missing.length]].map(([k,v])=><div key={k} className="rounded-lg bg-slate-950 p-2"><div className="text-xl font-semibold text-slate-100">{v}</div><div className="text-xs text-slate-400">{k}</div></div>)}</div>
      <div className="mt-3 h-2 rounded bg-slate-800 overflow-hidden"><div className="h-full bg-sky-500" style={{width:`${ok/sigs.length*100}%`}}/></div>
      <p className="mt-3 text-xs text-slate-400">This is a browser-environment fingerprint built from normalized, available signals. It is not a guaranteed unique hardware identifier: it changes across browsers, settings, VPNs and updates, and many devices share one.</p>
    </Card>
    <div className="grid md:grid-cols-2 gap-4">{GROUPS.map(([g,title])=><Card key={g} title={title} cls={g==='Features'||g==='WebGL'?'md:col-span-2':''}>
      {g==='Canvas'&&(cur.preview?<img src={cur.preview} alt="Canvas preview" className="rounded bg-white mb-3 max-w-full"/>:<p className="text-sm text-amber-400 mb-2">Canvas blocked or unavailable.</p>)}
      <div className={g==='Features'?'grid sm:grid-cols-2 gap-x-6':''}>{sigs.filter(s=>s.group===g).map(s=><Row key={s.id} s={s}/>)}</div></Card>)}</div>
    <Card title="Signal breakdown"><div className="max-h-80 overflow-auto"><table className="w-full text-xs"><thead className="text-left text-slate-500"><tr><th className="py-1">Signal</th><th>Status</th><th>Value</th></tr></thead><tbody>
      {sigs.map(s=><tr key={s.id} className="border-t border-slate-800"><td className="py-1 pr-2 font-mono text-slate-300">{s.id}</td><td className={s.value===null?'text-amber-400':'text-emerald-400'}>{s.value===null?'missing':'ok'}</td><td className="font-mono text-slate-400 break-all max-w-xs truncate">{s.value??'—'}</td></tr>)}</tbody></table></div></Card></>}
    <Card title="Snapshots & comparison">
      <div className="flex flex-wrap gap-2 items-center">
        <select className={sel} value={scenario} onChange={e=>setScenario(e.target.value)}>{SCENARIOS.map(s=><option key={s}>{s}</option>)}</select>
        <input className={sel+' flex-1 min-w-40'} placeholder={scenario==='Custom test'?'Custom label':'Optional note (e.g. Firefox, laptop)'} value={label} onChange={e=>setLabel(e.target.value)}/>
        <button disabled={!cur} onClick={save} className={btn+'bg-sky-600 hover:bg-sky-500 text-white disabled:opacity-40'}>Save snapshot</button>
        <button disabled={!snaps.length} onClick={exp} className={btn+'border border-slate-700 hover:bg-slate-800 disabled:opacity-40'}>Export JSON</button>
        <button onClick={()=>file.current?.click()} className={btn+'border border-slate-700 hover:bg-slate-800'}>Import JSON</button>
        <input ref={file} type="file" accept="application/json" hidden onChange={e=>{imp(e.target.files?.[0]);e.target.value='';}}/></div>
      <ul className="mt-3 divide-y divide-slate-800 text-sm">{snaps.map(s=><li key={s.id} className="py-2 flex flex-wrap justify-between gap-2"><div><span className="text-slate-100">{s.label}</span> <span className="text-xs text-sky-400">{s.scenario}</span><div className="text-xs text-slate-500 font-mono">{new Date(s.at).toLocaleString()} · {s.hash?.slice(0,16)??'no hash'}…</div></div><button className="text-xs text-red-300 hover:underline" onClick={()=>setSnaps(snaps.filter(x=>x.id!==s.id))}>Delete</button></li>)}{!snaps.length&&<li className="py-2 text-slate-500">No snapshots yet.</li>}</ul>
      {snaps.length>1&&<div className="mt-4 border-t border-slate-800 pt-4">
        <div className="grid sm:grid-cols-2 gap-2">{[[ia,setIa,'Snapshot A'],[ib,setIb,'Snapshot B']].map(([v,f,l]:any)=><select key={l} className={sel} value={v} onChange={e=>f(e.target.value)}><option value="">{l}…</option>{snaps.map(s=><option key={s.id} value={s.id}>{s.label} — {s.scenario}</option>)}</select>)}</div>
        {cmp&&<><div className="mt-3 flex flex-wrap items-center gap-4"><span className="text-3xl font-semibold text-emerald-400">{cmp.similarity===null?'—':cmp.similarity+'%'}</span><span className="text-sm text-slate-400">similarity over comparable signals · <b className="text-emerald-300">{cmp.same} identical</b> · <b className="text-red-300">{cmp.diff} different</b> · <b className="text-slate-400">{cmp.na} unavailable</b></span></div>
        <div className="mt-3 max-h-96 overflow-auto"><table className="w-full text-xs"><thead className="text-left text-slate-500 sticky top-0 bg-slate-900"><tr><th className="py-1">Signal</th><th>A</th><th>B</th></tr></thead><tbody>{cmp.rows.map(r=><tr key={r.id} className={ST[r.status]}><td className="py-1 px-1 font-mono">{r.id}</td><td className="font-mono break-all max-w-[12rem] truncate">{r.a??'unavailable'}</td><td className="font-mono break-all max-w-[12rem] truncate">{r.b??'unavailable'}</td></tr>)}</tbody></table></div></>}</div>}
    </Card>
  </div></div>;
}
