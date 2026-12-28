const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'})
function tick(){ $('.clock time').textContent=clock.format(new Date()) }
tick()
setInterval(tick,10000)

const toggle = (el,open) => el.setAttribute('aria-expanded',String(open))
const burger=$('.hamburger'), picker=$('.picker'), tabs=all('#tabs button')
function navigation(open){
 toggle(burger,open)
 $('nav').classList.toggle('open',open)
}
burger.onclick=()=>navigation(!$('nav').classList.contains('open'))
picker.onclick=()=>toggle(picker,picker.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{
 if(!burger.contains(e.target)) navigation(false)
 if(!picker.contains(e.target)) toggle(picker,false)
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){
  if($('nav').classList.contains('open')) burger.focus()
  if(picker.getAttribute('aria-expanded')==='true') picker.focus()
  navigation(false)
  toggle(picker,false)
 }
})

const captions=['Autumn in London','A Table by the Window','Morning at Kardenil']
let scene=0
async function changeScene(step){
 scene=(scene+step+3)%3
 const id=scene
 let next=$('.scene'+id)
 if(!next){
  next=document.createElement('picture')
  next.className='scene'+id
  const url=key=>window.embeddedScenes?.[key] || 'img/'+key+'.webp'
  next.innerHTML=`<source media="(max-aspect-ratio: 4/5)" srcset="${url('mobile'+id)}"><img srcset="${url('mid'+id)} 1100w, ${url('scene'+id)} 1672w" src="${url('scene'+id)}" alt="${captions[id]}">`
  $('.scenes').append(next)
 }
 const show=()=>{
  if(scene!==id)return
  $('picture.active').classList.remove('active')
  next.classList.add('active')
  $('.count span').textContent='0'+(id+1)
  $('.count i').style.setProperty('--offset',id*100+'%')
  $('.caption span').textContent=captions[id]
 }
 const img=next.lastElementChild
 try{await img.decode()}catch{
  const fallback=img.currentSrc||img.src
  next.querySelector('source')?.remove()
  img.removeAttribute('srcset')
  img.src=fallback+'?retry=1'
  try{await img.decode()}catch{
   if(id!==0)next.remove()
   return
  }
 }
 show()
}
$('picture').classList.add('scene0')
all('.controls button').forEach((el,i)=>el.onclick=()=>changeScene(i?1:-1))
let start
$('#home').addEventListener('touchstart',e=>start=e.touches[0],{passive:true})
$('#home').addEventListener('touchend',e=>{
 const end=e.changedTouches[0], dx=end.clientX-start.clientX
 if(Math.abs(dx)>65 && Math.abs(end.clientY-start.clientY)<40)changeScene(dx<0?1:-1)
},{passive:true})

for(const img of all('.item img')){
 const retry=()=>{
  img.removeEventListener('error',retry)
  if(img.src.startsWith('data:'))return
  img.src=img.src+'?retry=1'
 }
 img.addEventListener('error',retry)
 if(img.complete&&!img.naturalWidth)retry()
}
function select(index){
 tabs.forEach((el,i)=>{
  el.setAttribute('aria-pressed',String(i===index))
  $('#group'+i).hidden=i!==index
 })
 $('.picker span').textContent=tabs[index].textContent
 if(index!==0)for(const img of all('#group'+index+' img'))img.loading='eager'
}
select(0)
tabs.forEach((el,i)=>el.onclick=()=>{
 select(i)
 toggle(picker,false)
 if(picker.offsetWidth)picker.focus({preventScroll:true})
 $('#categoryStart').scrollIntoView({block:'start',behavior:'instant'})
})

