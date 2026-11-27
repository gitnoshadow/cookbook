"use client";

import { useState } from "react";
import { useRemote } from "@/lib/useRemote";
import LoadState from "@/components/LoadState";
import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import SeasoningCard from "@/components/SeasoningCard";
import RecipeCard from "@/components/RecipeCard";

type Seasoning = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  flavorProfile: string | null;
  _count: { recipes: number };
};

type Recipe = {
  id: number;
  name: string;
  description: string | null;
  photoUrl: string | null;
  cookingTime: number | null;
  difficulty: string | null;
  isFavorited: boolean;
};

export default function HomePage() {
  const seasoningState = useRemote<Seasoning[]>("/api/seasonings");
  const recipeState = useRemote<Recipe[]>("/api/recipes");
  const seasonings = seasoningState.data ?? [];
  const [favorites, setFavorites] = useState<Record<number, boolean>>({});
  const recipes = (recipeState.data ?? []).map(r => ({ ...r, isFavorited: favorites[r.id] ?? r.isFavorited }));

  return (
    <div>
      {/* Hero */}
      <section className="welcome-hero text-center py-12">
        <h1 className="text-4xl font-bold mb-4" style={{ color: "#5d4037" }}>
          <span className="welcome-paw" aria-hidden="true">🐾</span> 喵喵の調味粉食譜筆記本
        </h1>
        <p className="text-lg mb-8" style={{ color: "#79594f" }}>
          想知道家裡的調味粉能做出什麼料理嗎？喵～來搜尋看看吧！🐱
        </p>
        <div className="flex justify-center">
          <SearchBar />
        </div>
      </section>

      {/* Seasonings */}
      <section className="mb-12">
        <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ color: "#5d4037" }}>🧂 調味粉一覽 ({seasonings.length})</h2>
          <Link href="/seasonings" className="text-sm font-medium hover:opacity-70" style={{ color: "#a82f55" }}>
            查看全部 →
          </Link>
        </div>
        {seasoningState.loading || seasoningState.error ? <LoadState {...seasoningState} /> : seasonings.length === 0 ? (
          <div className="text-center py-10 rounded-2xl" style={{ background: "#fff5f7" }}>
            <p className="text-lg mb-3" style={{ color: "#79594f" }}>還沒有調味粉，快來新增吧！</p>
            <Link
              href="/seasonings/new"
              className="cute-btn text-white inline-block"
              style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}
            >
              ＋ 新增調味粉
            </Link>
          </div>
        ) : (
          <div className="card-grid grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {seasonings.slice(0, 10).map((s) => (
              <SeasoningCard
                key={s.id}
                id={s.id}
                name={s.name}
                description={s.description}
                imageUrl={s.imageUrl}
                recipeCount={s._count.recipes}
                flavorProfile={s.flavorProfile}
              />
            ))}
          </div>
        )}
      </section>

      {/* Recent Recipes */}
      <section>
        <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
          <h2 className="text-xl font-bold" style={{ color: "#5d4037" }}>🍽️ 最新食譜 ({recipes.length})</h2>
          <Link href="/recipes" className="text-sm font-medium hover:opacity-70" style={{ color: "#a82f55" }}>
            查看全部 →
          </Link>
        </div>
        {recipeState.loading || recipeState.error ? <LoadState {...recipeState} /> : recipes.length === 0 ? (
          <div className="text-center py-10 rounded-2xl" style={{ background: "#fff5f7" }}>
            <p className="text-lg mb-3" style={{ color: "#79594f" }}>還沒有食譜，快來新增第一道吧！</p>
            <Link
              href="/recipes/new"
              className="cute-btn text-white inline-block"
              style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}
            >
              ＋ 新增食譜
            </Link>
          </div>
        ) : (
          <div className="card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recipes.slice(0, 6).map((r) => (
              <RecipeCard
                key={r.id}
                id={r.id}
                name={r.name}
                description={r.description}
                photoUrl={r.photoUrl}
                cookingTime={r.cookingTime}
                difficulty={r.difficulty}
                isFavorited={r.isFavorited}
                onFavoriteToggle={(id, newState) => setFavorites(prev => ({ ...prev, [id]: newState }))}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
