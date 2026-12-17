(()=>{'use strict';
 const base=new URL('./',document.currentScript.src);base.pathname=base.pathname.replace(/cache\/$/,'');base.search='';
 const fresh=async()=>{const u=new URL('cache/release.json',base);u.searchParams.set('_',Date.now().toString());const r=await fetch(u,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw new Error('release '+r.status);return r.json();};
 const load=src=>new Promise((resolve,reject)=>{const s=document.createElement('script');s.src=window.VM_CACHE_URL(src);s.onload=resolve;s.onerror=()=>reject(new Error(src));document.head.append(s);});
 (async()=>{try{const release=await fresh();
  const marked=document.querySelector('meta[name="vm-release"]')?.content,url=new URL(location.href);
  if(marked!==release.version&&url.searchParams.get('vm-build')!==release.version){url.searchParams.set('vm-build',release.version);location.replace(url.href);return;}
  window.VM_CACHE_URL=src=>{const u=new URL(src,base),key=u.pathname.startsWith(base.pathname)?u.pathname.slice(base.pathname.length):'';if(u.origin===base.origin&&release.files[key])u.searchParams.set('v',release.files[key]);return u.href;};
  for(const link of document.querySelectorAll('link[rel="stylesheet"]'))link.href=window.VM_CACHE_URL(link.href);
  await load('./data/config.js');await load('./data/catalog.js');await load('./'+release.entry);
  let checking=false;const check=async()=>{if(checking||document.visibilityState==='hidden')return;checking=true;try{const latest=await fresh();if(latest.version!==release.version){const next=new URL(location.href);next.searchParams.set('vm-build',latest.version);location.replace(next.href);}}catch(e){console.warn('VM GUIDE version check unavailable');}finally{checking=false;}};
  document.addEventListener('visibilitychange',check);window.addEventListener('pageshow',e=>{if(e.persisted)check();});setInterval(check,60000);
 }catch(e){console.error(e);const root=document.querySelector('#guide');if(root)root.textContent='최신 가이드를 불러오지 못했습니다. 인터넷 연결을 확인하고 다시 접속해주세요.';}})();
})();
