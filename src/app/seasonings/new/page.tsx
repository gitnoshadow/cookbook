"use client";

import { errorMessage, readJson } from "@/lib/http";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useFeedback } from "@/components/FeedbackProvider";
import DraftForm from "@/components/DraftForm";
import ImageUpload from "@/components/ImageUpload";

type SearchResult = { id: number; name: string; description: string | null };

export default function NewSeasoningPage() {
  const router = useRouter();
  const notify = useFeedback();
  const [form, setForm] = useState({
    name: "", imageUrl: "",
    brand: "", ingredients: "", flavorProfile: "", mainUse: "", pairingSuggestions: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(() => {
      if (!searchQuery.trim()) { setSearchResults([]); return; }
      fetch(`/api/seasonings?q=${encodeURIComponent(searchQuery)}`, { signal: controller.signal })
        .then((r) => readJson<SearchResult[]>(r))
        .then(list => { if (!controller.signal.aborted) setSearchResults(list); })
        .catch(error => { if (!controller.signal.aborted) setError(errorMessage(error)); });
    }, 300);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return alert("請輸入調味粉名稱");
    if (saving || uploading) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch("/api/seasonings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      await readJson(res);
      try { localStorage.removeItem(`draft-seasoning-new`); } catch {}
      notify("記下來了，喵！調味粉已儲存");
      router.push("/seasonings");
    } catch (error) { setError(errorMessage(error)); }
    finally { setSaving(false); }
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-8" style={{ color: "#5d4037" }}>✨ 新增調味粉</h1>

      <div className="cute-card p-4 mb-6">
        <input
          type="search"
          aria-label="搜尋現有的調味粉"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="🔍 搜尋現有的調味粉..."
          className="cute-input w-full"
        />
        {searchResults.length > 0 && (
          <div className="mt-3 flex flex-col gap-2 max-h-48 overflow-y-auto">
            {searchResults.map((s) => (
              <Link key={s.id} href={`/seasonings/${s.id}`} className="flex items-center gap-3 p-2 rounded-xl hover:bg-pink-50 transition-colors">
                <span className="text-lg">🧂</span>
                <div>
                  <span className="font-medium text-sm" style={{ color: "#5d4037" }}>{s.name}</span>
                  {s.description && <span className="text-xs ml-2" style={{ color: "#79594f" }}>{s.description}</span>}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <DraftForm value={form} onRestore={setForm} draftKey={`draft-seasoning-new`} />
      <form onSubmit={handleSubmit} aria-busy={saving || uploading} className="cute-card p-6 flex flex-col gap-5">
        <div>
          <label htmlFor="field-1" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🧂 調味粉名稱</label>
          <input id="field-1" value={form.name} onChange={set("name")} placeholder="例如：咖哩粉、胡椒粉..." className="cute-input w-full" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="field-2" className="font-semibold block mb-2 text-sm" style={{ color: "#5d4037" }}>🏷️ 品牌</label>
            <input id="field-2" value={form.brand} onChange={set("brand")} placeholder="例如：小磨坊..." className="cute-input w-full" />
          </div>
          <div>
            <label htmlFor="field-3" className="font-semibold block mb-2 text-sm" style={{ color: "#5d4037" }}>📋 成分</label>
            <input id="field-3" value={form.ingredients} onChange={set("ingredients")} placeholder="例如：辣椒、鹽..." className="cute-input w-full" />
          </div>
        </div>

        <div>
          <label htmlFor="field-4" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🌿 風味描述</label>
          <textarea id="field-4" value={form.flavorProfile} onChange={set("flavorProfile")} placeholder="例如：微辣帶有濃郁香氣..." rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <label htmlFor="field-5" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🍳 主要用途</label>
          <textarea id="field-5" value={form.mainUse} onChange={set("mainUse")} placeholder="例如：適合燉煮、醃肉..." rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <label htmlFor="field-6" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🤝 搭配建議</label>
          <textarea id="field-6" value={form.pairingSuggestions} onChange={set("pairingSuggestions")} placeholder="例如：搭配大蒜、洋蔥更香..." rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <p className="font-semibold block mb-2" style={{ color: "#5d4037" }}>📸 封面照片（選填）</p>
          <ImageUpload currentImage={form.imageUrl} onUploadingChange={setUploading} onUpload={(url) => setForm(previous => ({ ...previous, imageUrl: url }))} />
        </div>

        {error && <p role="alert" className="error-message">{error}</p>}
        <button type="submit" disabled={saving || uploading} className="cute-btn text-white text-center py-3 disabled:opacity-50" style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}>
          {saving ? "儲存中..." : "💾 儲存調味粉"}
        </button>
      </form>
    </div>
  );
}
