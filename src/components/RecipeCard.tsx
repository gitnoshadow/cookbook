"use client";

import { useState } from "react";
import Link from "next/link";
import FavoriteButton from "./FavoriteButton";
import Photo from "./Photo";

type RecipeCardProps = {
  id: number;
  name: string;
  description: string | null;
  photoUrl: string | null;
  cookingTime: number | null;
  difficulty: string | null;
  isFavorited?: boolean;
  onFavoriteToggle?: (id: number, newState: boolean) => void;
};

export default function RecipeCard({ id, name, description, photoUrl, cookingTime, difficulty, isFavorited, onFavoriteToggle }: RecipeCardProps) {
  const [fav, setFav] = useState(isFavorited ?? false);

  return (
    <div className="relative">
      <Link href={`/recipes/${id}`}>
        <div className="cute-card interactive-card overflow-hidden h-full flex flex-col">
          <div className="relative h-40 bg-gradient-to-br from-pink-100 to-orange-100 flex items-center justify-center text-5xl overflow-hidden">
            {photoUrl ? (
              <Photo src={photoUrl} alt={name} className="card-photo" sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw" />
            ) : (
              "🍳"
            )}
          </div>
          <div className="p-4 flex-1 flex flex-col gap-2">
            <h3 className="font-bold text-base" style={{ color: "#5d4037" }}>{name}</h3>
            {description && (
              <p className="text-xs line-clamp-2" style={{ color: "#79594f" }}>{description}</p>
            )}
            <div className="flex gap-3 mt-auto text-xs" style={{ color: "#79594f" }}>
              {cookingTime && <span>⏱ {cookingTime} 分鐘</span>}
              {difficulty && <span>📊 {difficulty}</span>}
            </div>
          </div>
        </div>
      </Link>
      <div className="absolute top-2 right-2">
        <FavoriteButton id={id} name={name} value={fav} onChange={(value) => { setFav(value); onFavoriteToggle?.(id, value); }} />
      </div>
    </div>
  );
}
