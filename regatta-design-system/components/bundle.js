/* @ds-bundle: {"format":4,"namespace":"Regatta","components":[]} */
/* Regatta helpers. The components are plain HTML with rg- classes; this file only adds two things:
   Regatta.scene(options)  returns the sun-on-the-sea drawing as an <svg class="rg-scene"> string
   Regatta.wideScene()     the same drawing for a wide hero
   Regatta.tabs(root)      makes every [role="tablist"] inside root work with mouse and arrow keys */
(function () {
// Shapes are class-bound: every fill comes from a token.
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
const cut=(c,t)=>{const a=lerp(c[0],c[1],t),b=lerp(c[1],c[2],t),d=lerp(c[2],c[3],t),e=lerp(a,b,t),f=lerp(b,d,t),g=lerp(e,f,t);return[[c[0],a,e,g],[g,f,d,c[3]]]};
const at=(c,ax,v)=>{let lo=0,hi=1;const up=c[3][ax]>c[0][ax];for(let i=0;i<40;i++){const m=(lo+hi)/2,p=cut(c,m)[0][3][ax];(p<v)===up?lo=m:hi=m}return(lo+hi)/2};
const between=(c,ax,v1,v2)=>{const t1=at(c,ax,v1),r=cut(c,t1)[1];return cut(r,at(r,ax,v2))[0]};
const sail=(x,y,h,w,o={})=>{ // mast foot x,y ; height h; w = main width. Bands follow the curves exactly.
 const {main='sail',shade='sailshade',jib=.8,band='band',hull='hull',mono=false}=o;
 const k=Math.max(1,h/440), gk=Math.min(1,h/300)*k, t=y-h, jw=w*jib, jt=t+h*.12, foot=y-h*.035, hw=w*1.14, hh=h*.13;
 const P=([a,b])=>`${+(x+a).toFixed(1)} ${+b.toFixed(1)}`, C=c=>`C${P(c[1])} ${P(c[2])} ${P(c[3])}`;
 const leech=[[4*gk,t],[w*.62,t+h*.32],[w*.95,t+h*.68],[w,foot]];
 const jb=[[-jw,y-h*.02],[-jw*.6,y-h*.07],[-jw*.3,y-h*.06],[-5*gk,y-h*.05]];
 const el=(c,d)=>`<path class="rg-c-${c}" d="${d}"/>`;
 let s='';
 if(!mono) s+=`<rect class="rg-c-hull" x="${+(x-5.5*gk).toFixed(1)}" y="${+(t-h*.03).toFixed(1)}" width="${+(10*gk).toFixed(1)}" height="${+(h*1.03).toFixed(1)}"/>`;
 s+=el(main,`M${P(leech[0])}${C(leech)}L${P([4*gk,foot])}Z`);
 if(!mono){
  s+=el(shade,`M${P(leech[0])}C${P([w*.2,t+h*.35])} ${P([w*.26,t+h*.7])} ${P([w*.2,foot])}L${P([4*gk,foot])}Z`);
  const b=between(leech,1,t+h*.52,t+h*.65); s+=el(band,`M${P([4*gk,t+h*.52])}L${P(b[0])}${C(b)}L${P([4*gk,t+h*.65])}Z`);
 }
 s+=el(mono?main:'sail',`M${P([-5*gk,jt])}C${P([-jw*.3,jt+h*.4])} ${P([-jw*.72,jt+h*.62])} ${P(jb[0])}${C(jb)}Z`);
 if(!mono){const r=cut(jb,at(jb,0,-jw*.24))[1]; s+=el(shade,`M${P([-5*gk,jt])}C${P([-jw*.12,jt+h*.4])} ${P([-jw*.2,jt+h*.66])} ${P(r[0])}${C(r)}Z`);}
 const R=[[hw,y],[hw*.98,y+hh*.6],[hw*.86,y+hh],[hw*.7,y+hh]], Lf=[[-jw*1.12,y],[-jw,y+hh*.5],[-jw*.8,y+hh*.9],[-jw*.5,y+hh]];
 const rev=c=>[c[3],c[2],c[1],c[0]];
 s+=el(hull,`M${P(Lf[0])}L${P(R[0])}${C(R)}L${P(Lf[3])}${C(rev(Lf))}Z`);
 if(!mono){const y1=y+hh*.32,y2=y+hh*.5,r=between(R,1,y1,y2),l=between(Lf,1,y1,y2); s+=el('coral',`M${P(l[0])}L${P(r[0])}${C(r)}L${P(l[3])}${C(rev(l))}Z`);}
 return s;
};
const wave=(y,amp,len,W,H,cls,ph=0)=>{let d=`M${-len+ph} ${y}`;for(let x=-len+ph;x<W+len;x+=len)d+=`q${len/4} ${-amp} ${len/2} 0t${len/2} 0`;return `<path class="rg-c-${cls}" d="${d}V${H}H${-len+ph}Z"/>`};
const bar=(cx,y,w,h,cls='coral')=>`<rect class="rg-c-${cls}" x="${+(cx-w/2).toFixed(1)}" y="${y}" width="${w}" height="${h}" rx="${h/2}"/>`;
function scene({W=1280,H=720,hz=468,sun=[846,196],boat=[1010,566,440,170],fleet=[[690,476,58,22],[618,473,40,15],[742,473,34,13]],par='xMaxYMax slice',cls=''}={}){
 const [sx,r]=sun; let s=`<svg class="rg-scene ${cls}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="${par}" aria-hidden="true">`;
 s+=`<rect class="rg-c-sky1" width="${W}" height="${H}"/>`;
 s+=`<circle class="rg-c-sky2" cx="${sx}" cy="${hz}" r="${r*2.05}"/><circle class="rg-c-sky3" cx="${sx}" cy="${hz}" r="${r*1.5}"/>`;
 s+=`<circle class="rg-c-coral" cx="${sx}" cy="${hz}" r="${r}"/>`;
 s+=`<rect class="rg-c-sea1" y="${hz}" width="${W}" height="${H-hz}"/>`;
 // reflection
 const g=(H-hz); [[.05,1.5],[.13,1.16],[.21,1.3],[.3,.8],[.39,.96],[.49,.5]].forEach(([k,w],i)=>{s+=bar(sx+(i%2?-1:1)*r*.08,+(hz+g*k).toFixed(1),+(r*w).toFixed(1),+(g*.034).toFixed(1))});
 fleet.forEach(([x,y,h,w])=>s+=sail(x,y,h,w,{mono:true,main:'sail',hull:'hull'}));
 s+=wave(hz+g*.42,g*.045,W*.2,W,H,'sea2',W*.05);
 if(boat){s+=`<g class="rg-boat">`+sail(...boat)+`</g>`;}
 s+=wave(hz+g*.66,g*.06,W*.26,W,H,'sea3',-W*.03);
 s+=wave(hz+g*.86,g*.05,W*.22,W,H,'deep',W*.08);
 s+=`</svg>`; return s;
}


const wideScene=()=>scene({W:2200,H:720,hz:560,sun:[1766,230],boat:[1940,640,520,196],fleet:[[1580,568,62,23],[1504,565,42,15],[1640,565,36,13]]});
const tabs=(root=document)=>root.querySelectorAll('[role="tablist"]').forEach(list=>{
  const all=[...list.querySelectorAll('[role="tab"]')];
  const pick=t=>all.forEach(x=>{const on=x===t;x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;const p=document.getElementById(x.getAttribute('aria-controls'));if(p)p.hidden=!on;});
  all.forEach((t,i)=>{
    t.onclick=()=>pick(t);
    t.onkeydown=e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!d)return;const rtl=getComputedStyle(list).direction==='rtl';const n=all[(i+(rtl?-d:d)+all.length)%all.length];pick(n);n.focus();};
  });
});
window.Regatta={scene,wideScene,tabs};
})();
