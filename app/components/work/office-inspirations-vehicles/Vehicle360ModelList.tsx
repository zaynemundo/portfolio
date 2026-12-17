import {
  VEHICLE_CATALOG,
  type VehicleViewerPackage,
} from "./vehicle-manifest";
import { Vehicle360Viewer } from "./Vehicle360Viewer";

/**
 * Reusable, data-driven list of the three real vehicle viewers. There are no
 * placeholders in this component: it renders nothing unless all three
 * validated packages (with their exact archive-derived file names) are given.
 */
export function Vehicle360ModelList({
  packages,
}: {
  packages: readonly VehicleViewerPackage[];
}) {
  if (packages.length !== VEHICLE_CATALOG.length) return null;

  // Use the approved slot order and labels even if the caller passed the
  // packages in another order.
  const ordered = VEHICLE_CATALOG.flatMap((slot) => {
    const match = packages.find(
      (pkg) => pkg.id === slot.id && pkg.label === slot.label,
    );
    return match ? [match] : [];
  });
  if (ordered.length !== VEHICLE_CATALOG.length) return null;

  return (
    <section
      id="office-inspirations-vehicles"
      aria-labelledby="office-inspirations-vehicles-heading"
      className="scroll-mt-28 border-t border-zinc-200 pt-10"
    >
      <div className="mb-8 max-w-3xl">
        <p className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7c3aed]">
          360° vehicle models
        </p>
        <h2
          id="office-inspirations-vehicles-heading"
          className="font-bold leading-[1.12] tracking-tight text-zinc-950 text-balance"
          style={{ fontSize: "clamp(1.75rem, 3vw, 2.375rem)", letterSpacing: "-0.025em" }}
        >
          Explore the vehicles in 360°.
        </h2>
        <p className="mt-4 max-w-2xl text-[16.5px] leading-relaxed text-zinc-600">
          Choose a vehicle to load its interactive 360° viewer.
        </p>
      </div>

      <ul
        role="list"
        data-vehicle-list
        className="grid grid-cols-1 gap-4 lg:grid-cols-3"
      >
        {ordered.map((pkg, index) => (
          <li key={pkg.id} data-vehicle-card={pkg.id} className="min-w-0">
            <article
              aria-labelledby={`vehicle-${pkg.id}-heading`}
              className="flex h-full flex-col rounded-3xl border border-zinc-200 bg-zinc-50/70 p-4 sm:p-5"
            >
              <header className="mb-4 flex items-start justify-between gap-4 px-1 pt-1">
                <h3
                  id={`vehicle-${pkg.id}-heading`}
                  className="text-[19px] font-semibold tracking-tight text-zinc-950"
                >
                  {pkg.label}
                </h3>
                <span
                  aria-hidden="true"
                  className="shrink-0 font-mono text-[11px] font-semibold tracking-[0.14em] text-zinc-400"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
              </header>
              <div className="flex flex-1 items-center">
                <Vehicle360Viewer pkg={pkg} />
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
