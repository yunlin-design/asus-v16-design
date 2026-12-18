(()=>{
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches, small=()=>innerWidth<=900;
gsap.registerPlugin(ScrollTrigger,SplitText);
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const rem=()=>parseFloat(getComputedStyle(document.documentElement).fontSize);

/* 平滑捲動（原站同款 Lenis） */
let lenis;
if(!calm&&matchMedia('(pointer:fine)').matches){
  lenis=new Lenis({lerp:.12});lenis.on('scroll',ScrollTrigger.update);
  gsap.ticker.add(t=>lenis.raf(t*1000));
}
gsap.ticker.lagSmoothing(0);

/* 只在看得到時才畫 */
const loops=[];
function live(el,draw){const o={on:false,draw};loops.push(o);new IntersectionObserver(([e])=>{o.on=e.isIntersecting;if(calm&&o.on)draw(0)}).observe(el)}
if(!calm)gsap.ticker.add(t=>{for(const o of loops)if(o.on)o.draw(t)});

/* 星點 */
$$('[data-stars]').forEach(c=>{
  const x=c.getContext('2d');let w,h,p=[];
  const size=()=>{w=c.width=c.offsetWidth;h=c.height=c.offsetHeight;const n=Math.min(130,w*h/11000);p=Array.from({length:n},()=>({x:Math.random()*w,y:Math.random()*h,r:.5+Math.random()*.9,s:3+Math.random()*9,f:Math.random()*6}))};
  size();new ResizeObserver(size).observe(c);
  live(c,t=>{x.clearRect(0,0,w,h);x.fillStyle='#dff8ff';for(const s of p){x.globalAlpha=.25+.55*Math.abs(Math.sin(t*.6+s.f));x.beginPath();x.arc(s.x,((s.y-t*s.s)%h+h)%h,s.r,0,7);x.fill()}});
});

/* 主視覺後方的點陣光球 */
{const c=$('#orb'),x=c.getContext('2d'),S=720;c.width=c.height=S;
 const N=8200,pts=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),a=i*2.399963;pts.push([Math.cos(a)*r,y,Math.sin(a)*r])}
 live(c,t=>{x.clearRect(0,0,S,S);const a=t*.12,ca=Math.cos(a),sa=Math.sin(a);
  for(const [px,py,pz] of pts){const X=px*ca+pz*sa,Z=pz*ca-px*sa;if(Z<-.15)continue;
   const d=1+.13*Math.sin(X*3.1+t*.7)+.11*Math.sin(py*3.700-t*.55+X)+.06*Math.sin(Z*5+t*.9);
   const li=Math.max(0,X*.35-py*.55+Z*.35),s=1.3+Z*1.5;
   x.globalAlpha=Math.min(1,.34+Z*.3+li*.9);x.fillStyle=li>.62?'#e8fbff':li>.3?'#8febff':'#2aa9cc';
   x.fillRect(S/2+X*d*262,S/2+py*d*262,s,s)}});
}

/* 螢幕裡的畫面 */
$$('canvas[data-seq]').forEach(c=>{
  const n=+c.dataset.n,fps=+c.dataset.fps,pp='pp' in c.dataset,x=c.getContext('2d');let im;
  const put=m=>{const w=m.naturalWidth,h=m.naturalHeight,k='crop' in c.dataset?.74:1;x.drawImage(m,w*(1-k),h*(1-k)*.6,w*k,h*k,0,0,c.width,c.height)};
  const load=()=>im=Array.from({length:n},(_,i)=>{const m=new Image;m.src=`assets/${c.dataset.seq}/${String(i).padStart(2,'0')}.webp`;if(!i)m.onload=()=>put(m);return m});
  const io=new IntersectionObserver(([e])=>{if(e.isIntersecting){load();io.disconnect()}},{rootMargin:'150%'});io.observe($('.stack'));
  let last=-1;live(c,t=>{if(!im)return;let k=Math.floor(t*fps)%(pp?2*n-2:n);if(k>=n)k=2*n-2-k;if(k!==last&&im[k].complete&&im[k].naturalWidth){put(im[k]);last=k}});
});

/* 影片只在看得到時播放 */
$$('video').forEach(v=>{if(calm)return;new IntersectionObserver(([e])=>{e.isIntersecting?v.play().catch(()=>{}):v.pause()}).observe(v)});

if(calm)return;

$('a[href="#rtx"]').addEventListener('click',e=>{e.preventDefault();lenis.scrollTo('#rtx',{duration:1.4})});

/* 文字由右邊模糊滑入，數值同原站 */
document.fonts.ready.then(()=>{
  $$('[data-chars]').forEach(el=>{const s=new SplitText(el,{type:'words,chars'});
    gsap.from(s.chars,{opacity:0,x:'6rem',filter:'blur(.6rem)',scale:1.2,duration:1.5,ease:'back.out(1.2)',stagger:.05,...(el.closest('.hero')?{delay:+el.dataset.d||.3}:{scrollTrigger:{trigger:el,start:'top 80%',once:true}})})});
  /* 英文段落：滑動時一個字一個字變清楚 */
  const w=new SplitText('#intro',{type:'words'}).words;
  gsap.from(w,{opacity:.3,duration:1,stagger:.22,ease:'power1.out',scrollTrigger:{trigger:'.intro',start:'top 88%',end:'bottom 62%',scrub:true}});
  ScrollTrigger.refresh();
});
gsap.from('[data-rise]',{opacity:0,y:'1rem',filter:'blur(.2rem)',duration:1.5,delay:.5,ease:'power2.out'});

