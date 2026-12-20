import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import fs from 'node:fs'
const browser=await chromium.launch()
const url=process.env.URL||'http://127.0.0.1:4173/kardenil-bistro-bar/'
fs.mkdirSync('work',{recursive:true})
fs.mkdirSync('shots/preview',{recursive:true})
try{
for(const [width,height] of [[390,844],[1440,900],[320,568],[768,1024],[1024,768],[430,932],[360,800],[1920,1080]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.setDefaultTimeout(process.env.URL?15000:4000)
 const click=s=>p.click(s)
 const shoot=async n=>{
  if(![390,1440,320].includes(width))return
  await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.offsetWidth&&i.getBoundingClientRect().top<innerHeight).map(i=>i.decode())))
  const data=await p.screenshot({path:'shots/preview/'+width+'-'+n+'.png'})
  await sharp(data).resize(Math.min(width,780)).jpeg({quality:89}).toFile('work/'+width+n+'.jpg')
 }
 const scroll=async sel=>p.locator(sel).evaluate(el=>el.scrollIntoView())
 const swipe=async sel=>{
  const client=await p.context().newCDPSession(p)
  const box=await p.locator(sel).boundingBox()
  const y=box.y+box.height*.45
  for(const [type,x] of [['touchStart',.8],['touchMove',.5],['touchMove',.25],['touchEnd',0]]){
   await client.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x:box.x+box.width*x,y}]:[]})
  }
  await client.detach()
 }
 await p.goto(url)
 await p.evaluate(()=>document.fonts.ready)
 await click('.cta')
 await shoot('menu')
 await click('[data-save="angel"]')
 await p.reload()
 await p.waitForSelector('[data-save="angel"][aria-pressed=true]')
 await click('.selection')
 await shoot('saved')
 await click('.openSaved')
 await click('.keep')
 assert.equal(await p.locator('.savedList article').count(),0)
 await click('.close')
 await click('.menuTools .finder')
 await shoot('quiz')
 await click('.choices button:first-child')
 await click('.return')
 await click('.choices button:nth-child(3)')
 await click('.choices button:nth-child(4)')
 await click('.choices button:nth-child(2)')
 assert.equal(await p.textContent('#detailName'),'Espresso')
 await click('.return')
 for(const i of [1,2,1])await click('.choices button:nth-child('+i+')')
 await shoot('match')
 assert.equal(await p.textContent('#detailName'),'Strawberry Blush')
 await click('.close')
 await scroll('#signatures')
 await shoot('signatures')
 await click('#signatures .controls button:last-child')
 assert.ok(await p.locator('.reel').evaluate(el=>el.scrollLeft>1))
 await click('[data-special="velvet"]')
 await shoot('detail')
 if(width===390)await swipe('dialog .frame')
 else await p.keyboard.press('ArrowRight')
 assert.equal(await p.textContent('#detailName'),'Angel Margarita')
 await click('.close')
 await scroll('#founders')
 await shoot('name')
 await scroll('#inside')
 await shoot('inside')
 if(width===390)await swipe('.roomView')
 else await click('#inside .controls button:last-child')
 assert.equal(await p.locator('.rooms button:nth-child(2)').getAttribute('aria-pressed'),'true')
 await click('.roomView')
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.textContent('#detailName'),'The bar')
 await click('.close')
 assert.deepEqual(errors,[])
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 console.log(width,'OK')
 await p.close()
}
const p=await browser.newPage({viewport:{width:1440,height:900}})
await p.goto(url)
await p.waitForTimeout(1600)
await p.screenshot({path:'shots/preview/hero.png'})
await p.locator('#founders').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
await p.waitForSelector('#founders.in')
await p.waitForTimeout(3000)
assert.ok(await p.locator('.letters span').evaluateAll(els=>els.every(el=>Math.abs(el.getBoundingClientRect().left-el.offsetParent.getBoundingClientRect().left-el.offsetLeft)<1)))
console.log('Animation OK')
}finally{await browser.close()}
