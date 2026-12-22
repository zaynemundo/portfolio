import { permanentRedirect } from "next/navigation";

/**
 * /insights is the public address and is served by the folio. This keeps old
 * /blog links working without showing a second, differently designed archive.
 */
export default function BlogPage() {
  permanentRedirect("/insights");
}
