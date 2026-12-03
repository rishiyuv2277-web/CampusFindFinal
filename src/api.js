const BASE = import.meta.env.VITE_API_BASE_URL || "https://campusfindfinal-production.up.railway.app/api";
const KEY="campusfind_token";
export const getToken=()=>localStorage.getItem(KEY);
export const clearToken=()=>localStorage.removeItem(KEY);
const req=async(path,opts={},auth=false)=>{const headers={...(opts.body?{"Content-Type":"application/json"}:{}),...opts.headers};if(auth){const t=getToken();if(!t)throw Error("Please sign in first.");headers.Authorization=`Bearer ${t}`;}const r=await fetch(BASE+path,{...opts,headers});const raw=await r.text();if(!r.ok){let msg=raw;try{const j=JSON.parse(raw);msg=j.message||j.error||raw}catch{}throw Error(msg||`HTTP ${r.status}`)}if(!raw)return null;try{return JSON.parse(raw)}catch{return raw}};
const send=(p,d,m="POST",a=false)=>req(p,{method:m,body:JSON.stringify(d)},a);
export const authAPI={signup:async d=>{const r=await send("/auth/signup",d);localStorage.setItem(KEY,r.token);return r},login:async d=>{const r=await send("/auth/login",d);localStorage.setItem(KEY,r.token);return r},logout:async()=>{try{return await send("/auth/logout",{},"POST",true)}finally{clearToken()}},me:()=>req("/auth/me",{},true)};
export const reportAPI={getAll:()=>req("/reports"),getMine:()=>req("/reports/mine",{},true),getById:id=>req(`/reports/${encodeURIComponent(id)}`),getMatches:id=>req(`/reports/${encodeURIComponent(id)}/matches`),create:d=>send("/reports",d,"POST",true),update:(id,d)=>send(`/reports/${encodeURIComponent(id)}`,d,"PUT",true),delete:id=>req(`/reports/${encodeURIComponent(id)}`,{method:"DELETE"},true)};
export const claimAPI={getAll:()=>req("/claims",{},true),create:d=>send("/claims",d,"POST",true),updateStatus:(id,status)=>send(`/claims/${encodeURIComponent(id)}/status`,{status},"PATCH",true)};
