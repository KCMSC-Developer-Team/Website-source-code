import { existsSync } from "node:fs";
import path from "node:path";

/** Whether a site path such as "/kcmsc/x.pdf" has a real file in public/. Server only. */
export function publicFileExists(href: string) {
  return existsSync(path.join(process.cwd(), "public", decodeURIComponent(href)));
}
