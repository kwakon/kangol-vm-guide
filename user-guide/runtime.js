(() => {
 'use strict';
 const data=window.VM_USER_GUIDE,D=window.VM_WEB_CONTENT;if(!data||!D)return;
 D.categories=[{id:'user-guide',label:'USER GUIDE'},...D.categories.filter(c=>c.id!=='user-guide')];
 const root=document.querySelector('#guide');
 const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const imageURL=asset=>'./user-guide/'+asset;
 let dialog;
 function zoom(src,title){
  if(!dialog){dialog=el('dialog','ug-zoom');const bar=el('div','ug-zoom-bar'),caption=el('p','ug-zoom-title'),close=el('button','ug-zoom-close','닫기 ×');close.type='button';close.setAttribute('aria-label','확대 이미지 닫기');close.addEventListener('click',()=>dialog.close());bar.append(caption,close);dialog.append(bar,el('img','ug-zoom-image'));document.body.append(dialog);dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});}
  dialog.querySelector('.ug-zoom-title').textContent=title;const img=dialog.querySelector('img');img.src=src;img.alt=title;dialog.showModal();dialog.querySelector('button').focus();
 }
 function picture(asset,title){const button=el('button','ug-image-open');button.type='button';button.setAttribute('aria-label',title+' 확대 보기');const image=el('img','ug-step-image');image.src=imageURL(asset);image.alt=title;image.loading='lazy';image.decoding='async';button.append(image);button.addEventListener('click',()=>zoom(image.src,title));return button;}
 function link(spec){const a=el('a','ug-link',spec.label+' ↗');a.href=spec.url;a.target='_blank';a.rel='noopener noreferrer';return a;}
 function steps(group,landscape=false){
  const block=el('section','ug-process');block.append(el('h3','ug-process-title',group.title));const list=el('ol','ug-steps'+(landscape?' ug-steps-landscape':''));
  group.steps.forEach((step,i)=>{const item=el('li','ug-step'),heading=el('div','ug-step-heading');heading.append(el('span','ug-step-number','STEP '+String(i+1).padStart(2,'0')),el('h4','ug-step-title',step.title));item.append(heading,picture(step.image,step.title),el('p','ug-step-copy',step.text));list.append(item);});block.append(list);return block;
 }
 function accordion(title,body){const details=el('details','ug-accordion'),summary=el('summary','ug-summary');summary.append(el('span','',title),el('span','ug-expand','이용 방법'));details.append(summary,body);return details;}
 function render(){
  const page=el('div','ug-page');page.append(el('p','ug-intro',data.intro));
  data.sections.forEach((section,index)=>{
   const block=el('section','ug-section'),head=el('div','ug-section-head');head.append(el('span','ug-section-number',String(index+1).padStart(2,'0')),el('h2','ug-section-title',section.title));block.append(head);
   const overview=el('div','ug-overview'),copy=el('div','ug-overview-copy');copy.append(el('p','ug-section-intro',section.intro));
   if(section.purposes){const purposes=el('dl','ug-purposes');for(const p of section.purposes){purposes.append(el('dt','',p.title),el('dd','',p.text));}copy.append(purposes);}
   if(section.permissionNotice)copy.append(el('p','ug-permission',section.permissionNotice));copy.append(link(section.link));
   if(section.participationCode){const fact=el('p','ug-code');fact.append(el('span','','참여코드'),el('strong','',section.participationCode));copy.append(fact);}
   overview.append(copy);if(section.qrImage){const figure=el('figure','ug-qr');figure.append(picture(section.qrImage,'카카오톡 오픈채팅방 QR코드'),el('figcaption','','QR로 오픈채팅 입장'));overview.append(figure);}block.append(overview);
   for(const guide of section.guides||[])block.append(accordion(guide.title,steps(guide)));
   if(section.routes){const routes=el('div','ug-routes');routes.append(el('h3','ug-route-title','사진 업로드 경로'));for(const route of section.routes){const row=el('div','ug-route');row.append(el('span','ug-route-label',route.label),el('p','ug-route-text',route.text));routes.append(row);}routes.append(el('p','ug-route-note',section.routeNote));block.append(routes);}
   if(section.tabs){
    const body=el('div','ug-drive-body');body.append(el('p','ug-capture-note',section.screenshotNote));const tabs=el('div','ug-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Google Drive 이용 기기');const panels=[];const buttons=[];
    const activate=index=>{buttons.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===index));b.tabIndex=i===index?0:-1;panels[i].hidden=i!==index;});};
    section.tabs.forEach((tab,i)=>{const button=el('button','ug-tab',tab.label);button.type='button';button.id='ug-tab-'+tab.id;button.setAttribute('role','tab');button.setAttribute('aria-controls','ug-panel-'+tab.id);button.addEventListener('click',()=>activate(i));button.addEventListener('keydown',e=>{let n=i;if(e.key==='ArrowRight')n=(i+1)%buttons.length;else if(e.key==='ArrowLeft')n=(i+buttons.length-1)%buttons.length;else if(e.key==='Home')n=0;else if(e.key==='End')n=buttons.length-1;else return;e.preventDefault();activate(n);buttons[n].focus();});buttons.push(button);tabs.append(button);
     const panel=el('div','ug-tab-panel');panel.id='ug-panel-'+tab.id;panel.setAttribute('role','tabpanel');panel.setAttribute('aria-labelledby',button.id);panel.append(el('p','ug-device-intro',tab.intro));for(const group of tab.groups)panel.append(steps(group,tab.id==='pc'));panels.push(panel);});activate(0);body.append(tabs,...panels);block.append(accordion('Google Drive 이용 방법',body));
   }page.append(block);
  });return page;
 }
 function mount(){const active=root.dataset.category==='user-guide';document.body.classList.toggle('show-user-guide',active);if(!active){if(dialog?.open)dialog.close();return;}if(!root.querySelector('.ug-page'))root.replaceChildren(render());}
 new MutationObserver(mount).observe(root,{attributes:true,attributeFilter:['data-category'],childList:true});mount();window.VM_USER_GUIDE_READY=true;
})();
