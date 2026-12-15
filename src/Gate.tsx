import {useState,FormEvent} from 'react';
// SHA-256 of the password. Generate yours: echo -n "yourpass" | sha256sum
// NOTE: a client-side gate is obscurity, not real security.
const PASSWORD_HASH='f4f263e439cf40925e6a412387a9472a6773c2580212a4fb50d224d3a817de17';
async function sha(s:string){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}
export default function Gate({onUnlock}:{onUnlock:()=>void}){
  const [pw,setPw]=useState('');const [err,setErr]=useState('');
  const submit=async(e:FormEvent)=>{e.preventDefault();
    try{if(await sha(pw)===PASSWORD_HASH)onUnlock();else{setErr('Incorrect password.');setPw('');}}
    catch{setErr('Web Crypto requires HTTPS or localhost.');}};
  return <main className="min-h-screen grid place-items-center bg-slate-950 p-4">
    <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 p-6 space-y-4">
      <h1 className="text-lg font-semibold text-slate-100">Restricted</h1>
      <input type="password" autoFocus value={pw} onChange={e=>setPw(e.target.value)} placeholder="Password" className="w-full rounded-md bg-slate-950 border border-slate-700 px-3 py-2 text-slate-100 outline-none focus:border-emerald-500"/>
      {err&&<p className="text-sm text-red-400">{err}</p>}
      <button className="w-full rounded-md bg-emerald-600 hover:bg-emerald-500 py-2 font-medium text-white">Unlock</button>
    </form></main>;
}