const modal=$('dialog')
const panel=$('.content')
const products=new Map(all('.item').map(item=>[item.dataset.id,item]))
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const heart='<svg aria-hidden="true"><use href="#heart"/></svg>'
const arrow='<svg aria-hidden="true"><use href="#arrow"/></svg>'
const storageKey='kardenil.selection.v1'
const saved=new Set()
let stored=true
try{
 for(const id of JSON.parse(localStorage.getItem(storageKey)||'[]'))if(products.has(id))saved.add(id)
}catch{stored=false}
function refreshSaved(){
 $('.selection span').textContent=saved.size
 for(const btn of all('[data-save]')){
  const id=btn.dataset.save, active=saved.has(id)
  btn.setAttribute('aria-pressed',active)
  btn.setAttribute('aria-label',(active?'Remove from selection: ':'Save ')+products.get(id).querySelector('.name').textContent)
  if(btn.classList.contains('keep'))btn.innerHTML=heart+(active?'Saved':'Save')
 }
}
function save(id){
 if(saved.has(id))saved.delete(id)
 else saved.add(id)
 try{localStorage.setItem(storageKey,JSON.stringify([...saved]))}catch{stored=false}
 refreshSaved()
}
refreshSaved()
all('.save').forEach(btn=>btn.onclick=()=>save(btn.dataset.save))
let move=null
function display(mode,html){
 move=null
 modal.className=mode
 panel.innerHTML=html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
 const title=$('#detailName')
 title.tabIndex=-1
 title.focus({preventScroll:true})
}
function controls(label,index,total){
 return `<span class="paging"><button aria-label="Previous ${label}">${arrow}</button><span aria-live="polite">${index+1} / ${total}</span><button aria-label="Next ${label}">${arrow}</button></span>`
}
function bindPaging(fn){
 move=fn
 all('.paging button').forEach((b,i)=>b.onclick=()=>fn(i?1:-1))
}
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
modal.addEventListener('keydown',e=>{
 if(move&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault()
  move(e.key==='ArrowLeft'?-1:1)
 }
})
function swipe(element,fn){
 let touch
 element.addEventListener('touchstart',e=>touch=e.touches.length===1?e.touches[0]:null,{passive:true})
 element.addEventListener('touchend',e=>{
  if(!touch)return
  const end=e.changedTouches[0], x=end.clientX-touch.clientX, y=end.clientY-touch.clientY
  if(Math.abs(x)>55&&Math.abs(x)>Math.abs(y)*1.8)fn(x<0?1:-1)
  touch=null
 },{passive:true})
}
swipe(panel,d=>move?.(d))
function detail(id,ids,source,context='',direction=0){
 const el=products.get(id), index=ids.indexOf(id)
 const name=el.querySelector('.name').textContent
 const desc=el.querySelector('.description')?.textContent||''
 const category=el.closest('section').querySelector('h3').textContent
 const frame=el.querySelector('.frame').cloneNode(true)
 const img=frame.querySelector('img')
 if(context==='special'){
  img.src=specials[specialIds.indexOf(id)].querySelector('img').src
  img.width=410
  img.height=619
  frame.style.setProperty('--ratio',410/619)
 }
 img.loading='eager'
 img.alt=name
 const from=source?.getBoundingClientRect()
 const back={match:'Try again',saved:'My Selection'}[context]
 display('product',`<div><small>${context==='match'?'Your perfect match':category}</small><h3 id="detailName">${name}</h3>
 ${desc?'<p class="description">'+desc+'</p>':''}
 ${el.querySelector('.cost').outerHTML}
 <span class="detailTools"><button class="keep" data-save="${id}"></button>${ids.length>1?controls('drink',index,ids.length):''}</span>
 ${back?'<button class="return">'+back+'</button>':''}</div>`)
 panel.prepend(frame)
 refreshSaved()
 $('.keep').onclick=()=>{
  save(id)
  if(context==='saved'&&!saved.has(id))showSaved()
 }
 if(back)$('.return').onclick=context==='saved'?showSaved:()=>quiz([])
 if(ids.length>1)bindPaging(d=>detail(ids[(index+d+ids.length)%ids.length],ids,null,context,d))
 if(!reduce.matches){
  const to=frame.getBoundingClientRect()
  const first=from&&from.width?`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width})`:`translateX(${direction*32}px) scale(.96)`
  frame.animate([{transform:first,opacity:.4},{transform:'none',opacity:1}],{duration:440,easing:'cubic-bezier(.2,.8,.2,1)'})
 }
}
for(const [id,el] of products)el.onclick=()=>detail(id,[...el.closest('.items').querySelectorAll('.item')].map(x=>x.dataset.id),el.querySelector('.photo'))
function showSaved(){
 const ids=[...saved]
 display('saved',`<div><small>Kardenil</small><h3 id="detailName">My Selection</h3>
 <p class="description">${!ids.length?'Tap the heart beside a drink or small bite to save it here.':stored?'Saved on this device.':'Saved for this visit only.'}</p>
 <div class="savedList"></div><button class="return">Explore the menu</button></div>`)
 for(const id of ids){
  const el=products.get(id)
  const row=document.createElement('article')
  row.innerHTML=`<button class="openSaved"><img src="${el.querySelector('img').src}" alt=""><span>${el.querySelector('.name').textContent}${el.querySelector('.cost').outerHTML}</span></button><button data-save="${id}">${heart}</button>`
  row.firstElementChild.onclick=()=>detail(id,ids,null,'saved')
  row.lastElementChild.onclick=()=>{save(id);showSaved()}
  $('.savedList').append(row)
 }
 refreshSaved()
 $('.return').onclick=()=>{modal.close();$('#menu').scrollIntoView()}
}
$('.selection').onclick=showSaved

