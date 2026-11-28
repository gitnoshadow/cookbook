"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

const STORAGE_KEY = "cookbook-background-motion";
const CHANGE_EVENT = "cookbook-background-motion-change";
let memoryPreference = "on";

function readPreference() {
  try { return (localStorage.getItem(STORAGE_KEY) ?? memoryPreference) !== "off"; }
  catch { return memoryPreference !== "off"; }
}
function subscribePreference(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(CHANGE_EVENT, callback);
  return () => { window.removeEventListener("storage", callback); window.removeEventListener(CHANGE_EVENT, callback); };
}
function subscribeMotion(callback: () => void) {
  const query = matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}
function subscribeVisibility(callback: () => void) {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}
const AtmosphereContext = createContext({ enabled: false, reduced: false, toggle: () => {} });

export default function AtmosphereProvider({ children }: { children: React.ReactNode }) {
  const preference = useSyncExternalStore(subscribePreference, readPreference, () => false);
  const reduced = useSyncExternalStore(subscribeMotion, () => matchMedia("(prefers-reduced-motion: reduce)").matches, () => false);
  const visible = useSyncExternalStore(subscribeVisibility, () => document.visibilityState === "visible", () => false);
  const enabled = preference && !reduced;
  function toggle() {
    const next = preference ? "off" : "on";
    memoryPreference = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch { /* Private storage: retain preference for this visit. */ }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
  return <AtmosphereContext.Provider value={{ enabled, reduced, toggle }}>
    <div className="atmosphere-shell">
      <div className="ambient-decorations" aria-hidden="true" hidden={!enabled} data-paused={!visible}>
        {["✿", "✧", "♡", "✿", "✧", "♡"].map((symbol, index) => <span key={index}>{symbol}</span>)}
      </div>
      {children}
    </div>
  </AtmosphereContext.Provider>;
}

export function BackgroundMotionToggle() {
  const { enabled, reduced, toggle } = useContext(AtmosphereContext);
  return <div className="background-control">
    <button type="button" className="background-toggle" aria-pressed={enabled} disabled={reduced} onClick={toggle}>
      <span aria-hidden="true">{enabled ? "🌸" : "⏸"}</span> 背景飄動
      <span aria-hidden="true" className="toggle-indicator">{enabled ? "開" : "關"}</span>
    </button>
    {reduced && <span className="motion-note">依系統設定暫停</span>}
  </div>;
}
