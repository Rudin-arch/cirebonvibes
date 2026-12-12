import {site} from "../config/public";
export function repositoryUrl(value: string) {
  const parts = value.trim().split("/");
  if (parts.length !== 2) return "";
  const [owner, name] = parts;
  if (
    !/^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(owner) ||
    !/^[\w.-]{1,100}$/.test(name) ||
    name === "." ||
    name === ".."
  )
    return "";
  return `https://github.com/${owner}/${name}`;
}
export const repo = repositoryUrl(site.identity.githubRepository);
