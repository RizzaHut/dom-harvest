import { JSDOM } from "jsdom";
import pLimit from "p-limit";

export type ExtractedPageData = {
  url: string;
  heading: string;
  first_paragraph: string;
  outgoing_links: string[];
  image_urls: string[];
};

class ConcurrentCrawler {
  private baseURL: string;
  private pages: Record<string, ExtractedPageData>;
  private limit: ReturnType<typeof pLimit>;
  private maxPages: number;
  private shouldStop: boolean;
  private allTasks: Set<Promise<void>>;
  private visited: Set<string>;
  constructor(baseURL: string, maxConcurrency: number, maxPages: number) {
    ((this.baseURL = baseURL),
      (this.pages = {}),
      (this.limit = pLimit(maxConcurrency)),
      (this.maxPages = maxPages));
    this.shouldStop = false;
    this.allTasks = new Set();
    this.visited = new Set();
  }

  private addPageVisit(normalizedURL: string): boolean {
    if (this.shouldStop) {
      return false;
    }
    if (this.visited.has(normalizedURL)) {
      return false;
    }
    if (this.visited.size >= this.maxPages) {
      this.shouldStop = true;
      console.log("Reached maximum number of pages to crawl");
      return false;
    }
    this.visited.add(normalizedURL);

    if (Object.hasOwn(this.pages, normalizedURL)) {
      return false;
    }
    return true;
  }

  private async getHTML(currentURL: string): Promise<string> {
    return await this.limit(async () => {
      try {
        const res = await fetch(currentURL, {
          headers: {
            "User-Agent": "BootCrawler/1.0",
          },
        });

        if (res.status >= 400) {
          console.error(`HTTP Error: ${res.statusText}`);
          return "";
        }
        const contentType = res.headers.get("content-type");
        if (!contentType || !contentType.includes("text/html")) {
          console.error("Error: Invalid content type");
          return "";
        }

        const htmlBody = await res.text();
        return htmlBody;
      } catch (err) {
        console.error("Unexpected Error");
        return "";
      }
    });
  }

  private async crawlPage(currentURL: string = this.baseURL): Promise<void> {
    if (this.shouldStop) {
      return;
    }

    const parsedUrl = new URL(this.baseURL);
    const parsedCurrentUrl = new URL(currentURL);

    if (parsedUrl.hostname !== parsedCurrentUrl.hostname) {
      return;
    }

    const normalizedUrl = normalizeURL(parsedCurrentUrl.toString());
    if (!this.addPageVisit(normalizedUrl)) {
      return;
    }

    console.log(`Currently crawling: ${currentURL}`);
    const currentHtml = await this.getHTML(currentURL);
    if (!currentHtml) {
      return;
    }
    const data = extractPageData(currentHtml, currentURL);
    this.pages[normalizedUrl] = data;

    const fetchUrls = [];
    for (const nextURL of data.outgoing_links) {
      if (this.shouldStop) {
        break;
      }
      const task = this.crawlPage(nextURL);
      fetchUrls.push(task);
      this.allTasks.add(task);
      task.finally(() => {
        this.allTasks.delete(task);
      });
    }
    await Promise.all(fetchUrls);
    return;
  }

  public async crawl(): Promise<Record<string, ExtractedPageData>> {
    await this.crawlPage(this.baseURL);
    return this.pages;
  }
}

export function normalizeURL(url: string): string {
  const urlObj = new URL(url.toLowerCase());
  let fullUrl = `${urlObj.hostname}${urlObj.pathname}`;

  if (fullUrl.endsWith("/")) {
    fullUrl = fullUrl.slice(0, -1);
  }

  return fullUrl;
}

export function getURLsFromHTML(html: string, baseURL: string): string[] {
  const urls: string[] = [];
  const dom = new JSDOM(html);
  const anchorElems = dom.window.document.querySelectorAll("a");
  for (const el of anchorElems) {
    const hrefAttr = el.getAttribute("href");
    if (!hrefAttr) {
      continue;
    }
    try {
      const parsed = new URL(hrefAttr, baseURL);
      urls.push(parsed.toString());
    } catch (err) {
      continue;
    }
  }
  return urls;
}

export function getImagesFromHTML(html: string, baseURL: string): string[] {
  const images: string[] = [];
  const dom = new JSDOM(html);
  const imgElems = dom.window.document.querySelectorAll("img");
  for (const el of imgElems) {
    const srcAttr = el.getAttribute("src");
    if (!srcAttr) {
      continue;
    }
    try {
      const parsed = new URL(srcAttr, baseURL);
      images.push(parsed.toString());
    } catch (err) {
      continue;
    }
  }
  return images;
}

export function getFirstHeadingFromHTML(html: string): string {
  const dom = new JSDOM(html);
  const headingElem = dom.window.document.querySelector("h1");
  return headingElem?.textContent ?? "";
}

export function getFirstParagraphFromHTML(html: string): string {
  const dom = new JSDOM(html);
  const paragraphElem = dom.window.document.querySelector("p");
  return paragraphElem?.textContent ?? "";
}

export function extractPageData(
  html: string,
  pageURL: string,
): ExtractedPageData {
  const url = normalizeURL(pageURL);
  const heading = getFirstHeadingFromHTML(html);
  const paragraph = getFirstParagraphFromHTML(html);
  const outgoingLinks = getURLsFromHTML(html, pageURL);
  const imageUrls = getImagesFromHTML(html, pageURL);

  return {
    url: url,
    heading: heading,
    first_paragraph: paragraph,
    outgoing_links: outgoingLinks,
    image_urls: imageUrls,
  };
}

export function crawlSiteAsync(
  baseURL: string = "",
  maxConcurrency: number = 1,
  maxPages: number,
): Promise<Record<string, ExtractedPageData>> {
  const startCrawl = new ConcurrentCrawler(baseURL, maxConcurrency, maxPages);
  const resultCrawl = startCrawl.crawl();
  return resultCrawl;
}
