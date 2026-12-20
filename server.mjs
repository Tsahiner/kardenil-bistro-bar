import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp',woff2:'font/woff2',txt:'text/plain'}
createServer(async(req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname.replace(/^\/(kardenil-bistro-bar\/)?/,'')||'index.html'
 try{
 if(!/^[\w./-]+$/.test(path)||path.includes('..'))throw Error()
 const data=await readFile(new URL('./dist/'+path,import.meta.url))
 res.setHeader('Content-Type',mime[path.split('.').pop()]||'application/octet-stream')
 res.end(data)
 }catch{res.writeHead(404).end()}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/kardenil-bistro-bar/'))
