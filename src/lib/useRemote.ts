"use client";
import { useEffect, useState } from "react";
import { errorMessage, readJson } from "./http";

export function useRemote<T>(url: string) {
  const [result, setResult] = useState<{ url: string; data: T | null; error: string }>({ url: "", data: null, error: "" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal }).then(readJson<T>)
      .then(data => { if (!controller.signal.aborted) setResult({ url, data, error: "" }); })
      .catch(error => { if (!controller.signal.aborted) setResult({ url, data: null, error: errorMessage(error) }); });
    return () => controller.abort();
  }, [url, attempt]);
  const current = result.url === url;
  return { data: current ? result.data : null, error: current ? result.error : "", loading: !current, retry: () => { setResult({ url: "", data: null, error: "" }); setAttempt(a => a + 1); } };
}
