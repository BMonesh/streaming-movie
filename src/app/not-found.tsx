import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-24 text-center">
      <p className="text-6xl font-black text-brand">404</p>
      <h1 className="mt-2 text-xl font-bold text-white">Title not found</h1>
      <p className="mt-2 text-sm text-white/50">
        We couldn&apos;t find what you were looking for.
      </p>
      <Link
        href="/"
        className="mt-6 inline-block rounded-lg bg-brand px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-dark"
      >
        Back home
      </Link>
    </div>
  );
}
