"use client";

import { useEffect, useId, useRef, useState } from "react";
import { vehicleFileUrl, type VehicleViewerPackage } from "./vehicle-manifest";

/**
 * One genuine, independently openable 360° vehicle card viewer.
 * The poster is the only package file requested before activation. Pressing
 * the button mounts the viewer entry from the same package in an iframe.
 */
export function Vehicle360Viewer({ pkg }: { pkg: VehicleViewerPackage }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isFrameLoaded, setIsFrameLoaded] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreFocusRef = useRef(false);
  const hintId = useId();

  useEffect(() => {
    if (isOpen) {
      closeRef.current?.focus();
    } else if (restoreFocusRef.current) {
      restoreFocusRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen]);

  function closeViewer() {
    restoreFocusRef.current = true;
    setIsOpen(false);
    setIsFrameLoaded(false);
  }

  return (
    <div className="w-full" data-vehicle-viewer={pkg.id}>
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-950">
        {isOpen ? (
          <>
            <iframe
              src={vehicleFileUrl(pkg.id, pkg.entry)}
              title={`${pkg.label} 360° interactive viewer`}
              data-vehicle-frame={pkg.id}
              className="absolute inset-0 h-full w-full border-0"
              allow="fullscreen"
              allowFullScreen
              onLoad={() => setIsFrameLoaded(true)}
            />
            <button
              ref={closeRef}
              type="button"
              data-vehicle-action="close"
              data-vehicle-id={pkg.id}
              aria-label={`Close the ${pkg.label} 360° viewer`}
              onClick={closeViewer}
              className="absolute right-3 top-3 z-10 rounded-full bg-zinc-950/90 px-4 py-2 text-[12.5px] font-semibold text-white shadow-lg ring-1 ring-white/25 backdrop-blur transition-colors duration-150 hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c4b5fd]"
            >
              Close 360° viewer
            </button>
          </>
        ) : (
          <button
            ref={triggerRef}
            type="button"
            data-vehicle-action="open"
            data-vehicle-id={pkg.id}
            onClick={() => setIsOpen(true)}
            aria-describedby={hintId}
            className="group absolute inset-0 block h-full w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#c4b5fd]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={vehicleFileUrl(pkg.id, pkg.poster)}
              alt=""
              data-vehicle-poster={pkg.id}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
            <span
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/10 to-transparent"
            />
            <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-4 sm:p-5">
              <span>
                <span className="block font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-zinc-300">
                  {pkg.label}
                </span>
                <span className="mt-1 block text-[15px] font-semibold text-white">
                  View in 360°
                </span>
              </span>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-zinc-950 shadow-lg transition-transform duration-200 group-hover:scale-105 motion-reduce:transform-none"
              >
                <svg width="19" height="19" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                  <path
                    d="M4.25 10a5.75 5.75 0 0 1 9.65-4.23M15.75 10a5.75 5.75 0 0 1-9.65 4.23"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  <path
                    d="M14.4 2.9v3.35h-3.35M5.6 17.1v-3.35h3.35"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </span>
          </button>
        )}
      </div>
      <p id={hintId} className="sr-only">
        Loads the interactive 360° model for {pkg.label}. The 3D viewer downloads
        only after you press this button.
      </p>
      <p role="status" className="sr-only">
        {isOpen
          ? isFrameLoaded
            ? `${pkg.label} 360° viewer loaded.`
            : `Loading the ${pkg.label} 360° viewer.`
          : ""}
      </p>
    </div>
  );
}
