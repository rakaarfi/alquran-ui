# Al-Quran Tajweed Filter

Static web app for searching Al-Quran verses by combination of tajweed rules. Built for Indonesian Quran teachers and tajwid instructors who need example verses for a given mix of rules (for example: all verses containing idgham bighunnah, idgham bilaghunnah, and mad wajib muttashil at once, while excluding ikhfa haqiqi).

Everything runs client-side. There is no backend: the app ships with an openly licensed tajweed index of all 6,236 verses (about 0.52 MB gzipped) and filters it in the browser.

## Who it is for

Indonesian teachers and students of tajwid. The rule pages and the tool labels are in Bahasa Indonesia. Typical uses:

- Preparing lesson examples: "give me verses that contain mad wajib muttashil but no ikhfa"
- Building practice sheets for a specific rule combination
- Browsing what each of the 22 tajweed classes means, with real verses

## Features

- **Multi-rule verse filter** (home page): include rules with AND semantics, exclude rules, exclude-only mode, strict mode, and word-level highlighting of matches
- **22 static rule pages** at `/aturan/[slug]` (Indonesian): definition of each rule plus its first 60 example verses embedded in the HTML so they are crawlable, and a link into the filter with that rule preselected (`?rule=`)
- **Zero backend**: static build (Astro), suitable for cheap static hosting; the dataset lives in `public/data/`
- **Query summary** of the active filter state

## Status

Early stage, honest numbers: a working prototype with no users yet, published as the frontend of a data research project (see Data and attribution below). The dataset underneath is validated; the UI is minimal and the app is not yet deployed.

Roadmap: per-surah data split with IndexedDB caching, a proper Arabic font for reading flow (Amiri Quran, OFL), deployment on static hosting.

## Data and attribution

The tajweed index bundled in `public/data/` is derived from openly licensed sources, not from any proprietary API bundle:

- Base markup: [cpfair/quran-tajweed](https://github.com/cpfair/quran-tajweed) (CC BY 4.0), same lineage as the quranjson "golden" dataset
- The underlying Uthmani text comes from the [Tanzil.net](https://tanzil.net/download) Uthmani text as distributed with that project; Tanzil.net terms of use apply to the original text file
- On top of that: fixes for 31 misclassified `ha+hamzah` sites, plus text-derived classes the source lacks (izhar halqi/syafawi, lam qamariyyah/syamsiyyah, qalqalah kubra/sughra), giving a 22-class taxonomy
- Cross-validated against the Quran Foundation API: 14 of 14 comparable rules match with Jaccard 1.000
- Research finding: 713 sites where mainstream datasets follow rasm instead of i'rab (ya-nida and word-final permissible mad marked as obligatory mad). Corrections for 620 verses (372 reclassified, 248 added) were derived and contributed to [Tajwidy](https://tajwidy.web.id), an Indonesian tajwid practice app, which applied them in full.

The full methodology and the zero-dependency build pipeline will be published in a companion data repository.

## Build

    npm install
    npm run dev       # local dev server
    npm run build     # static build to dist/
    npm run preview   # preview the build

Developed and built with Node.js v22. The output is plain static files; host `dist/` anywhere.

## License

- Code: MIT (see [LICENSE](LICENSE))
- Bundled tajweed data: derived from cpfair/quran-tajweed, CC BY 4.0, with attribution as described above

## Ringkasan (Bahasa Indonesia)

Aplikasi web statis untuk mencari ayat Al-Quran berdasarkan kombinasi hukum tajwid, dibuat untuk guru dan pengajar tajwid di Indonesia. Seluruh filter berjalan di browser: dataset tajwid 6.236 ayat (sekitar 0,52 MB setelah gzip) ikut di-bundle, tanpa backend.

Halaman utama adalah alat filter multi-hukum (include AND, exclude, mode strict, highlight kata), dan ada 22 halaman aturan statis di `/aturan/[slug]` berisi definisi hukum beserta 60 contoh ayat pertama yang ter-embed di HTML (ramah mesin pencari). Data bersumber dari cpfair/quran-tajweed (CC BY 4.0) ditambah koreksi dan derivasi sendiri, tervalidasi silang terhadap Quran Foundation API (14 aturan, Jaccard 1.000). Status: prototipe awal, belum di-deploy. Kode MIT, data CC BY 4.0.
