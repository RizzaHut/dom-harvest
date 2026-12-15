import { expect, test } from "vitest";
import { normalizeURL, getURLsFromHTML, getImagesFromHTML, extractPageData } from "./crawl";

// normalizeHTML() tests
test("NormalizeURL strips protocol", () => {
  const input = "https://www.boot.dev/blog/path/";
  const actual = normalizeURL(input);
  const expected = "www.boot.dev/blog/path";

  expect(actual).toEqual(expected);
});

test("NormalizeURL handles uppercase letters", () => {
  const input = "https://www.BOOT.DEV/blog/PATH/";
  const actual = normalizeURL(input);
  const expected = "www.boot.dev/blog/path";

  expect(actual).toEqual(expected);
});

test("NormalizeURL handles mixedcase letters", () => {
  const input = "https://www.bOoT.Dev/bLOg/pAth/";
  const actual = normalizeURL(input);
  const expected = "www.boot.dev/blog/path";

  expect(actual).toEqual(expected);
});

// getURLsFromHTML() tests

test("getURLsFromHTML converts relative URLs to absolute URLs", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><a href="/path/one"><span>Boot.dev</span></a></body></html>`;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/path/one"];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML extracts both relative and absolute URLs", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html>
      <body>
        <a href="/blog/post-1">Relative Link</a>
        <a href="https://other-site.com/about">Absolute Link</a>
      </body>
    </html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = [
    "https://crawler-test.com/blog/post-1",
    "https://other-site.com/about",
  ];

  expect(actual).toEqual(expected);
});

test("getURLsFromHTML ignores anchor tags missing href attribute", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html>
      <body>
        <a>No Href Link</a>
        <a href="/valid-path">Valid Link</a>
      </body>
    </html>
  `;

  const actual = getURLsFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/valid-path"];

  expect(actual).toEqual(expected);
});

// getImagesFromHTML() tests

test("getImagesFromHTML converts relative src to absolute URL", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `<html><body><img src="/logo.png" alt="Logo"></body></html>`;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/logo.png"];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML extracts multiple images including absolute URLs", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html>
      <body>
        <img src="/rescued-pets/dog.jpg" alt="Dog">
        <img src="https://cdn.example.com/cat.png" alt="Cat">
      </body>
    </html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = [
    "https://crawler-test.com/rescued-pets/dog.jpg",
    "https://cdn.example.com/cat.png",
  ];

  expect(actual).toEqual(expected);
});

test("getImagesFromHTML handles missing src attribute", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html>
      <body>
        <img alt="Broken Image Without Src">
        <img src="/currency/asia/yen.png">
      </body>
    </html>
  `;

  const actual = getImagesFromHTML(inputBody, inputURL);
  const expected = ["https://crawler-test.com/currency/asia/yen.png"];

  expect(actual).toEqual(expected);
});

// extractPageData() tests 

test("extractPageData", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <h1>Test Title</h1>
      <p>This is the first paragraph.</p>
      <a href="/link1">Link 1</a>
      <img src="/image1.jpg" alt="Image 1">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "crawler-test.com",
    heading: "Test Title",
    first_paragraph: "This is the first paragraph.",
    outgoing_links: ["https://crawler-test.com/link1"],
    image_urls: ["https://crawler-test.com/image1.jpg"],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData handles multiple elements and mixed URLs", () => {
  const inputURL = "https://crawler-test.com";
  const inputBody = `
    <html><body>
      <h1>Main Heading</h1>
      <h1>Secondary Heading</h1>
      <main>
        <p>Main section paragraph.</p>
        <p>Second paragraph.</p>
      </main>
      <a href="/relative-link">Relative</a>
      <a href="https://external.example.com/page">Absolute</a>
      <img src="/local.png" alt="Local">
      <img src="https://cdn.example.com/banner.jpg" alt="Banner">
    </body></html>
  `;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "crawler-test.com",
    heading: "Main Heading",
    first_paragraph: "Main section paragraph.",
    outgoing_links: [
      "https://crawler-test.com/relative-link",
      "https://external.example.com/page",
    ],
    image_urls: [
      "https://crawler-test.com/local.png",
      "https://cdn.example.com/banner.jpg",
    ],
  };

  expect(actual).toEqual(expected);
});

test("extractPageData handles missing elements", () => {
  const inputURL = "https://crawler-test.com/empty";
  const inputBody = `<html><body><div>No headings, paragraphs, links, or images here.</div></body></html>`;

  const actual = extractPageData(inputBody, inputURL);
  const expected = {
    url: "crawler-test.com/empty",
    heading: "",
    first_paragraph: "",
    outgoing_links: [],
    image_urls: [],
  };

  expect(actual).toEqual(expected);
});
