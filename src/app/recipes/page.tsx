"use client";

import { useState } from "react";
import { useRemote } from "@/lib/useRemote";
import LoadState from "@/components/LoadState";
import Link from "next/link";
import RecipeCard from "@/components/RecipeCard";

type Recipe = {
  id: number;
  name: string;
  description: string | null;
  photoUrl: string | null;
  cookingTime: number | null;
  difficulty: string | null;
  isFavorited: boolean;
  ingredients: string | null;
  seasoningPowders: { seasoningPowder: { id: number; name: string } }[];
};

export default function RecipesPage() {
  const state = useRemote<Recipe[]>("/api/recipes");
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const [query, setQuery] = useState("");
  const [time, setTime] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  function clearFilters() { setQuery(""); setTime(""); setDifficulty(""); setOnlyFavorites(false); }
  const recipes = (state.data ?? []).map(r => ({ ...r, isFavorited: favorites[r.id] ?? r.isFavorited }));

  const normalize = (text: string) => text.normalize("NFKC").toLocaleLowerCase().trim();
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  const filtered = recipes.filter(recipe => {
    let ingredients: string[] = [];
    try { const parsed: unknown = JSON.parse(recipe.ingredients || "[]"); if (Array.isArray(parsed)) ingredients = parsed.filter((v): v is string => typeof v === "string"); } catch { /* Legacy ingredients must not break search. */ }
    const text = normalize([recipe.name, ...ingredients, ...recipe.seasoningPowders.map(s => s.seasoningPowder.name)].join(" "));
    return terms.every(term => text.includes(term)) && (!time || (recipe.cookingTime !== null && recipe.cookingTime <= Number(time))) && (!difficulty || recipe.difficulty === difficulty) && (!onlyFavorites || recipe.isFavorited);
  });
  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-8">
        <h1 className="text-2xl font-bold" style={{ color: "#5d4037" }}>🍽️ 所有食譜</h1>
        <Link
          href="/recipes/new"
          className="cute-btn text-white"
          style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}
        >
          ＋ 新增食譜
        </Link>
      </div>

      <search className="cute-card p-5 mb-6" aria-label="食譜搜尋與篩選">
        <form onSubmit={event => event.preventDefault()}>
          <label htmlFor="recipe-search" className="block font-semibold mb-2">🔎 找找想做的料理</label>
          <input id="recipe-search" type="search" className="cute-input w-full" value={query} onChange={event => setQuery(event.target.value)} placeholder="食譜名稱、食材或調味粉…" aria-describedby="search-hint" />
          <p id="search-hint" className="text-sm mt-2">輸入多個關鍵字可用空格分開，結果會即時更新。</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <div><label htmlFor="recipe-time" className="block mb-2">⏱ 烹調時間</label><select id="recipe-time" className="cute-input w-full" value={time} onChange={event => setTime(event.target.value)}><option value="">不限時間</option><option value="15">15 分鐘內</option><option value="30">30 分鐘內</option><option value="60">60 分鐘內</option></select></div>
            <div><label htmlFor="recipe-difficulty" className="block mb-2">📊 難易度</label><select id="recipe-difficulty" className="cute-input w-full" value={difficulty} onChange={event => setDifficulty(event.target.value)}><option value="">不限難度</option><option>簡單</option><option>中等</option><option>困難</option></select></div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4"><label className="flex items-center gap-2 min-h-12"><input type="checkbox" checked={onlyFavorites} onChange={event => setOnlyFavorites(event.target.checked)} />💗 只看收藏</label><button type="button" className="cute-btn add-field" onClick={clearFilters}>清除搜尋與篩選</button></div>
        </form>
      </search>
      {!state.loading && !state.error && <p role="status" aria-live="polite" className="mb-4">🐾 找到 {filtered.length} 道食譜，共 {recipes.length} 道</p>}
      {state.loading || state.error ? <LoadState {...state} /> : recipes.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🍳</p>
          <p className="text-lg" style={{ color: "#79594f" }}>還沒有任何食譜，快來新增第一道吧！</p>
        </div>
      ) : filtered.length === 0 ? (<div className="cute-card text-center p-8"><p>🐱 沒有符合條件的食譜，換個關鍵字或放寬篩選試試吧！</p><button type="button" className="cute-btn add-field mt-4" onClick={clearFilters}>顯示全部食譜</button></div>) : (
        <div className="card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((r) => (
            <div key={r.id} className="relative">
              <RecipeCard
                id={r.id}
                name={r.name}
                description={r.description}
                photoUrl={r.photoUrl}
                cookingTime={r.cookingTime}
                difficulty={r.difficulty}
                isFavorited={r.isFavorited}
                onFavoriteToggle={(id, newState) => setFavorites(prev => ({ ...prev, [id]: newState }))}
              />
              <div className="flex flex-wrap gap-1 mt-2 px-1">
                {r.seasoningPowders.map((sp) => (
                  <Link
                    key={sp.seasoningPowder.id}
                    href={`/seasonings/${sp.seasoningPowder.id}`}
                    className="text-xs rounded-full px-2 py-0.5 hover:opacity-70"
                    style={{ background: "#ffd6e0", color: "#a82f55" }}
                  >
                    🧂 {sp.seasoningPowder.name}
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
