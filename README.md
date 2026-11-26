# DataNusa — Portal Statistik Nasional Indonesia

![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)
![make.fun entry](https://img.shields.io/badge/make.fun-best--national--statistics--site-blue)
![Node >= 22.18](https://img.shields.io/badge/node-%3E%3D22.18-green)

A static, offline national statistics site for Indonesia, built for the
[make.fun competition "Make the best national statistics site"](https://make.fun/c/best-national-statistics-site-20261126-0539)
(`best-national-statistics-site-20261126-0539`, $50, top 10 × $5).

Every figure is a real published number from BPS (Statistics Indonesia) or
the World Bank for 2015–2024, stored in the site's own files — the site makes
no network request at all when it opens.

## What is inside

- **Beranda** — six headline indicators for a year you pick (2015–2024),
  a population bar chart, a GDP chart with a nominal/growth toggle, the five
  most populous provinces, and the latest official releases.
- **Ekonomi** — GDP by industry in 2024, growth, inflation and unemployment
  trends, and a ten-year trade table with exports, imports and surplus.
- **Penduduk** — age structure, dependency ratio, sex ratio, life
  expectancy, urban share, and a population table with yearly growth.
- **Wilayah** — all 38 provinces with live search, three sort orders, a
  top-10 chart, and each province's share of the national population.
- **Data &amp; Metodologi** — the source catalogue for every dataset, notes
  on how to read the numbers, and CSV downloads generated in the browser.

All controls work: hash-route navigation, the year selector, the GDP mode
toggle, province search and sorting, and CSV export. The layout is
responsive and works on a phone.

## Run it

```sh
node serve.ts        # serves app/ at http://127.0.0.1:8080
```

Open `app/index.html` from any static server with `app/` at its root. No
build step, no dependencies, no network.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and
writes `dossier.json` with `buildDossier` from the vendored kit library
(`vendor/makefun-frontend.ts`, unchanged from the kit).

## Data sources

- BPS — Statistics Indonesia: population, GDP, inflation, unemployment,
  poverty, provincial population, trade
- World Bank — World Development Indicators: GDP per capita in US$

Figures are rounded as published. Provincial populations are BPS mid-year
estimates for 2024; their rounded sum (281,604 thousand) matches the
national total.

## License

MIT — see [LICENSE](LICENSE).
