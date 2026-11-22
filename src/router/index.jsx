import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate, Link, useRouteError } from "react-router-dom";
import Layout from "../components/layout/Layout";
import Home from "../pages/Home";
import Archive from "../pages/Archive";

const ProjectDetail = lazy(() => import("../pages/ProjectDetail"));

function RouteError() {
  const err = useRouteError();
  if (err) console.error(err);
  return (
    <div className="max-w-xl mx-auto px-6 py-24 flex flex-col items-start gap-4">
      <h1 className="text-2xl font-semibold text-[var(--text)]">Something went wrong</h1>
      <p className="text-sm text-[var(--muted)]">The page hit an unexpected error. Reload or head back home.</p>
      <div className="flex items-center gap-4 text-sm">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="px-3.5 py-2 rounded-md bg-[var(--primary)] text-[var(--on-primary)] font-medium hover:opacity-90 cursor-pointer"
        >
          Reload
        </button>
        <Link to="/" className="text-[var(--primary)] hover:underline">Go home</Link>
      </div>
    </div>
  );
}

function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-6 py-24 flex flex-col items-start gap-3">
      <h1 className="text-2xl font-semibold text-[var(--text)]">This page doesn't exist.</h1>
      <Link to="/" className="text-sm text-[var(--primary)] hover:underline">Back to home</Link>
    </div>
  );
}

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <RouteError />,
    children: [
      { index: true, element: <Home /> },
      { path: "home", element: <Navigate to="/" replace /> },
      { path: "about", element: <Navigate to="/#about" replace /> },
      { path: "projects", element: <Navigate to="/#projects" replace /> },
      { path: "skills", element: <Navigate to="/#skills" replace /> },
      { path: "contact", element: <Navigate to="/#contact" replace /> },
      { path: "archive", element: <Archive /> },
      {
        path: "project/:repoName",
        element: (
          <Suspense fallback={<div className="max-w-4xl mx-auto px-6 py-24 text-sm text-[var(--muted)]">Loading project…</div>}>
            <ProjectDetail />
          </Suspense>
        ),
      },
      { path: "*", element: <NotFound /> },
    ],
  },
]);

export default router;
