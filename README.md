# dom-harvester

[Bahasa Indonesia](#bahasa-indonesia) | [English](#english)

---

## Bahasa Indonesia

Web crawler dan DOM scraper yang cepat dan konkuren, dibuat dengan TypeScript, untuk mengambil data terstruktur dari situs web dan mengekspornya menjadi laporan JSON yang bersih dan deterministik.

### Sorotan

* **Konkurensi Terkendali:** Merayapi beberapa halaman sekaligus dengan `p-limit` tanpa membebani server target.

* **Batas Cakupan yang Cerdas:** Otomatis tetap berada di domain target dan berhenti dengan rapi begitu `maxPages` tercapai.

* **Normalisasi URL:** Menyamakan garis miring di akhir, protokol, dan huruf besar-kecil untuk mencegah perulangan crawling tanpa akhir.

* **Ekstraksi Data Terstruktur:** Mengurai HTML dengan `jsdom` untuk mengambil heading (`<h1>`), paragraf pertama, tautan keluar, dan URL gambar.

* **Laporan JSON Deterministik:** Mengurutkan halaman yang dikumpulkan secara alfabetis berdasarkan URL dan menghasilkan berkas `reports.json` yang terformat.

* **Logika Parser Teruji:** Dilengkapi unit test dengan Vitest untuk normalisasi URL dan ekstraksi DOM.

### Gambaran Umum

`dom-harvester` adalah web crawler berbasis command-line yang dirancang untuk memetakan halaman internal sebuah situs dan mengekstrak metadata konten pentingnya ke format JSON yang portabel. Dimulai dari sebuah URL akar, alat ini menelusuri tautan internal secara konkuren, menghindari pengunjungan ulang jalur yang sama, dan menyimpan ringkasan terurut dari setiap halaman yang dirayapi ke disk.

### Penggunaan

Jalankan crawler dari terminal dengan memberikan URL target, jumlah maksimum permintaan konkuren, dan jumlah maksimum halaman yang dirayapi:

```bash
npm run start "https://learnwebscraping.dev/practice/ecommerce/" 3 10
```

Setelah selesai, `dom-harvester` menghasilkan berkas `reports.json` di root proyek Anda:

```json
[
  {
    "url": "learnwebscraping.dev/practice/ecommerce",
    "heading": "E-Commerce Practice Store",
    "first_paragraph": "Welcome to the practice catalog.",
    "outgoing_links": [
      "https://learnwebscraping.dev/practice/ecommerce/products/ashenfang-longsword-fan-1001/"
    ],
    "image_urls": [
      "https://learnwebscraping.dev/images/catalog/longswords.svg"
    ]
  }
]
```

### Instalasi

#### Prasyarat

* [Node.js](https://nodejs.org/) (disarankan v18 atau lebih baru)

* `npm`

#### Pengaturan

1. Clone repositori:

   ```bash
   git clone https://github.com/your-github-username/dom-harvester.git
   cd dom-harvester
   ```

2. Pasang dependensi:

   ```bash
   npm install
   ```

3. *(Opsional)* Jalankan unit test:

   ```bash
   npm run test
   ```

### Masukan dan Kontribusi

Punya saran, menemukan bug, atau ingin mengusulkan fitur baru (seperti ekspor CSV atau selector CSS kustom)? Silakan buka [Issue](https://github.com/your-github-username/dom-harvester/issues) atau kirim Pull Request.

---

## English

A fast, concurrent web crawler and DOM scraper built with TypeScript that harvests structured data from websites and exports clean, deterministic JSON reports.

### Highlights

* **Controlled Concurrency:** Crawls multiple pages simultaneously using `p-limit` without overwhelming target servers.

* **Smart Scope Boundaries:** Automatically stays within the target domain and stops cleanly once `maxPages` is reached.

* **URL Normalization:** Deduplicates trailing slashes, protocols, and casing to prevent infinite crawl loops.

* **Structured Data Extraction:** Parses HTML with `jsdom` to capture headings (`<h1>`), first paragraphs, outgoing links, and image URLs.

* **Deterministic JSON Reports:** Sorts harvested pages alphabetically by URL and outputs a formatted `reports.json` file.

* **Tested Parser Logic:** Includes unit tests powered by Vitest for URL normalization and DOM extraction.

### Overview

`dom-harvester` is a command-line web crawler designed to map internal pages of a website and extract key content metadata into a portable JSON format. Starting from a root URL, it traverses internal links concurrently, avoids revisiting duplicate paths, and saves a sorted summary of every crawled page to disk.

### Usage

Run the crawler from your terminal by passing a target URL, maximum concurrent requests, and maximum pages to crawl:

```bash
npm run start "https://learnwebscraping.dev/practice/ecommerce/" 3 10
```

Once finished, `dom-harvester` generates a `reports.json` file in your project root:

```json
[
  {
    "url": "learnwebscraping.dev/practice/ecommerce",
    "heading": "E-Commerce Practice Store",
    "first_paragraph": "Welcome to the practice catalog.",
    "outgoing_links": [
      "https://learnwebscraping.dev/practice/ecommerce/products/ashenfang-longsword-fan-1001/"
    ],
    "image_urls": [
      "https://learnwebscraping.dev/images/catalog/longswords.svg"
    ]
  }
]
```

### Installation

#### Prerequisites

* [Node.js](https://nodejs.org/) (v18 or higher recommended)

* `npm`

#### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/your-github-username/dom-harvester.git
   cd dom-harvester
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. *(Optional)* Run the unit test suite:

   ```bash
   npm run test
   ```

### Feedback and Contributing

Have suggestions, found a bug, or want to propose a new feature (such as CSV export or custom CSS selectors)? Feel free to open an [Issue](https://github.com/your-github-username/dom-harvester/issues) or submit a Pull Request.
