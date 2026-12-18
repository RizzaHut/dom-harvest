import { writeFileSync } from "node:fs";
import * as path from "node:path";
import type { ExtractedPageData } from "./crawl";

export function writeJSONReport(
  pageData: Record<string, ExtractedPageData>,
  fileName = "reports.json",
): void {
  const sortedPages = Object.values(pageData).sort((a, b) =>
    a.url.localeCompare(b.url),
  );
  const serializedPages = JSON.stringify(sortedPages, null, 2);
  const filePath = path.resolve(process.cwd(), fileName);

  try {
    writeFileSync(filePath, serializedPages);
    console.log("Crawling reports saved!")
  } catch (err) {
    console.log(`Error saving Crawling reports, ${err}`);
  }
}
