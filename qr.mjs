import QRCode from 'qrcode'
import sharp from 'sharp'
import jsQR from 'jsqr'
import fs from 'node:fs/promises'
import assert from 'node:assert/strict'
const url=new URL(process.argv[2])
assert.ok(url.protocol==='https:'&&url.hostname.endsWith('.github.io')&&url.pathname==='/kardenil-bistro-bar/'&&!url.search&&!url.hash)
const res=await fetch(url)
assert.ok(res.ok && res.url===url.href && (await res.text()).includes('Kardenil Bistro &amp; Bar'))
const opt={margin:5,errorCorrectionLevel:'H',color:{dark:'#0b211b',light:'#ffffff'}}
await fs.mkdir('presentation',{recursive:true})
await fs.writeFile('presentation/kardenil.svg',await QRCode.toString(url.href,{...opt,type:'svg'}))
const png=await QRCode.toBuffer(url.href,{...opt,scale:48})
await fs.writeFile('presentation/kardenil.png',png)
const code=await sharp(png).resize(730,730,{kernel:'nearest'}).png().toBuffer()
const logo=await sharp('site/img/logo.webp').resize(215).png().toBuffer()
const title=Buffer.from(`<svg width="1920" height="1080"><rect width="100%" height="100%" fill="#0b211b"/><rect x="36" y="36" width="1848" height="1008" fill="none" stroke="#dbb27d" stroke-width="2"/><g text-anchor="middle" font-family="Georgia" fill="#fff2db"><text x="534" y="530" font-size="118">KARDENIL</text><text x="534" y="615" font-size="34" letter-spacing="12" fill="#dbb27d">BISTRO &amp; BAR</text><text x="534" y="755" font-size="47" font-style="italic">Three Names, One Place.</text><text x="1405" y="964" font-size="34" letter-spacing="4">EXPLORE THE MENU</text></g></svg>`)
const slide=await sharp(title).composite([{input:logo,left:426,top:150},{input:code,left:1040,top:138}]).png().toBuffer()
await fs.writeFile('presentation/kardenil-slide.png',slide)
for(const input of [png,slide,'presentation/kardenil.svg']){
 const {data,info}=await sharp(input,{density:input.toString().endsWith('.svg')?1440:72}).resize(1100).ensureAlpha().raw().toBuffer({resolveWithObject:true})
 assert.equal(jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data,url.href)
}
console.log('Verified PNG, SVG and slide:',url.href)
