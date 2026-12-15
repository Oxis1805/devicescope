import {lazy,Suspense,useState} from 'react';
import Home from './Home';
import Gate from './Gate';
// Dashboard + fingerprint code live in a separate chunk, imported only after unlock.
const Dashboard=lazy(()=>import('./Dashboard'));
const ROUTE='/xXLOpxsehjDfktf';
function Protected(){
  const [ok,setOk]=useState(false);
  return ok?<Suspense fallback={null}><Dashboard/></Suspense>:<Gate onUnlock={()=>setOk(true)}/>;
}
export default function App(){
  const base=import.meta.env.BASE_URL.replace(/\/+$/,'');
  const p=location.pathname.replace(/\/+$/,'');
  return p===base+ROUTE?<Protected/>:<Home/>;
}
