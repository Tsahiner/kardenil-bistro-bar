import {createServer} from 'node:http'
import {createReadStream} from 'node:fs'
import {stat} from 'node:fs/promises'
const mime={html:'text/html; charset=utf-8',css:'text/css',js:'application/javascript',webp:'image/webp',woff2:'font/woff2',txt:'text/plain',mp4:'video/mp4'}
createServer(async(req,res)=>{
 let path=new URL(req.url,'http://localhost').pathname.replace(/^\/(kardenil-bistro-bar\/)?/,'')
 try{
 if(!/^[\w./-]*$/.test(path)||path.includes('..'))throw Error()
 if(!path||path.endsWith('/'))path+='index.html'
 const file=new URL('./dist/'+path,import.meta.url)
 const info=await stat(file)
 if(info.isDirectory())return res.writeHead(301,{Location:'/'+new URL(req.url,'http://localhost').pathname.slice(1)+'/'}).end()
 const size=info.size
 res.setHeader('Content-Type',mime[path.split('.').pop()]||'application/octet-stream')
 res.setHeader('Accept-Ranges','bytes')
 const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
 let start=0,end=size-1
 if(range){
  start=range[1]?Number(range[1]):Math.max(0,size-Number(range[2]))
  if(range[1]&&range[2])end=Math.min(end,Number(range[2]))
  if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end()
  res.statusCode=206
  res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`)
 }
 res.setHeader('Content-Length',end-start+1)
 if(req.method==='HEAD')return res.end()
 const stream=createReadStream(file,{start,end})
 res.on('close',()=>stream.destroy())
 stream.on('error',()=>res.destroy()).pipe(res)
 }catch{res.writeHead(404).end()}
}).listen(4173,'127.0.0.1',()=>console.log('http://127.0.0.1:4173/kardenil-bistro-bar/'))
