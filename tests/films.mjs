import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=process.env.URL||'http://127.0.0.1:4173/kardenil-bistro-bar/'
const browser=await chromium.launch({channel:process.env.CHANNEL,timeout:12000})
try{
 const p=await browser.newPage({reducedMotion:'reduce'})
 p.setDefaultTimeout(8000)
 const errors=[], media=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url());if(r.url().endsWith('.mp4'))media.push(r.status())})
 await p.goto(base);console.log(p.url())
 for(const width of [320,360,390,430,768,921,1024,1151,1440,1920]){
  await p.setViewportSize({width,height:width<768?810:900})
  await p.evaluate(()=>document.fonts.ready)
  if(width>920)assert.ok(await p.evaluate(()=>document.querySelector('nav').getBoundingClientRect().right<document.querySelector('.clock').getBoundingClientRect().left),String(width))
 }
 await p.locator('nav a[href="#films"]').click()
 await p.locator('.filmLink img').evaluateAll(a=>Promise.all(a.map(i=>i.decode())))
 await p.locator('#films').screenshot({path:'shots/films.png'})
 await p.setViewportSize({width:390,height:844})
 await p.locator('#films').screenshot({path:'shots/films390.png'})
 assert.equal(media.length,0)
 await p.locator('.filmLink').first().click()
 await p.waitForURL('**/glassware/')
 for(const [id,seconds] of [['glassware',196.4],['beverage-tree',215.58]]){
  await p.goto(base+id+'/')
  for(const width of [320,360,390,430,768,1024,1440,1920]){
   await p.setViewportSize({width,height:width<768?810:900})
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(width===390||width===1440)await p.screenshot({path:'shots/'+id+width+'.png'})
  }
  await p.locator('video').evaluate(async v=>{v.muted=true;await v.play()})
  await p.waitForFunction(()=>document.querySelector('video').currentTime>.15)
  const d=await p.locator('video').evaluate(v=>{v.pause();return v.duration})
  assert.ok(Math.abs(d-seconds)<.2)
  for(const t of [90,d-1]){
   await p.locator('video').evaluate((v,t)=>v.currentTime=t,t)
   await p.waitForFunction(t=>{const v=document.querySelector('video');return !v.seeking&&v.readyState>=2&&Math.abs(v.currentTime-t)<.2},t)
  }
  console.log(id,d,'OK')
  await p.locator('.credits a').click()
  assert.ok(!p.url().includes('/'+id+'/'))
  await p.locator('.mast a').first().click()
  await p.waitForURL('**/index.html#films')
 }
 console.log(media,errors)
 assert.ok(media.includes(206))
 assert.deepEqual(errors,[])
}finally{await browser.close()}


