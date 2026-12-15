export type Sig={id:string;group:string;value:string|null};
export type Snap={id:string;label:string;scenario:string;at:string;hash:string|null;signals:Sig[];preview?:string|null};
export const SCENARIOS=['Same device / different browser','Same device / VPN enabled','Same device / private browsing','Different device','Custom test'];
const KEY='devicescope.snapshots';
export const load=():Snap[]=>{try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch{return[]}};
export const persist=(s:Snap[])=>localStorage.setItem(KEY,JSON.stringify(s));
export const wipe=()=>{localStorage.clear();sessionStorage.clear();};
export async function sha256(s:string):Promise<string|null>{
  try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');}catch{return null;}
}
const sg=(group:string,id:string,v:unknown):Sig=>({group,id:`${group.toLowerCase()}.${id}`,value:v===undefined||v===null||v===''?null:String(v)});
const t=<T,>(f:()=>T):T|null=>{try{return f()}catch{return null}};
const nav=navigator as any;

function browser(){const u=navigator.userAgent;
  for(const [k,n] of [['Edg','Edge'],['OPR','Opera'],['Firefox','Firefox'],['Chrome','Chrome'],['Version','Safari']]){const m=u.match(new RegExp(k+'/([\\d.]+)'));if(m)return `${n} ${m[1]}`;}return null;}

function device():Sig[]{const d='Device',s=screen;return [
  sg(d,'browser',browser()),sg(d,'userAgent',navigator.userAgent),
  sg(d,'platform',nav.userAgentData?.platform||navigator.platform),
  sg(d,'screen',`${s.width}x${s.height}`),sg(d,'availScreen',`${s.availWidth}x${s.availHeight}`),sg(d,'colorDepth',s.colorDepth),
  sg(d,'pixelRatio',window.devicePixelRatio),sg(d,'language',navigator.language),sg(d,'languages',navigator.languages?.join(',')),
  sg(d,'locale',t(()=>Intl.DateTimeFormat().resolvedOptions().locale)),
  sg(d,'timezone',t(()=>Intl.DateTimeFormat().resolvedOptions().timeZone)),sg(d,'tzOffset',new Date().getTimezoneOffset()),
  sg(d,'touchPoints',navigator.maxTouchPoints),sg(d,'touchEvent','ontouchstart' in window),
  sg(d,'cores',navigator.hardwareConcurrency),sg(d,'memoryGB',nav.deviceMemory),
  sg(d,'cookies',navigator.cookieEnabled),sg(d,'doNotTrack',navigator.doNotTrack),sg(d,'webdriver',navigator.webdriver)];}

async function canvas():Promise<{sigs:Sig[];preview:string|null}>{
  const g='Canvas';
  try{const c=document.createElement('canvas');c.width=280;c.height=90;const x=c.getContext('2d');if(!x)throw 0;
    x.fillStyle='#f60';x.fillRect(110,5,80,40);x.fillStyle='#069';x.font='16px Arial';x.fillText('DeviceScope ⚡ 123 ✓',8,30);
    x.strokeStyle='rgba(0,200,100,.7)';x.lineWidth=3;x.beginPath();x.arc(60,55,20,0,Math.PI*2);x.stroke();
    x.font='italic 14px serif';x.fillStyle='#333';x.fillText('Cwm fjord bank glyphs vext quiz',8,84);
    const url=c.toDataURL();const h=await sha256(url);return {sigs:[sg(g,'hash',h),sg(g,'dataLength',url.length)],preview:url};
  }catch{return {sigs:[sg(g,'hash',null),sg(g,'dataLength',null)],preview:null};}}

function webgl():Sig[]{const g='WebGL';
  const mk=(n:string)=>t(()=>document.createElement('canvas').getContext(n) as WebGLRenderingContext|null);
  const g1=mk('webgl')||mk('experimental-webgl'),g2=mk('webgl2'),c=g2||g1;
  const out=[sg(g,'webgl',!!g1),sg(g,'webgl2',!!g2)];
  const names=['version','shadingLanguage','vendor','renderer','unmaskedVendor','unmaskedRenderer','maxTexture','maxCubeMap','maxViewport','maxVertexAttribs','maxVaryingVectors','maxFragUniforms','maxVertexUniforms','maxRenderbuffer','lineWidthRange','pointSizeRange','antialias','fragHighFloatPrecision','extensionCount','extensions'];
  if(!c)return [...out,...names.map(n=>sg(g,n,null))];
  const P=(p:number)=>t(()=>c.getParameter(p));const dbg=t(()=>c.getExtension('WEBGL_debug_renderer_info'));
  const arr=(v:any)=>v?Array.from(v as ArrayLike<number>).join('x'):null;
  const ext=t(()=>c.getSupportedExtensions())||[];
  const vals:unknown[]=[P(c.VERSION),P(c.SHADING_LANGUAGE_VERSION),P(c.VENDOR),P(c.RENDERER),
    dbg?P(dbg.UNMASKED_VENDOR_WEBGL):null,dbg?P(dbg.UNMASKED_RENDERER_WEBGL):null,
    P(c.MAX_TEXTURE_SIZE),P(c.MAX_CUBE_MAP_TEXTURE_SIZE),arr(P(c.MAX_VIEWPORT_DIMS)),P(c.MAX_VERTEX_ATTRIBS),P(c.MAX_VARYING_VECTORS),P(c.MAX_FRAGMENT_UNIFORM_VECTORS),P(c.MAX_VERTEX_UNIFORM_VECTORS),P(c.MAX_RENDERBUFFER_SIZE),
    arr(P(c.ALIASED_LINE_WIDTH_RANGE)),arr(P(c.ALIASED_POINT_SIZE_RANGE)),t(()=>c.getContextAttributes()?.antialias),
    t(()=>c.getShaderPrecisionFormat(c.FRAGMENT_SHADER,c.HIGH_FLOAT)?.precision),ext.length||null,[...ext].sort().join(',')];
  return [...out,...names.map((n,i)=>sg(g,n,vals[i]))];}

