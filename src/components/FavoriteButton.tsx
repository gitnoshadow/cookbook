"use client";

import { useRef, useState } from "react";
import HeartIcon from "./HeartIcon";
import { errorMessage, readJson } from "@/lib/http";

export default function FavoriteButton({ id, name, value, onChange }: { id: number; name: string; value: boolean; onChange: (value: boolean) => void }) {
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  async function toggle() {
    if (lock.current) return;
    lock.current = true;
    setPending(true);
    setError("");
    try {
      await fetch(`/api/recipes/${id}/favorite`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ isFavorited: !value }),
      }).then(readJson);
      onChange(!value);
    } catch (error) { setError(errorMessage(error)); }
    finally { lock.current = false; setPending(false); }
  }
  return <div className="favorite-control">
    <button type="button" className="favorite-button" aria-label={`收藏「${name}」`} aria-pressed={value} disabled={pending} onClick={toggle}>
      <HeartIcon filled={value} size={24} />
    </button>
    {error && <p role="alert" className="error-message favorite-error">{error}</p>}
  </div>;
}
