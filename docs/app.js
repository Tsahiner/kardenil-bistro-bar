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
all('button.item').forEach(el=>el.onclick=()=>{
 const name=el.querySelector('.name').textContent
 const desc=el.querySelector('.description')?.textContent
 const category=el.closest('section').querySelector('h3').textContent
 const frame=el.querySelector('.frame').cloneNode(true)
 frame.querySelector('img').loading='eager'
 frame.querySelector('img').alt=name
 $('.content').innerHTML=`<div><small>${category}</small><h3 id="detailName">${name}</h3><p class="description">${desc||''}</p></div>`
 $('.content').prepend(frame)
 $('.content div').append(el.querySelector('.cost').cloneNode(true))
 modal.showModal()
 modal.scrollTop=0
})
$('.close').onclick=()=>modal.close()
modal.onclick=e=>{if(e.target===modal)modal.close()}
const reveal=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
  target.classList.add('in')
  reveal.unobserve(target)
 }
},{threshold:.18})
all('.feature').forEach(el=>reveal.observe(el))
