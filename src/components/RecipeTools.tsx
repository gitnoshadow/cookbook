"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function RecipeTools({ id, ingredients, steps }: { id: number; ingredients: string[]; steps: string[] }) {
 const [open,setOpen]=useState(false); const [step,setStep]=useState(0); const [message,setMessage]=useState("");
 useEffect(()=>{const timer=setTimeout(()=>{try {const n=Number(localStorage.getItem(`cooking-${id}`)); if(Number.isInteger(n)&&n>=0&&n<=steps.length)setStep(n);}catch{}},0);return()=>clearTimeout(timer);},[id,steps.length]);
 function move(n:number){setStep(n);try{localStorage.setItem(`cooking-${id}`,String(n));}catch{setMessage("進度無法保存，仍可繼續料理");}}
 function add(){try{const old=JSON.parse(localStorage.getItem("shopping")||"[]") as {text:string;done:boolean}[];const items=ingredients.map(text=>({text,done:false}));localStorage.setItem("shopping",JSON.stringify([...old,...items.filter(i=>!old.some(o=>o.text===i.text))]));setMessage("已加入購物清單，喵！");}catch{setMessage("無法保存購物清單，請確認瀏覽器儲存設定");}}
 return <section className="cute-card p-5 mb-6"><div className="flex flex-wrap gap-3"><button className="cute-btn primary-button" onClick={()=>setOpen(!open)} aria-expanded={open}>👩‍🍳 料理模式</button><button className="cute-btn add-field" disabled={!ingredients.length} onClick={add}>🛒 食材加入購物清單</button><Link className="cute-btn" href="/shopping">查看購物清單</Link></div><p role="status">{message}</p>{open&&<div className="mt-5"><p>🐾 {Math.min(step+1,steps.length)} / {steps.length} 步</p><p className="text-2xl leading-relaxed py-6">{steps.length===0?"尚未記錄步驟":step===steps.length?"🐱 完成料理了，喵！":steps[step]}</p><div className="flex flex-wrap gap-3 sticky bottom-0 bg-white py-3"><button className="cute-btn add-field" disabled={step===0} onClick={()=>move(step-1)}>上一步</button><button className="cute-btn primary-button" disabled={step>=steps.length} onClick={()=>move(step+1)}>完成這步</button><button className="cute-btn" onClick={()=>move(0)}>重新開始</button></div></div>}</section>;
}
