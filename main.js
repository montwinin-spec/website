const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const header=$('header'), menu=$('.burger'), reduced=matchMedia('(prefers-reduced-motion: reduce)')
function toggle(open){header.classList.toggle('open',open);menu.setAttribute('aria-expanded',open)}
menu.onclick=()=>toggle(!header.classList.contains('open'))
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&header.classList.contains('open')){toggle(false);menu.focus()}})
const sections=all('section'), links=all('nav a')
// A single native scrollport. No gesture handlers or transformed snap targets.
const surface=document.body
const positionY=()=>surface.scrollTop
const topOf=s=>Math.max(0,s.offsetTop-header.offsetHeight)
const bottomOf=s=>Math.max(topOf(s),s.offsetTop+s.offsetHeight-surface.clientHeight)
// Re-measure snap positions on layout changes, never in the scroll loop.
let stops=[],threshold=0
function measure(){
 const bar=header.offsetHeight
 threshold=surface.clientHeight*.46
 stops=sections.map(s=>Math.max(0,s.offsetTop-bar))
 redraw()
}
function current(){
 const line=positionY()+threshold
 for(let i=sections.length-1;i>0;i--)if(stops[i]<=line)return sections[i]
 return sections[0]
}
let frame=false,previous='',hashTimer
function syncHash(){
 const id=current().id
 if(location.hash!=='#'+id&&(positionY()||location.hash)){
   try{history.replaceState(null,'','#'+id)}catch{}
 }
}
function paint(){
 frame=false
 const id=current().id
 header.classList.toggle('down',positionY()>24)
 if(previous===id)return
 previous=id
 for(const a of links)a.classList.toggle('active',a.hash==='#'+(id==='coffee'?'origin':id))
}
function redraw(){if(!frame){frame=true;requestAnimationFrame(paint)}}
surface.addEventListener('scroll',()=>{
 redraw()
 clearTimeout(hashTimer)
 hashTimer=setTimeout(syncHash,180)
},{passive:true})
addEventListener('resize',measure)
addEventListener('load',measure)
if('ResizeObserver' in window){
 const geometry=new ResizeObserver(measure)
 for(const node of [header,surface,...sections])geometry.observe(node)
}
// Front elevation of the finished 100 x 170 mm pouch. Reuse the photographed
// artwork, mapping the two seams to the sides of the display plane.
let coffeeView = document.querySelector('#pack').getAttribute('src')
function projectPouch(){
 const photo=document.querySelector('#pack')
 if(!photo.naturalWidth) return
 const plane=document.createElement('canvas')
 plane.width=510
 plane.height=867
 const ctx=plane.getContext('2d')
 if(!ctx) return
 // Sample outside the seals, keeping the tear notches and rounded corners.
 const seams=[[14,13,502],[120,14,501],[160,15,499],[240,21,494],
 [320,28,487],[400,37,480],[480,46,474],[560,54,468],
 [600,56,465],[640,57,463],[720,55,459],[800,52,454],[840,51,452],[881,50,451]]
 let k=1
 for(let row=0;row<plane.height;row++){
   const y=row+14
   if(y>seams[k][0]) k++
   const [y0,l0,r0]=seams[k-1], [y1,l1,r1]=seams[k]
   const t=(y-y0)/(y1-y0)
   const left=l0+(l1-l0)*t, right=r0+(r1-r0)*t
   ctx.drawImage(photo,left,y,right-left,1,0,row,plane.width,1)
 }
 plane.toBlob(blob=>{
   if(!blob)return
   coffeeView=URL.createObjectURL(blob)
   document.querySelectorAll('#pack,[data-product="0"] img,dialog[data-item=coffee] .display img').forEach(img=>img.src=coffeeView)
 },'image/png')
}
const pouchPhoto=document.querySelector('#pack')
if(pouchPhoto.complete) projectPouch()
else pouchPhoto.addEventListener('load',projectPouch,{once:true})

const items=[
 ['coffee','Robusta Coffee','','A medium-dark roast with a full body and a bold finish. 100% roasted and ground Robusta, without chicory.','Try it with hot milk in a steel tumbler.'],
 ['honey','Wild Forest Honey','','Amber honey with a mellow floral sweetness.','Spoon it over warm toast, sliced bananas or thick yoghurt.'],
 ['cardamom','Green Cardamom','','Whole green pods with a bright, citrusy fragrance.','Crack a pod just before simmering your morning chai.'],
 ['cinnamon','Cinnamon','','Warm, sweetly aromatic cinnamon quills.','Simmer a small piece in milk for porridge or steep it with your coffee.'],
 ['cake','Coffee Plum Cake','Christmas edition','A rich coffee plum cake in a gold tin, ready to give or share at the Christmas table.','Serve a slice with a small cup of black Robusta.']]
