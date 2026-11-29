"use client";

import { errorMessage, readJson } from "@/lib/http";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useFeedback } from "@/components/FeedbackProvider";
import DraftForm from "@/components/DraftForm";
import ImageUpload from "@/components/ImageUpload";

export default function EditSeasoningPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const notify = useFeedback();
  const [form, setForm] = useState({
    name: "", imageUrl: "",
    brand: "", ingredients: "", flavorProfile: "", mainUse: "", pairingSuggestions: "",
  });
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetch(`/api/seasonings/${id}`)
      .then((r) => readJson<Record<string, string | null>>(r))
      .then((d) => {
        setForm({
          name: d.name || "", imageUrl: d.imageUrl || "",
          brand: d.brand || "", ingredients: d.ingredients || "",
          flavorProfile: d.flavorProfile || "", mainUse: d.mainUse || "",
          pairingSuggestions: d.pairingSuggestions || "",
        });
        setLoading(false);
      }).catch(error => { setLoadError(errorMessage(error)); setLoading(false); });
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return alert("請輸入調味粉名稱");
    if (saving || uploading) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/seasonings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      await readJson(res);
      try { localStorage.removeItem(`draft-seasoning-edit-${id}`); } catch {}
      notify("記下來了，喵！調味粉已儲存");
      router.push(`/seasonings/${id}`);
    } catch (error) { setError(errorMessage(error)); }
    finally { setSaving(false); }
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [key]: e.target.value });

  if (loadError) return <div className="error-message"><p role="alert">{loadError}</p><button type="button" className="cute-btn" onClick={() => window.location.reload()}>重新載入</button></div>;
  if (loading) return <div className="text-center py-20 text-4xl">⏳</div>;

  return (
    <div className="max-w-lg mx-auto">
      <h1 className="text-2xl font-bold mb-8" style={{ color: "#5d4037" }}>✏️ 編輯調味粉</h1>
      <DraftForm value={form} onRestore={setForm} draftKey={`draft-seasoning-edit-${id}`} />
      <form onSubmit={handleSubmit} aria-busy={saving || uploading} className="cute-card p-6 flex flex-col gap-5">
        <div>
          <label htmlFor="field-1" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🧂 調味粉名稱</label>
          <input id="field-1" value={form.name} onChange={set("name")} className="cute-input w-full" required />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="field-2" className="font-semibold block mb-2 text-sm" style={{ color: "#5d4037" }}>🏷️ 品牌</label>
            <input id="field-2" value={form.brand} onChange={set("brand")} className="cute-input w-full" />
          </div>
          <div>
            <label htmlFor="field-3" className="font-semibold block mb-2 text-sm" style={{ color: "#5d4037" }}>📋 成分</label>
            <input id="field-3" value={form.ingredients} onChange={set("ingredients")} className="cute-input w-full" />
          </div>
        </div>

        <div>
          <label htmlFor="field-4" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🌿 風味描述</label>
          <textarea id="field-4" value={form.flavorProfile} onChange={set("flavorProfile")} rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <label htmlFor="field-5" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🍳 主要用途</label>
          <textarea id="field-5" value={form.mainUse} onChange={set("mainUse")} rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <label htmlFor="field-6" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🤝 搭配建議</label>
          <textarea id="field-6" value={form.pairingSuggestions} onChange={set("pairingSuggestions")} rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <p className="font-semibold block mb-2" style={{ color: "#5d4037" }}>📸 封面照片</p>
          <ImageUpload currentImage={form.imageUrl} onUploadingChange={setUploading} onUpload={(url) => setForm(previous => ({ ...previous, imageUrl: url }))} />
        </div>

        {error && <p role="alert" className="error-message">{error}</p>}
        <button type="submit" disabled={saving || uploading} className="cute-btn text-white text-center py-3 disabled:opacity-50" style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}>
          {saving ? "儲存中..." : "💾 更新調味粉"}
        </button>
      </form>
    </div>
  );
}
