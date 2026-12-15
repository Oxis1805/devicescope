import {useState,FormEvent} from 'react';
const AGES=['Computer science','Engineering','Medicine & health','Law','Business & economics','Natural sciences','Humanities','Social sciences','Arts & design','Education','Other'];
const HOBBIES=['Reading','Cooking','Sports','Travel','Music','Gardening','Gaming','Art'];
const CONTACT=['Email','Phone','Post','No contact'];
type E=Record<string,string>;
export default function Home(){
  const [f,setF]=useState({name:'',age:'',city:'',job:'',hobbies:[] as string[],contact:'',feedback:''});
  const [err,setErr]=useState<E>({});const [done,setDone]=useState(false);
  const submit=(e:FormEvent)=>{e.preventDefault();const x:E={};
    if(f.name.trim().length<2)x.name='Please enter your full name.';
    if(!f.age)x.age='Please select an age group.';
    if(!f.city.trim())x.city='Please enter your city.';
    if(!f.contact)x.contact='Please choose a contact method.';
    if(f.feedback.length>500)x.feedback='Maximum 500 characters.';
    setErr(x);if(!Object.keys(x).length)setDone(true);};
  const inp='w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-400';
  const Err=({k}:{k:string})=>err[k]?<p className="text-sm text-red-600 mt-1">{err[k]}</p>:null;
  if(done)return <main className="min-h-screen grid place-items-center bg-gray-50 p-4"><div className="max-w-md bg-white rounded-xl shadow p-8 text-center"><h1 className="text-xl font-semibold text-gray-800">Thank you, {f.name.split(' ')[0]}!</h1><p className="text-gray-600 mt-2">Your answers were received. They stay in your browser and are not sent anywhere.</p></div></main>;
  return <main className="min-h-screen bg-gray-50 py-10 px-4"><form onSubmit={submit} noValidate className="max-w-xl mx-auto bg-white rounded-xl shadow p-6 sm:p-8 space-y-5">
    <div><h1 className="text-2xl font-semibold text-gray-800">University quick Survey</h1><p className="text-gray-500 text-sm">A short questionnaire about university life. Takes about two minutes.</p></div>
    <label className="block text-sm font-medium text-gray-700">Full name<input className={inp} value={f.name} onChange={e=>setF({...f,name:e.target.value})}/><Err k="name"/></label>
    <label className="block text-sm font-medium text-gray-700">Field of study<select className={inp} value={f.age} onChange={e=>setF({...f,age:e.target.value})}><option value="">Select…</option>{AGES.map(a=><option key={a}>{a}</option>)}</select><Err k="age"/></label>
    <div className="grid sm:grid-cols-2 gap-4">
      <label className="block text-sm font-medium text-gray-700">City<input className={inp} value={f.city} onChange={e=>setF({...f,city:e.target.value})}/><Err k="city"/></label>
      <label className="block text-sm font-medium text-gray-700">University Name<input className={inp} value={f.job} onChange={e=>setF({...f,job:e.target.value})}/></label></div>
    <fieldset><legend className="text-sm font-medium text-gray-700 mb-1">Hobbies</legend><div className="flex flex-wrap gap-3">{HOBBIES.map(h=><label key={h} className="text-sm text-gray-700 flex items-center gap-1"><input type="checkbox" checked={f.hobbies.includes(h)} onChange={e=>setF({...f,hobbies:e.target.checked?[...f.hobbies,h]:f.hobbies.filter(x=>x!==h)})}/>{h}</label>)}</div></fieldset>
    <fieldset><legend className="text-sm font-medium text-gray-700 mb-1">Preferred contact method</legend><div className="flex flex-wrap gap-4">{CONTACT.map(c=><label key={c} className="text-sm text-gray-700 flex items-center gap-1"><input type="radio" name="c" checked={f.contact===c} onChange={()=>setF({...f,contact:c})}/>{c}</label>)}</div><Err k="contact"/></fieldset>
    <label className="block text-sm font-medium text-gray-700">Feedback<textarea rows={4} className={inp} value={f.feedback} onChange={e=>setF({...f,feedback:e.target.value})}/><Err k="feedback"/></label>
    <button className="w-full rounded-md bg-blue-600 hover:bg-blue-700 text-white py-2 font-medium">Submit</button>
  </form></main>;
}
