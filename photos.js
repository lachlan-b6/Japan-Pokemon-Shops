(()=>{
const session=new Map();
const db=new Promise((resolve,reject)=>{const r=indexedDB.open('pokehunt-photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});db.catch(()=>{});
async function stored(id){const d=await db;return new Promise((resolve,reject)=>{const r=d.transaction('photos').objectStore('photos').get(id);r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
async function save(id,blob){const d=await db;return new Promise((resolve,reject)=>{const t=d.transaction('photos','readwrite');t.objectStore('photos').put(blob,id);t.oncomplete=resolve;t.onerror=()=>reject(t.error)})}
function slot(id){return document.querySelector('[data-photo-id="'+id+'"]')}
function mapUrl(shop,dir=false){return 'https://www.google.com/maps/'+(dir?'dir/?api=1&destination=':'search/?api=1&query=')+encodeURIComponent(shop.map||shop.name+' '+shop.area+' '+shop.city+' Japan')}
function embedUrl(shop){return 'https://www.google.com/maps?q='+encodeURIComponent(shop.map||shop.name+' '+shop.area+' '+shop.city+' Japan')+'&output=embed'}
function paintMap(el,shop){
  if(!el||!shop)return;
  el.replaceChildren();
  const wrap=document.createElement('div');
  wrap.style.width='100%';
  wrap.style.display='flex';
  wrap.style.flexDirection='column';
  wrap.style.gap='6px';
  const frame=document.createElement('iframe');
  frame.src=embedUrl(shop);
  frame.loading='lazy';
  frame.referrerPolicy='no-referrer-when-downgrade';
  frame.title=shop.name+' Google preview';
  frame.style.width='100%';
  frame.style.height='118px';
  frame.style.border='0';
  frame.style.borderRadius='12px';
  frame.style.background='#1b1b1b';
  const label=document.createElement('small');
  label.textContent='Google preview';
  label.style.color='var(--muted)';
  label.style.textAlign='center';
  const link=document.createElement('a');
  link.href=mapUrl(shop,false);
  link.target='_blank';
  link.rel='noopener';
  link.className='photo-credit';
  link.textContent='Open photos on Google Maps';
  wrap.append(frame,label,link);
  el.append(wrap);
}
function paint(el,photo,shop){
  if(!el)return;
  if(!photo){paintMap(el,shop);return}
  el.replaceChildren();
  const img=document.createElement('img');
  img.className='thumb';
  img.alt=photo.own?'Your storefront photo':'Store photograph';
  img.src=photo.url;
  img.onerror=()=>paintMap(el,shop);
  el.append(img);
  if(!photo.own){
    const label=document.createElement('small');
    label.textContent='Store photograph';
    el.append(label);
    for(const a of photo.authors||[]){
      const l=document.createElement('a');
      l.className='photo-credit';
      l.textContent=a.displayName||'Photo contributor';
      if(a.uri){l.href=a.uri;l.target='_blank';l.rel='noopener'}
      el.append(l)
    }
  }
}
async function hydrate(){for(const el of document.querySelectorAll('[data-photo-id]')){if(el.dataset.hydrated)continue;el.dataset.hydrated='1';const id=el.dataset.photoId;const shop=SHOPS.find(s=>s.id===id);try{const b=await stored(id);if(b){const old=session.get(id);if(old?.own)URL.revokeObjectURL(old.url);const photo={own:true,url:URL.createObjectURL(b)};session.set(id,photo);paint(el,photo,shop);continue}}catch{}if(session.has(id)){paint(el,session.get(id),shop);continue}if(shop?.photo&&/^photos\/[a-zA-Z0-9_./-]+$/.test(shop.photo)&&!shop.photo.includes("..")){paint(el,{own:false,url:shop.photo,authors:shop.photoCredit?[{displayName:shop.photoCredit}]:[]},shop)}else{paint(el,null,shop)}}}
new MutationObserver(hydrate).observe(document.getElementById('results'),{childList:true});hydrate();
document.addEventListener('change',async e=>{const id=e.target.dataset.ownPhoto;if(!id||!e.target.files?.[0])return;try{const bitmap=await createImageBitmap(e.target.files[0]);const c=document.createElement('canvas');const scale=Math.min(1,700/Math.max(bitmap.width,bitmap.height));c.width=Math.round(bitmap.width*scale);c.height=Math.round(bitmap.height*scale);c.getContext('2d').drawImage(bitmap,0,0,c.width,c.height);bitmap.close();const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',.85));if(!blob)throw Error();await save(id,blob);const old=session.get(id);if(old?.own)URL.revokeObjectURL(old.url);const photo={own:true,url:URL.createObjectURL(blob)};session.set(id,photo);paint(slot(id),photo,SHOPS.find(s=>s.id===id))}catch{alert('Could not save that photo. Try a JPEG or PNG.')}});
})();
