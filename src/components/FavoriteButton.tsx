"use client";

import { useRef, useState } from "react";
import HeartIcon from "./HeartIcon";
import { errorMessage, readJson } from "@/lib/http";

export default function FavoriteButton({ id, name, value, onChange }: { id: number; name: string; value: boolean; onChange: (value: boolean) => void }) {
  const [burst, setBurst] = useState(0);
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
      if (!value) setBurst(count => count + 1);
      onChange(!value);
    } catch (error) { setError(errorMessage(error)); }
    finally { lock.current = false; setPending(false); }
  }
  return <div className="favorite-control">
    <button type="button" className="favorite-button" aria-label={`收藏「${name}」`} aria-pressed={value} disabled={pending} onClick={toggle}>
      <span key={burst} className={burst > 0 && value ? "heart-pop" : ""}><HeartIcon filled={value} size={24} /></span>
    </button>
    {burst > 0 && value && <span key={burst} className="heart-burst" aria-hidden="true"><i>♥</i><i>♥</i><i>♥</i><i>♥</i></span>}
    {error && <p role="alert" className="error-message favorite-error">{error}</p>}
  </div>;
}
