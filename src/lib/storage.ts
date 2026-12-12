export type Collection = { name: string; ids: string[] };
export function readItems(key: string): unknown[] {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "[]");
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}
export function uniqueIds(values: unknown[], allowed: string[]) {
  return [
    ...new Set(values.filter((id): id is string => typeof id === "string" && allowed.includes(id))),
  ];
}
export function readCollections(values: unknown[], favorites: string[]): Collection[] {
  const collections = new Map<string, Collection>();
  for (const item of values) {
    if (
      !item ||
      typeof item !== "object" ||
      !("name" in item) ||
      typeof item.name !== "string" ||
      !("ids" in item) ||
      !Array.isArray(item.ids)
    )
      continue;
    const name = item.name.trim();
    if (!name) continue;
    const key = name.toLocaleLowerCase("id");
    const previous = collections.get(key);
    collections.set(key, {
      name: previous?.name ?? name,
      ids: uniqueIds([...(previous?.ids ?? []), ...item.ids], favorites),
    });
  }
  return [...collections.values()];
}
