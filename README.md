# Free API Directory

A single-file, searchable directory of free APIs and datasets, in **Burmese (မြန်မာ) and English**.
No build step, no dependencies: open `index.html` in a browser.

**Live page:** enable GitHub Pages (below) and your site will be at `https://<user>.github.io/<repo>/`.

## What it does

- 1,000+ entries in 33 categories, including a **🇲🇲 Myanmar** section and Big Data / bulk-download sources
- Search, category index (sidebar on desktop, scrolling chips on phones) and a **No key / Free key** filter
- Each card shows whether a key is needed, the free quota, and a link to the official site
- **▶ Try it** on many no-key endpoints (runs in your browser; when a server blocks cross-origin requests the page shows a `curl` command instead)
- **မြန်မာ / English switch** (see "Language" below)
- **Shareable filters**: the URL remembers the category, key filter, search and language, e.g. `#cat=dev&key=none&q=npm&lang=en`
- **⭐ Save** entries on your device (kept in the browser, no account) and filter to "Saved"
- **Theme switch** (auto / light / dark) and a `/` shortcut that jumps to the search box
- Export of the filtered list as JSON or CSV
- Responsive layout, light/dark mode that follows the system, keyboard-friendly

## Run locally

```bash
git clone https://github.com/<user>/<repo>.git
cd <repo>
# just open index.html, or serve it:
python3 -m http.server 8000   # then visit http://localhost:8000
```

## Deploy on GitHub Pages

1. Push this folder to a GitHub repository.
2. **Settings → Pages → Build and deployment → Deploy from a branch**, branch `main`, folder `/ (root)`.

## Language

The interface, category names, badges, footer and export text are fully translated.
For the entries themselves:

- Entries have an English name and usually an English tagline (`e` field).
- Full English descriptions live in the `EN_TEXT` object in `index.html`, keyed by entry name (`"Name": { d:"…", q:"…", note:"…" }`).
  Entries without an `EN_TEXT` record still show their original Burmese description in English mode.
- Adding more translations = adding more records to `EN_TEXT`. Pull requests welcome.

## Add or edit an API

Everything lives in `index.html`, inside the `<script>` block:

- `CATS` — the category list (`id`, `label`, optional `note` / `noteEn`). A label like `"🌦️ မိုးလေဝသ · Weather"` is shown in full in Burmese mode and as `🌦️ Weather` in English mode.
- `DATA` — one object per entry:

```js
{ c:"dev",            // category id from CATS
  k:"none",           // "none" = no key, "key" = free key, "acct" = free account / login
  n:"Example API",    // name (must be unique)
  e:"Example — tagline",
  d:"Short description",
  q:"Free quota / limits",
  u:"https://example.com/docs",
  big:1,              // optional: Big Data / bulk source
  nw:1,               // optional: "new, link not verified yet" badge (cleared by the link checker)
  r:"…", note:"…" }   // optional: other routes / warning text
```

- `TRY_ENDPOINTS` — optional `"Name": "https://…"` map that enables **▶ Try it** for a `k:"none"` entry.
- `UNREACHABLE` / `LAST_CHECKED` — written by the link checker (below); you normally don't edit them by hand.

Please keep quota text honest: quote the provider's own page and say when a figure is approximate.

## Automatic link check

`.github/workflows/link-check.yml` runs every Monday (and on demand from the **Actions** tab). It runs `scripts/check-links.mjs`, which:

1. requests every entry's `u` link (HEAD, then GET; one retry),
2. marks an entry unreachable on HTTP 404/410 or no response (other errors such as 403/429 are treated as bot-blocking, not as dead),
3. rewrites `UNREACHABLE` and `LAST_CHECKED` in `index.html` and clears the 🆕 badge on entries that have now been checked,
4. opens a **pull request** with a short report so you can review false alarms before merging.

One-time setup: **Settings → Actions → General → Workflow permissions → "Allow GitHub Actions to create and approve pull requests"**.
To try the rewrite logic without network access: `node scripts/check-links.mjs --self-test` (this fakes results and edits `index.html` — use `git checkout index.html` afterwards).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Issue forms for new APIs and broken links are included, and a pull-request check (`scripts/validate-data.mjs`, run by `.github/workflows/validate.yml`) catches duplicate names, unknown categories, bad key types and broken `TRY_ENDPOINTS` / `EN_TEXT` references before they are merged.

## Data accuracy

Links for the original entries were checked on 2026-11-12. Entries marked **🆕** were added later and verified only by web search, not by an HTTP check of the link, until the link checker has run. Free tiers change without notice, so confirm on the official site.

## License

- Code and page: [MIT](LICENSE)
- Fonts and the third-party names/services listed in the directory: see [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)

---

## မြန်မာဘာသာ အကျဉ်း

အခမဲ့ သုံးလို့ရတဲ့ API နဲ့ dataset တွေကို အမျိုးအစားလိုက် စုထားတဲ့ ရှာဖွေရလွယ်တဲ့ စာမျက်နှာတစ်ခု ဖြစ်ပါတယ်။
Install လုပ်စရာ မလိုပါ — `index.html` ကို browser နဲ့ ဖွင့်ရုံပါပဲ။ GitHub Pages ကနေလည်း တင်လို့ရပါတယ်။

- အပေါ်ညာထောင့်က **မြန်မာ / English** ခလုတ်နဲ့ ဘာသာစကား ပြောင်းလို့ရတယ်။
- Filter တွေကို URL မှာ မှတ်ထားလို့ link မျှလို့ရတယ် (ဥပမာ `#cat=dev&key=none`)။
- Card တိုင်းမှာ key လို/မလို၊ free quota နဲ့ တရားဝင် link ပါတယ်။
- အသစ်ထည့်ချင်ရင် `index.html` ထဲက `DATA` ထဲမှာ object တစ်ခု ထပ်ထည့်ပါ။ English ဖော်ပြချက်ကို `EN_TEXT` ထဲမှာ ထည့်ပါ။
- Link တွေကို အပတ်စဉ် GitHub Action က အလိုအလျောက် စစ်ပြီး pull request တင်ပေးတယ်။
- Free quota တွေ ပြောင်းလဲနိုင်လို့ အသုံးမပြုခင် တရားဝင် site မှာ ပြန်စစ်ပါ။
- Code အတွက် MIT license ကို သုံးထားပါတယ်။
