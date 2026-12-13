import config from "../config/site.json";
import demo from "../data/places.demo.json";
import verified from "../data/places.verified.json";
import {place,validateCatalog,validateSnapshot,type Snapshot,type Place} from "../lib/schema";
import {z} from "zod";
export const baseline={site:config,demo,verified} as unknown as Snapshot;
export const draftKey="cirebon-admin-draft:v1";
export const files={site:"site.json",demo:"places.demo.json",verified:"places.verified.json"};
export function stable(value:unknown):string {
  return JSON.stringify(value,(_,v)=>v && typeof v==="object" && !Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
}
export function changes(a:Snapshot,b:Snapshot){
  const result:{path:string;before:unknown;after:unknown}[]=[];
  function add(path:string,before:unknown,after:unknown){if(stable(before)!==stable(after))result.push({path,before,after})}
  for(const key of Object.keys(a.site) as (keyof Snapshot["site"])[])add(`site.${key}`,a.site[key],b.site[key]);
  for(const key of ["demo","verified"] as const){
    for(const id of new Set([...a[key],...b[key]].map(p=>p.id)))add(`${key}/${id}`,a[key].find(p=>p.id===id),b[key].find(p=>p.id===id));
    if(stable(a[key].map(p=>p.id))!==stable(b[key].map(p=>p.id)))add(`${key}/urutan`,a[key].map(p=>p.id),b[key].map(p=>p.id));
  }
  return result;
}
export function message(error:unknown){
  if(error instanceof SyntaxError)return "File bukan JSON yang valid. Periksa tanda kutip, koma dan kurung.";
  if(error instanceof z.ZodError)return error.issues.map(i=>`${i.path.join(".")}: ${i.message.startsWith("Invalid")||i.message.startsWith("Too ")? "nilai tidak sesuai format atau batas yang diizinkan":i.message}`).join("\n");
  return error instanceof Error?error.message:"Data tidak dapat diproses.";
}
export function loadDraft(){
  let data=baseline,exported="",warning="",recovery="";
  try{
    const raw=localStorage.getItem(draftKey);
    if(raw){recovery=raw;const saved=JSON.parse(raw);
      if(saved.version!==1)throw new Error("Versi draft tidak didukung.");
      if(saved.base!==stable(baseline))throw new Error("Sumber berubah sejak draft dibuat.");
      data=validateSnapshot(saved.data);exported=saved.exported??"";recovery="";
    }
  }catch(error){warning=`Draft tidak dapat dipulihkan otomatis. ${message(error)}`}
  return {data,exported,warning,recovery};
}
export function download(name:string,content:unknown){
  const blob=content instanceof Blob?content:new Blob([JSON.stringify(content,null,2)+"\n"],{type:"application/json"});
  const url=URL.createObjectURL(blob),link=document.createElement("a");link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function csvRows(text:string){
  const rows:string[][]=[];let row:string[]=[],value="",quoted=false;
  text=text.replace(/^\uFEFF/,"");
  for(let i=0;i<text.length;i++){const c=text[i];
    if(c==='"'){if(quoted && text[i+1]==='"'){value+='"';i++}else quoted=!quoted}
    else if(!quoted && c===","){row.push(value);value=""}
    else if(!quoted && (c==="\n"||c==="\r")){if(c==="\r"&&text[i+1]==="\n")i++;row.push(value);if(row.some(Boolean))rows.push(row);row=[];value=""}
    else value+=c;
  }
  if(quoted)throw new Error("CSV: tanda kutip belum ditutup.");row.push(value);if(row.some(Boolean))rows.push(row);
  const headers=rows.shift();if(!headers?.includes("id")||new Set(headers).size!==headers.length)throw new Error("CSV memerlukan header unik dan kolom id.");
  return rows.map((cells,i)=>{if(cells.length!==headers.length)throw new Error(`Baris ${i+2}: jumlah kolom salah`);return Object.fromEntries(headers.map((k,j)=>{
    let v:unknown=cells[j];if(["hours","exceptions","coords","facilities","vibes","sources","foods","priceMin","priceMax","archived"].includes(k)||v==="null"){try{v=JSON.parse(cells[j])}catch{throw new Error(`Baris ${i+2}: ${k} bukan JSON valid`)}}
    return [k,v];
  }))});
}
export function importData(name:string,text:string,current:Snapshot){
  const raw=name.endsWith(".csv")?csvRows(text):JSON.parse(text);
  let next:Snapshot;
  if(Array.isArray(raw)){
    const rows:Place[]=[],errors:string[]=[],ids=new Set();
    raw.forEach((v,i)=>{const item=place.safeParse(v);if(!item.success)errors.push(`Baris ${i+1}: ${message(item.error)}`);else if(item.data.status==="reference")errors.push(`Baris ${i+1}: data rujukan dikelola melalui berkas sumber`);else if(ids.has(item.data.id))errors.push(`Baris ${i+1}: ID ganda`);else{try{validateCatalog(item.data.status==="demo"?[item.data]:[],item.data.status==="verified"?[item.data]:[],current.site.taxonomy);ids.add(item.data.id);rows.push(item.data)}catch(e){errors.push(`Baris ${i+1}: ${message(e)}`)}}});
    if(errors.length)throw new Error(errors.join("\n"));
    if(name===files.demo || name===files.verified)next={...current,[name===files.demo?"demo":"verified"]:rows};
    else {const all=new Map([...current.demo,...current.verified].map(p=>[p.id,p]));rows.forEach(p=>all.set(p.id,p));next={...current,demo:[...all.values()].filter(p=>p.status==="demo"),verified:[...all.values()].filter(p=>p.status==="verified")}}
  }else if(raw && "identity" in raw)next={...current,site:raw};else next=raw;
  return validateSnapshot(next);
}
