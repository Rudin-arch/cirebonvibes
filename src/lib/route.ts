export function routeFromHash(hash: string) {
  return hash.replace(/^#/, "") || "beranda";
}
export function detailId(route: string) {
  return /^tempat\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(route)?.[1];
}
