# Global South Trade, Logistics & Currency Exposure MCP

Query trade openness, merchandise trade share, Logistics Performance Index (LPI) scores, customs clearance proxies, official exchange rates, CPI inflation, and FX reserve import cover across emerging and Global South markets using official **World Bank Open Data APIs**. Built for **Model Context Protocol (MCP)** agents, supply-chain teams, and trade research pipelines.

## Key Features

- **Official Trade & Logistics Indicators:** Pulls the latest reported figures across a configurable multi-year lookback window from World Bank Open Data (`NE.TRD.GNFS.ZS`, `TG.VAL.TOTL.GD.ZS`, `LP.LPI.OVRL.XQ`, `LP.LPI.CUST.XQ`, `PA.NUS.FCRF`, `FP.CPI.TOTL.ZG`, `FI.RES.TOTL.MO`).
- **Composite Trade Friction Scoring & Ranking:** Computes a deterministic `0–100` `tradeFrictionScore` (`Low`, `Moderate`, or `Elevated` tier), flags threshold breaches in `riskSignals`, and ranks requested economies by corridor readiness (`corridorReadinessRank`).
- **Batch Multi-Country Execution:** Evaluates up to **40 countries** (`ISO-2` or `ISO-3` codes) in a single lightweight run at **128 MB RAM** with zero browser or proxy overhead.
- **MCP-Ready Output:** Writes clean, structured JSON records directly to the default dataset for seamless integration with Claude Desktop, Cursor, and custom agent workflows.

## Input Parameters

| Field | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `countryCodes` | `string[]` | `["IN", "BR", "ZA", "KE", "VN", "NG", "ID", "MX"]` | List of ISO-2 or ISO-3 country codes (up to 40 per run). |
| `lookbackYears` | `integer` | `3` | Number of years to search backward for the latest reported official figure (minimum 5-year window applied automatically for periodic LPI series). |

## Sample Output

```json
{
  "iso3": "VNM",
  "countryName": "Viet Nam",
  "tradePctGdp": 165.42,
  "tradeYear": 2024,
  "merchandiseTradePctGdp": 152.18,
  "lpiOverall": 3.3,
  "lpiCustoms": 3.1,
  "lpiYear": 2023,
  "officialFxPerUsd": 24150.5,
  "fxYear": 2024,
  "inflationCpiPct": 3.63,
  "inflationYear": 2024,
  "reservesMonthsImports": 3.4,
  "reservesYear": 2024,
  "sources": [
    "World Bank Open Data API"
  ],
  "tradeFrictionScore": 29,
  "tradeFrictionTier": "Low",
  "riskSignals": [
    "Contained CPI inflation (3.63%)",
    "High trade openness (165.42% of GDP)"
  ],
  "corridorReadinessRank": 1
}
