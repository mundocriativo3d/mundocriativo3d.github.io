'use strict';
const {products,categories}=window.CATALOGO;
const $=id=>document.getElementById(id);
const search=$('search'),category=$('category'),grid=$('products'),dialog=$('product-dialog');
let limit=12,lastFocus=null;
const normalize=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const whatsapp=p=>'https://wa.me/5599981019195?text='+encodeURIComponent(`Olá! Gostaria de um orçamento para ${p.name} (código ${p.id}).\nQuantidade: \nPersonalização desejada: \nCidade: `);
function el(tag,className,text){const e=document.createElement(tag);if(className)e.className=className;if(text)e.textContent=text;return e;}
function media(p){
 const frame=el('div','product-media'),crop=el('div','crop-window');
 const [l,t,r,b]=p.crop,cw=r-l,ch=b-t,ratio=p.ratio*cw/ch;
 crop.style.width=Math.min(100,ratio/(4/3)*100)+'%';crop.style.height=Math.min(100,(4/3)/ratio*100)+'%';
 const image=el('img');image.src=p.image;image.alt=p.name;image.loading='lazy';image.decoding='async';
 Object.assign(image.style,{width:100/cw+'%',height:100/ch+'%',left:-l/cw*100+'%',top:-t/ch*100+'%'});
 crop.append(image);frame.append(crop);return frame;
}
function orderLink(p){const a=el('a','button primary','Pedir orçamento');a.href=whatsapp(p);a.target='_blank';a.rel='noopener';a.setAttribute('aria-label','Pedir orçamento: '+p.name);return a;}
function card(p){
 const article=el('article','product-card');const imageButton=el('button','image-button');imageButton.type='button';imageButton.setAttribute('aria-label','Ver detalhes de '+p.name);imageButton.append(media(p));imageButton.addEventListener('click',()=>openProduct(p));article.append(imageButton);
 const info=el('div','product-info');info.append(el('p','product-category',p.category),el('h3','',p.name),el('p','product-description',p.description));
 const custom=el('p','product-customization');custom.append(el('strong','','Personalize: '),document.createTextNode(p.customization));info.append(custom);
 const actions=el('div','product-actions');const detail=el('button','details-button','Detalhes');detail.type='button';detail.setAttribute('aria-label','Ver detalhes de '+p.name);detail.addEventListener('click',()=>openProduct(p));actions.append(orderLink(p),detail);info.append(actions,el('p','price-note','Valores sob consulta'));article.append(info);return article;
}
function render(){
 const term=normalize(search.value.trim());const result=products.filter(p=>(!category.value||p.category===category.value)&&normalize([p.name,p.description,p.customization,p.category,p.id].join(' ')).includes(term));
 grid.replaceChildren(...result.slice(0,limit).map(card));$('empty').hidden=result.length!==0;$('load-more').hidden=result.length<=limit;
 $('result-count').textContent=result.length?`${Math.min(limit,result.length)} de ${result.length} ${result.length===1?'opção':'opções'}${category.value?' em '+category.value:''}`:'Nenhum produto encontrado';
 document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===category.value)));
}
function openProduct(p){
 lastFocus=document.activeElement;const layout=el('div','dialog-layout'),copy=el('div','dialog-copy');layout.append(media(p));copy.append(el('p','product-category',p.category+' • '+p.id));const title=el('h2','',p.name);title.id='dialog-title';copy.append(title,el('p','',p.description));
 const customization=el('p');customization.append(el('strong','','Personalize: '),document.createTextNode(p.customization));copy.append(customization,el('p','','Valores, medidas e prazo confirmados no orçamento.'),orderLink(p));layout.append(copy);$('dialog-content').replaceChildren(layout);dialog.showModal();document.body.classList.add('dialog-open');
}
dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();}});
dialog.addEventListener('close',()=>{document.body.classList.remove('dialog-open');lastFocus?.focus();});
for(const name of categories){const option=el('option','',name);option.value=name;category.append(option);}
search.addEventListener('input',()=>{limit=12;render();});category.addEventListener('change',()=>{limit=12;render();});
document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category.value=b.dataset.filter;limit=12;render();}));
$('reset').addEventListener('click',()=>{search.value='';category.value='';limit=12;render();search.focus();});
$('load-more').addEventListener('click',()=>{const old=limit;limit+=12;render();const next=grid.children[old]?.querySelector('button');next?.focus({preventScroll:true});});
$('year').textContent=new Date().getFullYear();render();
