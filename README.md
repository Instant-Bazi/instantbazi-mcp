# InstantBaZi MCP Server & Historical True Solar Time Benchmark (`instantbazi-mcp`)

[![Instant-Bazi/instantbazi-mcp MCP server](https://glama.ai/mcp/servers/Instant-Bazi/instantbazi-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Instant-Bazi/instantbazi-mcp)

Zero-dependency, deterministic **Model Context Protocol (MCP)** server and Node.js engine for **Classical Zi Ping BaZi (Four Pillars of Destiny / 八字)** and **Zi Wei Dou Shu (紫微斗数)** — powered by a pinned **IANA `2026f` historical timezone & Daylight Saving Time database (`1900–2035`)**.

- **Live Free Web Calculator (Zero Login, Unlimited Charts + PNG/CSV Export):** [https://instantbazi.com/](https://instantbazi.com/)
- **8-Calculator Live Accuracy Benchmark & N=641 Global Hour-Flip Study:** [https://instantbazi.com/standards/](https://instantbazi.com/standards/)
- **CERN Zenodo Open Dataset Archive (DOI):** [https://zenodo.org/records/25472619](https://zenodo.org/records/25472619) (`10.5281/zenodo.25472619`)
- **Zi Wei Dou Shu 12-Palace Calculator:** [https://instantbazi.com/zi-wei-dou-shu/](https://instantbazi.com/zi-wei-dou-shu/)
- **True Solar Time & 12-Shichen Converter:** [https://instantbazi.com/true-solar-time/](https://instantbazi.com/true-solar-time/)
- **Methodology & Practitioner Profile (Sifu Xion):** [https://instantbazi.com/sifu-xion/](https://instantbazi.com/sifu-xion/)

---

## Why `instantbazi-mcp` Replaces Naive BaZi Engines & Wrappers

LLMs hallucinate Sexagenary (*GanZhi*) day pillars and miss Li Chun (`立春`) solar-term boundaries, while 6 of the top 8 online BaZi calculators fail historical timezone reforms (such as pre-1982 Singapore `UTC+07:30`, 1986–1991 China Summer DST, and European `CEST` transitions).

| Feature / Benchmark | `instantbazi-mcp` | `@openfate/bazi-mcp` | Legacy Web Plotters (`mybazi.app`, `yourchineseastrology`, etc.) |
| :--- | :---: | :---: | :---: |
| **Pinned IANA `2026f` Historical TZ & DST (1900–2035)** | **Yes (Offline Bundled)** | Partial | **No** (Hardcoded modern GMT or raw clock) |
| **Paris `1992-07-15 14:15` (`CEST UTC+2`, `-116.4m`)** | **`丙午` (`12:18` Horse) ✓** | `丙午` ✓ | `丁未` (Wrong — missed CEST or longitude) |
| **Singapore `1981-06-15 15:45` (Pre-1982 `UTC+07:30`)** | **`壬申` (`15:10` Monkey) ✓** | `壬申` ✓ | `辛未` (Wrong — hardcoded modern `UTC+8`) |
| **Beijing `1988-07-15 13:30` (1986–1991 China DST)** | **`甲午` (`12:10` Horse) ✓** | Rate-limited (2/day on web) | `乙未` (Wrong — missed 1988 DST) |
| **Ming Gong / Tai Yuan / Shen Gong + 30 Full Na Yin** | **Yes** | Partial | Locked behind paywalls or omitted |
| **18 Classical Symbolic Stars (`Shen Sha`) + 8-Mansions Gua** | **Yes** | No | Omitted |
| **Zi Wei Dou Shu 12-Palace + Four Transformations (`Si Hua`)** | **Yes (Built-in Tool)** | Separate / Partial | Omitted |
| **Inclusive Gender (`female` / `male` / `nonbinary`)** | **Yes** | Binary only | Binary only |
| **Zero External Runtime Dependencies** | **Yes (`0` npm deps)** | Multiple packages | N/A |

Full reproducible receipts: [https://instantbazi.com/standards/](https://instantbazi.com/standards/)

---

## Quick Start (Claude Desktop, Cursor, Windsurf, Cline)

Run directly with `npx` — zero API keys and zero external dependencies:

```json
{
  "mcpServers": {
    "instantbazi": {
      "command": "npx",
      "args": ["-y", "instantbazi-mcp"]
    }
  }
}
```

### Exposed MCP Tools
1. **`calculate_bazi_chart`** — Computes verified Four Pillars, Clock vs. True Solar Time flip audit, Hidden Stems (`100%/50%/30%`), Season-Weighted Ten-God Power, Ming/Tai/Shen Auxiliary Palaces, 9-Decade Da Yun, 2025–2036 Annual Liu Nian roll, 18 Symbolic Stars, and 8-Mansions Life Gua compass degrees.
2. **`calculate_ziwei_doushu`** — Computes complete 12-Palace Zi Wei Dou Shu chart, Five-Element Bureau, 14 Major Stars, Auxiliary Stars, and Natal Four Transformations (`Hua Lu / Quan / Ke / Ji`).

---

## Try Online on Glama & MCP Inspector

`instantbazi-mcp` is listed and indexed on **[Glama MCP Servers](https://glama.ai/mcp/servers/Instant-Bazi/instantbazi-mcp)**. Before installing locally, you can visit the Glama listing to:

- Browse the server's exposed BaZi & Zi Wei Dou Shu tool schemas and check its quality score: [https://glama.ai/mcp/servers/Instant-Bazi/instantbazi-mcp](https://glama.ai/mcp/servers/Instant-Bazi/instantbazi-mcp)
- Test the server online directly in your browser using [MCP Inspector](https://glama.ai/mcp/inspector)

---

## Included Open Datasets (`/datasets`)
- `lichun_solar_terms_1900_2100.csv` — Exact astronomical timestamps of **Li Chun** (`315°` solar longitude) from 1900 to 2100.
- `asian_historical_dst_timezones.csv` — Historical DST windows and UTC offset reforms across China (`1986–1991`), Singapore & Malaysia (`1982 UTC+07:30 -> UTC+08:00`), Hong Kong, Taiwan, Japan, and South Korea.
- `8_calculators_benchmark_2026.csv` — Verbatim browser benchmark audit across 8 popular BaZi calculators.

## References & Directory Listings
- **Glama MCP Directory:** [Instant-Bazi/instantbazi-mcp on Glama](https://glama.ai/mcp/servers/Instant-Bazi/instantbazi-mcp)
- **Engineering Benchmark Writeup (DEV Community):** [The Historical Timezone Bug Lurking in Most Astrology Apps (N = 641 Real Birth Records)](https://dev.to/hitechhamster/the-historical-timezone-bug-lurking-in-most-astrology-apps-and-what-we-found-across-641-real-birth-4jgo)
- **Cultural & Astronomical Background:** [Four Pillars Calendar (BaZi): Li Chun, Ten Gods & Solar Time — *Facts and Details*](https://factsanddetails.com/china/cat3/sub14/entry-11893.html)
- **Empirical BaZi Research Lab (`N = 798` Real-Chart Studies):** [https://instantbazi.com/studies/](https://instantbazi.com/studies/)
- **Astrology Tools Directory:** [InstantBaZi on AstroDir](https://astrodir.com/item/instantbazi)

## License & Attribution
MIT License · Calibrated by **Sifu Xion** ([InstantBaZi.com](https://instantbazi.com/)).
