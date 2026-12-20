import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
try{
 const p=await browser.newPage({offline:true,viewport:{width:390,height:844},reducedMotion:'reduce'})
 p.setDefaultTimeout(4000)
 p.on('pageerror',e=>console.error(e.message))
 await p.goto(new URL('../Kardenil.html',import.meta.url).href)
 for(const id of [1,2,0]){
  await p.click('[aria-label="Next scene"]')
  await p.waitForSelector('.scene'+id+'.active')
  await p.locator('picture.active img').evaluate(img=>img.decode())
 }
 await p.click('.cta')
 for(const tab of await p.locator('#tabs button').all()){
  await p.click('.picker')
  await tab.click()
  await p.locator('.group:visible img').evaluateAll(imgs=>Promise.all(imgs.map(img=>{img.loading='eager';return img.decode()})))
 }
 const imgs=p.locator('.item img')
 assert.equal(await imgs.count(),48)
 assert.ok(await imgs.evaluateAll(nodes=>nodes.every(el=>el.naturalWidth>0)))
 assert.equal(await p.locator('#story time').textContent(),'12 October 2021')
 console.log('Offline scenes, 48 images and date OK')
}finally{await browser.close()}

