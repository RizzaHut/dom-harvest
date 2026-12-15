import { JSDOM } from "jsdom";
import pLimit from "p-limit";

export type ExtractedPageData = {
  url: string;
  heading: string;
  first_paragraph: string;
  outgoing_links: string[];
  image_urls: string[];
};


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


