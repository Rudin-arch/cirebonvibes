import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
const root=process.argv[2]??"dist";
for(const entry of await readdir(join(root,"assets"))){
  if(!entry.endsWith(".js"))continue;
  const code=await readFile(join(root,"assets",entry),"utf8");
  if(/__cirebon_local_save|cirebon-local-editor|github_pat_[\w]{20,}|ghp_[\w]{30,}|-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/.test(code))throw Error(`Periksa bundle ${entry}: penanda server lokal atau kredensial.`);
}
const admin=await readFile(join(root,"admin/index.html"),"utf8"),home=await readFile(join(root,"index.html"),"utf8");
if(!/<meta name="robots" content="noindex,nofollow">/.test(admin)||/\/admin\/|assets\/(?:admin|Dashboard|PlaceEditor|model)-/.test(home))throw Error("Pemisahan entry atau metadata admin salah.");
console.log("Artifact: entry admin terpisah, noindex, tanpa penanda penulisan lokal atau pola kredensial yang diperiksa.");
