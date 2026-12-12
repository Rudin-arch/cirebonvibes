import {site} from "../config/public";
import { Laptop, Coffee, Utensils, UsersRound, Trees, Heart, Camera, Moon,MapPin } from "lucide-react";
const originals = [
  { name: "Kerja & Tugas", icon: Laptop, tone: "bg-[#e5ede5] text-forest" },
  { name: "Santai", icon: Coffee, tone: "bg-[#f2e7d8] text-[#764728]" },
  { name: "Kuliner Lokal", icon: Utensils, tone: "bg-[#f6e5dc] text-rust" },
  { name: "Keluarga", icon: UsersRound, tone: "bg-[#f5eddb] text-[#74531e]" },
  { name: "Outdoor", icon: Trees, tone: "bg-[#e7eee2] text-sage" },
  { name: "Romantis", icon: Heart, tone: "bg-[#f4e5e7] text-[#8b4151]" },
  { name: "Instagramable", icon: Camera, tone: "bg-[#eee8f1] text-[#665276]" },
  { name: "Nongkrong Malam", icon: Moon, tone: "bg-[#e6ebf1] text-[#3c526a]" },
];

const allowed={Laptop,Coffee,Utensils,UsersRound,Trees,Heart,Camera,Moon,MapPin};
export const vibes=site.taxonomy.vibes.map(v=>({name:v.label,icon:allowed[v.icon],tone:originals.find(x=>x.name===v.id)?.tone ?? "bg-ivory text-forest"}));
