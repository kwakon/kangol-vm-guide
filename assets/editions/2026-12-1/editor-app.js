(() => {
 'use strict';
 const D=window.VM_WEB_CONTENT,C={...window.VMCore};
 C.nextWeekTuesday=value=>{const dt=C.parseDate(value),mondayIndex=(dt.getUTCDay()+6)%7;dt.setUTCDate(dt.getUTCDate()+8-mondayIndex);return C.iso(dt);};
 const originalEffectiveEvent=C.effectiveEvent;C.effectiveEvent=(event,holidays=[])=>{const resolved=originalEffectiveEvent(event,holidays);return {...resolved,uploadDate:event.uploadOverride||C.nextWeekTuesday(resolved.shareDate)};};
 if(!D||!C)throw new Error('가이드 데이터를 찾지 못했습니다.');
 const COMMENTS=C.validateComments(window.VM_COMMENTS,Object.keys(D.photos),D.edition.id);
 const root=document.querySelector('#guide'),nav=document.querySelector('#category-links'),search=document.querySelector('#search');
 const SVG='http://www.w3.org/2000/svg',XLINK='http://www.w3.org/1999/xlink';
 let category='',observer;
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
 const btn=(text,cls,action)=>{const b=node('button',cls,text);b.type='button';if(action)b.addEventListener('click',action);return b;};
 const svgNode=(tag,attrs={})=>{const e=document.createElementNS(SVG,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));return e;};
 const sourcePhoto=id=>{const p=D.photos[id];if(!p||!C.safeAsset(p.asset))throw new Error('사진 경로를 확인해 주세요: '+id);return p;};
 const photoObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(!entry.isIntersecting)continue;for(const image of entry.target.querySelectorAll('image[data-src]')){const src=image.getAttribute('data-src');image.setAttribute('href',src);image.setAttributeNS(XLINK,'xlink:href',src);image.removeAttribute('data-src');}photoObserver.unobserve(entry.target);}},{rootMargin:'600px 0px'});
 function photoSVG(photo,display={}){
  const f=display.frame||photo.frame,r=(f.rotation||0)*Math.PI/180,w=Math.abs(f.width*Math.cos(r))+Math.abs(f.height*Math.sin(r)),h=Math.abs(f.height*Math.cos(r))+Math.abs(f.width*Math.sin(r));
  const svg=svgNode('svg',{viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'xMidYMid meet','aria-hidden':'true'});const clipId='crop-'+photo.id+'-'+Math.random().toString(36).slice(2,8);
  const defs=svgNode('defs'),clip=svgNode('clipPath',{id:clipId});clip.append(svgNode('rect',{width:f.width,height:f.height}));defs.append(clip);svg.append(defs);
  const crop={l:0,t:0,r:0,b:0,...(display.crop||photo.webCrop||photo.crop||{})},vw=Math.max(.001,1-crop.l-crop.r),vh=Math.max(.001,1-crop.t-crop.b);
  const transform=svgNode('g',{transform:`translate(${w/2} ${h/2}) rotate(${f.rotation||0}) scale(${f.flipH?-1:1} ${f.flipV?-1:1}) translate(${-f.width/2} ${-f.height/2})`});const group=svgNode('g',{'clip-path':`url(#${clipId})`});
  const image=svgNode('image',{x:-crop.l*f.width/vw,y:-crop.t*f.height/vh,width:f.width/vw,height:f.height/vh,preserveAspectRatio:'none',opacity:photo.opacity??1,'data-src':photo.asset});group.append(image);transform.append(group);svg.append(transform);photoObserver.observe(svg);return {svg,width:w,height:h};
 }
 function activateComment(id){
  root.querySelectorAll('.comment-row.is-active').forEach(e=>e.classList.remove('is-active'));const row=document.getElementById('comment-'+id);if(row){row.classList.add('is-active');row.scrollIntoView({behavior:'auto',block:'nearest'});row.focus({preventScroll:true});}
 }
 const markerObserver=new ResizeObserver(entries=>{for(const {target:layer} of entries){const W=layer.clientWidth,H=layer.clientHeight,r=Number(layer.dataset.ratio);const w=Math.min(W,H*r),h=w/r,dx=(W-w)/2,dy=(H-h)/2;for(const marker of layer.children){const x=Number(marker.dataset.x)*w,y=Number(marker.dataset.y)*h;const caption=marker.querySelector('.marker-caption');if(caption)caption.style.width=Math.max(1,2*Math.min(x,w-x)-8)+'px';marker.style.left=(dx+x)+'px';marker.style.top=(dy+y)+'px';}}});
 function markerLayer(photo,w,h){
  const entries=C.commentsFor(COMMENTS,photo.id);if(!entries.length)return null;
  const layer=node('div','marker-layer');layer.dataset.ratio=String(w/h);layer.setAttribute('aria-label','사진 코멘트 위치');
  for(const item of entries){const button=btn('','comment-marker',event=>{event.stopPropagation();activateComment(item.id);});button.dataset.commentId=item.id;button.dataset.x=String(item.x);button.dataset.y=String(item.y);button.setAttribute('aria-label',`${item.number}번 코멘트: ${item.text}`);button.append(node('span','marker-badge',String(item.number)));if(item.text)button.append(node('span','marker-caption',item.text));layer.append(button);}markerObserver.observe(layer);return layer;
 }
 function commentList(photoId){return null;}
 function photoFigure(photoId,options={}){
  const p=sourcePhoto(photoId),figure=node('figure','photo-card'+(options.compact?' compact-photo':''));figure.dataset.photoId=photoId;
  const media=node('div','photo-button photo-media');if(options.ratio)media.style.setProperty('--photo-ratio',String(options.ratio));const visual=photoSVG(p,{frame:options.frame,crop:options.crop});
  const opener=options.interactive===false?node('div','photo-open background-image'):btn('','photo-open',()=>openImage(options.items||[{photoId,title:options.title||p.alt,code:options.code||''}],options.index||0));
  if(opener.tagName==='BUTTON')opener.setAttribute('aria-label',`${options.title||'사진'}${options.code?' 품번 '+options.code:''} 확대`);opener.append(visual.svg);media.append(opener);const markers=markerLayer(p,visual.width,visual.height);if(markers)media.append(markers);figure.append(media);
  if(options.label)figure.append(node('figcaption','photo-caption',options.label));if(options.code!==undefined)figure.append(node('div','product-code'+(options.compact?' scene-code':'')+(!options.code?' is-missing':''),options.code||'—'));
  if(options.comments!==false){const list=commentList(photoId);if(list)figure.append(list);}return figure;
 }
 function textParagraphs(values,cls='native-copy'){
  const paragraphs=Array.isArray(values)?values:[values];const box=node('div',cls);for(const text of paragraphs){if(typeof text==='string'&&text.trim())box.append(node('p','',text));}return box.childElementCount?box:null;
 }
 function contentBlock(id,searchData){const b=node('section','content-block');b.id=id;b.dataset.search=JSON.stringify(searchData).toLocaleLowerCase();return b;}
 function gallery(spec){if(spec.id==='panorama-content'&&spec.photoIds.length!==3)spec={...spec,columnWeights:spec.photoIds.map(()=>1)};
  const block=contentBlock(spec.id,{label:spec.label,comment:spec.comment,photos:spec.photoIds.map(id=>C.commentsFor(COMMENTS,id))});if(spec.label)block.append(node('h2','subsection-title',spec.label));
  const grid=node('div','photo-gallery'+(spec.autoLayout?' auto-photo-gallery':spec.columnWeights?' panorama-gallery':''));grid.style.setProperty('--cols',spec.columns||3);if(spec.columnWeights)grid.style.gridTemplateColumns=spec.columnWeights.map(n=>`minmax(0,${n}fr)`).join(' ');
  const ratios=spec.photoIds.map(id=>{const f=sourcePhoto(id).frame;return f.width/f.height;}).sort((a,b)=>a-b);const ratio=Math.max(.6,Math.min(2.1,ratios[Math.floor(ratios.length/2)]||1));const items=spec.photoIds.map((id,i)=>({photoId:id,title:spec.labels?.[i]||'사진 '+(i+1),code:''}));
  const figure=id=>{const i=spec.photoIds.indexOf(id),p=sourcePhoto(id),natural=p.naturalSize||window.VM_MEDIA_SIZES?.[p.asset],full=(spec.fullImages||spec.autoLayout)&&natural;const display=spec.photoDisplays?.[id];const angle=(p.frame.rotation||0)*Math.PI/180;const visualRatio=display?display.ratio:full?(Math.abs(natural.width*Math.cos(angle))+Math.abs(natural.height*Math.sin(angle)))/(Math.abs(natural.height*Math.cos(angle))+Math.abs(natural.width*Math.sin(angle))):ratio;
   return photoFigure(id,{ratio:visualRatio,frame:display?{...p.frame,width:display.ratio,height:1}:full?{...p.frame,width:natural.width,height:natural.height}:undefined,crop:display?display.crop:full?{l:0,t:0,r:0,b:0}:undefined,label:spec.labels?.[i],items,index:i,title:spec.labels?.[i]||'사진 '+(i+1)});
  };
  if(spec.autoLayout){const aspect=id=>{const p=sourcePhoto(id),n=p.naturalSize||window.VM_MEDIA_SIZES?.[p.asset],f=n||p.frame,a=(p.frame.rotation||0)*Math.PI/180;return (Math.abs(f.width*Math.cos(a))+Math.abs(f.height*Math.sin(a)))/(Math.abs(f.height*Math.cos(a))+Math.abs(f.width*Math.sin(a)));};for(const items of C.galleryRows(spec.photoIds.map(id=>({id,ratio:aspect(id)})))){const row=node('div','gallery-row');row.style.setProperty('--row-cols',String(items.length));row.style.setProperty('--row-template',items.map(p=>`minmax(0,${p.ratio}fr)`).join(' '));row.style.setProperty('--row-aspect',String(items.reduce((sum,p)=>sum+p.ratio,0)));row.style.setProperty('--row-gap-count',String(items.length-1));if(items.length===1)row.classList.add('single-photo-row');for(const item of items)row.append(figure(item.id));grid.append(row);}}
  else for(const id of spec.photoIds)grid.append(figure(id));
  if(spec.id==='panorama-content'&&spec.layout){const L=spec.layout;grid.classList.add('free-panorama');grid.style.display='block';grid.style.position='relative';grid.style.aspectRatio=String(L.width/L.height);grid.style.gridTemplateColumns='';const notes=node('div','panorama-notes');for(const fig of [...grid.children]){const f=L.frames[fig.dataset.photoId];if(!f)continue;for(const list of [...fig.querySelectorAll('.photo-comments')])notes.append(list);Object.assign(fig.style,{position:'absolute',margin:'0',left:f.x/L.width*100+'%',top:f.y/L.height*100+'%',width:f.width/L.width*100+'%',height:f.height/L.height*100+'%'});const media=fig.querySelector('.photo-media');media.style.height=((f.height-24)/f.height*100)+'%';media.style.maxHeight='none';media.style.aspectRatio='auto';}block.append(grid,notes);}else block.append(grid);if(spec.comment){const copy=textParagraphs(spec.comment,'native-copy gallery-comment');if(copy)block.append(copy);}return block;
 }
 function renumberComments(){
  const numbers=new Map();const numberFor=id=>{if(!numbers.has(id))numbers.set(id,numbers.size+1);return numbers.get(id);};
  for(const marker of root.querySelectorAll('.comment-marker')){const n=numberFor(marker.dataset.commentId);marker.querySelector('.marker-badge').textContent=String(n);const source=COMMENTS.entries.find(c=>c.id===marker.dataset.commentId);marker.setAttribute('aria-label',`${n}번 코멘트: ${source?.text||''}`);}
  for(const row of root.querySelectorAll('.comment-row')){const n=numberFor(row.dataset.commentId),button=row.querySelector('.comment-number');button.textContent=String(n);button.setAttribute('aria-label',`${n}번 코멘트 강조`);}
 }
 function productScene(scene,label,options={}){
  const panel=node('div','product-scene');panel.style.aspectRatio=`${scene.bounds.width} / ${scene.bounds.height}`;const B=scene.bounds;panel.style.setProperty('--scene-ratio',String(B.width/B.height));
  const items=scene.nodes.filter(n=>n.role==='product'&&!n.duplicate).map(n=>{const p=D.products[n.productId];const usage=options.usageItems?.find(item=>(item.productIds||[item.productId]).includes(p.id));return {photoId:n.photoId,title:(usage?usage.name:p.name)||label,code:(usage?usage.code:p.code)||'품번 확인 필요'};});
  for(const entry of scene.nodes){const photo=sourcePhoto(entry.photoId),f=entry.displayFrame||photo.frame;const box=node('div','scene-node');box.style.left=`${(f.x-B.x)/B.width*100}%`;box.style.top=`${(f.y-B.y)/B.height*100}%`;box.style.width=`${f.width/B.width*100}%`;box.style.height=`${f.height/B.height*100}%`;box.style.zIndex=String(photo.z);
   const product=entry.productId?D.products[entry.productId]:null;const clickable=entry.role==='product'&&!entry.duplicate;const index=items.findIndex(item=>item.photoId===entry.photoId);box.append(photoFigure(entry.photoId,{compact:true,interactive:clickable,comments:false,title:product?.name||label,code:clickable&&!options.hideCodes?product.code||'':undefined,frame:entry.displayFrame,crop:entry.displayCrop,items,index:index<0?0:index}));panel.append(box);
  }return panel;
 }
 function sceneComments(scene){const wrapper=node('div','scene-comments');for(const photoId of [...new Set(scene.nodes.map(n=>n.photoId))]){const list=commentList(photoId);if(list)wrapper.append(list);}return wrapper.childElementCount?wrapper:null;}
 function richDocument(spec,extraClass=''){
  const holder=node('div','rich-document '+extraClass);
  for(const box of spec.blocks||[]){const block=node('section','rich-text-block');
   for(const p of box.paragraphs||[]){const line=node('p','rich-text-line');Object.assign(line.style,{fontSize:(p.fontSize||14)+'px',lineHeight:p.lineRatio?String(p.lineRatio):(p.lineHeight||21)+'px',textAlign:p.align||'center',margin:'0 0 '+(p.spaceAfter||0)+'px',minHeight:(p.lineRatio?(p.fontSize||14)*p.lineRatio:p.lineHeight||21)+'px'});
    for(const run of p.runs||[]){const href=/^(https?:\/\/|mailto:|tel:)/i.test(run.href||'')?run.href:'';const span=node(href?'a':'span','',run.text||'');if(href){span.href=href;span.rel='noopener noreferrer';}if(run.size)span.style.fontSize=run.size+'px';if(run.weight)span.style.fontWeight=String(run.weight);if(/^#[a-f0-9]{3,8}$/i.test(run.color||''))span.style.color=run.color;if(run.italic)span.style.fontStyle='italic';const decoration=[(run.underline===undefined?!!href:run.underline)?'underline':'',run.strike?'line-through':''].filter(Boolean).join(' ');if(decoration)span.style.textDecoration=decoration;line.append(span);}block.append(line);
   }holder.append(block);
  }return holder;
 }
 function nativeKeyNotes(spec){return richDocument({blocks:spec.textboxes||[]},'key-notes-flow');}
 function nativeMNQ(panel,label){
  const scene=node('div','mnq-native-panel mnq-composite');scene.style.aspectRatio=panel.width+' / '+panel.height;
  for(const heading of panel.headings){const title=node('h3','mnq-native-heading',heading.text);Object.assign(title.style,{left:heading.x*100+'%',top:heading.y*100+'%',width:heading.width*100+'%',height:heading.height*100+'%'});scene.append(title);}
  for(const line of panel.lines){const rule=node('div','mnq-native-divider');Object.assign(rule.style,{left:line.x*100+'%',top:line.y*100+'%',width:line.width*100+'%'});scene.append(rule);}
  const items=panel.images.map(it=>({photoId:it.photoId,title:label+' 상품',code:it.code}));panel.images.forEach((item,index)=>{const box=node('div','mnq-native-product'+(item.transparentBackground?' mnq-bottom-product':''));Object.assign(box.style,{left:item.x*100+'%',top:item.y*100+'%',width:item.width*100+'%',height:item.height*100+'%',zIndex:String(item.z)});box.append(photoFigure(item.photoId,{compact:true,comments:false,title:label+' 상품',items,index}));scene.append(box);});
  const codes=node('div','composite-codes');for(const item of panel.labels){const code=node('span','product-code scene-code composite-sku',item.code);code.style.left=item.x*100+'%';code.style.top=item.y*100+'%';codes.append(code);}scene.append(codes);return scene;
 }
 function renderKeyNotes(){const block=contentBlock('key-notes-content',D.keyNotesSearchText||D.keyNotes);if(D.keyNotesHTML){block.append(nativeKeyNotes(D.keyNotesHTML));return block;}if(D.keyNotesImagePhotoId){const p=sourcePhoto(D.keyNotesImagePhotoId),n=p.naturalSize||window.VM_MEDIA_SIZES[p.asset];block.classList.add('key-notes-original');block.append(photoFigure(p.id,{ratio:n.width/n.height,title:'VM 운영 가이드'}));return block;}if(!D.keyNotes.length){block.classList.add('key-notes-empty');return block;}for(const notice of D.keyNotes){const article=node('article','key-note');if(notice.title)article.append(node('h2','subsection-title',notice.title));const copy=textParagraphs(notice.paragraphs||[]);if(copy)article.append(copy);if(notice.inlineImagePhotoId){const p=sourcePhoto(notice.inlineImagePhotoId),image=node('img','key-note-source-line');image.src=p.asset;image.alt=notice.inlineImageAlt||'원본 안내 문구';image.style.maxWidth='100%';image.style.width=p.naturalSize.width+'px';image.style.height='auto';article.append(image);}if(notice.photoIds?.length)article.append(gallery({id:notice.id,photoIds:notice.photoIds,columns:notice.columns||2}));block.append(article);}return block;}
 function renderSchedule(){
  const S=D.schedule,block=contentBlock('schedule-content',S),events=S.events.map(e=>C.effectiveEvent(e,S.holidays)),holiday=new Map(S.holidays.map(h=>[h.date,h.name]));
  const shareNames=C.shareLabels(events,window.VM_SCHEDULE_NOTICES?.shareLabel||'가이드 공유'),board=node('div','schedule-board');
  const months=S.months?.length?S.months:[S.month],monthWeeks=months.map(month=>C.monthRows(month)),weekCount=Math.max(...monthWeeks.map(weeks=>weeks.length));const otherEvents=S.familyDayRule==='third-friday'?[...(S.otherEvents||[]).filter(e=>e.kind!=='family'),...months.map(month=>({date:C.thirdFriday(month),label:'패밀리데이',kind:'family'}))]:S.otherEvents||[];board.style.setProperty('--calendar-week-count',String(weekCount));
  for(let monthIndex=0;monthIndex<months.length;monthIndex++){const month=months[monthIndex],weeks=monthWeeks[monthIndex];while(weeks.length<weekCount)weeks.push(Array(7).fill(null));
   const section=node('section','calendar-month'),head=node('div','calendar-heading');head.append(node('h2','month-title',month.replace('-','.')));section.append(head);
   const table=node('table','calendar');table.setAttribute('aria-label',month+' 일정');const thead=node('thead'),hr=node('tr');['일','월','화','수','목','금','토'].forEach(day=>{const th=node('th','',day);th.scope='col';hr.append(th);});thead.append(hr);table.append(thead);const tbody=node('tbody');
   for(const week of weeks){const tr=node('tr');for(const date of week){const td=node('td');if(date){td.dataset.date=date;const day=node('span','calendar-day',String(Number(date.slice(-2))));td.append(day);if(holiday.has(date)){td.classList.add('holiday');td.append(node('span','calendar-holiday',holiday.get(date)));}
    for(const [type,key,label] of [['share','shareDate',S.shareLabel],['upload','uploadDate',S.uploadLabel]]){const found=events.filter(e=>e[key]===date);if(!found.length)continue;td.classList.add(type+'-day');const current=found.some(e=>e.id===S.currentEventId);if(current)td.classList.add('current-'+type);const text=node('span','calendar-event '+type);if(current){const mark=node('span','event-symbol '+type+'-symbol',type==='share'?'★':'●');mark.setAttribute('aria-label','현재 차수');td.append(mark);}text.append(document.createTextNode(type==='share'?found.map(e=>shareNames[e.id]).join(' / '):label));td.append(text);}
    for(const e of otherEvents)if(e.date===date){if(e.kind==='family')td.classList.add('family-day');td.append(node('span','calendar-other'+(e.kind==='family'?' family':''),e.label));}}else td.className='calendar-blank';tr.append(td);}tbody.append(tr);}table.append(tbody);section.append(table);board.append(section);
  }if(S.footerRichText){if((S.footerRichText.blocks||[]).some(b=>(b.paragraphs||[]).some(p=>(p.runs||[]).some(r=>r.text?.trim()))))board.append(richDocument(S.footerRichText,'schedule-notes'));}else{const footer=window.VM_SCHEDULE_NOTICES?.footerText;if(typeof footer==='string'){board.append(node('div','native-copy schedule-notes schedule-notes-verbatim',footer));}else{const originalNotes=S.notes.filter(text=>typeof text==='string'&&text.trim());const noteLines=originalNotes.length===3&&originalNotes[1].trim().startsWith('(')?[originalNotes[0]+' '+originalNotes[1],originalNotes[2]]:originalNotes;const notes=textParagraphs(noteLines,'native-copy schedule-notes');if(notes)board.append(notes);}}block.append(board);return block;
 }


 function renderPromotion(){
  const P=D.promotion,block=contentBlock('promotion-content',P),grid=node('div','promotion-multi');const pops=Array.isArray(P.pops)?P.pops:(P.photoId?[P]:[]);
  for(const p of pops){if(!p.photoId)continue;const card=node('section','promotion-pop'),original=sourcePhoto(p.photoId),n=original.naturalSize||window.VM_MEDIA_SIZES?.[original.asset];card.append(photoFigure(p.photoId,{title:p.name||'POP',ratio:n?n.width/n.height:undefined,frame:n?{...original.frame,width:n.width,height:n.height}:undefined,crop:n?{l:0,t:0,r:0,b:0}:undefined}));const copy=node('div','native-copy promotion-verbatim');copy.textContent=typeof p.verbatimText==='string'?p.verbatimText:[p.name,p.benefit,p.periodText||(p.startDate&&p.endDate?p.startDate+' ~ '+p.endDate:''),p.eligibleItems,p.operatingNotes,...(p.details||[])].filter(v=>typeof v==='string'&&v).join('\n');card.append(copy);grid.append(card);}block.append(grid);return block;
 }
 function renderKeyItem(){
  const K=D.keyItem,holder=node('div','category-content key-item-collection');
  const intro=textParagraphs(K.comment,'native-copy key-item-comment');if(intro)holder.append(intro);
  const normalize=s=>String(s||'').toUpperCase().replace('CKECK','CHECK').replace(/[^A-Z0-9]/g,'');
  const groupOf=g=>{const explicit=K.groups.find(group=>group.id===g.groupId);if(explicit)return explicit.id;
   const matches=K.groups.filter(group=>normalize(group.name)===normalize(g.label));return matches.length===1?matches[0].id:null;};
  const linked=K.galleries.map(g=>({gallery:g,groupId:groupOf(g)}));
  const example=g=>gallery({...g,label:undefined,columns:Math.max(1,Math.min(3,g.photoIds.length)),fullImages:true});
  for(const group of K.groups){
   const examples=linked.filter(row=>row.groupId===group.id).map(row=>row.gallery);
   if(!group.items.length&&!examples.some(g=>g.photoIds.length))continue;
   const box=contentBlock('key-item-'+group.id,{group,examples});box.classList.add('key-item-paired-group');
   box.append(node('h2','subsection-title',group.name));
   const layout=node('div','key-item-paired-layout'),products=node('div','key-item-paired-products'),displays=node('div','key-item-paired-examples');
   const items=group.items.map(item=>({photoId:item.photoId,title:item.name||group.name,code:item.code}));
   const skuRows=new Map();
   group.items.forEach((item,index)=>{
    const key=item.code||index;if(!skuRows.has(key))skuRows.set(key,[]);skuRows.get(key).push(index);
   });
   for(const indices of skuRows.values()){
    const row=node('div','key-item-sku-row'),images=node('div','key-item-sku-images');
    images.style.setProperty('--sku-count',String(indices.length));
    for(const index of indices){
     const item=group.items[index],p=sourcePhoto(item.photoId),size=p.naturalSize||window.VM_MEDIA_SIZES?.[p.asset]||p.frame;
     const title=item.code?items[index].title+' 품번 '+item.code:items[index].title;
     images.append(photoFigure(item.photoId,{title,items,index,ratio:1.45,
      frame:{...p.frame,width:size.width,height:size.height},crop:{l:0,t:0,r:0,b:0}}));
    }
    const code=group.items[indices[0]].code;
    row.append(images,node('div','product-code'+(!code?' is-missing':''),code||'—'));products.append(row);
   }
   for(const g of examples)if(g.photoIds.length||g.comment)displays.append(example(g));
   if(group.items.length)layout.append(products);if(displays.childElementCount)layout.append(displays);
   if(layout.childElementCount===1)layout.classList.add('key-item-one-sided');
   box.append(layout);holder.append(box);
  }
  for(const {gallery:g,groupId} of linked){
   if(groupId||(!g.photoIds.length&&!g.comment))continue;
   const box=node('section','key-item-paired-group');if(g.label)box.append(node('h2','subsection-title',g.label));
   const displays=node('div','key-item-paired-examples');displays.append(example(g));box.append(displays);holder.append(box);
  }
  return holder;
 }
  function renderVP(){
  const outer=node('div','vp-layout-root');outer.append(node('p','vp-ai-notice','※ 일부 이미지는 AI로 제작되었으며, 실제 매장 연출과 차이가 있을 수 있습니다.'));const holder=node('div','vp-collection');outer.append(holder);
  for(let offset=0;offset<D.vp.length;offset+=2){const tables=D.vp.slice(offset,offset+2),pair=node('div','vp-pair');if(tables.some(t=>t.arrangementName?.trim()))pair.classList.add('has-titles');
   const displayScenes=tables.map(t=>{const scene=t.scene;if(scene.nodes.length!==1)return scene;const n=scene.nodes[0],f=n.displayFrame||sourcePhoto(n.photoId).frame;if(f.rotation)return scene;return {...scene,bounds:{x:f.x,y:f.y,width:f.width,height:f.height}};});const stageRatio=1/Math.max(...displayScenes.map(s=>s.bounds.height/s.bounds.width));for(const table of tables){const card=contentBlock(table.id,table);card.classList.add('vp-table');const header=node('div','table-heading');if(table.arrangementName?.trim())header.append(node('h2','table-label',table.arrangementName));card.append(header);const stage=node('div','vp-scene-stage');stage.style.aspectRatio=String(stageRatio);stage.append(productScene(displayScenes[tables.indexOf(table)],table.arrangementName||'테이블 연출',{hideCodes:true,usageItems:table.usageItems}));card.append(stage);
    const area=node('section','table-products');area.append(node('h3','used-products-title','ITEM'));const list=node('ul','used-products');
    for(const item of table.usageItems||[]){const li=node('li','used-product'),copy=node('div','used-product-copy');const p=sourcePhoto(item.photoId);const button=btn('','used-product-image',()=>openImage([{photoId:item.photoId,title:item.name||'사용 상품',code:item.code||'품번 확인 필요'}],0));button.setAttribute('aria-label',(item.name||item.code||'사용 상품')+' 확대');const image=node('img');image.src=p.asset;image.alt=item.name||item.code||'사용 상품';image.loading='lazy';button.append(image);li.append(button);if(item.name?.trim())copy.append(node('span','used-product-name',item.name));if(item.code?.trim())copy.append(node('span','used-product-code',item.code));else copy.append(node('span','unconfirmed-code','품번 확인 필요'));li.append(copy);list.append(li);}if(list.childElementCount)area.append(list);else area.append(node('p','no-product-info','확인된 상품 정보가 없습니다.'));card.append(area);const comments=sceneComments(table.scene);if(comments)card.append(comments);pair.append(card);
   }holder.append(pair);
  }return outer;
 }

 function fitMNQ(){
  const viewport=window.innerHeight||720,desktop=(window.innerWidth||document.documentElement.clientWidth)>=1000,header=document.querySelector('#site-header').getBoundingClientRect().height,tools=document.querySelector('.guide-tools')?.getBoundingClientRect().height||60;
  for(const frame of root.querySelectorAll('.mnq-fit-frame')){const layout=frame.querySelector('.mnq-layout');const height=Math.max(layout.scrollHeight||0,layout.offsetHeight||layout.getBoundingClientRect().height);const title=frame.parentElement.querySelector('.subsection-title')?.getBoundingClientRect().height||24;const scale=C.mnqScale(height,viewport,header,tools,title,desktop);layout.style.setProperty('--mnq-scale',String(scale));frame.style.height=Math.ceil(height*scale)+'px';}
 }
 const mnqObserver=new ResizeObserver(()=>requestAnimationFrame(fitMNQ));window.addEventListener('resize',()=>requestAnimationFrame(fitMNQ));
 function renderMNQ(){const holder=node('div','category-content');for(const m of D.mnq){const block=contentBlock(m.id,{...m,products:m.groups.flatMap(g=>g.scene.nodes.filter(n=>n.productId).map(n=>D.products[n.productId]))});block.append(node('h2','subsection-title',m.label));const layout=node('div','mnq-layout'),outfits=node('div','mnq-outfits');const outfitItems=m.outfitPhotoIds.map((id,i)=>({photoId:id,title:m.label+' 착장 '+(i+1),code:''}));m.outfitPhotoIds.forEach((id,i)=>outfits.append(photoFigure(id,{title:outfitItems[i].title,items:outfitItems,index:i,ratio:m.outfitAspectRatios?.[i]||sourcePhoto(id).frame.width/sourcePhoto(id).frame.height})));layout.append(outfits);const groups=node('div','mnq-products');if(m.nativePanel){groups.append(nativeMNQ(m.nativePanel,m.label));const notes=node('div','mnq-product-comments');for(const it of m.nativePanel.images){const list=commentList(it.photoId);if(list)notes.append(list);}if(notes.childElementCount)groups.append(notes);}else if(m.composite){const p=sourcePhoto(m.composite.photoId),items=[{photoId:p.id,title:m.label+' 상품',code:m.composite.codeLabels.map(it=>it.code).join(' · ')}],figure=photoFigure(p.id,{ratio:p.frame.width/p.frame.height,title:m.label+' 상품',items,index:0});figure.classList.add('mnq-composite');const media=figure.querySelector('.photo-media'),overlay=node('div','composite-codes');for(const item of m.composite.codeLabels){const code=node('span','product-code scene-code composite-sku',item.code);code.style.left=(item.x*100)+'%';code.style.top=(item.y*100)+'%';overlay.append(code);}media.append(overlay);groups.append(figure);}else for(const group of m.groups){const area=node('section','mnq-product-group');area.append(node('h3','product-area-title',group.label),productScene(group.scene,group.label));for(const code of group.extraCodes||[])area.append(node('p','product-code unlinked-source-code',code.code));const comments=sceneComments(group.scene);if(comments)area.append(comments);groups.append(area);}layout.append(groups);const frame=node('div','mnq-fit-frame');frame.append(layout);block.append(frame);mnqObserver.observe(layout);holder.append(block);}return holder;}
 function removeLegacyAINotice(value){const legacy='AI로 제작된 이미지로, 실제 상품과 디테일 차이가 있을 수 있습니다.';if(Array.isArray(value))return value.map(removeLegacyAINotice).filter(Boolean);if(typeof value!=='string')return value;return value.split('\n').filter(line=>line.trim()!==legacy).join('\n');}
 function renderCategory(id){photoObserver.disconnect();markerObserver.disconnect();mnqObserver.disconnect();const title=D.categories.find(c=>c.id===id);document.querySelector('#category-title').textContent=title.label;root.dataset.category=id;root.dataset.edition=D.edition.id;root.replaceChildren();if(['mnq','acc'].includes(id))root.append(node('p','category-ai-notice','※ 일부 이미지는 AI로 제작되었으며, 실제 매장 연출과 차이가 있을 수 있습니다.'));
  if(id==='key-notes')root.append(renderKeyNotes());else if(id==='schedule')root.append(renderSchedule());else if(id==='promotion')root.append(renderPromotion());else if(id==='key-item')root.append(renderKeyItem());else if(id==='panorama')root.append(gallery({id:'panorama-content',...D.panorama}));else if(id==='vp')root.append(renderVP());else if(id==='mnq')root.append(renderMNQ());else for(const spec of D.galleries[id]||[])if(spec.photoIds.length)root.append(gallery({...spec,comment:id==='acc'?removeLegacyAINotice(spec.comment):spec.comment,autoLayout:true}));
  renumberComments();if(id==='mnq')requestAnimationFrame(fitMNQ);nav.querySelectorAll('a').forEach(a=>a.setAttribute('aria-current',String(a.dataset.category===id)));filterSearch();
 }
 function filterSearch(){const query=search.value.trim().toLocaleLowerCase();let count=0;root.querySelectorAll('.content-block').forEach(block=>{block.hidden=!!query&&!block.dataset.search.includes(query);if(!block.hidden)count++;});document.querySelector('#empty-state').hidden=!query||count>0;}
 function selectCategory(id,push=true){if(!D.categories.some(c=>c.id===id))id='key-notes';if(push&&id!==category){const url=new URL(location.href);url.searchParams.set('category',id);url.searchParams.set('edition',D.edition.id);url.hash='';history.pushState({category:id,edition:D.edition.id},'',url);}if(dialog.open)dialog.close();category=id;search.value='';renderCategory(id);window.scrollTo({top:0,left:0,behavior:'auto'});}
 // Shared, read-only image viewer. Background tables never call this function.
 const dialog=document.querySelector('#image-dialog'),stage=document.querySelector('#image-stage'),image=document.querySelector('#dialog-image'),wrap=stage.querySelector('.zoom-image-wrap');let imageItems=[],imageIndex=0,zoom=1,focusReturn=null;
 function fitImage(){if(!dialog.open||!image.naturalWidth)return;const p=sourcePhoto(imageItems[imageIndex].photoId),f=p.frame,angle=(f.rotation||0)*Math.PI/180;const w=Math.abs(image.naturalWidth*Math.cos(angle))+Math.abs(image.naturalHeight*Math.sin(angle)),h=Math.abs(image.naturalHeight*Math.cos(angle))+Math.abs(image.naturalWidth*Math.sin(angle));const fit=Math.min((stage.clientWidth-36)/w,(stage.clientHeight-36)/h,1);wrap.style.width=Math.max(1,w*fit*zoom)+'px';wrap.style.height=Math.max(1,h*fit*zoom)+'px';image.style.width=Math.max(1,image.naturalWidth*fit*zoom)+'px';image.style.height='auto';image.style.transform=`translate(-50%,-50%) rotate(${f.rotation||0}deg) scale(${f.flipH?-1:1},${f.flipV?-1:1})`;document.querySelector('#zoom-reset').textContent=zoom===1?'화면 맞춤':Math.round(zoom*100)+'%';document.querySelector('#zoom-out').disabled=zoom<=1;document.querySelector('#zoom-in').disabled=zoom>=4;}
 function showImage(){const item=imageItems[imageIndex],p=sourcePhoto(item.photoId);zoom=1;image.removeAttribute('style');image.src=p.asset;image.alt=item.title||p.alt;document.querySelector('#dialog-title').textContent=item.title||'사진';const code=document.querySelector('#dialog-product-code');code.textContent=item.code||'';code.hidden=!item.code;document.querySelector('#image-counter').textContent=`${imageIndex+1} / ${imageItems.length}`;document.querySelector('#image-prev').disabled=document.querySelector('#image-next').disabled=imageItems.length<2;stage.scrollTop=stage.scrollLeft=0;requestAnimationFrame(fitImage);}
 function openImage(items,index){focusReturn=document.activeElement;imageItems=items;imageIndex=index;dialog.showModal();document.body.style.overflow='hidden';showImage();document.querySelector('#dialog-close').focus();}
 dialog.addEventListener('close',()=>{document.body.style.overflow='';if(focusReturn?.isConnected)focusReturn.focus({preventScroll:true});});document.querySelector('#dialog-close').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
 const next=delta=>{imageIndex=(imageIndex+delta+imageItems.length)%imageItems.length;showImage();};document.querySelector('#image-prev').addEventListener('click',()=>next(-1));document.querySelector('#image-next').addEventListener('click',()=>next(1));dialog.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'&&imageItems.length>1){e.preventDefault();next(-1);}if(e.key==='ArrowRight'&&imageItems.length>1){e.preventDefault();next(1);}});
 document.querySelector('#zoom-in').addEventListener('click',()=>{zoom=Math.min(4,zoom+.5);fitImage();});document.querySelector('#zoom-out').addEventListener('click',()=>{zoom=Math.max(1,zoom-.5);fitImage();});document.querySelector('#zoom-reset').addEventListener('click',()=>{zoom=1;fitImage();stage.scrollTop=stage.scrollLeft=0;});image.addEventListener('load',fitImage);image.addEventListener('dblclick',()=>{zoom=zoom===1?2:1;fitImage();});window.addEventListener('resize',fitImage);
 // Preserve immediate category screens. Edition links load their own immutable data folder.
 const catalog=window.VM_GUIDE_CATALOG;
 const guideURL=(editionId,categoryId)=>{const url=new URL(location.href);url.searchParams.set('edition',editionId);url.searchParams.set('category',categoryId);url.hash='';return url;};
 const seasonSelect=document.querySelector('#season-select'),editionTabs=document.querySelector('#edition-tabs'),entries=C.availableEditions(catalog);
 const seasons=[...new Set([...entries].reverse().map(e=>e.season))];for(const season of seasons){const option=node('option','',season);option.value=season;seasonSelect.append(option);}seasonSelect.value=D.edition.season;
 for(const edition of entries.filter(e=>e.season===D.edition.season)){const link=node('a','edition-tab',edition.tabLabel);link.href=String(guideURL(edition.id,C.categoryFromURL(location.href,D.categories)));link.dataset.edition=edition.id;link.setAttribute('aria-current',edition.id===D.edition.id?'page':'false');editionTabs.append(link);}
 seasonSelect.addEventListener('change',()=>{const edition=C.latestEdition(catalog,seasonSelect.value);location.assign(String(guideURL(edition.id,category||'key-notes')));});
 for(const c of D.categories){const a=node('a','category-link',c.label);a.href=String(guideURL(D.edition.id,c.id));a.dataset.category=c.id;a.addEventListener('click',e=>{if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();selectCategory(c.id,true);for(const tab of editionTabs.querySelectorAll('a'))tab.href=String(guideURL(tab.dataset.edition,c.id));});nav.append(a);}
 const brand=document.querySelector('.brand');brand.href=String(guideURL(D.edition.id,'key-notes'));brand.addEventListener('click',e=>{if(e.button===0&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){e.preventDefault();selectCategory('key-notes',true);for(const tab of editionTabs.querySelectorAll('a'))tab.href=String(guideURL(tab.dataset.edition,'key-notes'));}});search.addEventListener('input',filterSearch);history.scrollRestoration='manual';
 const restoreRoute=()=>{if(C.editionFromURL(location.href,catalog).id!==D.edition.id){location.reload();return;}selectCategory(C.categoryFromURL(location.href,D.categories),false);for(const tab of editionTabs.querySelectorAll('a'))tab.href=String(guideURL(tab.dataset.edition,category));};window.addEventListener('popstate',restoreRoute);window.addEventListener('hashchange',restoreRoute);
 new ResizeObserver(entries=>{document.documentElement.style.setProperty('--header-height',Math.ceil(entries[0].target.getBoundingClientRect().height)+'px');if(category==='mnq')requestAnimationFrame(fitMNQ);}).observe(document.querySelector('#site-header'));
 const initial=C.categoryFromURL(location.href,D.categories,window.VM_GUIDE_CONFIG?.defaultCategory||'key-notes'),normalized=guideURL(D.edition.id,initial);history.replaceState({category:initial,edition:D.edition.id},'',normalized);selectCategory(initial,false);
})();
