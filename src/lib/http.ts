export async function readJson<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.error || "操作失敗，請稍後再試");
  if (data === null) throw new Error("伺服器回應異常，請稍後再試");
  return data as T;
}

export function errorMessage(error: unknown): string {
  return error instanceof TypeError ? "連線失敗，請檢查網路後再試一次" : error instanceof Error ? error.message : "操作失敗，請稍後再試";
}
