---
{
  "title": "Free Local PDF Tools: Merge, Split & Compress with Stirling PDF or CLI",
  "slug": "free-local-pdf-tools",
  "description": "Merge, split, and compress PDFs locally for free using Stirling PDF v3.5.0 (Desktop Local Only or Docker) and Poppler + Ghostscript CLI — with real 300/200 DPI benchmarks.",
  "publishedAt": "2026-12-08T01:49:00.000Z",
  "updatedAt": "2026-12-08T01:49:00.000Z",
  "categories": ["Developer Tools", "Self-Hosting"],
  "cover": "/article/free-local-pdf-tools/images/cover.webp",
  "faq": [
    {
      "question": "Is Stirling PDF safe and completely free for personal use?",
      "answer": "Stirling PDF v3.5.0 is open-core, and all 100+ manual PDF tools (merge, split, compress, reorganize, and 48 format conversions) are free with zero credit usage across Free, Team, and Enterprise tiers. On desktop, choosing 'Continue without signing in' (Local Only) keeps files strictly on your machine and disables server-only tools instead of uploading them."
    },
    {
      "question": "What triggers paid limits in Stirling PDF v3.5.0?",
      "answer": "The Free plan ($0/month) includes 1,000 monthly automation credits, consumed only by Automate/Pipelines, AI tools, REST API, and MCP calls (typically 1 credit per file). User seats on the Free plan are capped at 1 user on Stirling Cloud or up to 5 users on a self-hosted server."
    },
    {
      "question": "Why does Ghostscript -dPDFSETTINGS=/ebook fail to shrink 200 DPI scanned PDFs?",
      "answer": "Ghostscript defaults ColorImageDownsampleThreshold to 1.5. Because /ebook targets 150 DPI, it only downsamples images above 150 x 1.5 = 225 DPI. Passing -dColorImageDownsampleThreshold=1.0 and -dGrayImageDownsampleThreshold=1.0 forces 200 DPI scans down to 150 DPI."
    },
    {
      "question": "Which Stirling PDF Docker image tag should I choose?",
      "answer": "Use the standard tag (e.g., 3.5.0 or latest, 4 GB RAM recommended) if you want login management, OCR, and Office/HTML conversion. Use latest-ultra-lite (2 GB RAM) for basic PDF operations without login, OCR, or Office conversions, or latest-fat (6 GB+ RAM) if you plan to enable the bundled local AI engine."
    }
  ]
}
---

You don't need a paid PDF subscription — or a sketchy upload-based website — just to merge invoices, extract contract pages, or shrink a bloated scan. For free local processing, **[Stirling PDF](https://github.com/Stirling-Tools/Stirling-PDF)** covers the all-in-one GUI and Docker self-hosting route, while **Poppler + Ghostscript** handles repeatable command-line merges, splits, and DPI-controlled compression with zero containers.

It follows the same local-first workflow as [compressing videos with FFmpeg](/en/blog/ffmpeg-video-compress): keep sensitive files on your own drive and verify the output before sending.

On macOS Apple Silicon (Poppler `24.11.0` and Ghostscript `10.04.0`), testing against a mixed vector-text + 300 DPI scan PDF shrank a 2.27 MiB merged file down to **316.8 KiB (-86.4%)** with `/ebook` while keeping all text selectable. It also surfaced a common Ghostscript trap: 200 DPI scans ignore default `/ebook` compression unless you lower the downsample threshold to `1.0`, which immediately cut the test scan by **63.4%**.

## Pick the Right Free Local Option

| Tool | Platforms | Files Stay Local? | Best For | License & Free Boundary |
| --- | --- | --- | --- | --- |
| **Stirling PDF Desktop (Local Only)** | macOS, Windows, Linux | Yes | Merge, split, reorder, rotate, standard compress | All manual tools free; cloud-only tools blocked; open-core (core MIT) |
| **Stirling PDF Docker Self-Hosted** | Linux / macOS / Windows Docker | Your own server | Adds OCR, Office-to-PDF, PDF-to-Word, up to 5 users | Free plan: unlimited manual tools + 1,000 automation credits/mo |
| **Poppler + Ghostscript CLI** | macOS, Linux, Windows | Yes | Scriptable merge, page extraction, exact DPI compression | Open-source CLI tools, no accounts or quotas |
| **PDF Arranger** | Windows, Linux | Yes | Lightweight drag-and-drop merge, delete, rotate, crop | GPL-3.0 open source |
| **PDF24 Creator** | Windows | Yes | Full offline Windows desktop PDF suite | Free for personal and commercial use |

