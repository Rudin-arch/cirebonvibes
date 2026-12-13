import {useEffect,useRef,useState} from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {isOpen,week} from "../lib/hours";
import {validateSnapshot,type Place,type Snapshot} from "../lib/schema";
import {download,message} from "./model";

export function emptyPlace(data:Snapshot):Place{
  const t=data.site.taxonomy;
  return {id:"",name:"",description:"",region:t.regions[0]?.id??"",district:t.districts.find(d=>d.region===t.regions[0]?.id)?.id??"",category:t.categories[0]?.id??"",photo:null,photoAlt:"",photoRights:"",address:null,coords:null,foods:[],vibes:[],facilities:[],priceMin:0,priceMax:0,currency:"IDR",hours:{},exceptions:{},sources:[],lastVerifiedAt:null,status:"demo",archived:false};
}
function Coordinates({p,set,center,zoom}:{p:Place;set:(coords:Place["coords"])=>void;center:[number,number];zoom:number}){
  const el=useRef<HTMLDivElement>(null),callback=useRef(set),map=useRef<L.Map|null>(null);
  callback.current=set;
  useEffect(()=>{if(!el.current)return;const m=L.map(el.current).setView(p.coords??center,zoom);map.current=m;
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(m);
    m.on("click",(e:L.LeafletMouseEvent)=>callback.current([+e.latlng.lat.toFixed(6),+e.latlng.lng.toFixed(6)]));
    return ()=>{m.remove();map.current=null}},[]);
  useEffect(()=>{if(!p.coords||!map.current)return;const marker=L.circleMarker(p.coords,{radius:8}).addTo(map.current);return ()=>{marker.remove()}},[p.coords]);
  return <div className="ad-map" ref={el} aria-label="Klik peta untuk memilih koordinat"/>
}
type Intervals=[string,string][];
function IntervalsEditor({label,value,update}:{label:string;value:Intervals|undefined;update:(v:Intervals|undefined)=>void}){
  return <fieldset><legend>{label}</legend><select aria-label={`Status ${label}`} value={value===undefined?"unknown":value.length?"open":"closed"} onChange={e=>update(e.target.value==="unknown"?undefined:e.target.value==="closed"?[]:[["09:00","17:00"]])}><option value="unknown">Tidak diketahui / tanpa pengecualian</option><option value="closed">Tutup</option><option value="open">Dengan interval</option></select>
    {value?.map(([a,b],i)=><div className="ad-row" key={i}><label>Buka<input type="time" value={a} onChange={e=>update(value.map((v,j)=>i===j?[e.target.value,b]:v))}/></label><label>Tutup<input type="time" value={b} onChange={e=>update(value.map((v,j)=>i===j?[a,e.target.value]:v))}/></label><button onClick={()=>update(value.filter((_,j)=>j!==i))}>Hapus interval</button></div>)}
    {!!value?.length&&<button onClick={()=>update([...value,["18:00","22:00"]])}>Tambah interval</button>}</fieldset>
}
export default function PlaceEditor({original,data,existing,save,cancel}:{original:Place;data:Snapshot;existing:boolean;save:(p:Place)=>void;cancel:()=>void}){
  const [p,edit]=useState(original),[error,err]=useState(""),[mapOpen,openMap]=useState(false),[date,setDate]=useState(""),[image,setImage]=useState<File|null>(null);
  const [assetSaved,setAssetSaved]=useState(false);
  function set<K extends keyof Place>(k:K,v:Place[K]){edit(prev=>({...prev,[k]:v}));err("")}
  useEffect(()=>{function warn(e:BeforeUnloadEvent){if(p!==original){e.preventDefault();e.returnValue=""}}window.addEventListener("beforeunload",warn);return()=>window.removeEventListener("beforeunload",warn)},[p,original]);
  const t=data.site.taxonomy;
  function submit(){try{
    if(image && !assetSaved)throw Error("Unduh aset foto sebelum menyimpan tempat. Gambar tidak disimpan di localStorage.");
    if(!existing&&[...data.demo,...data.verified].some(x=>x.id===p.id))throw Error("ID tempat sudah digunakan.");
     if(p.status==="reference")throw Error("Data rujukan dikelola melalui berkas sumber.");
     const next={...data,demo:data.demo.filter(x=>x.id!==p.id),verified:data.verified.filter(x=>x.id!==p.id)};next[p.status].push(p);validateSnapshot(next);save(p);
  }catch(e){err(message(e))}}
  async function upload(file?:File){if(!file)return;try{
    if(file.size>2*1024*1024)throw Error("Ukuran maksimum 2 MiB.");
    const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer()),sig=Array.from(bytes).join(",");
    const ext=sig.startsWith("137,80,78,71,13,10,26,10,")?"png":sig.startsWith("255,216,255,")?"jpg":String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP"?"webp":"";
    if(!ext)throw Error("Pilih berkas WebP, JPEG, atau PNG.");
    const bitmap=await createImageBitmap(file);bitmap.close();setImage(file);setAssetSaved(false);set("photo",`${p.id||"foto"}-${crypto.randomUUID().slice(0,8)}.${ext}`);
  }catch(e){err(message(e))}}
  function schedule(key:"hours"|"exceptions",day:string,val:Intervals|undefined){const next={...p[key]};if(val===undefined)delete next[day];else next[day]=val;set(key,next)}
  const open=isOpen(p);
  return <div className="ad-editor"><h3>{existing?"Ubah tempat":"Tempat baru"}</h3><div className="ad-fields">
    <label>ID permanen<input disabled={existing} value={p.id} onChange={e=>set("id",e.target.value)}/></label><label>Nama tempat<input value={p.name} onChange={e=>set("name",e.target.value)}/></label>
    <label className="ad-wide">Deskripsi tempat<textarea value={p.description} onChange={e=>set("description",e.target.value)}/></label>
    <label>Wilayah<select value={p.region} onChange={e=>edit({...p,region:e.target.value,district:t.districts.find(d=>d.region===e.target.value)?.id??""})}>{t.regions.map(v=><option value={v.id} key={v.id}>{v.label}</option>)}</select></label>
    <label>Kecamatan<select value={p.district} onChange={e=>set("district",e.target.value)}>{t.districts.filter(d=>d.region===p.region).map(v=><option value={v.id} key={v.id}>{v.label}</option>)}</select></label>
    <label>Kategori<select value={p.category} onChange={e=>set("category",e.target.value)}>{t.categories.map(v=><option value={v.id} key={v.id}>{v.label}</option>)}</select></label>
    <label>Alamat<input value={p.address??""} onChange={e=>set("address",e.target.value||null)}/></label>
    {(["priceMin","priceMax"] as const).map((k,i)=><label key={k}>Harga {i?"maksimum":"minimum"} (Rp)<input type="number" min="0" step="1" value={p[k]} onChange={e=>set(k,Number(e.target.value))}/></label>)}
    <label className="ad-wide">Makanan (satu per baris)<textarea value={p.foods.join("\n")} onChange={e=>set("foods",e.target.value?e.target.value.split("\n"):[])}/></label></div>
    {(["vibes","facilities"] as const).map(k=><fieldset key={k}><legend>{k==="vibes"?"Vibe":"Fasilitas"}</legend>{t[k].map(v=><label key={v.id} className="ad-check"><input type="checkbox" checked={p[k].includes(v.id)} onChange={e=>set(k,e.target.checked?[...p[k],v.id]:p[k].filter(x=>x!==v.id))}/>{v.label}</label>)}</fieldset>)}
    <details><summary>Jam buka WIB · {open===null?"Belum diketahui":open?"Buka sekarang":"Tutup sekarang"}</summary><p>Jam akhir lebih awal berarti lewat tengah malam.</p>{week.map((day,i)=><IntervalsEditor key={day} label={day} value={p.hours[i]} update={val=>schedule("hours",String(i),val)}/>)}<label>Tanggal khusus<input type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><button disabled={!date} onClick={()=>schedule("exceptions",date,[])}>Tambah tanggal khusus</button>{Object.entries(p.exceptions).map(([day,val])=><IntervalsEditor key={day} label={day} value={val} update={v=>schedule("exceptions",day,v)}/>)}</details>
    <fieldset><legend>Lokasi</legend><div className="ad-fields">{["Lintang","Bujur"].map((label,i)=><label key={label}>{label}<input type="number" step="any" value={p.coords?.[i]??""} onChange={e=>{if(!e.target.value)return set("coords",null);const coords:[number,number]=[...(p.coords??[0,0])];coords[i]=Number(e.target.value);set("coords",coords)}}/></label>)}</div><button onClick={()=>openMap(!mapOpen)}>{mapOpen?"Tutup peta":"Pilih titik pada peta"}</button>{mapOpen&&<Coordinates p={p} set={v=>set("coords",v)} center={[data.site.map.latitude,data.site.map.longitude]} zoom={data.site.map.zoom}/>}</fieldset>
    <fieldset><legend>Foto dan hak penggunaan</legend><label>Nama aset di public/images<input value={p.photo??""} onChange={e=>set("photo",e.target.value||null)}/></label><label>Pilih gambar lokal (maks. 2 MiB)<input type="file" accept="image/webp,image/jpeg,image/png" onChange={e=>void upload(e.target.files?.[0])}/></label>{image&&p.photo&&<button onClick={()=>{download(p.photo!,image);setAssetSaved(true)}}>Unduh aset untuk public/images</button>}<label>Teks alternatif foto<input value={p.photoAlt} onChange={e=>set("photoAlt",e.target.value)}/></label><label>Hak pakai / izin foto<input value={p.photoRights} onChange={e=>set("photoRights",e.target.value)}/></label></fieldset>
    <div className="ad-fields"><label>Status data<select value={p.status} onChange={e=>edit({...p,status:e.target.value as Place["status"],lastVerifiedAt:e.target.value==="demo"?null:p.lastVerifiedAt})}><option value="demo">Demo</option><option value="verified">Terverifikasi</option></select></label><label>Terakhir diverifikasi<input type="date" disabled={p.status==="demo"} value={p.lastVerifiedAt??""} onChange={e=>set("lastVerifiedAt",e.target.value||null)}/></label><label className="ad-wide">URL sumber HTTPS (satu per baris)<textarea value={p.sources.join("\n")} onChange={e=>set("sources",e.target.value?e.target.value.split("\n"):[])}/></label></div>
    {error&&<p role="alert" className="ad-error">{error}</p>}<div className="ad-row"><button className="ad-primary" onClick={submit}>Simpan tempat ke draft</button><button onClick={()=>{if(p===original||confirm("Buang perubahan formulir tempat ini?"))cancel()}}>Batal</button></div></div>
}
