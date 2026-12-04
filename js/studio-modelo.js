(function modelBridge(){
 const studioFamilies=Object.assign({sans:'Arial,sans-serif',serif:'Georgia,serif',mono:'monospace'},{"instrument":"'Studio Instrument Sans',sans-serif","inter":"'Studio Inter',sans-serif","dm":"'Studio DM Sans',sans-serif","manrope":"'Studio Manrope',sans-serif","archivo":"'Studio Archivo',sans-serif","outfit":"'Studio Outfit',sans-serif","space":"'Studio Space Grotesk',sans-serif","oswald":"'Studio Oswald',sans-serif","playfair":"'Studio Playfair Display',serif","fraunces":"'Studio Fraunces',serif","cormorant":"'Studio Cormorant Garamond',serif","italiana":"'Studio Italiana',serif"});
 if(!document.querySelector('[data-studio-bundled-fonts]')){const fontSheet=document.createElement('link');fontSheet.rel='stylesheet';fontSheet.href='css/studio-fontes.css';document.head.append(fontSheet)}
 function safeTarget(value){if(typeof value!=='string'||value.length>2048)return '';if(/^#[a-zA-Z0-9_-]{1,80}$/.test(value))return value;try{const u=new URL(value);if(['https:','http:','mailto:','tel:'].includes(u.protocol)&&!u.username&&!u.password)return u.href}catch{}return ''}
 const nodes=[...document.querySelectorAll("h1,h2,h3,p,nav a,footer small,footer strong,.hero a,.hero button")].filter(el=>el.textContent.trim());
 const more=[...document.querySelectorAll('header nav button,footer a,footer li,footer address,section a[class*=btn],main button[class*=cta]')].filter(el=>el.textContent.trim()&&!nodes.includes(el)&&!el.querySelector('input,button,a,img,svg'));nodes.push(...more);const byId=new Map(nodes.map((el,i)=>["t"+i,el]));
 const beforeEdit=new Map();
 const focusState=new Map(nodes.map(el=>[el,el.getAttribute('tabindex')]));
 const photo=document.querySelector(".hero img, [class*='hero'] img, main img, section img");
 const brand=document.querySelector("header .brand,header .logo,header [class*='logo'],header .wordmark,header a");
 const imageOld=photo?.getAttribute("src"), brandOld=brand?[...brand.childNodes]:[];
 const sections=[...document.querySelectorAll('section')].filter(el=>!el.parentElement.closest('section'));
 const positions=sections.map(el=>{let p=document.createComment('ordem');el.before(p);return p});
 const originalSrcset=photo?.getAttribute('srcset');
 const style=document.createElement('style');document.head.append(style);
 let editing=false,state={};
 function notify(obj){parent.postMessage({...obj,ref:document.body.dataset.project},'*')}
 function renderExtras(p){
 let existing=document.querySelectorAll('[data-studio-added]');existing.forEach(x=>x.remove());
 const host=document.querySelector('main')||document.body,nav=document.querySelector('header nav, nav'),footer=document.querySelector('footer');
 function add(el,parent){el.dataset.studioAdded='';if(parent)parent.append(el);else if(footer&&footer.parentNode===host)footer.before(el);else host.append(el);return el}
 function createPanel(title,body){const sec=document.createElement('section');sec.style.cssText='padding:clamp(28px,7vw,84px) max(6vw,24px);border-top:1px solid currentColor';let h=document.createElement('h2');h.textContent=title;let para=document.createElement('p');para.textContent=body;sec.append(h,para);return sec}
 for(const item of p.content||[]){if(item.kind==='section'){add(createPanel(item.title,item.body));continue}let dialog=document.createElement('dialog');dialog.style.cssText='width:min(850px,92vw);max-height:85vh;background:Canvas;color:CanvasText;border:1px solid;padding:20px';let close=document.createElement('button');close.textContent='Voltar';close.onclick=()=>dialog.close();dialog.append(close,createPanel(item.title,item.body));add(dialog);let link=document.createElement('button');link.textContent=item.title;link.style.cssText='font:inherit;color:inherit;background:transparent;border:0;cursor:pointer';link.onclick=()=>dialog.showModal();add(link,nav||document.querySelector('header')||host)}
 const native=(function embeddedSolutions(p,host,add){
 let type=document.body.dataset.project;let allowed=new Set(p.solutions.map(x=>x.id)),native=new Set();
 const make=(tag,txt)=>{let a=document.createElement(tag);a.textContent=txt;return a};
 const appendPanel=(title,target)=>{let panel=make('section','');panel.dataset.studioAdded='';panel.style.cssText='padding:clamp(18px,4vw,40px);margin:20px auto;max-width:980px;border:1px solid currentColor;border-radius:8px';panel.append(make('small','Demonstração · dados fictícios'),make('h2',title));if(target)target.after(panel);else add(panel);return panel};
 const action=(txt,fn)=>{let b=make('button',txt);b.type='button';b.style.cssText='font:inherit;padding:10px 14px;margin:5px;border:1px solid currentColor;cursor:pointer';b.onclick=fn;return b};
 let booking=p.solutions.find(o=>['booking','ownbooking','reservation'].includes(o.id));if(booking){native.add(booking.id);let hotel=type==='vista-hotel',clinic=type==='clinica',anchor=hotel?document.querySelector('#hotel-form'):clinic?document.querySelector('#jornada'):null;let sec=appendPanel(hotel?'Solicitar uma estadia':clinic?'Escolher um atendimento':'Consultar horários',anchor);let fields=make('div','');fields.style.cssText='display:flex;flex-wrap:wrap;align-items:end;gap:10px';let day=document.createElement('input');day.type='date';let now=new Date();day.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);let l=make('label',hotel?'Data de chegada':'Data desejada');l.append(day);let times=make('select','');for(let t of hotel?['Uma noite','Duas noites','Três noites']:['09h00','11h30','14h00','16h30'])times.add(new Option(t,t));let tl=make('label',hotel?'Duração':'Horário');tl.append(times);let result=make('p','');result.setAttribute('aria-live','polite');fields.append(l,tl,action('Simular solicitação',()=>{result.textContent=day.value>=day.min?'Solicitação fictícia registrada para '+day.value.split('-').reverse().join('/')+' · '+times.value+'.':'Escolha uma data a partir de hoje.'}));sec.append(fields,result)}
 if(p.checkout){let sec=appendPanel('Sacola demonstrativa'),counts=[0,0];const catalog=window.USBRINCommerce?.stock?.filter(p=>p.store===document.body.dataset.shop).slice(0,2);let items=catalog?.length===2?catalog.map(p=>p.name):['Produto A','Produto B'],prices=catalog?.length===2?catalog.map(p=>p.price/100):[60,90],list=make('div',''),status=make('p','');status.setAttribute('aria-live','polite');function draw(){list.replaceChildren();items.forEach((n,i)=>{let line=make('div',n+' · R$ '+prices[i]+' · '+counts[i]+' un.');line.append(action('Adicionar',()=>{counts[i]++;draw()}),action('Remover',()=>{counts[i]=Math.max(0,counts[i]-1);draw()}));list.append(line)});status.textContent='Total ilustrativo · R$ '+(counts.reduce((total,n,i)=>total+n*prices[i],0))}draw();sec.append(list,status,action('Simular conclusão',()=>{if(!counts.some(Boolean))return;counts.fill(0);draw();status.textContent='Pedido fictício concluído. Nenhum pagamento realizado.'}))}
 return native
})(p,host,add);if(p.solutions?.some(o=>!native.has(o.id))){let sec=createPanel('Serviços online','Experimente os recursos selecionados com dados de demonstração.');for(const o of p.solutions.filter(o=>!native.has(o.id))){let b=document.createElement('button');b.textContent=o.n;b.onclick=()=>parent.postMessage({kind:'trial',id:o.id},'*');sec.append(b)}add(sec)}
}
function visualDocument(input, withImages = true) {
 const doc = {version:1, nodes:{}, blocks:[], order:[]};
 const id = value => typeof value==='string' && /^(?:n\d{1,5}|b[0-9a-f-]{36})$/.test(value);
 const limits = {size:[8,144],space:[0,100],weight:[100,900],margin:[0,100],radius:[0,100],border:[0,12],width:[10,100],line:[80,240]};
 function styles(value) {
  const out={};
  for(const key of ['color','background']) if(/^#[a-f0-9]{6}$/i.test(value?.[key])) out[key]=value[key];
  for(const [key,[min,max]] of Object.entries(limits)) if(Number.isInteger(value?.[key])&&value[key]>=min&&value[key]<=max) out[key]=value[key];
  if(value?.visibility==='hidden')out.visibility='hidden';if(['contain','cover'].includes(value?.fit))out.fit=value.fit;
  if(['left','center','right'].includes(value?.align)) out.align=value.align;
  if(Object.hasOwn(studioFamilies,value?.font)) out.font=value.font;
  return out;
 }
 for(const [key,value] of Object.entries(input?.nodes||{}).slice(0,500)) {
  if(!id(key)||!value)continue;
  const record={base:styles(value.base),mobile:styles(value.mobile)};
  if(value.hidden===true) record.hidden=true;
  if(typeof value.text==='string')record.text=value.text.slice(0,600);
  if(withImages&&typeof value.image==='string'&&value.image.length<=1200000&&/^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(value.image))record.image=value.image;
  if(safeTarget(value.target))record.target=safeTarget(value.target);if(typeof value.alt==='string')record.alt=value.alt.slice(0,200);
  if(typeof value.label==='string')record.label=value.label.slice(0,80);
  doc.nodes[key]=record;
 }
 const seen=new Set();
 for(const b of (Array.isArray(input?.blocks)?input.blocks:[]).slice(0,40)){
  if(!id(b?.id)||b.id[0]!=='b'||seen.has(b.id)||!/^n\d{1,5}$/.test(b.anchor)||!['h3','p','hr','blockquote','ul','article','figure','gallery','contact','service','institution','video','cta'].includes(b.tag))continue;
  seen.add(b.id);doc.blocks.push({id:b.id,anchor:b.anchor,tag:b.tag,text:String(b.text||'').slice(0,600)});
 }
 doc.order=[...new Set((Array.isArray(input?.order)?input.order:[]).filter(x=>typeof x==='string'&&/^n\d{1,5}$/.test(x)).slice(0,500))];
 return doc;
}
const visualNodes = new Map();
const visualBase = new Map();
const vSheet=document.createElement('style'); document.head.append(vSheet);
const tags={svg:'Ícone',FORM:'Formulário',VIDEO:'Vídeo',FIGURE:'Galeria',H1:'Título',H2:'Título',H3:'Subtítulo',P:'Parágrafo',IMG:'Fotografia',NAV:'Menu',A:'Link',BUTTON:'Botão',HEADER:'Cabeçalho',FOOTER:'Rodapé',SECTION:'Seção',ADDRESS:'Endereço',SMALL:'Legenda'};
for(const [i,el] of [...document.querySelectorAll('header,nav,footer,section,h1,h2,h3,p,img,nav a,footer a,main a,button,footer small,footer address')].entries()){
 if(el.closest('script,dialog')||el.hasAttribute('data-studio-added'))continue;
 const id='n'+i;el.dataset.visual=id;visualNodes.set(id,el);
 if(el.tagName==='IMG')visualBase.set(id,{src:el.getAttribute('src'),srcset:el.getAttribute('srcset'),alt:el.getAttribute('alt'),sources:[...(el.closest('picture')?.querySelectorAll('source')||[])].map(n=>({n,srcset:n.getAttribute('srcset')}))});
}
const originalLinks=new Map();for(const [id,node] of visualNodes)if(node.tagName==='A')originalLinks.set(id,node.getAttribute('href'));
let extraId=20000;for(const node of document.querySelectorAll('video,svg,form,[class*=gallery]')){if(node.dataset.visual||node.closest('dialog'))continue;const id='n'+(++extraId);node.dataset.visual=id;visualNodes.set(id,node)}
const groups=new Map(), marks=new Map(), originalText=new Map();
for(const [id,node] of visualNodes){
 if(!/^(H[123]|P)$/.test(node.tagName)||node.closest('header,footer,nav,button,a,form,dialog'))continue;
 const host=node.parentElement;if(!groups.has(host))groups.set(host,[]);groups.get(host).push(id);
}
let previousDoc='',dynamic=[],overridden=new Set();
function visualInfo(id){
 const el=visualNodes.get(id);if(!el)return null;
 const editable=!el.querySelector('button,input,img,svg,select')&&['H1','H2','H3','P','A','BUTTON','SMALL','ADDRESS'].includes(el.tagName);
 const anchor=el.closest('p,h1,h2,h3')===el && !el.closest('nav,header,footer,button,a,form,dialog');
 return {alt:el.tagName==='IMG'?el.getAttribute('alt')||'':'',href:el.tagName==='A'?el.getAttribute('href')||'':'',targets:el.tagName==='A'?sections.filter(n=>/^[a-zA-Z0-9_-]{1,80}$/.test(n.id)).map(n=>['#'+n.id,n.querySelector('h2,h1')?.textContent.slice(0,65)||n.id]):[],hasVideo:!!document.querySelector('video'),id,tag:el.tagName,label:tags[el.tagName]||'Elemento',text:id[0]==='b'?(state.visual?.nodes?.[id]?.text??state.visual?.blocks?.find(b=>b.id===id)?.text??''):editable?el.textContent.trim().slice(0,600):'',slot:el.dataset.slot||'',editable:editable||(id[0]==='b'&&!['hr','video'].includes(el.dataset.component)),anchor,peers:groups.get(el.parentElement)||[],block:id[0]==='b'};
}
function visualRender(p){
 const doc=visualDocument(p.visual),key=JSON.stringify(doc);
 if(previousDoc!==key){
  for(const el of dynamic){visualNodes.delete(el.dataset.visual);el.remove()}dynamic=[];
  for(const ids of groups.values()){
   if(ids.length<2||(!doc.order.some(x=>ids.includes(x))&&!marks.has(ids[0])))continue;
   for(const id of ids)if(!marks.has(id)){let m=document.createComment('elemento editorial');visualNodes.get(id).before(m);marks.set(id,m)}
   const order=[...doc.order.filter(id=>ids.includes(id)),...ids.filter(id=>!doc.order.includes(id))];
   order.forEach((id,i)=>{const mark=marks.get(ids[i]),n=visualNodes.get(id);if(mark.nextSibling!==n)mark.after(n)})
  }
  const tails=new Map();for(const b of doc.blocks){let anchor=visualNodes.get(b.anchor);if(!anchor||!visualInfo(b.anchor).anchor)continue;
   const kinds={gallery:'figure',contact:'aside',service:'article',institution:'aside',video:'figure',cta:'a'},el=document.createElement(kinds[b.tag]||b.tag);
   const label=doc.nodes[b.id]?.text??b.text;
   if(b.tag==='ul'){for(const line of label.split('\n')){const li=document.createElement('li');li.textContent=line;el.append(li)}}
   else if(['figure','gallery'].includes(b.tag)){const photos=[...document.querySelectorAll('main img,section img')].filter(im=>!im.closest('[data-visual^="b"]')).slice(0,b.tag==='figure'?1:3);for(const im of photos){const copy=new Image();copy.alt=im.alt||'Imagem da referência';copy.src=im.currentSrc||im.src;copy.style.width=b.tag==='figure'?'100%':'31%';el.append(copy)}const caption=document.createElement('figcaption');caption.textContent=label;el.append(caption)}
   else if(b.tag==='video'){const v=document.querySelector('video')?.cloneNode(true);if(v){v.removeAttribute('autoplay');v.controls=true;el.append(v)}}
   else if(b.tag==='cta'){let target=sections.find(sec=>sec.id&&sec!==anchor.closest('section'));if(target)el.href='#'+encodeURIComponent(target.id);el.textContent=label}
   else if(b.tag!=='hr'){el.textContent=label;if(!['h3','p'].includes(b.tag)){el.style.padding='1em';el.style.borderInlineStart='2px solid currentColor'}}
   el.dataset.component=b.tag;el.dataset.visual=b.id;(tails.get(b.anchor)||anchor).after(el);tails.set(b.anchor,el);dynamic.push(el);visualNodes.set(b.id,el)}
  previousDoc=key;
 }
 for(const [id,original] of originalLinks){let node=visualNodes.get(id),target=doc.nodes[id]?.target;if(target&&(!target.startsWith('#')||document.getElementById(target.slice(1))))node.setAttribute('href',target);else if(original!==null)node.setAttribute('href',original);else node.removeAttribute('href')}
 let rules='';const families=studioFamilies;
 function css(id,v){let declarations=[];for(const [k,prop] of Object.entries({color:'color',background:'background-color',align:'text-align',font:'font-family',space:'padding-block',size:'font-size',weight:'font-weight',line:'line-height',margin:'margin-block',width:'width',border:'border',radius:'border-radius',fit:'object-fit',visibility:'display'}))if(v[k]!==undefined){
  const val=k==='font'?families[v[k]]:['space','size','margin','radius'].includes(k)?v[k]+'px':k==='border'?v[k]+'px solid currentColor':['width','line'].includes(k)?v[k]+'%':k==='visibility'?'none':v[k];declarations.push(prop+':'+val+'!important')}
  return declarations.length?'[data-visual="'+id+'"]{'+declarations.join(';')+'}':''}
 for(const id of [...overridden]){if(doc.nodes[id]?.image)continue;const el=visualNodes.get(id),old=visualBase.get(id);if(el&&old){for(const k of ['src','srcset'])if(old[k]===null)el.removeAttribute(k);else el.setAttribute(k,old[k]);for(const src of old.sources||[])if(src.srcset!==null)src.n.setAttribute('srcset',src.srcset);if(el===photo&&p.hero){el.removeAttribute('srcset');el.src=p.hero}}overridden.delete(id)}
 for(const [id,children] of originalText){if(typeof doc.nodes[id]?.text!=='string'){visualNodes.get(id).replaceChildren(...children);originalText.delete(id)}}
 for(const [id,n] of Object.entries(doc.nodes)){const el=visualNodes.get(id);if(!el)continue;
  rules+=css(id,n.base)+'@media(max-width:740px){'+css(id,n.mobile)+'}';if(n.hidden)rules+='[data-visual="'+id+'"]{display:none!important}';
  if(typeof n.text==='string'&&id[0]!=='b'&&visualInfo(id).editable){if(id[0]!=='b'&&!originalText.has(id))originalText.set(id,[...el.childNodes]);if(el.textContent!==n.text)el.textContent=n.text}
  if(n.image&&el.tagName==='IMG'){el.removeAttribute('srcset');for(const source of visualBase.get(id)?.sources||[])source.n.removeAttribute('srcset');if(el.getAttribute('src')!==n.image)el.src=n.image;overridden.add(id)}
 }
 for(const [id,old] of visualBase){const el=visualNodes.get(id),alt=doc.nodes[id]?.alt;if(typeof alt==='string')el.setAttribute('alt',alt);else if(old.alt===null)el.removeAttribute('alt');else el.setAttribute('alt',old.alt)}
 vSheet.textContent=rules+(p.edit?'[data-picked],[data-visual]:hover{outline:1px dashed #bc99ed;outline-offset:2px}':'');
}
window.addEventListener('message',e=>{if(e.source!==parent||e.data?.ref!==document.body.dataset.project)return;
 if(e.data.kind==='list-layers')notify({kind:'layers',items:[...visualNodes.keys()].map(visualInfo)});
 if(e.data.kind==='select-layer'&&editing){let item=visualInfo(e.data.id);if(item){visualNodes.get(item.id).scrollIntoView({block:'center'});notify({kind:'inspector',item})}}
});

function apply(p){
 const previous=state;state=p;editing=!!p.edit;
 for(const [id,el] of byId){const value=p.texts?.[id];if(typeof value==='string'&&value.length){if(!beforeEdit.has(el))beforeEdit.set(el,[...el.childNodes]);if(el.textContent!==value)el.textContent=value}else if(beforeEdit.has(el)){el.replaceChildren(...beforeEdit.get(el));beforeEdit.delete(el)}}
 if(brand&&(previous.name!==p.name||previous.logo!==p.logo)){if(p.logo){let im=new Image();im.alt=p.name||'Logotipo';im.src=p.logo;im.style.cssText='max-width:150px;max-height:54px';brand.replaceChildren(im)}else if(p.name&&p.name!=='Sua empresa')brand.textContent=p.name;else if(brand)brand.replaceChildren(...brandOld)}
 if(photo&&previous.hero!==p.hero){if(p.hero){photo.removeAttribute('srcset');photo.src=p.hero}else{if(imageOld)photo.setAttribute('src',imageOld);if(originalSrcset)photo.setAttribute('srcset',originalSrcset)}}
 const color=/^#[0-9a-f]{6}$/i.test(p.color)?p.color:'';
 style.textContent=(Object.hasOwn(studioFamilies,p.font)?'body,body *{font-family:'+studioFamilies[p.font]+'!important}':'')+(color?':root,body{--accent:'+color+'!important;--olive:'+color+'!important}h1 em,.eyebrow{color:'+color+'!important}':'')+(p.theme==='dark'?'body{background:#17171c!important;color:#f5f3f7!important}section:not([class*=hero]){background:#222228!important;color:#faf9fc!important}section p{color:inherit!important}':'')+(editing?'[data-slot]:hover,[data-slot]:focus-visible{outline:2px dashed #8f60d6;outline-offset:3px;cursor:text}':'');
 const styles={editorial:'h1,h2{letter-spacing:-.045em}',modern:'button,.btn{border-radius:12px} h1,h2{letter-spacing:-.025em}',minimal:'button,.btn{border-radius:0;box-shadow:none}h1,h2{font-weight:450}',elegant:'h1,h2{letter-spacing:.015em}button,.btn{border-radius:24px}'};if(Object.hasOwn(styles,p.style))style.textContent+=styles[p.style];for(const [id,el] of byId){el.dataset.slot=id;if(editing)el.tabIndex=0;else if(focusState.get(el)!==null)el.setAttribute('tabindex',focusState.get(el));else el.removeAttribute('tabindex')}
 const list=Array.isArray(p.order)?p.order:[];let ordered=[...new Set([...list,...sections.map((_,i)=>i)])].filter(i=>Number.isInteger(i)&&sections[i]);
 // Reorder only siblings, preserving every original parent and surrounding components.
 for(const parent of new Set(positions.map(mark=>mark.parentNode))){const subset=ordered.filter(i=>positions[i].parentNode===parent);const marks=positions.filter(m=>m.parentNode===parent);subset.forEach((id,i)=>{if(marks[i].nextSibling!==sections[id])marks[i].after(sections[id])})}
 sections.forEach((el,i)=>{const hide=(p.hidden||[]).includes(i);if(hide!==!!previous.hidden?.includes(i))el.hidden=hide});if(JSON.stringify([p.content,p.solutions,p.checkout])!==JSON.stringify([previous.content,previous.solutions,previous.checkout]))renderExtras(p);visualRender(p);
 }
 window.addEventListener('message',ev=>{const d=ev.data;if(ev.source!==parent||d?.kind!=='studio-trial'||d.ref!==document.body.dataset.project||!['checkout','booking','ownbooking','reservation'].includes(d.id))return;apply({...state,edit:false,checkout:d.id==='checkout',solutions:d.id==='checkout'?[]:[{id:d.id,n:'Demonstração'}]});let sect=[...document.querySelectorAll('section[data-studio-added]')].find(el=>el.querySelector('input[type=date]')||el.querySelector('[aria-live]'));sect?.scrollIntoView({block:'center'})});
 function edit(el){if(editing&&state.advanced){let target=el.closest('[data-visual]');if(target){document.querySelector('[data-picked]')?.removeAttribute('data-picked');target.setAttribute('data-picked','');notify({kind:'inspector',item:visualInfo(target.dataset.visual)});return true}}if(editing&&((brand&&brand.contains(el))||el===photo)){notify({kind:'edit-asset',field:el===photo?'hero':'logo'});return true}let field=el?.closest('[data-slot]');if(!field||!editing)return false;notify({kind:'slot',slot:field.dataset.slot,text:field.textContent});return true}
 window.addEventListener('message',e=>{if(e.source===parent&&e.data?.kind==='design'&&(!e.data.ref||e.data.ref===document.body.dataset.project))apply(e.data.payload)});
 document.addEventListener('click',e=>{if(!(e.target instanceof Element))return;let a=e.target.closest('a');if(edit(e.target)||a&&!(a.getAttribute('href')||'').startsWith('#')){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('keydown',e=>{if(editing&&e.key==='Enter'&&edit(e.target)){e.preventDefault();e.stopImmediatePropagation()}},true);
 document.addEventListener('submit',e=>e.preventDefault(),true);
 notify({kind:'ready',sections:sections.map((el,i)=>({i,title:(el.querySelector('h1,h2,h3')?.textContent||el.id||'Seção '+(i+1)).trim().slice(0,90)}))});
})();(function captureTree(){
 window.addEventListener('message',e=>{if(e.source!==parent||e.data?.kind!=='studio-capture'||e.data.ref!==document.body.dataset.project)return;
 const w=Math.max(320,Math.min(innerWidth||1200,1440)),h=Math.round(w*(e.data.responsive&&w<=400?1.2:.52));
 const styles=['color','backgroundColor','borderTopColor','borderRightColor','borderBottomColor','borderLeftColor','borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','borderStyle','borderRadius','fontFamily','fontWeight','fontStyle','fontSize','letterSpacing','objectFit','textTransform'];
 let list=[];function walk(node){if(list.length>=3000)return;if(node.nodeType===3){if(!node.textContent.trim())return;let par=node.parentElement;if(!par)return;let css=getComputedStyle(par);if(css.visibility==='hidden')return;let range=document.createRange();for(const m of node.textContent.matchAll(/\S+/gu)){range.setStart(node,m.index);range.setEnd(node,m.index+m[0].length);let r=range.getBoundingClientRect(),y=r.y+scrollY;if(r.width&&y<h&&y+r.height>=0&&r.x<w)list.push({kind:'text',x:r.x,y,w:r.width,h:r.height,str:m[0].slice(0,400),css:[css.color,css.fontStyle,css.fontWeight,css.fontSize,css.fontFamily,css.textTransform]})}return}
 if(node.nodeType!==1||/^(SCRIPT|STYLE|LINK|META|NOSCRIPT|TEMPLATE)$/.test(node.tagName))return;let cs=getComputedStyle(node);if(cs.display==='none'||cs.visibility==='hidden'||cs.opacity==='0')return;let r=node.getBoundingClientRect(),y=r.y+scrollY;if(r.height&&y>h+5)return;
 if(r.width&&r.height&&y+r.height>0&&r.x<w){let kind=node.tagName==='IMG'?'img':'box',src=kind==='img'?(node.currentSrc||node.src):'';if(kind==='img'||cs.backgroundColor!=='rgba(0, 0, 0, 0)'||parseFloat(cs.borderTopWidth)>0){list.push({kind,x:r.x,y,w:r.width,h:r.height,src,css:styles.map(k=>cs[k])})}}
 for(let child of node.childNodes)walk(child)}
 walk(document.body);parent.postMessage({kind:'studio-scene',token:e.data.token,w,h,list},'*')})
})()
