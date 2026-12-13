import {afterEach,describe,expect,it,vi} from "vitest";
import {mkdtemp,mkdir,writeFile,readFile,rm} from "node:fs/promises";
import {resolve,join} from "node:path";
import {createServer} from "vite";
import type {AddressInfo} from "node:net";
import {baseline,changes,csvRows,draftKey,importData,loadDraft,stable} from "../../src/admin/model";
import {contrast,siteSchema} from "../../src/config/site.schema";
import {validateSnapshot} from "../../src/lib/schema";
import {adminLocal} from "../../scripts/admin-local";

afterEach(()=>vi.unstubAllGlobals());
describe("dashboard admin",()=>{
  it("menerima ekspor lengkap tanpa perbedaan",()=>{const data=importData("cadangan.json",JSON.stringify(baseline),baseline);expect(changes(baseline,data)).toEqual([])});
  it("menolak ID yang masih digunakan dan sumber tanpa HTTPS",()=>{
    const data=structuredClone(baseline);data.site.taxonomy.categories=[];expect(()=>validateSnapshot(data)).toThrow(/taksonomi/);
    expect(siteSchema.safeParse({...baseline.site,seo:{...baseline.site.seo,canonical:"http://contoh.test"}}).success).toBe(false);
  });
  it("menghitung kontras dan perubahan per bagian",()=>{expect(contrast("#ffffff","#000000")).toBe(21);expect(contrast("#12372a","#12372a")).toBe(1);
    const data=structuredClone(baseline);data.site.home.title="Cerita warga";expect(changes(baseline,data).map(d=>d.path)).toEqual(["site.home"])});
  it("melaporkan baris salah pada impor dan mempertahankan sumber",()=>{expect(()=>importData("tempat.json",'[{},{}]',baseline)).toThrow(/Baris 2/);
    expect(csvRows('id,name,priceMin\r\ncontoh,"Kopi, sore",12000')).toEqual([{id:"contoh",name:"Kopi, sore",priceMin:12000}]);
    expect(()=>csvRows("id,coords\ncontoh,salah")).toThrow(/Baris 2/);
  });
  it("mendeteksi draf korup, sumber berbeda dan storage diblokir",()=>{
    vi.stubGlobal("localStorage",{getItem:()=>"{rusak"});expect(loadDraft().recovery).toBe("{rusak");
    vi.stubGlobal("localStorage",{getItem:()=>JSON.stringify({version:1,base:"lama",data:baseline})});expect(loadDraft().warning).toContain("Sumber berubah");
    vi.stubGlobal("localStorage",{getItem(){throw Error("diblokir")}});expect(loadDraft().data).toEqual(baseline);
    vi.stubGlobal("localStorage",{getItem:(k:string)=>k===draftKey?JSON.stringify({version:1,base:stable(baseline),data:baseline}):null});expect(loadDraft().warning).toBe("");
  });
  it("menulis file di proyek lokal sementara dan menolak konflik atau data tidak valid",async()=>{
    const cache=resolve(".cache");await mkdir(cache,{recursive:true});const root=await mkdtemp(join(cache,"admin-test-"));
    const paths={site:"src/config/site.json",demo:"src/data/places.demo.json",verified:"src/data/places.verified.json"} as const;
    for(const dir of ["src/config","src/data","public/images"])await mkdir(join(root,dir),{recursive:true});
    for(const key of Object.keys(paths) as (keyof typeof paths)[])await writeFile(join(root,paths[key]),JSON.stringify(baseline[key]));
    for(const file of ["favicon.png","images/logo-ikon.jpeg",...baseline.demo.map(p=>`images/${p.photo}.webp`)])await writeFile(join(root,"public",file),"fixture");
    const server=await createServer({root,configFile:false,logLevel:"silent",server:{host:"127.0.0.1",port:0},plugins:[adminLocal()]});
    try{await server.listen();const origin=`http://127.0.0.1:${(server.httpServer!.address() as AddressInfo).port}`;
      const post=(base:unknown,next:unknown,requestOrigin=origin)=>fetch(origin+"/__cirebon_local_save",{method:"POST",headers:{origin:requestOrigin,"content-type":"application/json"},body:JSON.stringify({base,next})});
      const next=structuredClone(baseline);next.site.home.title="Uji lokal";
      expect((await post(baseline,next,"https://contoh.test")).status).toBe(403);
      expect((await post(baseline,{...next,site:{...next.site,home:{...next.site.home,featured:["id-tidak-ada"]}}})).status).toBe(422);
      expect((await post(baseline,next)).status).toBe(200);expect(JSON.parse(await readFile(join(root,paths.site),"utf8")).home.title).toBe("Uji lokal");
      expect((await post(baseline,baseline)).status).toBe(409);
    }finally{await server.close();await rm(root,{recursive:true,force:true})}
  });
});
