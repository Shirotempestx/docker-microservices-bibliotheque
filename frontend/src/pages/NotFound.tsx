import { Link } from "react-router-dom";

const NotFound = () => (
  <section className="card rise-in px-8 py-10">
    <p className="text-xs uppercase tracking-[0.35em] text-muted">Lost</p>
    <h1 className="text-3xl font-serif">This page slipped between shelves.</h1>
    <p className="mt-2 text-sm text-muted">Return to the catalog to keep browsing.</p>
    <Link
      to="/dashboard"
      className="mt-6 inline-flex rounded-full bg-accent px-6 py-3 text-sm font-semibold text-white"
    >
      Back to catalog
    </Link>
  </section>
);

export default NotFound;
