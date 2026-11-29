"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useRemote } from "@/lib/useRemote";
import LoadState from "@/components/LoadState";
import Link from "next/link";
import SearchBar from "@/components/SearchBar";
import SeasoningCard from "@/components/SeasoningCard";

type Seasoning = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  flavorProfile: string | null;
  _count: { recipes: number };
};

function SeasoningsContent() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const state = useRemote<Seasoning[]>(query ? `/api/seasonings?q=${encodeURIComponent(query)}` : "/api/seasonings");
  const seasonings = state.data ?? [];

  return (
    <div>
      <div className="flex flex-wrap gap-3 items-center justify-between mb-8">
        <h1 className="text-2xl font-bold" style={{ color: "#5d4037" }}>
          {query ? `🔍 搜尋「${query}」的結果` : "🧂 所有調味粉"}
        </h1>
        <Link
          href="/seasonings/new"
          className="cute-btn text-white"
          style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}
        >
          ＋ 新增調味粉
        </Link>
      </div>

      <div className="cute-card p-5 mb-6">
        <p className="font-semibold mb-3">🔎 找找家裡的調味粉</p>
        <SearchBar query={query} />
        {query && <form action="/seasonings" method="get" className="mt-3"><button type="submit" className="cute-btn add-field">清除搜尋</button></form>}
      </div>
      {!state.loading && !state.error && <p role="status" className="mb-4">🐾 找到 {seasonings.length} 種調味粉</p>}
      {state.loading || state.error ? <LoadState {...state} /> : seasonings.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-5xl mb-4">🧂</p>
          <p className="text-lg" style={{ color: "#79594f" }}>
            {query ? "沒有找到符合的調味粉，換個關鍵字試試？" : "還沒有任何調味粉，點擊上方按鈕新增吧！"}
          </p>
        </div>
      ) : (
        <div className="card-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {seasonings.map((s) => (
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
    </div>
  );
}

export default function SeasoningsPage() {
  return (
    <Suspense fallback={<div className="text-center py-20 text-4xl">⏳</div>}>
      <SeasoningsContent />
    </Suspense>
  );
}