If you already run a small VPS or homelab for containers (similar to [self-hosting Open WebUI](/en/blog/deploy-openwebui)), Docker gives you Stirling PDF's full OCR and Office conversion stack. Otherwise, Desktop Local Only or the CLI tools are faster to start with.

## Stirling PDF v3.5.0: Desktop Offline vs. Docker Self-Hosting

Stirling PDF **`v3.5.0`** (released 2026-11-22) separates local execution, server execution, and paid tiers clearly in its official documentation.

### Keep Files Offline with Desktop Local Only

Grab native installers from [GitHub Releases](https://github.com/Stirling-Tools/Stirling-PDF/releases) (`Stirling-PDF-macos-universal.dmg`, Windows x64 MSI / ARM64 `.exe`, Linux `.AppImage`/`.deb`/`.rpm`) or install via package managers ([Desktop Install docs](https://docs.stirlingpdf.com/Desktop/Install/)):

```bash
# macOS (Homebrew)
brew tap stirling-tools/stirling-pdf
brew install --cask stirling-pdf

# Windows (winget)
winget install StirlingTools.StirlingPDF
```

On first launch, pick **`Continue without signing in` (Local Only)**. Per the [Connection Modes](https://docs.stirlingpdf.com/Desktop/Connection-Modes/) and [Where Tools Run](https://docs.stirlingpdf.com/Desktop/Where-Tools-Run/) docs:

- **Local Only**: No account required. Merging (with auto-bookmarks from filenames and signature removal), splitting by page/bookmark/size, page reordering, rotating, cropping, and standard compression all run locally. Server-dependent tools — OCR, Auto Rotate, Office/HTML/eBook/Email-to-PDF, PDF-to-Word/PPT/HTML/Markdown/PDF/A, Repair, line-art compression, AI Assistant, and Pipelines — show a cloud icon and are blocked rather than uploading your document.
- **Stirling Cloud**: Runs local-capable tools on device and uploads everything else to Stirling's AWS servers. Skip this mode for private contracts or IDs.
- **Self-Hosted**: Routes tools to your own Stirling PDF server and falls back to local execution if unreachable.

Note from the official FAQ: Stirling PDF does **not** remove existing watermarks, and for scanned PDFs it recommends running OCR before compression.

### Minimal Docker Compose Setup

Per the [official Docker guide](https://docs.stirlingpdf.com/Server/Install/Docker/), pin a concrete version tag (such as `3.5.0`) and pick the image tier that matches your server RAM:

- **`3.5.0` / `latest` (4 GB RAM recommended)**: Standard full build with login management, LibreOffice, Tesseract, OCRmyPDF, Ghostscript, QPDF, ImageMagick, WeasyPrint, and Calibre.
- **`latest-fat` (6 GB+ RAM)**: Adds the bundled local AI engine (disabled by default).
- **`latest-ultra-lite` (2 GB RAM)**: Core PDF operations only — no login management, no OCR, and no Office/HTML/eBook conversions.

```yaml
services:
  stirling-pdf:
    image: docker.stirlingpdf.com/stirlingtools/stirling-pdf:3.5.0
    container_name: stirling-pdf
    ports:
      - '8080:8080'
    volumes:
      - ./stirling-data/configs:/configs
      - ./stirling-data/logs:/logs
      - ./stirling-data/customFiles:/customFiles
      - ./stirling-data/pipeline:/pipeline
      - ./stirling-data/storage:/storage
      - ./stirling-data/tessdata:/usr/share/tessdata
    mem_limit: 4g
    restart: unless-stopped
```

Official mirrors `stirlingtools/stirling-pdf:3.5.0` (Docker Hub) and `ghcr.io/stirling-tools/stirling-pdf:3.5.0` (GHCR) publish identical `amd64`/`arm64` images. Both `/configs` and `/storage` must be persisted.

Per [Sign-in & Security docs](https://docs.stirlingpdf.com/Server/Security/Sign-in-and-Security/), starting with an empty database creates `admin` with initial secret `stirling` and opens a mandatory first-run setup wizard to replace the default credentials. You can pre-seed credentials with `SECURITY_INITIALLOGIN_USERNAME` and `SECURITY_INITIALLOGIN_PASSWORD`, or disable auth on a private LAN with `SECURITY_ENABLELOGIN=false`. Running the standalone JAR instead of Docker requires **Java 25**.

### Free vs. Paid Boundaries

According to [Stirling Pricing](https://stirling.com/pricing) and [Plans & Licences](https://docs.stirlingpdf.com/Server/Licensing/Plans-and-Licences/):

- **Manual tools stay free**: All 100+ manual UI tools (including 48 format conversions) cost zero credits across Free, Team, and Enterprise — even if your automation credits run out.
- **1,000 credits/month for automation**: The Free plan (`$0/month`) includes 1,000 monthly automation credits used strictly for Automate/Pipelines, AI tools, REST API, and MCP calls (usually 1 file = 1 credit).
- **Seat limits**: Free supports 1 user on Stirling Cloud or up to **5 users** on a self-hosted server (with OAuth2/OIDC SSO and certificate signing included). Team (`$1/user/month` billed annually) adds 2,500 credits/month, external DB/clustering, S3/DB storage encryption, and Prometheus metrics.

Stirling PDF uses an open-core license (MIT except `app/proprietary/`, `app/saas/`, `engine/`, `frontend/src/editor/{proprietary,desktop,saas,cloud}/`, and `frontend/src/processor/`).

> Note: Because Docker daemon and Java 25 were not running on the macOS benchmark machine, Stirling PDF installation flags, execution modes, Docker image tiers, and licensing terms above are documented directly from the official repository and docs as of December 2026.

## Zero-Container CLI Workflow: Poppler + Ghostscript Benchmarks

When you don't want Docker or a desktop app running just to clean up a few PDFs, **[Poppler](https://poppler.freedesktop.org/)** (`pdfunite`, `pdfseparate`, `pdfinfo`, `pdfimages`) and **[Ghostscript](https://ghostscript.com/)** (`gs`) cover merge, split, and compression in seconds.

```bash
# macOS
brew install poppler ghostscript

# Debian / Ubuntu
sudo apt update && sudo apt install -y poppler-utils ghostscript
```

On Windows, install `poppler` and `ghostscript` via Scoop or Chocolatey (replace `\` line continuations with `` ` `` in PowerShell or join into a single line).

All numbers below were measured on **macOS Apple Silicon** with **Poppler `24.11.0`** and **Ghostscript `10.04.0`** using two synthetic test files mixing searchable vector text with 300 DPI scanned pages: `part-a.pdf` (3 pages, **1.50 MiB**) and `part-b.pdf` (2 pages, **0.77 MiB**).

### Merge PDFs with `pdfunite`

```bash
pdfunite "part-a.pdf" "part-b.pdf" "merged.pdf"
```

Result: **5 pages**, **2,379,558 bytes (2.27 MiB)**. `pdftotext` confirmed both vector text pages (`OIOV-DEMO-2026-01` and `STIRLING-LOCAL-VERIFY-OK`) remained intact, and `pdfimages -list` confirmed all three 300 DPI images (`2481×3507`) passed through untouched.

### Split and Extract a Page Range with `pdfseparate`

Extract pages 2 through 4 into individual PDFs, then merge them back into a 3-page document:

```bash
mkdir -p split
pdfseparate -f 2 -l 4 "merged.pdf" "split/page-%d.pdf"
pdfunite "split/page-2.pdf" "split/page-3.pdf" "split/page-4.pdf" "extracted-2-4.pdf"
```

Result: `extracted-2-4.pdf` came out to **3 pages (1.50 MiB)** with searchable vector text preserved on page 3 and zero re-encoding of the scanned pages. Omit `-f` and `-l` to split every page.

### Compress PDFs with Ghostscript (and the 200 DPI Gotcha)

```bash
# 300 DPI (print archive)
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/printer \
  -dNOPAUSE -dQUIET -dBATCH -sOutputFile="compressed-printer.pdf" "merged.pdf"

# 150 DPI (balanced default for email and web sharing)
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook \
  -dNOPAUSE -dQUIET -dBATCH -sOutputFile="compressed-ebook.pdf" "merged.pdf"

# 72 DPI (smallest file, visibly softer images)
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/screen \
  -dNOPAUSE -dQUIET -dBATCH -sOutputFile="compressed-screen.pdf" "merged.pdf"
```

Measured results on the 5-page `merged.pdf` (2.27 MiB):

| Preset | Target DPI | Output Size | Size Delta | Image Dimensions & Text Check |
| --- | --- | --- | --- | --- |
| Original `merged.pdf` | 300 DPI | 2,379,558 B (2.27 MiB) | Baseline | 3 images at `2481×3507`; text intact |
| `/printer` | 300 DPI | 2,392,302 B (2.28 MiB) | **+0.5%** | Already 300 DPI; ICC profile rewrite added ~12 KiB |
| `/ebook` | 150 DPI | 324,434 B (316.8 KiB) | **-86.4%** | Downsampled to `1240×1753`; vector text selectable |
| `/screen` | 72 DPI | 112,606 B (110.0 KiB) | **-95.3%** | Downsampled to `595×841`; text intact, images blurry |

**The 200 DPI trap**: As documented in [Ghostscript Vector Devices](https://ghostscript.readthedocs.io/en/latest/VectorDevices.html), `/ebook` targets `150 DPI` with a default `ColorImageDownsampleThreshold` of `1.5`. That means Ghostscript skips downsampling unless the source image exceeds **`150 × 1.5 = 225 DPI`**.

On a separate 2-page **200 DPI scan (`753,708 B` / `736.0 KiB`)**:

- Default `/ebook` produced **`755,448 B` (`737.7 KiB`)** — slightly larger, with both scans untouched at `1654×2338` (200 DPI).
- Setting all three downsample thresholds to `1.0` dropped it to **`275,562 B` (`269.1 KiB`, -63.4%)**, properly downsampling both images to `1240×1753` (150 DPI):

```bash
gs -sDEVICE=pdfwrite -dCompatibilityLevel=1.4 -dPDFSETTINGS=/ebook \
  -dColorImageDownsampleThreshold=1.0 \
  -dGrayImageDownsampleThreshold=1.0 \
  -dMonoImageDownsampleThreshold=1.0 \
  -dNOPAUSE -dQUIET -dBATCH \
  -sOutputFile="compressed-150dpi.pdf" "scan-200dpi.pdf"
```

Always keep the original scan and spot-check stamps, signatures, and fine print with a viewer (or `pdftoppm -png`) before sending.

## Lightweight Offline GUI Alternatives

If you don't want a terminal or a full suite:

- **PDF Arranger (Windows / Linux, GPL-3.0)**: Lightweight `pikepdf`-based GUI (`v1.14.0`, released 2026-05-23) for drag-and-drop merge, page delete, rotate, and crop. Download only from the [official GitHub repository](https://github.com/pdfarranger/pdfarranger) — lookalike `.com` domains in search results are parked ad pages.
- **PDF24 Creator (Windows offline, free)**: Version `11.36.1` (released 2026-11-27), free for both personal and commercial use on [tools.pdf24.org/en/creator](https://tools.pdf24.org/en/creator). Processing stays local on Windows; macOS and Linux users only have access to their web tools.

Once you have compressed copies ready to send and want to archive the raw high-DPI scans in cloud storage without exposing filenames or contents, pair this workflow with [rclone crypt encrypted backup and restore](/en/blog/rclone-crypt-restore).
