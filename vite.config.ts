import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { validateProjectData } from "./scripts/validate-data";
import {adminLocal} from "./scripts/admin-local";
import settings from "./src/config/site.json";
const escape=(v:string)=>v.replaceAll("&","&amp;").replaceAll('"',"&quot;").replaceAll("<","&lt;").replaceAll(">","&gt;");
const indexable=settings.identity.mode==="production" && settings.seo.index;
const robots=`User-agent: *\nDisallow: /admin/\n${indexable?"":"Disallow: /\n"}`;

export default defineConfig(({mode})=>({
  server:{host:"127.0.0.1"},
  build:{rollupOptions:{input:mode==="public-only"?"index.html":mode==="admin-private"?{admin:"admin/index.html"} as Record<string,string>:{public:"index.html",admin:"admin/index.html"}}},
  define:{"import.meta.env.CIREBON_WRITE_ENABLED":JSON.stringify(process.env.CIREBON_LOCAL_WRITE!=="0")},
  plugins: [
    react(),
    tailwindcss(),
    process.env.CIREBON_LOCAL_WRITE==="0"?null:adminLocal(),
    {name:"metadata-situs",transformIndexHtml:{order:"pre",handler(html,ctx){
      if(ctx.filename.replaceAll("\\","/").endsWith("/admin/index.html"))return html;
      const {identity,seo}=settings;
      return html.replace('lang="id"',`lang="${escape(identity.language)}"`).replace(/<title>.*?<\/title>/,()=>`<title>${escape(seo.title)}</title>`)
        .replace(/(<meta name="description" content=")[^"]*/,(_,p)=>p+escape(seo.description))
        .replace(/(<meta property="og:title" content=")[^"]*/,(_,p)=>p+escape(seo.ogTitle))
        .replace(/(<meta property="og:description" content=")[^"]*/,(_,p)=>p+escape(seo.ogDescription))
        .replace("noindex, nofollow",indexable?"index, follow":"noindex, nofollow")
        .replace("%BASE_URL%favicon.png",()=>"%BASE_URL%"+identity.favicon)
        .replace("</head>",()=>`${siteCanonical()}</head>`);
    }},generateBundle(){this.emitFile({type:"asset",fileName:"robots.txt",source:robots})},
    configureServer(server){server.middlewares.use((req,res,next)=>{if(req.url?.split("?")[0]?.endsWith("/robots.txt")){res.setHeader("Content-Type","text/plain");res.end(robots)}else next()})}},
    {
      name: "validate-catalog",
      buildStart() {
        validateProjectData();
      },
    },
  ],
}));
function siteCanonical(){return settings.identity.mode==="production" && settings.seo.canonical ? `<link rel="canonical" href="${escape(settings.seo.canonical)}">`:""}