/* 筆電浮出，螢幕一直亮著，只有鍵盤閃爍後亮起 */
gsap.set('.keys-off',{opacity:1});
gsap.timeline({delay:.2}).from('#heroNb',{y:'14rem',opacity:0,duration:1.6,ease:'power3.out'})
 .to('.keys-off',{keyframes:{opacity:[1,.3,.9,.15,.7,0]},duration:1.1,ease:'none'},1.15)
 .from('#orb',{opacity:0,scale:.7,duration:2,ease:'power2.out'},.5);
if(matchMedia('(hover:hover)').matches){
  const rx=gsap.quickTo('.nb-tilt','rotationX',{duration:.8,ease:'power3'}),ry=gsap.quickTo('.nb-tilt','rotationY',{duration:.8,ease:'power3'});
  $('.hero').addEventListener('mousemove',e=>{ry((e.clientX/innerWidth-.5)*12);rx((.5-e.clientY/innerHeight)*8)});
}
/* 往下滾時筆電走得比頁面快 1.27 倍 */
gsap.to('#heroNb',{yPercent:()=>-27*$('.hero').offsetHeight/$('#heroNb').offsetHeight,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true,invalidateOnRefresh:true}});
gsap.to('#orb',{yPercent:-18,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});

/* 卡片彈出 */
$$('[data-pop]').forEach(el=>gsap.from(el,{opacity:0,scale:.6,duration:.9,ease:'back.out(1.5)',scrollTrigger:{trigger:el,start:'top 92%',once:true}}));

/* 圓環與曲線 */
const ring={v:0};
gsap.fromTo('.arc',{strokeDasharray:'0 100'},{strokeDasharray:'40 100',duration:1.6,ease:'power2.out',scrollTrigger:{trigger:'.ring',start:'top 80%',once:true}});
gsap.to(ring,{v:40,duration:1.6,ease:'power2.out',onUpdate:()=>$('[data-count]').textContent=Math.round(ring.v),scrollTrigger:{trigger:'.ring',start:'top 80%',once:true}});
{const p=$('#wave'),d=$('#waveDot'),L=p.getTotalLength();p.style.strokeDasharray=L;
 live($('.wave'),t=>{const k=Math.min(1,(t%3.4)/2.4),e=k*k*(3-2*k),q=p.getPointAtLength(L*e);p.style.strokeDashoffset=L*(1-e);d.setAttribute('cx',q.x);d.setAttribute('cy',q.y)})}

const mm=gsap.matchMedia();
/* 各卡片用不同速度飄過大字 */
mm.add('(min-width:901px)',()=>{
  $$('.pos').forEach(el=>{const d=+el.dataset.y;gsap.fromTo(el,{y:()=>d*rem()},{y:()=>-d*rem(),ease:'none',scrollTrigger:{trigger:'.feat',start:'top bottom',end:'bottom top',scrub:true,invalidateOnRefresh:true}})});
});
/* 準星：自己會瞄準目標，滑鼠移上去就跟著滑鼠 */
{const a=$('#aim'),s=$('svg',a),P=[[.3,.55],[.64,.42],[.5,.5],[.8,.46]];let i=0,own=false;
 const to=(x,y,d)=>gsap.to(s,{x:x*a.offsetWidth,y:y*a.offsetHeight,duration:d,ease:'power3.out',overwrite:true});
 to(...P[0],0);setInterval(()=>{if(!own)to(...P[i=(i+1)%P.length],.5)},1800);
 a.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;own=true;const r=a.getBoundingClientRect();to((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height,.12)});
 a.addEventListener('pointerleave',()=>own=false);
}
/* 開場：封面牆往前推，第一張卡片蓋上來時變暗 */
gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.open',start:'top bottom',end:'bottom bottom',scrub:true}})
 .fromTo('.wall',{scale:.86},{scale:1.7,duration:260},0)
 .to('.open-stick',{opacity:0,duration:55},200).to('.open-text',{y:'-5rem',duration:90},165);
/* 三張大卡：上一張滑走，下一張放大補上 */
{const c=$$('.sc');gsap.set(c[1],{scale:.8,y:()=>innerHeight*.1,opacity:.3});gsap.set(c[2],{scale:.8,y:()=>innerHeight*.1,opacity:0});
 const tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'.stack',start:'top top',end:'bottom bottom',scrub:true,invalidateOnRefresh:true}});
 const go=(a,b,n,t)=>{tl.to(a,{y:()=>-innerHeight*1.02,duration:1},t).to(b,{scale:1,y:0,duration:1},t).to(b,{opacity:1,duration:.22},t);if(n)tl.to(n,{opacity:.3,duration:.25},t+.75)};
 go(c[0],c[1],c[2],.25);go(c[1],c[2],null,1.6);tl.to({},{duration:.25});
}
})();
