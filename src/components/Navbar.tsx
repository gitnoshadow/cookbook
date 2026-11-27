"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import { errorMessage } from "@/lib/http";

export default function Navbar() {
  const pathname = usePathname();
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
      <Link href="/" className="site-brand flex items-center gap-2 font-bold" style={{ color: "#a82f55" }}>
        <Image src="/cat-paw.svg" alt="" width={28} height={28} />
        <span>喵喵の調味粉食譜筆記本</span>
      </Link>
      <nav aria-label="主要" className="site-nav">
        <ul>
          {[["/seasonings", "所有調味粉"], ["/recipes", "所有食譜"], ["/favorites", "⭐ 我的最愛"]].map(([href, label]) => <li key={href}>
            <Link href={href} aria-current={pathname === href ? "page" : undefined}>{label}</Link>
          </li>)}
          <li><button type="button" disabled={exporting} onClick={exportBackup}>{exporting ? "匯出中…" : "📥 匯出"}</button></li>
          <li><Link href="/seasonings/new" className="cute-btn primary-button" aria-current={pathname === "/seasonings/new" ? "page" : undefined}>＋ 新增調味粉</Link></li>
        </ul>
      </nav>
    </div>
    {error && <p role="alert" className="error-message max-w-6xl mx-auto">{error}</p>}
  </header>;
}