// Rows are moods, columns are flavours. Only the chosen alcohol group is eligible.
const matches=[
 [['smash','blush','muse','paleale'],['angel','red','rhubarb','velvet'],['brownie','blue','muse','velvet'],['brownie','red','rhubarb','velvet']],
 [['hour','garden','ruby','crodino'],['cosy','ruby','purple','crodino'],['orchard','purple','ruby','espresso'],['amber','harvest','purple','americano']]
]
const questions=[
 ['What are you in the mood for?',['Refreshing','Romantic','Bold','Cosy']],
 ['Which flavour speaks to you?',['Sweet','Fruity','Tart','Bitter']],
 ['How would you like it?',['With alcohol','Alcohol-free']]
]
function quiz(answers){
 const step=answers.length
 const [title,choices]=questions[step]
 display('quiz',`<div><small>Find your perfect drink &nbsp; · &nbsp; 0${step+1} / 03</small><h3 id="detailName">${title}</h3>
 <section class="choices">${choices.map(choice=>'<button>'+choice+'</button>').join('')}</section>
 ${step?'<button class="return">Back</button>':''}</div>`)
 if(step)$('.return').onclick=()=>quiz(answers.slice(0,-1))
 all('.choices button').forEach((btn,i)=>btn.onclick=()=>{
  if(step<2)return quiz([...answers,i])
  const id=matches[i][answers[0]][answers[1]]
  detail(id,[id],null,'match')
  const reasons={
   smash:'Watermelon and mint give this gin cocktail a cool, sweet finish.',
   blush:'Fresh strawberry leads, with a little lime to keep it bright.',
   muse:'Sorrel and lime give tequila a sharp, green edge.',
   paleale:'Dry hopping brings a fresh aroma to the bitter finish of this pale ale.',
   angel:'Coconut and agave give this margarita a soft sweetness.',
   red:'Pomegranate brings tart fruit and a deep ruby colour.',
   rhubarb:'A double hit of rhubarb and fresh lemon.',
   velvet:'Espresso balances the sweetness of vanilla and chocolate.',
   brownie:'A spoonful of brownie crumble to finish your whisky and coffee.',
   blue:'Gin gives the blueberry a little bite.',
   hour:'Ripe mango and orange with a lift of ginger ale.',
   garden:'A crisp green apple base with cool cucumber and mint.',
   ruby:'Tart pomegranate and raspberry with a sparkling finish.',
   crodino:'A bittersweet aperitif with a citrus edge.',
   cosy:'Almond milk rounds out a trio of berries.',
   purple:'Blackberries and a tart hibiscus finish.',
   orchard:'Salted caramel and rosemary bring out the sweetness of red apple.',
   espresso:'A short, intense coffee with a lingering bitter finish.',
   amber:'Pear, cinnamon and maple syrup make a mellow autumn blend.',
   harvest:'Mango, peach and honey folded into yoghurt.',
   americano:'A longer black coffee to sip slowly.'
  }
  const reason=document.createElement('p')
  reason.className='reason'
  reason.textContent=reasons[id]
  $('#detailName').after(reason)
 })
}
all('.finder').forEach(btn=>btn.onclick=()=>{navigation(false);quiz([])})