function audio():Sig[]{const g='Audio';
  const A=window.AudioContext||nav.webkitAudioContext,O=window.OfflineAudioContext||nav.webkitOfflineAudioContext;
  const out=[sg(g,'audioContext',!!A),sg(g,'offlineAudioContext',!!O),sg(g,'audioWorklet',t(()=>'audioWorklet' in (A?.prototype||{})))];
  let ctx:AudioContext|null=null;if(A)ctx=t(()=>new A());
  // Capability info only: nothing is played, no microphone is requested.
  const v=(f:(c:AudioContext)=>unknown)=>ctx?t(()=>f(ctx!)):null;
  out.push(sg(g,'sampleRate',v(c=>c.sampleRate)),sg(g,'baseLatency',v(c=>c.baseLatency)),sg(g,'maxChannels',v(c=>c.destination.maxChannelCount)),sg(g,'state',v(c=>c.state)));
  t(()=>ctx?.close());return out;}

const FONTS=['Arial','Arial Black','Calibri','Cambria','Comic Sans MS','Consolas','Courier New','Georgia','Helvetica','Helvetica Neue','Impact','Lucida Console','Palatino Linotype','Segoe UI','Tahoma','Times New Roman','Trebuchet MS','Verdana','Roboto','Open Sans','Ubuntu','DejaVu Sans','Liberation Sans','Noto Sans','Menlo','Monaco','Gill Sans','Optima','Futura','San Francisco','Avenir','Baskerville','Garamond','Candara','Rockwell'];
function fonts():Sig[]{const g='Fonts',cx=t(()=>document.createElement('canvas').getContext('2d'));
  if(!cx)return [sg(g,'detected',null),sg(g,'count',null)];
  const txt='mmmmmmmmmmlli1WwQq@#',base=['monospace','serif','sans-serif'];
  const w=(f:string)=>{cx.font='72px '+f;return cx.measureText(txt).width;};
  const bw=base.map(w);
  const found=FONTS.filter(f=>base.some((b,i)=>w(`"${f}",${b}`)!==bw[i]));
  return [sg(g,'detected (approximate)',found.join(',')||'none'),sg(g,'count (approximate)',found.length)];}

function features():Sig[]{const g='Features',w=window as any,mq=(q:string)=>t(()=>matchMedia(q).matches);
  const api:Record<string,boolean>={serviceWorker:'serviceWorker' in navigator,webAssembly:typeof WebAssembly==='object',localStorage:!!t(()=>window.localStorage),sessionStorage:!!t(()=>window.sessionStorage),indexedDB:!!w.indexedDB,webRTC:!!(w.RTCPeerConnection),
    mediaDevices:!!nav.mediaDevices,bluetooth:!!nav.bluetooth,usb:!!nav.usb,notifications:'Notification' in w,clipboard:!!nav.clipboard,webWorker:!!w.Worker,sharedArrayBuffer:typeof SharedArrayBuffer!=='undefined',pointerEvents:!!w.PointerEvent,
    webGPU:!!nav.gpu,speechSynthesis:'speechSynthesis' in w,geolocation:!!nav.geolocation,vibrate:!!nav.vibrate,share:!!nav.share,pdfViewer:nav.pdfViewerEnabled,bigInt:typeof BigInt==='function',intlSegmenter:!!(Intl as any).Segmenter};
  const media:Record<string,unknown>={darkMode:mq('(prefers-color-scheme: dark)'),reducedMotion:mq('(prefers-reduced-motion: reduce)'),hdr:mq('(dynamic-range: high)'),p3Gamut:mq('(color-gamut: p3)'),hoverCapable:mq('(hover: hover)'),finePointer:mq('(pointer: fine)'),forcedColors:mq('(forced-colors: active)')};
  return [...Object.entries(api).map(([k,v])=>sg(g,'api.'+k,v)),...Object.entries(media).map(([k,v])=>sg(g,'media.'+k,v)),
    sg(g,'connection',t(()=>nav.connection?.effectiveType)),sg(g,'mimeTypes',navigator.mimeTypes?.length),sg(g,'plugins',navigator.plugins?.length)];}

export async function collect(){
  const c=await canvas();
  const signals=[...device(),...c.sigs,...webgl(),...audio(),...fonts(),...features()];
  const avail=signals.filter(s=>s.value!==null).map(s=>`${s.id}=${s.value}`).sort().join('\n');
  return {signals,preview:c.preview,hash:await sha256(avail)};
}

export type Row={id:string;group:string;a:string|null;b:string|null;status:'same'|'diff'|'na'};
export function compare(a:Snap,b:Snap){
  const ma=new Map(a.signals.map(s=>[s.id,s])),mb=new Map(b.signals.map(s=>[s.id,s]));
  const rows:Row[]=[...new Set([...ma.keys(),...mb.keys()])].map(id=>{
    const x=ma.get(id)?.value??null,y=mb.get(id)?.value??null;
    return {id,group:(ma.get(id)||mb.get(id))!.group,a:x,b:y,status:x===null||y===null?'na':x===y?'same':'diff'};});
  const same=rows.filter(r=>r.status==='same').length,diff=rows.filter(r=>r.status==='diff').length;
  return {rows,same,diff,na:rows.length-same-diff,similarity:same+diff?Math.round(same/(same+diff)*1000)/10:null};
}
