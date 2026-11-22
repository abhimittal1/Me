import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Star } from "lucide-react";
import { useGitHubProjects, topLanguage, langColor } from "../hooks/useGitHubProjects";
import profile from "../data/profile.json";

export default function Archive() {
  const { projects, loading, error, refetch } = useGitHubProjects();
  const [search, setSearch] = useState("");
  const [lang, setLang] = useState(null);

  const languages = useMemo(
    () => [...new Set(projects.map((p) => p.primaryLanguage).filter(Boolean))].sort(),
    [projects]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (!lang || p.primaryLanguage === lang) &&
        (!q || p.name.toLowerCase().includes(q) || (p.description ?? "").toLowerCase().includes(q))
    );
  }, [projects, lang, search]);

  const top = topLanguage(projects);
  const stars = projects.reduce((s, p) => s + p.stars, 0);

  return (
    <div className="mx-auto min-h-screen max-w-5xl px-6 py-12 md:px-12 md:py-20">
      <Link
        to="/"
        className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--primary)] hover:underline"
      >
        <ArrowLeft size={15} aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5" />
        {profile.name}
      </Link>

      <header className="mt-4 mb-10">
        <h1 className="text-3xl font-semibold tracking-tight text-[var(--text)] sm:text-4xl">All Projects</h1>
        {!loading && !error && (
          <p className="mt-2 font-mono text-xs text-[var(--muted)]">
            {projects.length} public repositories · {stars} stars{top ? ` · mostly ${top}` : ""}
          </p>
        )}
      </header>

      {error ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-sm text-[var(--muted)]">{error}</p>
          <button
            type="button"
            onClick={refetch}
            className="rounded-md border border-[var(--border)] px-3 py-1.5 text-xs text-[var(--text)] hover:border-[var(--primary)] cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          <div className="mb-8 flex flex-col gap-3">
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name or description"
              aria-label="Filter repositories"
              className="w-full sm:max-w-xs rounded-md border border-[var(--border)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--primary)]"
            />
            {languages.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setLang(null)}
                  className={`rounded-md border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                    !lang
                      ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                      : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
                  }`}
                >
                  All
                </button>
                {languages.map((l) => (
                  <button
                    key={l}
                    type="button"
                    onClick={() => setLang(l === lang ? null : l)}
                    className={`rounded-md border px-2.5 py-1 text-xs cursor-pointer transition-colors ${
                      l === lang
                        ? "border-[var(--primary)] bg-[var(--primary-soft)] text-[var(--primary)]"
                        : "border-[var(--border)] text-[var(--muted)] hover:text-[var(--text)]"
                    }`}
                  >
                    {l}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead className="sticky top-0 z-10 border-b border-[var(--border)] bg-[var(--bg-blur)] backdrop-blur-md">
                <tr className="text-xs font-medium text-[var(--text)]">
                  <th className="py-3 pr-6">Year</th>
                  <th className="py-3 pr-6">Project</th>
                  <th className="hidden py-3 pr-6 md:table-cell">Language</th>
                  <th className="py-3 text-right">Links</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)] text-sm">
                {loading
                  ? Array.from({ length: 8 }, (_, i) => (
                      <tr key={i}>
                        <td colSpan={4} className="py-4">
                          <div className="h-5 rounded bg-[var(--surface)] animate-pulse" />
                        </td>
                      </tr>
                    ))
                  : filtered.map((p) => (
                      <tr key={p.id} className="hover:bg-[var(--surface)] transition-colors">
                        <td className="py-4 pr-6 align-top font-mono text-xs text-[var(--muted)] whitespace-nowrap">
                          {p.pushedAt ? new Date(p.pushedAt).getFullYear() : "—"}
                        </td>
                        <td className="py-4 pr-6 align-top">
                          <Link
                            to={`/project/${p.name}`}
                            className="font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors break-words"
                          >
                            {p.name}
                          </Link>
                          {p.description && (
                            <p className="mt-1 text-xs leading-relaxed text-[var(--muted)] max-w-md line-clamp-2">
                              {p.description}
                            </p>
                          )}
                        </td>
                        <td className="hidden py-4 pr-6 align-top md:table-cell whitespace-nowrap">
                          {p.primaryLanguage ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-xs text-[var(--muted)]">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ background: langColor(p.primaryLanguage) }}
                                aria-hidden="true"
                              />
                              {p.primaryLanguage}
                            </span>
                          ) : (
                            <span className="font-mono text-xs text-[var(--muted)]">—</span>
                          )}
                        </td>
                        <td className="py-4 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-3 text-xs">
                            {p.stars > 0 && (
                              <span className="inline-flex items-center gap-1 font-mono text-[var(--muted)]">
                                <Star size={11} aria-hidden="true" /> {p.stars}
                              </span>
                            )}
                            {p.homepage && (
                              <a
                                href={p.homepage}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-0.5 text-[var(--primary)] hover:underline"
                              >
                                Live <ArrowUpRight size={12} aria-hidden="true" />
                              </a>
                            )}
                            <a
                              href={p.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-[var(--text)] hover:text-[var(--primary)] transition-colors"
                            >
                              GitHub <ArrowUpRight size={12} aria-hidden="true" />
                            </a>
                          </div>
                        </td>
                      </tr>
                    ))}
              </tbody>
            </table>
          </div>

          {!loading && filtered.length === 0 && (
            <p className="mt-6 text-sm text-[var(--muted)]">No repositories match that filter.</p>
          )}
        </>
      )}
    </div>
  );
}