const reel=$('.reel'), specials=all('[data-special]')
const specialIds=specials.map(btn=>btn.dataset.special)
specials.forEach(btn=>btn.onclick=()=>detail(btn.dataset.special,specialIds,btn.querySelector('img'),'special'))
all('#signatures .controls button').forEach((btn,i)=>btn.onclick=()=>{
 const stride=specials[1].offsetLeft-specials[0].offsetLeft
 const limit=reel.scrollWidth-reel.clientWidth
 const x=reel.scrollLeft
 reel.scrollTo({left:i?(x>=limit-2?0:x+stride):(x<=2?limit:x-stride),behavior:reduce.matches?'instant':'smooth'})
})

const rooms=all('.rooms button'), view=$('.roomView')
let room=0
function visit(index,large=false){
 room=(index+rooms.length)%rooms.length
 rooms.forEach((b,i)=>b.setAttribute('aria-pressed',room===i))
 const button=rooms[room]
 const photo=button.querySelector('img').cloneNode()
 photo.loading='lazy'
 view.querySelector('img')?.remove()
 view.prepend(photo)
 view.classList.toggle('facade',room===0)
 if(large){
  display('lightbox',`<div><h3 id="detailName">${button.querySelector('span').lastChild.textContent}</h3>${controls('room',room,rooms.length)}</div>`)
  const full=photo.cloneNode()
  full.loading='eager'
  const print=document.createElement('figure')
  if(room===0)print.className='facade'
  print.append(full)
  panel.prepend(print)
  bindPaging(d=>visit(room+d,true))
 }
}
rooms.forEach((btn,i)=>btn.onclick=()=>visit(i))
all('#inside .controls button').forEach((btn,i)=>btn.onclick=()=>visit(room+(i?1:-1)))
view.onclick=()=>visit(room,true)
swipe(view,d=>visit(room+d))
visit(0)

const founders=$('#founders')
function placeLetters(){
 const bounds=$('.letters').getBoundingClientRect()
 const names=all('.founderNames span')
 all('.letters span').forEach((part,i)=>{
  const name=names[i].getBoundingClientRect()
  const centre=bounds.left+part.offsetLeft+part.offsetWidth/2
  part.style.setProperty('--start',(name.left+name.width/2-centre)+'px')
 })
}
placeLetters()
document.fonts.ready.then(placeLetters)
window.addEventListener('resize',placeLetters)
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  target.classList.add('in')
  reveal.unobserve(target)
 }
},{threshold:.25})
all('.feature,#founders').forEach(el=>reveal.observe(el))

const home=$('#home'), weather=document.createElement('div')
weather.className='weather'
weather.setAttribute('aria-hidden','true')
home.prepend(weather)
for(let i=0;i<5;i++){
 const leaf=document.createElement('i')
 leaf.style.cssText=`left:${[1,42,82,89,20][i]}%;--delay:-${[4,11,6,14,1][i]}s;--duration:${[17,21,14,19,23][i]}s;--width:${[42,20,34,57,25][i]}px`
 weather.append(leaf)
}
const rain=document.createElement('div')
rain.className='rain'
for(let i=0;i<24;i++){
 const drop=document.createElement('i')
 drop.style.cssText=`left:${(i*37)%100}%;top:${(i*13)%74}%;animation-delay:-${i*.93}s;animation-duration:${5+i%6}s`
 rain.append(drop)
}
weather.append(rain)
const desktop=matchMedia('(hover:hover) and (pointer:fine) and (min-width:921px)')
home.addEventListener('pointermove',e=>{
 if(!desktop.matches||reduce.matches)return
 weather.style.translate=((e.clientX/innerWidth-.5)*-30)+'px '+((e.clientY/innerHeight-.5)*-14)+'px'
 $('.scenes').style.translate=((e.clientX/innerWidth-.5)*9)+'px '+((e.clientY/innerHeight-.5)*6)+'px'
})
new IntersectionObserver(([entry])=>home.classList.toggle('rest',!entry.isIntersecting)).observe(home)
if(location.protocol==='file:') for(const link of all('.filmLink')) if(link.href.endsWith('/')) link.href+='index.html'

