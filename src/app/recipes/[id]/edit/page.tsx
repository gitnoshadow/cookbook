"use client";

import { errorMessage, readJson } from "@/lib/http";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ImageUpload from "@/components/ImageUpload";
import StepsEditor from "@/components/StepsEditor";

type Seasoning = { id: number; name: string };

export default function EditRecipePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [seasonings, setSeasonings] = useState<Seasoning[]>([]);
  const [form, setForm] = useState({
    name: "",
    description: "",
    photoUrl: "",
    ingredients: [""],
    steps: [""],
    cookingTime: "",
    difficulty: "",
    seasoningPowderIds: [] as number[],
  });
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/seasonings").then((r) => readJson<Seasoning[]>(r)),
      fetch(`/api/recipes/${id}`).then((r) => readJson<{ name: string; description: string | null; photoUrl: string | null; ingredients: string | null; steps: string | null; cookingTime: number | null; difficulty: string | null; seasoningPowders: { seasoningPowder: { id: number } }[] }>(r)),
    ]).then(([sList, recipe]) => {
      setSeasonings(sList);
      setForm({
        name: recipe.name,
        description: recipe.description || "",
        photoUrl: recipe.photoUrl || "",
        ingredients: recipe.ingredients ? JSON.parse(recipe.ingredients) : [""],
        steps: recipe.steps ? JSON.parse(recipe.steps) : [""],
        cookingTime: recipe.cookingTime?.toString() || "",
        difficulty: recipe.difficulty || "",
        seasoningPowderIds: recipe.seasoningPowders.map((sp: { seasoningPowder: { id: number } }) => sp.seasoningPowder.id),
      });
      setLoading(false);
    }).catch(error => { setLoadError(errorMessage(error)); setLoading(false); });
  }, [id]);

  const toggleSeasoning = (sid: number) => {
    setForm((f) => ({
      ...f,
      seasoningPowderIds: f.seasoningPowderIds.includes(sid)
        ? f.seasoningPowderIds.filter((i) => i !== sid)
        : [...f.seasoningPowderIds, sid],
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return alert("請輸入食譜名稱");
    if (form.seasoningPowderIds.length === 0) return alert("請選擇至少一個調味粉");
    if (saving || uploading) return;
    setError("");
    setSaving(true);
    try {
      const res = await fetch(`/api/recipes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          ingredients: form.ingredients.filter(Boolean),
          steps: form.steps.filter(Boolean),
          cookingTime: form.cookingTime || null,
        }),
      });
      await readJson(res);
      router.push(`/recipes/${id}`);
    } catch (error) { setError(errorMessage(error)); }
    finally { setSaving(false); }
  };

  if (loadError) return <div className="error-message"><p role="alert">{loadError}</p><button type="button" className="cute-btn" onClick={() => window.location.reload()}>重新載入</button></div>;
  if (loading) return <div className="text-center py-20 text-4xl">⏳</div>;

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold mb-8" style={{ color: "#5d4037" }}>✏️ 編輯食譜</h1>
      <form onSubmit={handleSubmit} aria-busy={saving || uploading} className="cute-card p-6 flex flex-col gap-5">
        <div>
          <label htmlFor="field-1" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🍽️ 食譜名稱</label>
          <input id="field-1" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="cute-input w-full" required />
        </div>

        <div>
          <label htmlFor="field-2" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>📝 簡介</label>
          <textarea id="field-2" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2} className="cute-input w-full resize-y" />
        </div>

        <div>
          <p className="font-semibold block mb-2" style={{ color: "#5d4037" }}>📸 食譜照片</p>
          <ImageUpload currentImage={form.photoUrl} onUploadingChange={setUploading} onUpload={(url) => setForm(previous => ({ ...previous, photoUrl: url }))} />
        </div>

        <div>
          <p className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🧂 使用的調味粉（可複選）</p>
          <div className="flex flex-wrap gap-2">
            {seasonings.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={form.seasoningPowderIds.includes(s.id)}
                onClick={() => toggleSeasoning(s.id)}
                className="cute-btn text-sm px-4 py-2 border-2"
                style={{
                  borderColor: form.seasoningPowderIds.includes(s.id) ? "#ff8fab" : "#fce4ec",
                  background: form.seasoningPowderIds.includes(s.id) ? "#ffd6e0" : "white",
                  color: "#5d4037",
                }}
              >
                {form.seasoningPowderIds.includes(s.id) ? "✅ " : ""}{s.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="font-semibold block mb-2" style={{ color: "#5d4037" }}>🥘 食材</p>
          {form.ingredients.map((ing, i) => (
            <div key={i} className="flex gap-2 mb-2">
              <input aria-label={`食材 ${i + 1}`} value={ing} onChange={(e) => { const ni = [...form.ingredients]; ni[i] = e.target.value; setForm({ ...form, ingredients: ni }); }} placeholder={`食材 ${i + 1}`} className="cute-input flex-1" />
              {form.ingredients.length > 1 && <button type="button" aria-label={`刪除食材 ${i + 1}`} onClick={() => setForm({ ...form, ingredients: form.ingredients.filter((_, j) => j !== i) })} className="text-lg">❌</button>}
            </div>
          ))}
          <button type="button" onClick={() => setForm({ ...form, ingredients: [...form.ingredients, ""] })} className="cute-btn text-sm" style={{ color: "#a82f55" }}>＋ 新增食材</button>
        </div>

        <StepsEditor steps={form.steps} onChange={(steps) => setForm({ ...form, steps })} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex-1">
            <label htmlFor="field-3" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>⏱ 烹調時間</label>
            <input id="field-3" type="number" min="0" step="1" value={form.cookingTime} onChange={(e) => setForm({ ...form, cookingTime: e.target.value })} placeholder="分鐘" className="cute-input w-full" />
          </div>
          <div className="flex-1">
            <label htmlFor="field-4" className="font-semibold block mb-2" style={{ color: "#5d4037" }}>📊 難易度</label>
            <select id="field-4" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} className="cute-input w-full">
              <option value="">請選擇</option>
              <option value="簡單">😊 簡單</option>
              <option value="中等">🤔 中等</option>
              <option value="困難">😤 困難</option>
            </select>
          </div>
        </div>

        {error && <p role="alert" className="error-message">{error}</p>}
        <button type="submit" disabled={saving || uploading} className="cute-btn text-white text-center py-3 disabled:opacity-50" style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}>
          {saving ? "儲存中..." : "💾 更新食譜"}
        </button>
      </form>
    </div>
  );
}
