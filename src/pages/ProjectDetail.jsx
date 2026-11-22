import { Link, useParams } from "react-router-dom";
import ReactMarkdown, { defaultUrlTransform } from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import { ArrowLeft, ArrowUpRight, Github } from "lucide-react";
import { useGitHubProjects, useRepoDetail, langColor } from "../hooks/useGitHubProjects";
import profile from "../data/profile.json";

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });

function makeUrlTransform(repoName) {
  const user = profile.githubUsername;
  return (url, key) => {
    if (!url || /^(https?:|mailto:|#)/i.test(url)) return defaultUrlTransform(url);
    if (url.startsWith("//")) return defaultUrlTransform(`https:${url}`);
    // Strip leading ./ or / and resolve against the repo's default branch.
    const clean = url.replace(/^\.?\//, "");
    if (/^[a-z][a-z0-9+.-]*:/i.test(clean)) return defaultUrlTransform(url);
    const base =
      key === "src"
        ? `https://raw.githubusercontent.com/${user}/${repoName}/HEAD/`
        : `https://github.com/${user}/${repoName}/blob/HEAD/`;
    return defaultUrlTransform(base + clean);
  };
}

function LanguageBar({ languages }) {
  const entries = Object.entries(languages).slice(0, 6);
  const total = entries.reduce((s, [, b]) => s + b, 0);
  if (!total) return null;
  return (
    <div className="flex flex-col gap-2">
      <div className="h-1.5 rounded-full overflow-hidden flex bg-[var(--surface)]">
        {entries.map(([lang, bytes]) => (
          <div key={lang} style={{ width: `${(bytes / total) * 100}%`, background: langColor(lang) }} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-[var(--muted)]">
        {entries.map(([lang, bytes]) => (
          <span key={lang}>{lang} {((bytes / total) * 100).toFixed(0)}%</span>
        ))}
      </div>
    </div>
  );
}

export default function ProjectDetail() {
  const { repoName } = useParams();
  const { projects, loading } = useGitHubProjects();
  const { readme, languages, loading: detailLoading } = useRepoDetail(repoName);

  const repo = projects.find((p) => p.name === repoName);
  const featured = profile.projects.find((p) => p.repo && p.repo === repoName);

  if (loading && !featured) {
    return <div className="max-w-4xl mx-auto px-6 py-24 text-sm text-[var(--muted)]">Loading…</div>;
  }

  if (!repo && !featured) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-24 flex flex-col items-start gap-3">
        <h1 className="text-2xl font-semibold text-[var(--text)]">No repo called "{repoName}"</h1>
        <Link to="/archive" className="text-sm text-[var(--primary)] hover:underline">Back to archive</Link>
      </div>
    );
  }

  const codeUrl = featured?.url ?? repo?.url;
  const demo = featured?.demo ?? repo?.homepage;
  const urlTransform = makeUrlTransform(repoName);

  return (
    <article className="mx-auto min-h-screen max-w-4xl px-6 py-12 md:px-12 md:py-20">
      <div className="flex items-center gap-5 text-sm">
        <Link
          to="/archive"
          className="group inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline"
        >
          <ArrowLeft size={15} aria-hidden="true" className="transition-transform group-hover:-translate-x-0.5" />
          All projects
        </Link>
        <Link to="/" className="text-[var(--muted)] hover:text-[var(--text)] transition-colors">
          Home
        </Link>
      </div>

      <header className="mt-8 mb-10 flex flex-col gap-4 max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-[var(--text)] break-words">
          {featured?.title ?? repo.name}
        </h1>
        {repo?.description && <p className="text-[var(--muted)] leading-relaxed">{repo.description}</p>}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          {codeUrl && (
            <a
              href={codeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-medium text-[var(--primary)] hover:underline"
            >
              <Github size={14} aria-hidden="true" /> Code
            </a>
          )}
          {demo && (
            <a
              href={demo}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[var(--primary)] hover:underline"
            >
              Live demo <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          {repo && (
            <span className="font-mono text-xs text-[var(--muted)]">
              {repo.stars} stars · created {formatDate(repo.createdAt)} · last push {formatDate(repo.pushedAt)}
              {repo.license && ` · ${repo.license}`}
            </span>
          )}
        </div>
        {!detailLoading && <LanguageBar languages={languages} />}
      </header>

      {featured && (
        <section className="mb-10 max-w-3xl rounded-lg border border-[var(--border)] bg-[var(--card)] p-5">
          <h2 className="text-xs font-semibold text-[var(--text)] mb-3">Highlights</h2>
          <ul className="flex flex-col gap-2 list-disc pl-5 text-sm text-[var(--muted)] leading-relaxed">
            {featured.bullets.map((b) => <li key={b}>{b}</li>)}
          </ul>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {featured.stack.map((tech) => (
              <li
                key={tech}
                className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--primary)]"
              >
                {tech}
              </li>
            ))}
          </ul>
        </section>
      )}

      {detailLoading ? (
        <p className="text-sm text-[var(--muted)]">Loading README…</p>
      ) : readme ? (
        <div className="prose prose-sm md:prose-base max-w-3xl">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            rehypePlugins={[rehypeRaw, rehypeHighlight]}
            urlTransform={urlTransform}
          >
            {readme}
          </ReactMarkdown>
        </div>
      ) : (
        <p className="text-sm text-[var(--muted)]">This repo has no README yet.</p>
      )}
    </article>
  );
}
