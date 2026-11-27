"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { errorMessage, readJson } from "@/lib/http";
import Link from "next/link";
import Photo from "@/components/Photo";
import RecipeCard from "@/components/RecipeCard";

type SeasoningDetail = {
  id: number;
  name: string;
  description: string | null;
  imageUrl: string | null;
  brand: string | null;
  ingredients: string | null;
  flavorProfile: string | null;
  mainUse: string | null;
  pairingSuggestions: string | null;
  recipes: { recipe: {
    id: number;
    name: string;
    description: string | null;
    photoUrl: string | null;
    cookingTime: number | null;
    difficulty: string | null;
    isFavorited: boolean;
  } }[];
};

export default function SeasoningDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [data, setData] = useState<SeasoningDetail | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/seasonings/${id}`)
      .then((r) => readJson<SeasoningDetail>(r))
      .then((d) => { setData(d); setLoading(false); })
      .catch(error => { setLoadError(errorMessage(error)); setLoading(false); });
  }, [id]);

  const handleDelete = async () => {
    if (!confirm("確定要刪除此調味粉嗎？")) return;
    try {
      const res = await fetch(`/api/seasonings/${id}`, { method: "DELETE" });
      await readJson(res);
      router.push("/seasonings");
    } catch (error) { alert(errorMessage(error)); }
  };

  if (loadError) return <div className="error-message"><p role="alert">{loadError}</p><button type="button" className="cute-btn" onClick={() => window.location.reload()}>重新載入</button></div>;
  if (loading) return <div className="text-center py-20 text-4xl">⏳</div>;
  if (!data) return <div className="text-center py-20">找不到此調味粉</div>;

  return (
    <div>
      <div className="cute-card p-8 mb-8">
        <div className="flex items-start gap-6 flex-wrap">
          <div className="relative w-24 h-24 rounded-full flex items-center justify-center text-4xl flex-shrink-0" style={{ background: "linear-gradient(135deg, #ffd6e0, #fff5f7)" }}>
            {data.imageUrl ? (
              <Photo src={data.imageUrl} alt={data.name} sizes="96px" eager className="rounded-full" />
            ) : "🧂"}
          </div>
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2" style={{ color: "#5d4037" }}>{data.name}</h1>
            {data.description && <p style={{ color: "#79594f" }}>{data.description}</p>}
            <p className="text-sm mt-2" style={{ color: "#a82f55" }}>📖 共 {data.recipes.length} 道食譜</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/seasonings/${id}/edit`}
              className="cute-btn"
              style={{ background: "#fff3e0", color: "#a53c00" }}
            >
              ✏️ 編輯
            </Link>
            <button onClick={handleDelete} className="cute-btn" style={{ background: "#ffebee", color: "#c62828" }}>
              🗑️ 刪除
            </button>
          </div>
        </div>
      </div>

      {(data.brand || data.ingredients || data.flavorProfile || data.mainUse || data.pairingSuggestions) && (
        <div className="cute-card p-8 mb-8 overflow-hidden">
          <table className="w-full text-sm [&>tbody>tr+tr>td]:border-t [&>tbody>tr+tr>td]:border-dashed [&>tbody>tr+tr>td]:border-[#ffd6e0]">
            <tbody>
              {data.brand && (
                <tr>
                  <th scope="row" className="text-left align-top py-3 pr-4 whitespace-nowrap rounded-lg font-medium w-28" style={{ color: "#79594f" }}>🏷️ 品牌</th>
                  <td className="align-top py-3" style={{ color: "#6d4c41" }}>{data.brand}</td>
                </tr>
              )}
              {data.ingredients && (
                <tr>
                  <th scope="row" className="text-left align-top py-3 pr-4 whitespace-nowrap rounded-lg font-medium w-28" style={{ color: "#79594f" }}>📋 成分</th>
                  <td className="align-top py-3" style={{ color: "#6d4c41" }}>{data.ingredients}</td>
                </tr>
              )}
              {data.flavorProfile && (
                <tr>
                  <th scope="row" className="text-left align-top py-3 pr-4 whitespace-nowrap rounded-lg font-medium w-28" style={{ color: "#79594f" }}>🌿 風味</th>
                  <td className="align-top py-3" style={{ color: "#6d4c41" }}>{data.flavorProfile}</td>
                </tr>
              )}
              {data.mainUse && (
                <tr>
                  <th scope="row" className="text-left align-top py-3 pr-4 whitespace-nowrap rounded-lg font-medium w-28" style={{ color: "#79594f" }}>🍳 主要用途</th>
                  <td className="align-top py-3" style={{ color: "#6d4c41", whiteSpace: "pre-wrap" }}>{data.mainUse}</td>
                </tr>
              )}
              {data.pairingSuggestions && (
                <tr>
                  <th scope="row" className="text-left align-top py-3 pr-4 whitespace-nowrap rounded-lg font-medium w-28" style={{ color: "#79594f" }}>🤝 搭配建議</th>
                  <td className="align-top py-3" style={{ color: "#6d4c41", whiteSpace: "pre-wrap" }}>{data.pairingSuggestions}</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
        <h2 className="text-xl font-bold" style={{ color: "#5d4037" }}>🍽️ 相關食譜</h2>
        <Link
          href={`/recipes/new?seasoningId=${id}`}
          className="cute-btn text-white"
          style={{ background: "linear-gradient(135deg, #b83b63, #a82f55)" }}
        >
          ＋ 新增食譜
        </Link>
      </div>

      {data.recipes.length === 0 ? (
        <div className="text-center py-16">
          <p className="text-5xl mb-4">🍳</p>
          <p style={{ color: "#79594f" }}>還沒有食譜，快來新增第一道吧！</p>
        </div>
      ) : (
        <div className="card-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {data.recipes.map((r) => (
              <RecipeCard
              key={r.recipe.id}
              id={r.recipe.id}
              name={r.recipe.name}
              description={r.recipe.description}
              photoUrl={r.recipe.photoUrl}
              cookingTime={r.recipe.cookingTime}
              difficulty={r.recipe.difficulty}
              isFavorited={r.recipe.isFavorited}
              onFavoriteToggle={(id, newState) => setData(prev => prev ? { ...prev, recipes: prev.recipes.map(r => r.recipe.id === id ? { ...r, recipe: { ...r.recipe, isFavorited: newState } } : r) } : prev)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
