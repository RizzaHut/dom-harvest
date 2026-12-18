import { crawlSiteAsync } from "./crawl";
import { writeJSONReport } from "./export";

async function main() {
  const userInput = process.argv.slice(2);

  if (userInput.length < 1) {
    console.error("Error: Enter a Web URL to begin");
    process.exit(1);
  }
  if (userInput.length > 3) {
    console.error("Error: Too many arguments. Enter one Web URL");
    process.exit(1);
  }

  const baseUrl = userInput[0];
  const maxConcurrency = Number(userInput[1]);
  const maxPages = Number(userInput[2]);

  if (Number.isNaN(maxConcurrency) || maxConcurrency < 1) {
    console.error("Maximum concurrency must be a positive number");
    process.exit(1);
  }
  if (Number.isNaN(maxPages) || maxPages < 1) {
    console.error("Maximum pages to crawl must be a positive number");
    process.exit(1);
  }
  const pages = await crawlSiteAsync(baseUrl, maxConcurrency, maxPages);
  console.log("Finished Crawling \n Saving Crawling reports...");
  writeJSONReport(pages);
  process.exit(0);
}

main();
