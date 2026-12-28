/* Legge minuti, battito medio e chilometri dalla foto del riepilogo. Tutto dentro il telefono:
   la foto non viene spedita a nessuno. Se un numero non è sicuro restituisce null, e lo scrive lei. */
const Lettore=(()=>{
const base=new URL('.',document.currentScript.src).href;let pronto=null;
const carica=()=>pronto||(pronto=(async()=>{
 if(!window.Tesseract)await new Promise((ok,no)=>{const s=document.createElement('script');s.src=base+'tesseract.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
 const w=await Tesseract.createWorker('ita',1,{workerPath:base+'worker.min.js',corePath:base,langPath:base,gzip:true});
 await w.setParameters({tessedit_pageseg_mode:'11'});return w})().catch(e=>{pronto=null;throw e}));
/* testo scuro su chiaro: su fondo nero le scritte colorate si contano dal canale più acceso */
async function prepara(file){const b=await createImageBitmap(file,{imageOrientation:'from-image'}),k=1500/b.width,c=document.createElement('canvas');c.width=1500;c.height=Math.min(4000,Math.round(b.height*k));
 const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingQuality='high';g.drawImage(b,0,0,1500,Math.round(b.height*k));const o=g.getImageData(0,0,c.width,c.height),d=o.data;let s=0;for(let i=0;i<d.length;i+=16)s+=d[i]+d[i+1]+d[i+2];
 const scuro=s/(d.length/16)/3<140;
 const fai=nero=>{const x=g.createImageData(c.width,c.height),y=x.data;let a=255,z=0;for(let i=0;i<d.length;i+=4){const v=nero?255-Math.max(d[i],d[i+1],d[i+2]):Math.min(d[i],d[i+1],d[i+2]);y[i]=v;if(v<a)a=v;if(v>z)z=v}
  const q=255/Math.max(1,z-a);for(let i=0;i<y.length;i+=4){y[i]=y[i+1]=y[i+2]=(y[i]-a)*q;y[i+3]=255}g.putImageData(x,0,0);return new Promise(r=>c.toBlob(r,'image/png'))};
 return[()=>fai(scuro),()=>fai(!scuro)]}
const piano=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
function capisci(data){const W=[];for(const b of data.blocks||[])for(const p of b.paragraphs)for(const l of p.lines)for(const w of l.words)if(w.text.trim())W.push({t:w.text.trim(),x0:w.bbox.x0,x1:w.bbox.x1,y:(w.bbox.y0+w.bbox.y1)/2,h:w.bbox.y1-w.bbox.y0});
 /* le parole più vicine a un numero, cioè la sua etichetta: accanto, sopra o sotto */
 const vicine=w=>W.filter(o=>o!==w&&/[a-z]{3}/i.test(o.t)&&!/^\d|^(bpm|kcal)$/i.test(o.t)).map(o=>{const dy=Math.abs(o.y-w.y),dx=Math.max(0,o.x0-w.x1,w.x0-o.x1),riga=dy<w.h*.6;return{t:piano(o.t),s:riga?dx*.35:dy+dx*(o.x1<w.x0?3:1),ok:riga||dy<w.h*2.4&&dx<w.h*5}}).filter(x=>x.ok).sort((a,b)=>a.s-b.s).slice(0,8).map(x=>x.t).join(' ');
 const tipo=e=>(e.match(/medi|avg|average|max|mass|\bmin\b/)||[''])[0],B=[],M=[],K=[];
 W.forEach((w,i)=>{const n=W[i+1],accanto=n&&Math.abs(n.y-w.y)<w.h?n.t:'';
  let m=w.t.match(/^(\d{2,3})(b\w{0,2}m)?$/i);if(m&&(m[2]||/^b\w{0,2}m$/i.test(accanto))&&+m[1]>=60&&+m[1]<=200)B.push({v:+m[1],e:vicine(w)});
  m=w.t.match(/^(?:(\d{1,2})[:.])?([0-5]?\d):([0-5]\d)$/);if(m&&!/^\/?\s*km/i.test(accanto)){const e=vicine(w),t=/tempo|durata|time/.test(e);if(!/^\S*(\s\S+)?\s?(passo|ritmo|pace)/.test(e)&&(m[1]!=null||t))M.push({v:+(m[1]||0)*60+ +m[2],s:(t?2:0)+(m[1]!=null?1:0)})}
  m=w.t.match(/^(\d{1,2}[.,]\d{1,2})(km)?$/i);if(m&&(m[2]||/^km$/i.test(accanto))){const e=vicine(w);if(!/^\S*(\s\S+)?\s?(velocita|speed)/.test(e))K.push({v:+m[1].replace(',','.'),e})}});
 const medi=B.filter(x=>/^(medi|a)/.test(tipo(x.e))),uno=a=>new Set(a.map(x=>x.v)).size===1?a[0].v:null;
 M.sort((a,b)=>b.s-a.s);const primi=M.filter(x=>x.s===M[0].s),min=M.length?uno(primi):null;
 const dist=K.filter(x=>/distan/.test(x.e)),km=dist.length?uno(dist):K.length===1?K[0].v:null;
 return{min:min>=5&&min<=600?min:null,hr:medi.length?uno(medi):B.length===1&&!tipo(B[0].e)?B[0].v:null,km}}
async function leggi(file){const[w,prove]=await Promise.all([carica(),prepara(file)]);const r={min:null,hr:null,km:null};
 for(const p of prove){const x=capisci((await w.recognize(await p(),{},{blocks:true})).data);for(const k in r)r[k]??=x[k];if(r.min&&r.hr)break}
 return r}
return{carica,leggi}})();
