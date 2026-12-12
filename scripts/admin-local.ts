import { readFile, writeFile, rename, unlink, access } from "node:fs/promises";
import { resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { Plugin } from "vite";
import { validateSnapshot,type Snapshot } from "../src/lib/schema";

const files={site:"src/config/site.json",demo:"src/data/places.demo.json",verified:"src/data/places.verified.json"} as const;
const keys=Object.keys(files) as (keyof Snapshot)[];
const local=(host:string)=>["localhost","127.0.0.1","::1","[::1]","::ffff:127.0.0.1"].includes(host);
export function adminLocal():Plugin {
  let busy=false;
  return {name:"cirebon-local-editor",apply:"serve",configureServer(server){
    server.middlewares.use("/__cirebon_local_save",async(req,res)=>{
      res.setHeader("Content-Type","text/plain; charset=utf-8");
      res.setHeader("Cache-Control","no-store");
      const fail=(code:number,message:string)=>{res.statusCode=code;res.end(message)};
      if(req.method!=="POST")return fail(405,"Gunakan POST.");
      const origin=req.headers.origin;
      if(!origin || !URL.canParse(origin) || !local(req.socket.remoteAddress??"") ||
        !local(new URL(origin).hostname) || new URL(origin).host!==req.headers.host ||
        !["localhost","127.0.0.1","::1"].includes(String(server.config.server.host ?? "localhost")) ||
        req.headers["content-type"]!=="application/json")return fail(403,"Hanya editor lokal dengan origin yang sama.");
      if(busy)return fail(409,"Penyimpanan sedang berlangsung.");
      busy=true;
      const root=server.config.root, staging=new Map<string,string>(),written:string[]=[];
      const originals=new Map<string,string>();
      try{
        const chunks:Buffer[]=[];let bytes=0;
        for await(const part of req){bytes+=part.length;if(bytes>3_000_000)return fail(413,"Data terlalu besar.");chunks.push(Buffer.from(part))}
        const {base,next}=JSON.parse(Buffer.concat(chunks).toString("utf8"));
        const clean=validateSnapshot(next);
        for(const key of keys){
          const path=resolve(root,files[key]);const original=await readFile(path,"utf8");
          if(JSON.stringify(JSON.parse(original))!==JSON.stringify(base?.[key]))return fail(409,"File sumber telah berubah. Ekspor draft, lalu muat ulang dan bandingkan.");
          originals.set(path,original);
        }
        const images=[clean.site.identity.logo,clean.site.identity.favicon,...[...clean.demo,...clean.verified].filter(p=>p.photo).map(p=>`images/${p.photo!.includes(".")?p.photo:p.photo+".webp"}`)].filter(Boolean);
        for(const path of new Set(images)){try{await access(resolve(root,"public",path))}catch{return fail(422,`Salin aset ${path} ke public terlebih dahulu.`)}}
        for(const key of keys){
          if(JSON.stringify(next[key])===JSON.stringify(base[key]))continue;
          const path=resolve(root,files[key]);const temp=path+"."+randomUUID()+".tmp";staging.set(path,temp);
          await writeFile(temp,JSON.stringify(next[key],null,2)+"\n",{flag:"wx"});
        }
        for(const [path,temp] of staging){await rename(temp,path);written.push(path)}
        res.end("File proyek tersimpan. Periksa perubahan Git sebelum build dan publikasi.");
      }catch(error){
        for(const path of written.reverse())await writeFile(path,originals.get(path)!);
        fail(422,error instanceof SyntaxError?"JSON tidak valid.":error instanceof Error?error.message:"Gagal menyimpan.");
      }finally{await Promise.allSettled([...staging.values()].map(p=>unlink(p)));busy=false}
    });
  }};
}
