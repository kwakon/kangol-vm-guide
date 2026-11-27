(()=>{'use strict';const data=window.VM_VMD_CONTACT,D=window.VM_WEB_CONTENT;if(!data||!D)return;
 D.categories=[...D.categories.filter(c=>c.id!=='key-notes'),{id:'key-notes',label:'VMD CONTACT'}];
 window.VM_GUIDE_CONFIG={...window.VM_GUIDE_CONFIG,defaultCategory:'schedule'};
 D.keyNotesHTML=data.keyNotesHTML;D.keyNotesSearchText=data.keyNotesSearchText;
 const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 function richDocument(spec,extraClass=''){
  const holder=node('div','rich-document '+extraClass);
  for(const box of spec.blocks||[]){const block=node('section','rich-text-block');
   for(const p of box.paragraphs||[]){const line=node('p','rich-text-line');Object.assign(line.style,{fontSize:(p.fontSize||14)+'px',lineHeight:p.lineRatio?String(p.lineRatio):(p.lineHeight||21)+'px',textAlign:p.align||'center',margin:'0 0 '+(p.spaceAfter||0)+'px',minHeight:(p.lineRatio?(p.fontSize||14)*p.lineRatio:p.lineHeight||21)+'px'});
    for(const run of p.runs||[]){const href=/^(https?:\/\/|mailto:|tel:)/i.test(run.href||'')?run.href:'';const span=node(href?'a':'span','',run.text||'');if(href){span.href=href;span.rel='noopener noreferrer';}if(run.size)span.style.fontSize=run.size+'px';if(run.weight)span.style.fontWeight=String(run.weight);if(/^#[a-f0-9]{3,8}$/i.test(run.color||''))span.style.color=run.color;if(run.italic)span.style.fontStyle='italic';const decoration=[(run.underline===undefined?!!href:run.underline)?'underline':'',run.strike?'line-through':''].filter(Boolean).join(' ');if(decoration)span.style.textDecoration=decoration;line.append(span);}block.append(line);
   }holder.append(block);
  }return holder;
 }

 const root=document.querySelector('#guide');function mount(){if(root.dataset.category!=='key-notes')return;if(root.querySelector('.vmd-contact-page'))return;const page=richDocument({blocks:data.keyNotesHTML.textboxes||[]},'key-notes-flow vmd-contact-page');root.replaceChildren(page);}
 new MutationObserver(mount).observe(root,{attributes:true,attributeFilter:['data-category'],childList:true});mount();})();
