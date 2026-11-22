import { useState, useEffect, useCallback } from "react";
import profile from "../data/profile.json";

const USERNAME = profile.githubUsername;
const API = "https://api.github.com";
const CACHE_KEY = "gh_repos_v2";
const CACHE_TTL_MS = 60 * 60 * 1000;

export const LANG_COLORS = {
  JavaScript: "#f1e05a", TypeScript: "#3178c6", Python: "#3572A5",
  Rust: "#dea584", Go: "#00ADD8", Java: "#b07219", "C++": "#f34b7d",
  C: "#555555", CSS: "#563d7c", HTML: "#e34c26", Shell: "#89e051",
  "Jupyter Notebook": "#DA5B0B", Dockerfile: "#384d54",
};
export const langColor = (lang) => LANG_COLORS[lang] ?? "#8b8d93";

export function relativeTime(iso) {
  if (!iso) return null;
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86400000);
  if (days < 1) return "today";
  if (days < 30) return `${days}d ago`;
  if (days < 365) return `${Math.floor(days / 30)}mo ago`;
  return `${Math.floor(days / 365)}y ago`;
}

function readCache() {
  try {
    const { data, cachedAt } = JSON.parse(localStorage.getItem(CACHE_KEY));
    return Date.now() - cachedAt < CACHE_TTL_MS ? data : null;
  } catch {
    return null;
  }
}

// Shared across every component that mounts the hook, so the footer and the page don't double-fetch.
let inflight = null;

function loadRepos() {
  inflight ??= fetch(`${API}/users/${USERNAME}/repos?per_page=100&sort=pushed`)
    .then((res) => {
      if (res.status === 403) throw new Error("GitHub rate limit reached. Try again in a few minutes.");
      if (!res.ok) throw new Error(`GitHub returned ${res.status}.`);
      return res.json();
    })
    .then((repos) => {
      const data = repos
        .filter((r) => !r.fork && r.name !== USERNAME)
        .map((r) => ({
          id: r.id,
          name: r.name,
          description: r.description || null,
          url: r.html_url,
          homepage: r.homepage || null,
          stars: r.stargazers_count,
          forks: r.forks_count,
          topics: r.topics ?? [],
          pushedAt: r.pushed_at,
          createdAt: r.created_at,
          license: r.license?.spdx_id ?? null,
          primaryLanguage: r.language,
        }));
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data, cachedAt: Date.now() })); } catch {}
      return data;
    })
    .finally(() => { inflight = null; });
  return inflight;
}

export function useGitHubProjects() {
  const [projects, setProjects] = useState(() => readCache() ?? []);
  const [loading, setLoading] = useState(projects.length === 0);
  const [error, setError] = useState(null);

  const fetchData = useCallback(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    loadRepos()
      .then((data) => !cancelled && setProjects(data))
      .catch((err) => !cancelled && setError(err.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (readCache()) return;
    return fetchData();
  }, [fetchData]);

  return { projects, loading, error, refetch: fetchData };
}

export function useRepoDetail(repoName) {
  const [state, setState] = useState({ readme: null, languages: {}, loading: true });

  useEffect(() => {
    let cancelled = false;
    setState({ readme: null, languages: {}, loading: true });
    const base = `${API}/repos/${USERNAME}/${repoName}`;
    Promise.all([
      fetch(`${base}/readme`, { headers: { Accept: "application/vnd.github.raw" } })
        .then((r) => (r.ok ? r.text() : null))
        .catch(() => null),
      fetch(`${base}/languages`)
        .then((r) => (r.ok ? r.json() : {}))
        .catch(() => ({})),
    ]).then(([readme, languages]) => {
      if (!cancelled) setState({ readme, languages, loading: false });
    });
    return () => { cancelled = true; };
  }, [repoName]);

  return state;
}

export function topLanguage(projects) {
  const counts = {};
  for (const p of projects) if (p.primaryLanguage) counts[p.primaryLanguage] = (counts[p.primaryLanguage] ?? 0) + 1;
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
}
