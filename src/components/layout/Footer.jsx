import { Link } from "react-router-dom";
import { useGitHubProjects, relativeTime } from "../../hooks/useGitHubProjects";
import profile from "../../data/profile.json";

export default function Footer() {
  const { projects } = useGitHubProjects();
  const latest = projects.find((p) => p.name !== "Me");

  return (
    <footer className="pt-12 border-t border-[var(--border)] text-xs text-[var(--muted)] flex flex-col gap-1.5">
      <p>
        Built in React and Tailwind, deployed on Vercel.
        {latest && (
          <>
            {" Last GitHub push: "}
            <Link to={`/project/${latest.name}`} className="text-[var(--text)] hover:text-[var(--primary)]">
              {latest.name}
            </Link>{" "}
            ({relativeTime(latest.pushedAt)}).
          </>
        )}
      </p>
      <p>© {new Date().getFullYear()} {profile.name}</p>
    </footer>
  );
}
