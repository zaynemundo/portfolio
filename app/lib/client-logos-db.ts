import { prisma } from "@/app/lib/prisma";
import type { ClientLogoData } from "@/app/lib/client-logos";
import { excludedNames } from "./portfolio-exclusions";

export type { ClientLogoData };

export async function getClientLogos({ includeHidden = false } = {}): Promise<ClientLogoData[]> {
  return prisma.clientLogo.findMany({
    where: includeHidden ? {} : { name: { notIn: excludedNames } },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true, logoUrl: true },
  });
}
