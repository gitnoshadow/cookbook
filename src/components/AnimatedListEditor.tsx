"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";

// Values stay owned by the form; stable row keys preserve input identity on deletion.
export default function AnimatedListEditor({ values, onChange, kind }: {
  values: string[];
  onChange: (values: string[]) => void;
  kind: "ingredients" | "steps";
}) {
  const prefix = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [keys, setKeys] = useState(() => values.map((_, index) => index));
  const nextKey = useRef(values.length);
  const list = useRef<HTMLFieldSetElement>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const lock = useRef(false);
  const [busy, setBusy] = useState(false);
  const label = kind === "steps" ? "步驟" : "食材";

  async function changeRows(action: () => void, focusKey: number | undefined) {
    if (lock.current) return;
    lock.current = true;
    flushSync(() => setBusy(true));
    const update = () => flushSync(action);
    let updated = false;
    const apply = () => { update(); updated = true; };
    try {
      if (document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const transition = document.startViewTransition(apply);
        // A second transition can skip the visual effect; data updates must still finish.
        void transition.ready.catch(() => {});
        await transition.updateCallbackDone;
      } else { apply(); }
    } catch {
      if (!updated) apply();
    } finally {
      flushSync(() => setBusy(false));
      lock.current = false;
      const target = focusKey === undefined ? addButton.current : list.current?.querySelector<HTMLElement>(`[data-field-key="${focusKey}"]`);
      (target ?? addButton.current)?.focus({ preventScroll: true });
    }
  }

  function add() {
    if (lock.current) return;
    const key = nextKey.current++;
    void changeRows(() => { setKeys([...keys, key]); onChange([...values, ""]); }, key);
  }
  function remove(index: number) {
    const remainingKeys = keys.filter((_, i) => i !== index);
    void changeRows(() => {
      setKeys(remainingKeys);
      onChange(values.filter((_, i) => i !== index));
    }, remainingKeys[Math.min(index, remainingKeys.length - 1)]);
  }

  return <fieldset ref={list} disabled={busy} className="animated-editor min-w-0">
    <legend className="font-semibold mb-2">{kind === "steps" ? "👩‍🍳 做法步驟" : "🥘 食材"}</legend>
    {values.length === 0 && <p className="text-sm mb-3">尚未加入{label}，點擊下方按鈕新增</p>}
    {values.map((value, index) => {
      const key = keys[index];
      const props = {
        id: `${prefix}-${key}`, "data-field-key": key, value,
        onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(values.map((old, i) => i === index ? event.target.value : old)),
        placeholder: kind === "steps" ? `步驟 ${index + 1}：描述這個步驟…` : `食材 ${index + 1}（例如：雞腿 2 隻）`,
        className: "cute-input flex-1 min-w-0 resize-y",
      };
      return <div key={key} className="editor-row flex items-start gap-2 mb-3" style={{ viewTransitionName: `field-${prefix}-${key}` }}>
        <label htmlFor={props.id} className="sr-only">{label} {index + 1}</label>
        {kind === "steps" && <span className="step-number" aria-hidden="true">{index + 1}</span>}
        {kind === "steps" ? <textarea {...props} rows={2} /> : <input {...props} />}
        <button type="button" className="remove-field" aria-label={`刪除${label} ${index + 1}`} onClick={() => remove(index)}>×</button>
      </div>;
    })}
    <button ref={addButton} type="button" onClick={add} className="cute-btn add-field">＋ 新增{label}</button>
  </fieldset>;
}
