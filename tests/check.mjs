import assert from 'node:assert/strict'
import fs from 'node:fs'
import { chromium, webkit } from 'playwright'
import { menu } from '../menu.mjs'
const base=process.env.URL||'http://127.0.0.1:4173/kardenil-bistro-bar/'
const engine=process.env.ENGINE||'chromium'
const browser=await (engine==='webkit'?webkit:chromium).launch()
const prices=[
 [12,11.5,11.5,11.5,11.5,12,12,11.5,13,11.5],
 [8,8,7.5,8,7.5],[7,7,7,7,7],
 [9,34,8.5,32,8.5,32,8.5,32,8.5,32,9,34],
 [6.5,6.5,7,6.5],[3,3.8,3.5,4.2,3.8,4.5,4.5,3.5,4],[3,3.5,3.5,4.5,4.5,4.5],[4,4,4,3.5]
]
fs.mkdirSync('shots',{recursive:true})
try{
 for(const [width,height] of [[320,568],[360,800],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[1920,1080]]){
 const p=await browser.newPage({viewport:{width,height},hasTouch:width<=768,reducedMotion:'reduce'})
 p.setDefaultTimeout(5000)
 const errors=[]
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
 const shoot=async name=>{await p.evaluate(()=>Promise.all([...document.images].filter(i=>i.offsetWidth&&i.getBoundingClientRect().top<innerHeight).map(i=>i.decode())));await p.screenshot({path:'shots/'+engine+'-'+width+'-'+name+'.png'})}
 const fits=async part=>assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('.item,.intro,nav,.caption,.picker,.feature h2')].every(e=>e.scrollWidth<=e.clientWidth+1)),width+' overflow '+part)
 await p.goto(base)
 await p.evaluate(()=>document.fonts.ready)
 assert.equal(await p.locator('h1').evaluate(el=>getComputedStyle(el).animationName),'none')
 await fits('home')
 await shoot('home')
 await p.click('[aria-label="Next scene"]')
 await p.waitForSelector('.scene1.active')
 await shoot('window')
 await p.click('[aria-label="Next scene"]')
 await p.waitForSelector('.scene2.active')
 await shoot('morning')
 await p.click('[aria-label="Previous scene"]')
 await p.waitForSelector('.scene1.active')
 if(width<=920){await p.click('.hamburger');await p.click('nav a[href="#menu"]')}
 else await p.click('.cta')
 await p.waitForURL('**/#menu')
 await shoot('menu')
 for(let i=0;i<menu.length;i++){
 if(i===1)await p.locator('#group0 .item').last().evaluate(el=>el.scrollIntoView())
 if(width<=920)await p.click('.picker')
 await p.locator('#tabs button').nth(i).click()
 const group=p.locator('#group'+i)
 assert.equal(await group.isVisible(),true)
 assert.deepEqual(await group.locator('.name').allTextContents(),menu[i].items.map(r=>r[0]))
 assert.deepEqual((await group.locator('b').allTextContents()).flatMap(s=>s.split(' / ')),prices[i].map(n=>'£'+n.toFixed(2)))
 await fits(i)
 const top=await group.locator('h3').evaluate(el=>el.getBoundingClientRect().top)
 assert.ok(top>=50 && top<180, width+' category '+i+' heading '+top)
 await group.locator('img').evaluateAll(els=>Promise.all(els.map(el=>{el.loading='eager';return el.decode()})))
 if(i>=2)await shoot('group'+i)
 assert.equal(await group.locator('.item img').count(),menu[i].items.length)
 const buttons=await group.locator('button.item').all()
 for(const [j,btn] of buttons.entries()){
 if(j>0&&width!==390)break
 await btn.click()
 assert.equal(await p.locator('#detailName').textContent(),await btn.locator('.name').textContent())
 await p.locator('dialog img').evaluate(img=>img.decode())
 assert.deepEqual(await p.locator('dialog .cost').allTextContents(),await btn.locator('.cost').allTextContents())
 if((i===3||i===4)&&!j)await shoot('bottle'+i)
 if(!i&&!j)await shoot('detail')
 if(j%2)await p.keyboard.press('Escape')
 else await p.click('.close')
 }
 }
 await p.locator('#story').evaluate(el=>el.scrollIntoView())
 await shoot('story')
 await p.click('footer a[href="#home"]')
 await p.waitForURL('**/#home')
 await p.reload()
 await p.locator('.brand img').evaluate(el=>el.decode())
 assert.deepEqual(errors,[])
 console.log(engine,width,'OK')
 await p.close()
 }
 const normal=await browser.newPage()
 await normal.goto(base)
 await normal.click('.cta')
 await normal.waitForURL('**/#menu')
 await normal.waitForTimeout(1000)
 assert.ok(await normal.locator('#menu').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<2))
}finally{await browser.close()}
