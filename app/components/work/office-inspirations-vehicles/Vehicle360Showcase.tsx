"use client";

import { useEffect, useState } from "react";
import {
  loadReadyVehiclePackages,
  type VehicleViewerPackage,
} from "./vehicle-manifest";
import { Vehicle360ModelList } from "./Vehicle360ModelList";

/**
 * The only connection from the Office Inspirations case study to the vehicles.
 * It stays completely absent until ALL THREE approved packages are staged and
 * every one of their files answers on the same origin. Any missing upload or
 * malformed manifest keeps the whole section out of the page.
 */
export function Vehicle360Showcase() {
  const [packages, setPackages] = useState<readonly VehicleViewerPackage[] | null>(
    null,
  );

  useEffect(() => {
    const controller = new AbortController();

    void loadReadyVehiclePackages(controller.signal).then((ready) => {
      if (!controller.signal.aborted) setPackages(ready);
    });

    return () => controller.abort();
  }, []);

  if (!packages) return null;

  return <Vehicle360ModelList packages={packages} />;
}
