export default function LoadState({ loading, error, retry }: { loading: boolean; error: string; retry: () => void }) {
  if (loading) return <p className="text-center py-10" role="status">🐾 載入中…</p>;
  if (error) return <div className="error-message"><p role="alert">{error}</p><button type="button" className="cute-btn" onClick={retry}>重新載入</button></div>;
  return null;
}
