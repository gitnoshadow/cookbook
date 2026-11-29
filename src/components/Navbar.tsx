"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useId, useRef, useState } from "react";
import { errorMessage } from "@/lib/http";
import { BackgroundMotionToggle } from "./AtmosphereProvider";
import CatSurprise from "./CatSurprise";

export default function Navbar({ version }: { version: string }) {
  const pathname = usePathname();
  const catId = useId();
  const catButton = useRef<HTMLButtonElement>(null);
  const [catPath, setCatPath] = useState<string | null>(null);
  const catOpen = catPath === pathname;
  function closeCat() { setCatPath(null); catButton.current?.focus(); }
  const lock = useRef(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  async function exportBackup() {
    if (lock.current) return;
    lock.current = true;
    setExporting(true);
    setError("");
    try {
      const res = await fetch("/api/export");
      if (!res.ok) throw new Error("匯出失敗，請稍後再試");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "cookbook-backup.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) { setError(errorMessage(error)); }
    finally { lock.current = false; setExporting(false); }
  }
  return <header className="site-header bg-white cute-shadow">
    <div className="site-header-inner max-w-6xl mx-auto px-4 py-3">
      <div className="brand-group">
        <button ref={catButton} type="button" className="cat-trigger" aria-label="小貓互動彩蛋" aria-expanded={catOpen} aria-controls={catId} onClick={() => setCatPath(catOpen ? null : pathname)} onKeyDown={event => { if (event.key === "Escape" && catOpen) closeCat(); }}>
          <Image src="/cat-paw.svg" alt="" width={28} height={28} />
        </button>
        <Link href="/" className="site-brand font-bold" style={{ color: "#a82f55" }}>喵喵の調味粉食譜筆記本</Link>
        <span className="version-badge" aria-label={`網站版本 ${version}`}>v{version}</span>
      </div>
      <nav aria-label="主要" className="site-nav">
        <ul>
          {[["/seasonings", "所有調味粉"], ["/recipes", "所有食譜"], ["/favorites", "⭐ 我的最愛"], ["/shopping", "🛒 購物清單"]].map(([href, label]) => <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          </li>)}
          <li><button type="button" disabled={exporting} onClick={exportBackup}>{exporting ? "匯出中…" : "📥 匯出"}</button></li>
          <li><Link href="/seasonings/new" className="cute-btn primary-button" aria-current={pathname === "/seasonings/new" ? "page" : undefined}>＋ 新增調味粉</Link></li>
          <li><BackgroundMotionToggle /></li>
        </ul>
      </nav>
    </div>
    {catOpen && <div className="max-w-6xl mx-auto px-4 pb-4"><CatSurprise id={catId} onClose={closeCat} /></div>}
    {error && <p role="alert" className="error-message max-w-6xl mx-auto">{error}</p>}
  </header>;
}
