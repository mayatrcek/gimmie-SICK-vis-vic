"use client";
import { useEffect } from "react";
import L from "leaflet";
import { useMap } from "react-leaflet";
import "@/lib/leaflet/wheelWhileDrag";

// Drop inside a MapContainer: restores the last-viewed center/zoom for this
// map from localStorage, then saves it on every pan/zoom. Also locks the view
// to the map's maxBounds: minZoom is the widest zoom at which the view still
// fits inside the box (recomputed on resize), so you can't zoom out far enough
// to see past it, and a map with no saved view opens at exactly that zoom,
// sat on the coast.
export default function MapRecall({ name }: { name: string }) {
  const map = useMap();
  useEffect(() => {
    const key = `gsv:mapview:${name}`;
    const box = map.options.maxBounds && L.latLngBounds(map.options.maxBounds as L.LatLngBoundsLiteral);
    // ponytail: getBoundsZoom snaps up to zoomSnap, so the tightest view can sit a bit inside the box
    const fitZoom = () => (box && map.getSize().x ? map.getBoundsZoom(box, true) : map.getMinZoom());
    const minZ = fitZoom();

    let view: { lat: number; lng: number; z: number } | null = null;
    try {
      view = JSON.parse(localStorage.getItem(key)!);
    } catch {} // corrupt entry (or storage blocked) → default view
    // coast-first default: aim at the box's south edge, setView's maxBounds clamp lifts it to the lowest valid center
    if (!view && box && map.getZoom() < minZ) view = { lat: box.getSouth(), lng: box.getCenter().lng, z: minZ };
    if (view) map.setView([view.lat, view.lng], Math.max(view.z, minZ), { animate: false });
    map.setMinZoom(minZ);

    const refit = () => map.setMinZoom(fitZoom());
    const save = () => {
      const c = map.getCenter();
      try {
        localStorage.setItem(key, JSON.stringify({ lat: c.lat, lng: c.lng, z: map.getZoom() }));
      } catch {}
    };
    map.on("moveend", save); // moveend also fires after every zoomend
    map.on("resize", refit);
    return () => void map.off("moveend", save).off("resize", refit);
  }, [map, name]);
  return null;
}
