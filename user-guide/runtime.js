(() => {
 'use strict';
 const data=window.VM_USER_GUIDE,D=window.VM_WEB_CONTENT;if(!data||!D)return;
 D.categories=[{id:'user-guide',label:'USER GUIDE'},...D.categories.filter(c=>c.id!=='user-guide')];
 const root=document.querySelector('#guide');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 function formatted(node,row,key){
  const paragraphs=row.richText?.[key]?.paragraphs;if(!paragraphs)return node;node.replaceChildren();
  for(const p of paragraphs){const line=el('span');Object.assign(line.style,{display:'block',fontSize:(p.fontSize||14)+'px',textAlign:p.align||'left',lineHeight:p.lineRatio?String(p.lineRatio):(p.lineHeight||21)+'px',marginBottom:(p.spaceAfter||0)+'px',whiteSpace:'pre-wrap'});
   for(const r of p.runs||[]){const href=/^(https?:\/\/|mailto:|tel:)/i.test(r.href||'')?r.href:'';const span=el(href?'a':'span','',r.text||'');if(href){span.href=href;span.rel='noopener noreferrer';}if(r.family)span.style.fontFamily=r.family;if(r.size)span.style.fontSize=r.size+'px';if(r.weight)span.style.fontWeight=r.weight;if(/^#[a-f0-9]{3,8}$/i.test(r.color||''))span.style.color=r.color;if(r.italic)span.style.fontStyle='italic';span.style.textDecoration=[r.underline?'underline':'',r.strike?'line-through':''].filter(Boolean).join(' ');line.append(span);}node.append(line);
  }return node;
 }
 const imageURL=asset=>'./user-guide/'+asset;
 let dialog;
 function zoom(src,title){
  if(!dialog){dialog=el('dialog','ug-zoom');const bar=el('div','ug-zoom-bar'),caption=el('p','ug-zoom-title'),close=el('button','ug-zoom-close','닫기 ×');close.type='button';close.setAttribute('aria-label','확대 이미지 닫기');close.addEventListener('click',()=>dialog.close());bar.append(caption,close);dialog.append(bar,el('img','ug-zoom-image'));document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});}
  dialog.querySelector('.ug-zoom-title').textContent=title;const img=dialog.querySelector('img');img.src=src;img.alt=title;dialog.showModal();dialog.querySelector('button').focus();
 }
 function picture(asset,title){if(!asset)return el('div','ug-image-removed');const button=el('button','ug-image-open');button.type='button';button.setAttribute('aria-label',title+' 확대 보기');const image=el('img','ug-step-image');image.src=imageURL(asset);image.alt=title;image.loading='lazy';image.decoding='async';button.append(image);button.addEventListener('click',()=>zoom(image.src,title));return button;}
 function link(spec){const a=formatted(el('a','ug-link',spec.label+' ↗'),spec,'label');a.href=spec.url;a.target='_blank';a.rel='noopener noreferrer';return a;}
 function steps(group,landscape=false){
  const block=el('section','ug-process');block.append(formatted(el('h3','ug-process-title',group.title),group,'title'));const list=el('ol','ug-steps'+(landscape?' ug-steps-landscape':''));
  group.steps.forEach((step,i)=>{const item=el('li','ug-step'),heading=el('div','ug-step-heading');heading.append(el('span','ug-step-number','STEP '+String(i+1).padStart(2,'0')),formatted(el('h4','ug-step-title',step.title),step,'title'));item.append(heading,picture(step.image,step.title),formatted(el('p','ug-step-copy',step.text),step,'text'));list.append(item);});block.append(list);return block;
 }
 function accordion(title,body){const details=el('details','ug-accordion'),summary=el('summary','ug-summary');summary.append(el('span','',title),el('span','ug-expand','이용 방법'));details.append(summary,body);return details;}
 // Canvas documents are optional; untouched legacy manuals keep their existing renderer.
 function canvasPage(spec){
  const viewport=el('div','ug-canvas-viewport'),canvas=el('div','ug-object-canvas'),wrapper=el('section','ug-canvas-wrapper'),zoomButton=el('button','ug-canvas-view-zoom','확대해서 보기');zoomButton.type='button';zoomButton.setAttribute('aria-label',spec.label+' 확대 / 화면 맞춤');wrapper.append(zoomButton,viewport);viewport.append(canvas);let enlarged=false;
  canvas.style.width=spec.width+'px';canvas.style.height=spec.height+'px';
  for(const obj of spec.objects){
   const isImage=obj.type==='image';const box=el('div','ug-canvas-object ug-canvas-'+obj.type);
   Object.assign(box.style,{left:obj.x+'px',top:obj.y+'px',width:obj.w+'px',height:obj.h+'px',opacity:String(obj.opacity??1),backgroundColor:obj.fill||'transparent',boxSizing:'border-box'});
   if(obj.type==='rect'||obj.type==='ellipse'||obj.type==='text')Object.assign(box.style,{border:(obj.strokeWidth??0)+'px solid '+(obj.stroke||'transparent'),borderRadius:obj.type==='ellipse'?'50%':'0'});
   if(isImage){const img=el('img');img.src=imageURL(obj.image);img.alt='이용 안내 이미지';img.loading='lazy';Object.assign(img.style,{width:'100%',height:'100%',objectFit:'contain',display:'block'});box.append(img);if(!obj.url){box.setAttribute('role','button');box.tabIndex=0;box.setAttribute('aria-label','이용 안내 이미지 확대');box.addEventListener('click',()=>zoom(img.src,img.alt));box.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();zoom(img.src,img.alt);}});}}
   else if(obj.type==='text'){
    const content=el('div','ug-canvas-text');formatted(content,{richText:{body:{paragraphs:obj.paragraphs}}},'body');box.style.display='flex';box.style.flexDirection='column';box.style.justifyContent=obj.vertical==='middle'?'center':obj.vertical==='bottom'?'flex-end':'flex-start';content.style.width='100%';box.append(content);
   }else if(obj.type==='line'||obj.type==='arrow'){
    const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'line');svg.setAttribute('viewBox',`0 0 ${obj.w} ${obj.h}`);svg.setAttribute('width','100%');svg.setAttribute('height','100%');svg.style.overflow='visible';line.setAttribute('x1','0');line.setAttribute('y1','0');line.setAttribute('x2',String(obj.w));line.setAttribute('y2',String(obj.h));line.setAttribute('stroke',obj.stroke||'#222');line.setAttribute('stroke-width',String(obj.strokeWidth||1));svg.append(line);
    if(obj.type==='arrow'){const head=document.createElementNS(ns,'path'),a=Math.atan2(obj.h,obj.w),n=Math.max(8,(obj.strokeWidth||1)*4);head.setAttribute('d',`M ${obj.w-n*Math.cos(a-.45)} ${obj.h-n*Math.sin(a-.45)} L ${obj.w} ${obj.h} L ${obj.w-n*Math.cos(a+.45)} ${obj.h-n*Math.sin(a+.45)}`);head.setAttribute('fill','none');head.setAttribute('stroke',obj.stroke||'#222');head.setAttribute('stroke-width',String(obj.strokeWidth||1));svg.append(head);}box.append(svg);
   }
   if(/^https:\/\//i.test(obj.url||'')){const a=el('a','ug-canvas-link');a.href=obj.url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','안내 링크 열기');while(box.firstChild)a.append(box.firstChild);box.append(a);}
   canvas.append(box);
  }
  const resize=()=>{const scale=enlarged?1:Math.min(1,(viewport.clientWidth||spec.width)/spec.width);canvas.style.transform=`scale(${scale})`;viewport.style.height=(enlarged?Math.min(800,spec.height):spec.height*scale)+'px';viewport.style.overflow=enlarged?'auto':'visible';};
  zoomButton.addEventListener('click',()=>{enlarged=!enlarged;zoomButton.textContent=enlarged?'화면에 맞춰 보기':'확대해서 보기';resize();});
  const observer=new ResizeObserver(resize);observer.observe(viewport);requestAnimationFrame(resize);return wrapper;
 }
 function renderCanvasDocument(){
  const page=el('div','ug-page ug-free-page'),pages=data.canvasDocument.pages,byId=id=>pages.find(p=>p.id===id);
  for(const id of ['common','kakao']){const spec=byId(id);if(spec)page.append(canvasPage(spec));}
  const drive=pages.filter(p=>p.id.startsWith('drive-'));
  if(drive.length){const tabs=el('div','ug-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Google Drive 이용 기기');const panels=[];const buttons=[];const activate=i=>{buttons.forEach((b,n)=>{b.setAttribute('aria-selected',String(n===i));b.tabIndex=n===i?0:-1;panels[n].hidden=n!==i;});};
   drive.forEach((p,i)=>{const b=el('button','ug-tab',p.id==='drive-pc'?'PC':'MOBILE');b.type='button';b.setAttribute('role','tab');b.addEventListener('click',()=>activate(i));b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const n=(i+(e.key==='ArrowRight'?1:-1)+drive.length)%drive.length;activate(n);buttons[n].focus();}});buttons.push(b);tabs.append(b);const panel=el('div');panel.setAttribute('role','tabpanel');panel.append(canvasPage(p));panels.push(panel);});page.append(tabs,...panels);activate(0);
  }return page;
 }

 function render(){
  if(data.canvasDocument?.schemaVersion===1)return renderCanvasDocument();
  const page=el('div','ug-page');page.append(formatted(el('p','ug-intro',data.intro),data,'intro'));
  data.sections.forEach((section,index)=>{
   const block=el('section','ug-section'),head=el('div','ug-section-head');head.append(el('span','ug-section-number',String(index+1).padStart(2,'0')),formatted(el('h2','ug-section-title',section.title),section,'title'));block.append(head);
   const overview=el('div','ug-overview'),copy=el('div','ug-overview-copy');copy.append(formatted(el('p','ug-section-intro',section.intro),section,'intro'));
   if(section.purposes){const purposes=el('dl','ug-purposes');for(const p of section.purposes){purposes.append(formatted(el('dt','',p.title),p,'title'),formatted(el('dd','',p.text),p,'text'));}copy.append(purposes);}
   if(section.permissionNotice)copy.append(formatted(el('p','ug-permission',section.permissionNotice),section,'permissionNotice'));copy.append(link(section.link));
   if(section.participationCode){const fact=el('p','ug-code');fact.append(el('span','','참여코드'),el('strong','',section.participationCode));copy.append(fact);}
   overview.append(copy);if(section.qrImage){const figure=el('figure','ug-qr');figure.append(picture(section.qrImage,'카카오톡 오픈채팅방 QR코드'),el('figcaption','','QR로 오픈채팅 입장'));overview.append(figure);}block.append(overview);
   for(const guide of section.guides||[])block.append(accordion(guide.title,steps(guide)));
   if(section.routes){const routes=el('div','ug-routes');routes.append(el('h3','ug-route-title','사진 업로드 경로'));for(const route of section.routes){const row=el('div','ug-route');row.append(formatted(el('span','ug-route-label',route.label),route,'label'),formatted(el('p','ug-route-text',route.text),route,'text'));routes.append(row);}routes.append(formatted(el('p','ug-route-note',section.routeNote),section,'routeNote'));block.append(routes);}
   if(section.tabs){
    const body=el('div','ug-drive-body');body.append(formatted(el('p','ug-capture-note',section.screenshotNote),section,'screenshotNote'));const tabs=el('div','ug-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Google Drive 이용 기기');const panels=[];const buttons=[];
    const activate=index=>{buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});};
    section.tabs.forEach((tab,i)=>{const button=el('button','ug-tab',tab.label);button.type='button';button.id='ug-tab-'+tab.id;button.setAttribute('role','tab');button.setAttribute('aria-controls','ug-panel-'+tab.id);button.addEventListener('click',()=>activate(i));button.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight')n=(i+1)%buttons.length;else if(e.key==='ArrowLeft')n=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=buttons.length-1;else return;e.preventDefault();activate(n);buttons[n].focus();});buttons.push(button);tabs.append(button);
     const panel=el('div','ug-tab-panel');panel.id='ug-panel-'+tab.id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.append(formatted(el('p','ug-device-intro',tab.intro),tab,'intro'));for(const group of tab.groups)panel.append(steps(group,tab.id==='pc'));panels.push(panel);});activate(0);body.append(tabs,...panels);block.append(accordion('Google Drive 이용 방법',body));
   }page.append(block);
  });return page;
 }
 function mount(){const active=root.dataset.category==='user-guide';document.body.classList.toggle('show-user-guide',active);if(!active){if(dialog?.open)dialog.close();return;}if(!root.querySelector('.ug-page')){const title=document.querySelector('#category-title');if(title){title.textContent=data.title||'USER GUIDE';formatted(title,data,'title');}root.replaceChildren(render());}}
 new MutationObserver(mount).observe(root,{attributes:true,attributeFilter:['data-category'],childList:true});mount();window.VM_USER_GUIDE_READY=true;
})();
