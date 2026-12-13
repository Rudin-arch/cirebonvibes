import { z } from "zod";
export const icons = ["MapPin","Laptop","Coffee","Utensils","UsersRound","Trees","Heart","Camera","Moon"] as const;
export const sections = ["hero","vibes","pilihan","wilayah","kuliner","kontribusi"] as const;
export const colors = ["forest","sage","sand","ivory","ink","rust","line"] as const;
const text = z.string().trim().min(1,"Wajib diisi").max(3000);
const short = text.max(120);
const url = z.union([z.literal(""),z.url({protocol:/^https$/}).refine(s=>URL.canParse(s) && !new URL(s).username && !new URL(s).password,"Gunakan URL HTTPS tanpa kredensial")]);
const asset = z.string().regex(/^(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:png|jpe?g|webp)$/i,"Gunakan path gambar lokal");
const term = z.strictObject({id:short,label:short,icon:z.enum(icons)});
const terms = (xs: {id:string;label:string}[])=>new Set(xs.map(x=>x.id)).size===xs.length && new Set(xs.map(x=>x.label)).size===xs.length;
const group = z.array(term).refine(terms,"ID dan label harus unik");
const color = z.string().regex(/^#[\da-f]{6}$/i,"Gunakan warna #RRGGBB");
const font = z.enum(["Inter","Plus Jakarta Sans"]);
export const themeDefaults = {forest:"#12372a",sage:"#436850",sand:"#d4a373",ivory:"#f8f7f2",ink:"#18221d",rust:"#963f21",line:"#e4e3d9",font:"Inter",headingFont:"Plus Jakarta Sans",radius:12};
export function contrast(a:string,b:string) {
  function luminance(hex:string) {
    const values=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4);
    return values[0]*0.2126+values[1]*0.7152+values[2]*0.0722;
  }
  const l=luminance(a),r=luminance(b);
  return (Math.max(l,r)+0.05)/(Math.min(l,r)+0.05);
}
export const siteSchema=z.strictObject({
  version:z.literal(1),
  identity:z.strictObject({name:short,navHome:short,navExplore:short,navMap:short,navFavorites:short,navAbout:short,tagline:text,description:text,language:z.string().regex(/^[a-z]{2}(-[A-Z]{2})?$/),logo:z.union([z.literal(""),asset]),favicon:asset,contact:url,social:url,githubRepository:z.string().regex(/^(?:[a-z\d][a-z\d-]*\/(?!\.{1,2}$)[\w.-]+)?$/i,"Gunakan pemilik/repo"),mode:z.enum(["demo","reference","production"])}),
  theme:z.strictObject({forest:color,sage:color,sand:color,ivory:color,ink:color,rust:color,line:color,font,headingFont:font,radius:z.int().min(0).max(32)}),
  home:z.strictObject({title:short,prefix:z.string().max(100),accent:short,subtitle:text,cta:short,about:text,sections:z.array(z.enum(sections)).min(1).refine(xs=>new Set(xs).size===xs.length,"Bagian ganda"),featured:z.array(short).refine(xs=>new Set(xs).size===xs.length,"Tempat unggulan ganda")}),
  taxonomy:z.strictObject({regions:group,districts:z.array(term.extend({region:short})).refine(terms,"Kecamatan ganda"),categories:group,vibes:group,facilities:group}),
  map:z.strictObject({latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180),zoom:z.int().min(1).max(19),tile:z.literal("https://tile.openstreetmap.org/{z}/{x}/{y}.png"),attribution:text,fallback:text}),
  seo:z.strictObject({title:text,description:text,ogTitle:text,ogDescription:text,canonical:url,index:z.boolean()}),
  features:z.strictObject({favorites:z.boolean(),collections:z.boolean(),contribution:z.boolean(),map:z.boolean(),openNow:z.boolean(),share:z.boolean()}),
  contribution:z.strictObject({template:text,label:short,help:text}),
}).refine(s=>s.taxonomy.districts.every(d=>s.taxonomy.regions.some(r=>r.id===d.region)),{path:["taxonomy","districts"],message:"Wilayah induk kecamatan tidak ditemukan"});
export type Site=z.infer<typeof siteSchema>;
