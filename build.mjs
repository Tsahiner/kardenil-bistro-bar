import sharp from 'sharp'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {menu} from './menu.mjs'
fs.cpSync('site','dist',{recursive:true})
fs.mkdirSync('dist/fonts',{recursive:true})
for(const [family,style,weight,name] of [['cormorant-garamond','normal',400,'serif'],['cormorant-garamond','italic',400,'italic'],['manrope','normal',500,'sans']]){
 const path='node_modules/@fontsource/'+family
 fs.copyFileSync(path+'/files/'+family+'-latin-'+weight+'-'+style+'.woff2','dist/fonts/'+name+'.woff2')
 fs.copyFileSync(path+'/LICENSE','dist/fonts/'+family+'-LICENSE.txt')
}
fs.copyFileSync('node_modules/@fontsource/manrope/files/manrope-latin-ext-500-normal.woff2','dist/fonts/extended.woff2')
const photos=new Map()
const dimensions=new Map()
for(const [name,,,key] of menu.flatMap(group=>group.items)){
 if(!key)throw Error('Missing photo for '+name)
 const image=sharp('site/img/'+key+'.webp')
 const pixels=(await image.raw().toBuffer()).toString('base64')
 if(photos.has(pixels))throw Error('Duplicate product photos: '+photos.get(pixels)+' and '+key)
 photos.set(pixels,key)
 dimensions.set(key,await image.metadata())
}
const money=p=>'£'+(p/100).toFixed(2)
const nav=menu.map((m,i)=>`<button aria-controls="group${i}" aria-pressed="${!i}">${m.short||m.title}</button>`).join('')
const groups=menu.map(({parent,title,items,sizes},i)=>`
<section id="group${i}" class="group gallery">
 ${parent?`<small>${parent}</small>`:''}<h3>${title}</h3>
 <div class="items">${items.map(([name,price,desc,img],j)=>{
 const {width,height}=dimensions.get(img)
 const cost=sizes?price.map((x,k)=>`<span class="measure"><span>${sizes[k]}</span><b>${money(x)}</b></span>`).join(''):'<b>'+[price].flat().map(money).join(' / ')+'</b>'
 const branded=i===3||i===4
 return `<div class="dish"><button data-id="${img}" class="item" style="--i:${j%5}" aria-haspopup="dialog">
 <span class="photo"><span class="frame ${branded?'bottle '+img:''}" style="--ratio:${width/height}"><img src="img/${img}.webp" alt="" loading="lazy" width="${width}" height="${height}"></span><span class="expand" aria-hidden="true">+</span></span>
 <span class="copy"><span class="name">${name}</span>${desc?`<span class="description">${desc}</span>`:''}</span><span class="cost">${cost}</span></button>
 <button class="save" data-save="${img}" aria-label="Save ${name}" aria-pressed="false"><svg><use href="#heart"/></svg></button></div>`
 }).join('')}</div></section>`).join('')
const specials=[
 ['red','Tart pomegranate meets the soft, silky finish of egg white.'],
 ['velvet','A dark espresso heart with a quiet note of vanilla and chocolate.'],
 ['angel','Coconut softens the edges of blanco tequila. Cointreau brings a bright orange finish.'],
 ['brownie','Whisky, espresso and a crumble of brownie. A final course in a glass.'],
 ['blue','Blueberries and gin, lifted by lime and softened with milk.']
].map(([key,line],i)=>{
 const [name,price]=menu[0].items.find(row=>row[3]===key)
 return `<button data-special="${key}" aria-haspopup="dialog"><img src="img/art${key}.webp" alt="" loading="lazy"><small>0${i+1} &nbsp; / &nbsp; ${money(price)}</small><span>${name.split(' – ')[0]}</span><p>${line}</p></button>`
}).join('')
const rooms=[
 ['front','Arrival','A green awning above the rain-slick pavement'],
 ['salon','The dining room','Tables for two beside velvet banquettes'],
 ['bar','The bar','Brass shelves and a dark marble counter'],
 ['fire','By the fire','Two armchairs by the library fireplace']
].map(([key,name,alt],i)=>`<button aria-pressed="${i===0}"><img width="760" height="504" loading="lazy" src="img/art${key}.webp" alt="${alt}"><span><small>0${i+1}</small>${name}</span></button>`).join('')
fs.writeFileSync('dist/index.html',fs.readFileSync('index.html','utf8').replace('<!--tabs-->',nav).replace('<!--groups-->',groups).replace('<!--specials-->',specials).replace('<!--rooms-->',rooms))
console.log('Built', menu.flatMap(x=>x.items).length, 'items')

// Portable copy for presentations without a connection or a running server.
function embed(path){
 const mime=path.endsWith('.woff2')?'font/woff2':'image/webp'
 return 'data:'+mime+';base64,'+fs.readFileSync('dist/'+path,'base64')
}
const scenes={}
for(const id of [1,2])for(const size of ['scene','mid','mobile']){
 const key=size+id
 scenes[key]=embed('img/'+key+'.webp')
}
const html=fs.readFileSync('dist/index.html','utf8')
 .replace('<script defer src="app.js"></script>','')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+fs.readFileSync('dist/style.css','utf8')+'</style>')
 .replace(/img\/\w+\.webp|fonts\/\w+\.woff2/g,embed)
 .replace('</body>',()=>'<script>window.embeddedScenes='+JSON.stringify(scenes)+';\n'+fs.readFileSync('dist/app.js','utf8')+'</script></body>')
fs.writeFileSync('Kardenil.html',html)

// Refresh cached scripts and styles when a new release changes their contents.
const page=fs.readFileSync('dist/index.html','utf8')
fs.writeFileSync('dist/index.html',page.replace(/(style\.css|app\.js)"/g,(_,file)=>{
 const version=createHash('sha256').update(fs.readFileSync('dist/'+file)).digest('hex').slice(0,12)
 return file+'?v='+version+'"'
}))
