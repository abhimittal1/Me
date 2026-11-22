import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Github, Linkedin, Mail, FileText } from "lucide-react";
import Footer from "../components/layout/Footer";
import profile from "../data/profile.json";

const NAV_ITEMS = [
  { id: "about", label: "About" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

const LEVELS = [0.22, 0.45, 0.72, 1];
const period = ({ start, end }) => `${start} — ${end ?? "Present"}`;

function SectionHeading({ children }) {
  return (
    <div className="sticky top-0 z-20 -mx-6 mb-5 bg-[var(--bg-blur)] px-6 py-4 backdrop-blur-md md:-mx-12 md:px-12 lg:static lg:mx-0 lg:mb-6 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
      <h2 className="text-sm font-semibold tracking-tight text-[var(--text)]">{children}</h2>
    </div>
  );
}

function TechPills({ items }) {
  return (
    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Technologies used">
      {items.map((tech) => (
        <li
          key={tech}
          className="rounded-full bg-[var(--primary-soft)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--primary)] whitespace-nowrap"
        >
          {tech}
        </li>
      ))}
    </ul>
  );
}

function ContributionGraph() {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch(`https://github-contributions-api.jogruber.de/v4/${profile.githubUsername}?y=last`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => { if (!cancelled) setData(d); })
      .catch(() => { if (!cancelled) setError(true); });
    return () => { cancelled = true; };
  }, []);

  if (error) return <p className="text-xs text-[var(--muted)]">Couldn't load GitHub contribution data.</p>;
  if (!data) return <div className="h-[104px] rounded-md bg-[var(--surface)] animate-pulse" />;

  const days = data.contributions ?? [];
  const weeks = [];
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));
  const total = Object.values(data.total ?? {}).reduce((a, b) => a + b, 0);

  return (
    <div className="mt-8 flex flex-col gap-2.5">
      <p className="text-xs text-[var(--muted)]">
        {total} GitHub contributions in the last year (
        <a
          href={profile.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[var(--text)] hover:text-[var(--primary)] transition-colors"
        >
          @{profile.githubUsername}
        </a>
        )
      </p>
      <div className="overflow-x-auto pb-1">
        <div className="flex gap-[3px] w-max">
          {weeks.map((week, wi) => (
            <div key={wi} className="flex flex-col gap-[3px]">
              {week.map((day) => (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} contributions`}
                  className="w-[10px] h-[10px] rounded-[2px]"
                  style={
                    day.level
                      ? { background: "var(--primary)", opacity: LEVELS[day.level - 1] }
                      : { background: "var(--surface)" }
                  }
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const rowClass =
  "group relative grid pb-1 transition-opacity sm:grid-cols-8 sm:gap-6 md:gap-4 lg:hover:!opacity-100 lg:group-hover/list:opacity-50";
const rowBackdrop =
  "absolute -inset-x-4 -inset-y-4 z-0 hidden rounded-lg transition-colors lg:block lg:group-hover:bg-[var(--surface)] lg:group-hover:shadow-[inset_0_1px_0_0_var(--border)]";

export default function Home() {
  const { hash } = useLocation();
  const [active, setActive] = useState("about");

  useEffect(() => {
    if (!hash) return;
    const id = hash.slice(1);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "auto" });
      setActive(id);
    }
  }, [hash]);

  useEffect(() => {
    const sections = NAV_ITEMS.map(({ id }) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;
    const onScroll = () => {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
        setActive(NAV_ITEMS[NAV_ITEMS.length - 1].id);
        return;
      }
      const cutoff = window.innerHeight * 0.35;
      let current = sections[0].id;
      for (const s of sections) {
        if (s.getBoundingClientRect().top <= cutoff) current = s.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const currentJob = profile.experience[0];

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-6 py-12 md:px-12 md:py-20 lg:px-16 lg:py-0">
      <div className="lg:flex lg:justify-between lg:gap-12">
        {/* Sticky left column */}
        <header className="lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-[42%] lg:max-w-[440px] lg:flex-col lg:justify-between lg:py-24">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--text)] sm:text-5xl">
              <a href="#about">{profile.name}</a>
            </h1>
            <p className="mt-3 text-lg font-medium text-[var(--text)]">
              {profile.role}
              {currentJob && <span className="text-[var(--muted)]"> · {currentJob.company}</span>}
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--muted)]">{profile.tagline}</p>

            <nav className="nav hidden lg:block mt-14" aria-label="In-page navigation">
              <ul className="w-max flex flex-col gap-1">
                {NAV_ITEMS.map(({ id, label }) => {
                  const isActive = active === id;
                  return (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        onClick={() => setActive(id)}
                        aria-current={isActive ? "location" : undefined}
                        className="group flex items-center py-2.5 cursor-pointer"
                      >
                        <span
                          className={`mr-4 h-px transition-all ${
                            isActive
                              ? "w-14 bg-[var(--text)]"
                              : "w-7 bg-[var(--border-strong)] group-hover:w-14 group-hover:bg-[var(--text)]"
                          }`}
                        />
                        <span
                          className={`text-xs font-medium tracking-wide transition-colors ${
                            isActive
                              ? "text-[var(--text)]"
                              : "text-[var(--muted)] group-hover:text-[var(--text)]"
                          }`}
                        >
                          {label}
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-5 lg:mt-0">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <Github size={20} aria-hidden="true" />
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <Linkedin size={20} aria-hidden="true" />
            </a>
            <a
              href={`mailto:${profile.email}`}
              aria-label="Email"
              className="text-[var(--muted)] hover:text-[var(--text)] transition-colors"
            >
              <Mail size={20} aria-hidden="true" />
            </a>
            <a
              href={profile.resume}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-[var(--text)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
            >
              <FileText size={14} aria-hidden="true" />
              Resume
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Scrolling right column */}
        <main className="pt-16 lg:w-[54%] lg:py-24">
          {/* About */}
          <section id="about" className="mb-20 scroll-mt-24 lg:mb-28" aria-label="About">
            <SectionHeading>About</SectionHeading>
            <div className="flex flex-col gap-4 text-[15px] leading-relaxed text-[var(--muted)]">
              {profile.summary.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </section>

          {/* Experience */}
          <section id="experience" className="mb-20 scroll-mt-24 lg:mb-28" aria-label="Work experience">
            <SectionHeading>Experience</SectionHeading>
            <ol className="group/list flex flex-col gap-10">
              {profile.experience.map((job) => (
                <li key={job.company} className={rowClass}>
                  <div className={rowBackdrop} aria-hidden="true" />
                  <div className="z-10 mb-2 mt-0.5 font-mono text-xs text-[var(--muted)] sm:col-span-2">
                    {period(job)}
                  </div>
                  <div className="z-10 sm:col-span-6">
                    <h3 className="font-medium leading-snug text-[var(--text)] group-hover:text-[var(--primary)] transition-colors">
                      {job.role} · {job.company}
                    </h3>
                    {job.note && (
                      <p className="mt-1 text-xs text-[var(--muted)]">{job.note}</p>
                    )}
                    <ul className="mt-3 flex flex-col gap-2 text-sm leading-relaxed text-[var(--muted)] list-disc pl-4">
                      {job.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                    {job.certificate && (
                      <a
                        href={job.certificate}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors"
                      >
                        Internship certificate
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                    <TechPills items={job.stack} />
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-10">
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors"
              >
                View full resume (PDF)
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </a>
            </div>
          </section>

          {/* Projects */}
          <section id="projects" className="mb-20 scroll-mt-24 lg:mb-28" aria-label="Selected projects">
            <SectionHeading>Projects</SectionHeading>
            <ol className="group/list flex flex-col gap-10">
              {profile.projects.map((p) => {
                const primaryIsExternal = !p.repo;
                const primaryHref = p.repo ? `/project/${p.repo}` : p.demo;
                return (
                  <li key={p.title} className={rowClass}>
                    <div className={rowBackdrop} aria-hidden="true" />
                    <div className="z-10 sm:col-span-8">
                      <h3 className="font-medium leading-snug text-[var(--text)]">
                        {primaryIsExternal ? (
                          <a
                            href={primaryHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 group-hover:text-[var(--primary)] transition-colors"
                          >
                            {p.title}
                            <ArrowUpRight
                              size={15}
                              aria-hidden="true"
                              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </a>
                        ) : (
                          <Link
                            to={primaryHref}
                            className="inline-flex items-center gap-1.5 group-hover:text-[var(--primary)] transition-colors"
                          >
                            {p.title}
                            <ArrowUpRight
                              size={15}
                              aria-hidden="true"
                              className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                            />
                          </Link>
                        )}
                      </h3>

                      <ul className="mt-2.5 flex flex-col gap-2 text-sm leading-relaxed text-[var(--muted)] list-disc pl-4">
                        {p.bullets.map((b) => (
                          <li key={b}>{b}</li>
                        ))}
                      </ul>

                      <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-medium">
                        {p.url && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--primary)] transition-colors"
                          >
                            GitHub <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        )}
                        {p.demo && (
                          <a
                            href={p.demo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--primary)] transition-colors"
                          >
                            Live <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        )}
                      </div>

                      <TechPills items={p.stack} />
                    </div>
                  </li>
                );
              })}
            </ol>

            <div className="mt-10">
              <Link
                to="/archive"
                className="group inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text)] hover:text-[var(--primary)] transition-colors"
              >
                View full project archive
                <ArrowUpRight
                  size={15}
                  aria-hidden="true"
                  className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </section>

          {/* Skills */}
          <section id="skills" className="mb-20 scroll-mt-24 lg:mb-28" aria-label="Technical skills">
            <SectionHeading>Skills</SectionHeading>
            <div className="flex flex-col gap-5">
              {profile.skills.map(({ group, items }) => (
                <div key={group} className="grid gap-2 sm:grid-cols-8 sm:gap-4 items-baseline">
                  <h3 className="text-xs font-medium text-[var(--text)] sm:col-span-3">{group}</h3>
                  <ul className="flex flex-wrap gap-1.5 sm:col-span-5">
                    {items.map((item) => (
                      <li
                        key={item}
                        className="rounded-md border border-[var(--border)] px-2 py-0.5 font-mono text-xs text-[var(--muted)]"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            <ContributionGraph />
          </section>

          {/* Education, Achievements & Certifications */}
          <section id="credentials" className="mb-20 scroll-mt-24 lg:mb-28" aria-label="Education and credentials">
            <SectionHeading>Education & Credentials</SectionHeading>

            <div className="flex flex-col gap-8">
              <div>
                {profile.education.map((ed) => (
                  <div key={ed.institution} className="grid gap-1 sm:grid-cols-8 sm:gap-4">
                    <span className="font-mono text-xs text-[var(--muted)] sm:col-span-2 pt-0.5">
                      {period(ed)}
                    </span>
                    <div className="sm:col-span-6">
                      <h3 className="text-sm font-medium text-[var(--text)]">{ed.institution}</h3>
                      <p className="text-sm text-[var(--muted)] mt-0.5">
                        {ed.degree}{ed.grade ? ` · ${ed.grade}` : ""}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <h3 className="text-xs font-medium text-[var(--text)] mb-3">Achievements</h3>
                <ul className="flex flex-col gap-3">
                  {profile.achievements.map((a) => (
                    <li key={a.title} className="text-sm">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <span className="text-[var(--text)]">{a.title}</span>
                        {a.date && <span className="font-mono text-xs text-[var(--muted)]">{a.date}</span>}
                      </div>
                      {a.detail && <p className="text-xs text-[var(--muted)] mt-0.5">{a.detail}</p>}
                      {a.links?.length > 0 && (
                        <div className="mt-1 flex flex-wrap gap-3">
                          {a.links.map((l) => (
                            <a
                              key={l.url}
                              href={l.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-0.5 text-xs text-[var(--primary)] hover:underline"
                            >
                              {l.label} <ArrowUpRight size={12} aria-hidden="true" />
                            </a>
                          ))}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-medium text-[var(--text)] mb-3">Certifications</h3>
                <ul className="flex flex-col gap-2.5">
                  {profile.certifications.map((c) => (
                    <li key={c.title} className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
                      <span>
                        <span className="text-[var(--text)]">{c.title}</span>
                        <span className="text-[var(--muted)]"> · {c.issuer}</span>
                      </span>
                      <a
                        href={c.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-0.5 text-xs text-[var(--primary)] hover:underline"
                      >
                        Credential <ArrowUpRight size={12} aria-hidden="true" />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>

          {/* Contact */}
          <section id="contact" className="mb-16 scroll-mt-24" aria-label="Contact">
            <SectionHeading>Contact</SectionHeading>
            <p className="text-sm leading-relaxed text-[var(--muted)] max-w-lg">
              Based in {profile.location}. If you're working on LLM applications, agentic systems or backend
              engineering and want to talk, email is the fastest way to reach me. You can also ask the assistant
              in the corner about anything on my resume.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-5 text-sm">
              <a
                href={`mailto:${profile.email}`}
                className="font-medium text-[var(--primary)] hover:underline break-all"
              >
                {profile.email}
              </a>
              <a
                href={profile.links.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--primary)] transition-colors"
              >
                LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <a
                href={profile.links.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[var(--text)] hover:text-[var(--primary)] transition-colors"
              >
                GitHub <ArrowUpRight size={14} aria-hidden="true" />
              </a>
            </div>
          </section>

          <Footer />
        </main>
      </div>
    </div>
  );
}
