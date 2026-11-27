"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

const FeedbackContext = createContext<(message: string) => void>(() => {});

export function useFeedback() { return useContext(FeedbackContext); }

export default function FeedbackProvider({ children }: { children: React.ReactNode }) {
  const [notice, setNotice] = useState<{ message: string; id: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sequence = useRef(0);
  const notify = useCallback((message: string) => {
    if (timer.current) clearTimeout(timer.current);
    setNotice({ message, id: ++sequence.current });
    timer.current = setTimeout(() => setNotice(null), 4500);
  }, []);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  return <FeedbackContext.Provider value={notify}>
    {children}
    <div className="feedback-region" role="status" aria-live="polite" aria-atomic="true">
      {notice && <div key={notice.id} className="success-notice">
        <span className="success-paw" aria-hidden="true">🐾<span>✓</span></span>
        <span>{notice.message}</span>
        <button type="button" aria-label="關閉成功提示" onClick={() => setNotice(null)}>×</button>
      </div>}
    </div>
  </FeedbackContext.Provider>;
}