const catalog='https://wa.me/c/918088398768'
items.forEach(([key,name,edition],i)=>{
 let img='<img loading="lazy" src="assets/'+key+'.webp?v=26" alt="">'
 $('.products').insertAdjacentHTML('beforeend','<button data-product="'+i+'">'+img+'<span>'+name+'</span>'+(edition?'<small>'+edition+'</small>':'')+'<u>View details</u></button>')
 $('.lineup').insertAdjacentHTML('beforeend','<button aria-label="'+name+'" data-product="'+i+'">'+img+'</button>')
})
const modal=$('dialog')
all('[data-product]').forEach(b=>b.onclick=()=>{
 const [key,name,edition,desc,tip]=items[b.dataset.product]
 const href='https://wa.me/918088398768?text='+encodeURIComponent('Hello MONTWIN, I would like to order '+name+(edition?' ('+edition+')':'')+'. Please confirm availability and delivery options.')
 modal.dataset.item=key
 $('#detail').innerHTML=`
 <div class="display"><img src="assets/${key}${['coffee','cake'].includes(key)?'':'-studio'}.webp?v=26" alt="${name} packaging"></div>
 <article>
 <h2 id="item">${name}</h2>${edition?'<strong>'+edition+'</strong>':''}
 <p>${desc}</p><aside>${tip}</aside>
 <a class="pill" target="_blank" rel="noopener" href="${href}"><svg aria-hidden="true"><use href="#wa"/></svg>Enquire on WhatsApp</a>
 <a class="more" href="${catalog}" target="_blank" rel="noopener">Browse the full catalogue</a></article>`
 if(key==="coffee") modal.querySelector(".display img").src=coffeeView
 modal.showModal();modal.scrollTop=0
})
$('.close').onclick=()=>modal.close();modal.onclick=e=>{if(e.target===modal)modal.close()}
const options=all('.tabs button'),shots=[$('.drink img')]
const instructions=all('#recipe>div')
const brewTitles=all('.brew-title span')
for(let i=1;i<instructions.length;i++){
 const img=new Image()
 img.alt=instructions[i].querySelector('ol').getAttribute('aria-label')
 img.setAttribute('aria-hidden','true')
 img.loading='lazy'
 img.sizes=shots[0].sizes
 img.srcset='assets/brew'+i+'-small.webp 720w, assets/brew'+i+'.webp 1254w'
 img.src='assets/brew'+i+'.webp'
 $('.drink').insertBefore(img,$('.steam'))
 shots.push(img)
}
let requested=0,shown=0
options.forEach((b,i)=>b.onclick=async()=>{
 requested=i
 options.forEach(t=>t.setAttribute('aria-pressed',t===b))
 $('.tabs').style.setProperty('--choice',i)
 if(i===shown)return
 const img=shots[i]
 img.loading='eager'
 try{await img.decode()}catch{}
 if(i!==requested)return
 shots.forEach((shot,j)=>{
  shot.setAttribute('aria-hidden',i!==j)
  instructions[j].setAttribute('aria-hidden',i!==j)
  brewTitles[j].setAttribute('aria-hidden',i!==j)
 })
 $('.steam').classList.toggle('cold',i===2)
 shown=i
})
const stories=all('.portrait'),strip=$('.portraits'),controls=$('.club-controls')
function reveal(story){
 const open=!story.classList.contains('reading')
 stories.forEach(s=>{
  const active=open&&story===s
  s.classList.toggle('reading',active)
  s.querySelector('.reveal').setAttribute('aria-expanded',active)
  s.querySelector('.routine').inert=!active
 })
}
stories.forEach((s,i)=>{
 const trigger=s.querySelector('.reveal')
 trigger.onclick=()=>reveal(s)
 s.onkeydown=e=>{if(e.key==='Escape'&&s.classList.contains('reading')){reveal(s);trigger.focus()}}
 const dot=document.createElement('button')
 dot.setAttribute('aria-label','Show '+trigger.innerText)
 dot.onclick=()=>strip.scrollTo({left:matchMedia("(max-width:940px) and (orientation:landscape)").matches?(i<2?0:strip.scrollWidth):s.offsetLeft-(strip.clientWidth-s.offsetWidth)/2,behavior:reduced.matches?'instant':'smooth'})
 controls.append(dot)
})
function markStory(){
 const paired=matchMedia("(max-width:940px) and (orientation:landscape)").matches
 const center=strip.scrollLeft+strip.clientWidth/2
 let selected=0
 stories.forEach((s,i)=>{if(Math.abs(s.offsetLeft+s.offsetWidth/2-center)<s.offsetWidth/2+6)selected=i})
 if(paired)selected=strip.scrollLeft>strip.clientWidth/2?2:0
 Array.from(controls.children).forEach((b,i)=>b.setAttribute('aria-current',i===selected))
}
strip.addEventListener('scroll',markStory,{passive:true})
addEventListener('resize',markStory);markStory()
function travel(target,instant=false,extra=0){
 if(!target)return
 const top=Math.min(bottomOf(target),topOf(target)+extra)
 surface.scrollTo({top,behavior:instant||reduced.matches?'instant':'smooth'})
}
function jump(hash,instant=false){
 travel(sections.find(s=>'#'+s.id===hash),instant)
}
function step(direction){
 const s=current(),top=topOf(s),bottom=bottomOf(s),y=positionY()
 const stride=surface.clientHeight*.78
 if(direction>0&&bottom-y>3)return travel(s,false,Math.min(bottom,y+stride)-top)
 if(direction<0&&y-top>3)return travel(s,false,Math.max(0,y-top-stride))
 travel(sections[sections.indexOf(s)+direction])
}
const blocked=()=>modal.open||header.classList.contains('open')||(window.visualViewport?.scale||1)>1.01
let lastWheel=-Infinity,used=false,sum=0
addEventListener('wheel',e=>{
 if(blocked()||e.ctrlKey||e.shiftKey||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return
 if(e.cancelable)e.preventDefault()
 const now=performance.now()
 if(now-lastWheel>145){used=false;sum=0}
 lastWheel=now
 if(used&&Math.sign(sum)===Math.sign(e.deltaY))return
 if(Math.sign(sum)!==Math.sign(e.deltaY)){sum=0;used=false}
 sum+=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1)
 if(Math.abs(sum)>=6){used=true;step(Math.sign(sum))}
},{passive:false})
addEventListener('keydown',e=>{
 if(blocked()||e.defaultPrevented||e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key===' '&&e.target.closest('button,a,input'))return
 const dir={ArrowDown:1,PageDown:1,ArrowUp:-1,PageUp:-1,' ':e.shiftKey?-1:1}[e.key]
 if(!dir&&e.key!=='Home'&&e.key!=='End')return
 e.preventDefault()
 if(e.repeat)return
 if(dir)step(dir)
 else jump(e.key==='Home'?'#home':'#tomorrow')
})
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault()
 if(location.hash!==a.hash)history.pushState(null,'',a.hash)
 jump(a.hash)
}))
addEventListener('popstate',()=>jump(location.hash||'#home',true))
measure()
if(location.hash)jump(location.hash,true)
redraw()
const grove=$('.grove')
let px=0,py=0,tx=0,ty=0,wind
if('IntersectionObserver' in window){
 const ambient=new IntersectionObserver(entries=>{
   for(const entry of entries){
     entry.target.classList.toggle('away',!entry.isIntersecting)
     if(entry.target.id==='home'&&!entry.isIntersecting){
       cancelAnimationFrame(wind);wind=px=py=tx=ty=0
       grove.style.removeProperty('--mx');grove.style.removeProperty('--my')
     }
   }
 },{root:surface,rootMargin:'120px 0px'})
 for(const scene of all('#home,#coffee,#rituals'))ambient.observe(scene)
}
function breeze(){
 px+=(tx-px)*.08;py+=(ty-py)*.08
 grove.style.setProperty('--mx',px);grove.style.setProperty('--my',py)
 wind=Math.abs(tx-px)+Math.abs(ty-py)>.001?requestAnimationFrame(breeze):0
}
function direction(x,y){tx=x;ty=y;if(!wind)wind=requestAnimationFrame(breeze)}
$('#home').addEventListener('pointermove',e=>{
 if(!reduced.matches&&e.pointerType==='mouse')direction(e.clientX/innerWidth-.5,e.clientY/innerHeight-.5)
})
$('#home').addEventListener('pointerleave',()=>direction(0,0))
