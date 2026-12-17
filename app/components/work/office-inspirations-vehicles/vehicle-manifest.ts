/**
 * The three verified Office Inspirations vehicle packages, in required order,
 * with the exact archive entries supplied for each approved source listing.
 * README.txt at the archive root is packaging documentation only and is never
 * staged, served or referenced here.
 */
export const VEHICLE_CATALOG = [
  {
    id: "isuzu-reward-one-door",
    label: "Isuzu Reward One-Door",
    entry: "isuzu-showcase/index.html",
    model: "isuzu-showcase/isuzu-web.glb",
    poster: "isuzu-showcase/poster.webp",
  },
  {
    id: "isuzu-reward-two-door",
    label: "Isuzu Reward Two-Door",
    entry: "isuzu-reward-2-showcase/index.html",
    model: "isuzu-reward-2-showcase/isuzu-reward-2-web.glb",
    poster: "isuzu-reward-2-showcase/poster.webp",
  },
  {
    id: "nissan-urvan",
    label: "Nissan Urvan",
    entry: "nissan-urvan-showcase/index.html",
    model: "nissan-urvan-showcase/nissan-urvan-web.glb",
    poster: "nissan-urvan-showcase/poster.webp",
  },
] as const;

export type VehicleId = (typeof VEHICLE_CATALOG)[number]["id"];

export const VEHICLE_PACKAGE_ROOT = "/models/office-inspirations/vehicles";
export const VEHICLE_MANIFEST_URL = `${VEHICLE_PACKAGE_ROOT}/manifest.json`;

export interface VehicleViewerPackage {
  id: VehicleId;
  label: string;
  /** Exact file entry from the genuine archive, relative to this package. */
  entry: string;
  /** Exact GLB model entry from the genuine archive. */
  model: string;
  /** Exact poster file from the genuine archive, relative to this package. */
  poster: string;
  /** Every file that was verified and staged for this package. */
  files: readonly string[];
}

export interface VehiclePackageManifest {
  version: 1;
  packages: readonly VehicleViewerPackage[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safe, URL-encodable package-relative path. It rejects absolute paths,
 * traversal, Windows separators/device names, query/fragment characters and
 * hidden segments. The staging tool applies the same rule to archive entries.
 */
export function isSafePackageFile(value: unknown): value is string {
  if (typeof value !== "string" || value.length === 0 || value.length > 240) {
    return false;
  }
  if (/[\\?#\u0000-\u001f]/.test(value) || value.startsWith("/") || value.includes("//")) {
    return false;
  }
  return value.split("/").every(
    (segment) =>
      segment.length > 0 &&
      segment !== "." &&
      segment !== ".." &&
      /^[A-Za-z0-9][A-Za-z0-9._ ()+-]*$/.test(segment) &&
      !segment.endsWith(".") &&
      !segment.endsWith(" "),
  );
}

/** Validate and normalize the public same-origin runtime manifest. */
export function parseVehicleManifest(value: unknown): VehiclePackageManifest | null {
  if (
    !isRecord(value) ||
    value.version !== 1 ||
    !Array.isArray(value.packages) ||
    value.packages.length !== VEHICLE_CATALOG.length
  ) {
    return null;
  }

  const packages: VehicleViewerPackage[] = [];

  for (let index = 0; index < VEHICLE_CATALOG.length; index += 1) {
    const expected = VEHICLE_CATALOG[index];
    const raw = value.packages[index];
    if (
      !isRecord(raw) ||
      raw.id !== expected.id ||
      raw.label !== expected.label ||
      raw.entry !== expected.entry ||
      raw.model !== expected.model ||
      raw.poster !== expected.poster ||
      !Array.isArray(raw.files) ||
      raw.files.length !== 3
    ) {
      return null;
    }

    const expectedFiles: string[] = [expected.entry, expected.model, expected.poster];
    const rawFiles: unknown[] = raw.files;
    for (const file of rawFiles) {
      if (typeof file !== "string" || !isSafePackageFile(file) || !expectedFiles.includes(file)) {
        return null;
      }
    }
    if (expectedFiles.some((file) => !rawFiles.includes(file))) return null;

    packages.push({
      id: expected.id,
      label: expected.label,
      entry: expected.entry,
      model: expected.model,
      poster: expected.poster,
      files: expectedFiles,
    });
  }

  return { version: 1, packages };
}

/** Build a same-origin URL for one file inside a staged vehicle package. */
export function vehicleFileUrl(id: VehicleId, file: string): string {
  const encodedFile = file.split("/").map(encodeURIComponent).join("/");
  return `${VEHICLE_PACKAGE_ROOT}/${id}/${encodedFile}`;
}

/**
 * Fail-closed runtime gate. It returns the three packages only when:
 *  - the generated manifest is present and exactly matches the three approved
 *    labels in order, and
 *  - the approved HTML, GLB and WebP trio all answer 200 with their expected
 *    content types and a non-zero content length when one is supplied.
 * Anything missing, malformed or unreachable returns null so the caller
 * renders no partial section and no placeholder.
 */
export async function loadReadyVehiclePackages(
  signal?: AbortSignal,
): Promise<readonly VehicleViewerPackage[] | null> {
  let manifest: VehiclePackageManifest | null = null;

  try {
    const response = await fetch(VEHICLE_MANIFEST_URL, {
      cache: "no-store",
      signal,
    });
    if (!response.ok) return null;
    manifest = parseVehicleManifest(await response.json());
  } catch {
    return null;
  }

  if (!manifest) return null;

  const requiredFiles = manifest.packages.flatMap((pkg) => [
    { url: vehicleFileUrl(pkg.id, pkg.entry), allowedTypes: ["text/html"] },
    {
      url: vehicleFileUrl(pkg.id, pkg.model),
      allowedTypes: ["model/gltf-binary", "application/octet-stream"],
    },
    { url: vehicleFileUrl(pkg.id, pkg.poster), allowedTypes: ["image/webp"] },
  ]);

  const checks = await Promise.all(
    requiredFiles.map(async ({ url, allowedTypes }) => {
      try {
        const response = await fetch(url, {
          method: "HEAD",
          cache: "no-store",
          signal,
        });
        if (response.status !== 200) return false;
        const contentType = (response.headers.get("content-type") ?? "")
          .split(";")[0]
          .trim()
          .toLowerCase();
        if (!allowedTypes.includes(contentType)) return false;
        const contentLength = response.headers.get("content-length");
        if (contentLength === null) return true;
        const length = Number(contentLength);
        return Number.isFinite(length) && length > 0;
      } catch {
        return false;
      }
    }),
  );

  return checks.every(Boolean) ? manifest.packages : null;
}
