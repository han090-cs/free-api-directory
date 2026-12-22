# Contributing

Thanks for helping keep this directory accurate. Everything lives in `index.html`.

## Quick ways to help

- **Suggest an API** — open an issue with the "Suggest an API" form.
- **Report a dead link or a changed quota** — use the "Report a broken link" form.
- **Add or fix an entry** — edit `DATA` in `index.html` and open a pull request (format in the README).
- **Translate** — add a record to `EN_TEXT` for an entry that still shows its Burmese description in English mode.

## Rules for entries

1. Link to the provider's **official** page. No affiliate, tracking or aggregator links.
2. Quote the free quota from the provider's own page. If a number is approximate or from a secondary source, say so.
3. `k` must match reality: `"none"` = works with no key, `"key"` = a free key is needed, `"acct"` = a free account / login is needed.
4. Names must be unique. Use `https://` links unless the site really has no HTTPS.
5. Do not list services that are paid-only, or whose free tier needs a credit card unless the entry says so.
6. Add a `TRY_ENDPOINTS` URL only for `k:"none"` entries with a harmless, read-only GET request.

## Before you open a pull request

```bash
node scripts/validate-data.mjs
```

It checks names, categories, key types, URLs and that every `TRY_ENDPOINTS` / `EN_TEXT` record points at a real entry. The same check runs on every pull request.

New entries may carry `nw:1` (the 🆕 "not yet link-checked" badge). The weekly link-check job clears it after the link has been tested.

## License

By contributing you agree that your contribution is released under the MIT License (see `LICENSE`).

---

## မြန်မာဘာသာ အကျဉ်း

- API အသစ်အကြံပြုချင်ရင် Issue → "Suggest an API" form ကို သုံးပါ။
- Link သေတာ၊ quota ပြောင်းတာ တွေ့ရင် "Report a broken link" form နဲ့ ပို့ပါ။
- ကိုယ်တိုင်ထည့်ချင်ရင် `index.html` ထဲက `DATA` ကို ပြင်ပြီး pull request တင်ပါ။ မတင်ခင် `node scripts/validate-data.mjs` ကို run ပါ။
- Link က **တရားဝင် site** ဖြစ်ရမယ်၊ quota ကို provider ရဲ့ ကိုယ်ပိုင် စာမျက်နှာကနေ ကူးရေးပါ။
