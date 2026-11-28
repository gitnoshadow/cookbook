"use client";

import { useState } from "react";

const messages = [
  "喵～今天也一起做點好吃的吧！",
  "一點香料、一點耐心，就是你的獨家味道。",
  "不用一次就完美，願意下廚的你已經很棒了！",
  "喜歡的食譜記得按愛心，下次就找得到囉！",
];

export default function CatSurprise({ id, onClose }: { id: string; onClose: () => void }) {
  const [message, setMessage] = useState(0);
  return <section id={id} className="cat-surprise" aria-label="小貓的料理鼓勵" onKeyDown={event => {
    if (event.key === "Escape") { event.stopPropagation(); onClose(); }
  }}>
    <div className="cat-portrait" key={message} aria-hidden="true">
      <svg viewBox="0 0 160 140" fill="none" focusable="false">
        <path d="M35 67 28 22Q29 15 36 20L64 42M96 42 124 20Q131 15 132 22L125 67" fill="#ffe1eb" stroke="#a64a68" strokeWidth="4" strokeLinejoin="round" />
        <path d="m39 42 2 19 13-14m52 0 13 14 2-19" fill="#efa4bd" />
        <ellipse cx="80" cy="83" rx="57" ry="43" fill="#fff7fa" stroke="#a64a68" strokeWidth="4" />
        <g className="cat-eyes" stroke="#754338" strokeWidth="4" strokeLinecap="round"><path d="M49 78q8-10 16 0M95 78q8-10 16 0" /></g>
        <ellipse cx="43" cy="92" rx="10" ry="6" fill="#ffd1df" /><ellipse cx="117" cy="92" rx="10" ry="6" fill="#ffd1df" />
        <path d="m74 87 6 5 6-5" fill="#b83b63" stroke="#b83b63" strokeWidth="3" strokeLinejoin="round" />
        <path d="M80 93q-1 10-10 5m10-5q1 10 10 5M21 83l-12-3m13 14L8 96m130-13 13-3m-13 14 14 2" stroke="#a64a68" strokeWidth="3" strokeLinecap="round" />
        <path className="cat-wave" d="M111 123q-6-23 5-27 12-4 15 11l1 16" fill="#ffe1eb" stroke="#a64a68" strokeWidth="4" strokeLinecap="round" />
        <path d="M32 125h96" stroke="#eab3c7" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
    <div className="cat-message">
      <p className="font-bold">你的料理小夥伴 🐱</p>
      <p role="status" aria-live="polite" className="cat-encouragement">{messages[message]}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="cute-btn add-field" onClick={() => setMessage(index => (index + 1) % messages.length)}>再給我一句鼓勵</button>
        <button type="button" className="cute-btn" onClick={onClose}>收起小貓</button>
      </div>
    </div>
  </section>;
}
