export default function SearchBar({ query = "" }: { query?: string }) {
  return <search className="w-full max-w-xl">
    <form action="/seasonings" method="get" className="flex flex-wrap gap-2">
      <label htmlFor="seasoning-search" className="sr-only">搜尋調味粉</label>
      <input key={query} defaultValue={query} id="seasoning-search" name="q" type="search" placeholder="🔍 咖哩粉、胡椒粉…" className="cute-input min-w-0 flex-1" enterKeyHint="search" />
      <button type="submit" className="cute-btn primary-button">搜尋</button>
    </form>
  </search>;
}
