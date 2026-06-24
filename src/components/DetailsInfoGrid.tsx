/**
 * A compact "Details" definition grid shown under the hero on the Details
 * pages. Each item is a label/value pair; values can span the full width.
 */
export interface InfoItem {
  label: string;
  value: string;
  /** Span all columns (e.g. a long genres list). */
  full?: boolean;
}

export function DetailsInfoGrid({ items }: { items: InfoItem[] }) {
  if (!items.length) return null;

  return (
    <section className="pt-10 sm:pt-12">
      <h2 className="mb-4 text-lg font-bold text-hi">Details</h2>
      <dl className="grid grid-cols-2 gap-x-6 gap-y-5 rounded-2xl bg-surface-card/60 p-6 ring-1 ring-white/10 sm:grid-cols-4">
        {items.map((d) => (
          <div key={d.label} className={d.full ? "col-span-2 sm:col-span-4" : ""}>
            <dt className="text-[11px] font-semibold uppercase tracking-wider text-white/40">
              {d.label}
            </dt>
            <dd className="mt-1 text-sm font-medium text-white/90">{d.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
