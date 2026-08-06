export function SiteHeader() {
  return (
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-600">
            Smart Track
          </p>
          <h1 className="text-lg font-semibold text-slate-900">Tournament Live View</h1>
        </div>
        <nav className="flex items-center gap-4 text-sm text-slate-600">
          <a href="#overview" className="transition hover:text-slate-900">
            Overview
          </a>
          <a href="#runners" className="transition hover:text-slate-900">
            Runners
          </a>
          <a href="#live" className="transition hover:text-slate-900">
            Live Feed
          </a>
        </nav>
      </div>
    </header>
  );
}
