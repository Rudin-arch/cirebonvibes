import {site} from "../config/public";
import { useState, useRef, useEffect, useMemo } from "react";
import type { MappedPlace } from "../lib/schema";
import type { Place } from "../lib/catalog";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
export default function LeafletMap({
  items: places,
  selected,
  onSelect,
}: {
  items: Place[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const items = useMemo(() => places.filter((p): p is MappedPlace => p.coords !== null), [places]);
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const callback = useRef(onSelect);
  const [tileError, setTileError] = useState(false);
  const [tileLoading, setTileLoading] = useState(true);
  callback.current = onSelect;
  useEffect(() => {
    if (!el.current) return;
    const m = L.map(el.current, { scrollWheelZoom: false }).setView([site.map.latitude,site.map.longitude],site.map.zoom);
    const credit=document.createElement("span");credit.textContent=site.map.attribution;
    const tiles = L.tileLayer(site.map.tile, {
      maxZoom: 19,
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' + (site.map.attribution === "OpenStreetMap contributors" ? "" : " · " + credit.innerHTML),
    });
    tiles
      .on("loading", () => {
        setTileError(false);
        setTileLoading(true);
      })
      .on("load", () => setTileLoading(false))
      .on("tileerror", () => setTileError(true))
      .addTo(m);
    m.zoomControl.setPosition("topright");
    m.attributionControl.setPosition("topleft");
    m.zoomControl
      .getContainer()
      ?.querySelector(".leaflet-control-zoom-in")
      ?.setAttribute("aria-label", "Perbesar peta");
    m.zoomControl
      .getContainer()
      ?.querySelector(".leaflet-control-zoom-out")
      ?.setAttribute("aria-label", "Perkecil peta");
    map.current = m;
    layer.current = L.layerGroup().addTo(m);
    const observer = new ResizeObserver(() => m.invalidateSize());
    observer.observe(el.current);
    return () => {
      observer.disconnect();
      tiles.off();
      m.stop();
      m.remove();
      map.current = null;
      layer.current = null;
    };
  }, []);
  useEffect(() => {
    const m = map.current;
    if (!m || !items.length) return;
    if (items.length === 1) m.setView(items[0].coords, 15);
    else
      m.fitBounds(L.latLngBounds(items.map((p) => p.coords)), { padding: [60, 60], maxZoom: 15 });
  }, [items]);
  useEffect(() => {
    const m = map.current,
      group = layer.current;
    if (!m || !group) return;
    const draw = () => {
      group.clearLayers();
      const clusters: MappedPlace[][] = [];
      for (const p of items) {
        const point = m.latLngToLayerPoint(p.coords);
        const cluster =
          m.getZoom() < 16 && p.id !== selected
            ? clusters.find(
                (c) =>
                  c[0].id !== selected && m.latLngToLayerPoint(c[0].coords).distanceTo(point) < 48,
              )
            : undefined;
        if (cluster) cluster.push(p);
        else clusters.push([p]);
      }
      for (const c of clusters) {
        const [p] = c;
        const count = c.length;
        const icon = L.divIcon({
          className: "",
          iconSize: [44, 44],
          iconAnchor: [22, 22],
          html: `<span style="width:44px;height:44px;display:grid;place-items:center;border:2px solid white;border-radius:50%;background:${selected === p.id ? "#963f21" : "#12372a"};color:white;font:700 14px Inter,sans-serif;box-shadow:0 2px 6px #0003">${count > 1 ? count : '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>'}</span>`,
        });
        const label = count > 1 ? `${count} tempat, perbesar peta` : p.name;
        L.marker(p.coords, { icon, title: label, alt: label })
          .on("add", (e) => e.target.getElement()?.setAttribute("aria-label", label))
          .on("click", () => {
            if (count > 1)
              m.fitBounds(L.latLngBounds(c.map((item) => item.coords)), {
                padding: [48, 48],
                maxZoom: 17,
              });
            else callback.current(p.id);
          })
          .addTo(group);
      }
    };
    draw();
    m.on("zoomend", draw);
    return () => {
      m.off("zoomend", draw);
    };
  }, [items, selected]);
  return (
    <div className="relative h-full min-h-[260px]">
      <div
        ref={el}
        aria-label="Peta interaktif tempat di Cirebon"
        className="isolate h-full min-h-[260px] w-full bg-[#e6ebdf] [&_.leaflet-control-zoom_a]:h-11 [&_.leaflet-control-zoom_a]:w-11 [&_.leaflet-control-zoom_a]:leading-[44px]"
      />
      {places.length > 0 && items.length === 0 && (
        <p role="status" className="pointer-events-none absolute right-3 bottom-4 left-3 z-[500] rounded-lg bg-white p-3 text-sm font-semibold text-forest shadow">
          Koordinat tempat belum tersedia. Gunakan daftar tempat dan alamat pada halaman detail.
        </p>
      )}
      {(tileError || tileLoading) && (
        <p
          role="status"
          className="pointer-events-none absolute top-8 left-3 z-[500] flex max-w-56 items-center gap-2 rounded-lg bg-white p-2 text-sm text-forest"
        >
          {tileError ? (
            site.map.fallback
          ) : (
            <>
              <span
                aria-hidden
                className="size-4 shrink-0 rounded bg-[#d6e4d8] motion-safe:animate-pulse"
              />{" "}
              Memuat peta dasar…
            </>
          )}
        </p>
      )}
    </div>
  );
}
