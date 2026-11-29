"use client";

import { useEffect, useRef, useState } from "react";

function compatible(sample: unknown, candidate: unknown): boolean {
  if (Array.isArray(sample)) return Array.isArray(candidate) && candidate.every(item => sample.length === 0 ? typeof item === "number" : compatible(sample[0], item));
  if (sample !== null && typeof sample === "object") return candidate !== null && typeof candidate === "object" && !Array.isArray(candidate) && Object.entries(sample).every(([key, value]) => compatible(value, (candidate as Record<string, unknown>)[key]));
  return typeof sample === typeof candidate;
}

export default function DraftForm<T extends object>({ value, onRestore, draftKey }: { value: T; onRestore: (value: T) => void; draftKey: string }) {
  const checkedKey = useRef<string | null>(null);
  const pending = useRef(false);
  const [saved, setSaved] = useState<T | null>(null);
  const [status, setStatus] = useState("");
  const [decision, setDecision] = useState(0);

  useEffect(() => {
    if (checkedKey.current === draftKey) return;
    const timer = setTimeout(() => {
      checkedKey.current = draftKey;
      pending.current = false;
      setSaved(null);
      try {
        const raw = localStorage.getItem(draftKey);
        if (raw) {
          const data: unknown = JSON.parse(raw);
          if (!compatible(value, data)) throw new Error("Invalid draft");
          pending.current = true;
          setSaved(data as T);
          setStatus("找到上次草稿，請選擇恢復或捨棄");
        }
      } catch { setStatus("舊草稿無法讀取，目前內容仍可繼續編輯"); }
    }, 0);
    return () => clearTimeout(timer);
  }, [draftKey, value]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (checkedKey.current !== draftKey || pending.current) return;
      try {
        localStorage.setItem(draftKey, JSON.stringify(value));
        setStatus("草稿收好了，喵（保存在此瀏覽器）");
      } catch { setStatus("無法自動保存草稿，請保持頁面開啟"); }
    }, 600);
    return () => clearTimeout(timer);
  }, [value, draftKey, decision]);

  function decide(restore: boolean) {
    if (restore && saved) onRestore(saved);
    pending.current = false;
    setSaved(null);
    setDecision(count => count + 1);
    setStatus("正在保存目前內容…");
  }

  return <aside className="cute-card p-3 mb-4">
    <p role="status">{status}</p>
    {saved && <div className="flex flex-wrap gap-2">
      <button type="button" className="cute-btn add-field" onClick={() => decide(true)}>恢復上次草稿</button>
      <button type="button" className="cute-btn" onClick={() => decide(false)}>捨棄舊草稿</button>
    </div>}
  </aside>;
}
