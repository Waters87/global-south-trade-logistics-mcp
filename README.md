# Global South Trade, Logistics & Currency Exposure MCP

Query trade openness, **Logistics Performance Index (LPI)** scores, customs clearance readiness, FX trends, CPI inflation, and import reserve cover across Global South supplier corridors via **World Bank Open Data APIs**.

Built for AI sourcing agents, supply-chain automation pipelines (n8n, Make, Claude Desktop, Cursor), and cross-border procurement teams comparing alternative manufacturing hubs.

## Metrics Covered
* **Logistics & Customs Readiness:** World Bank LPI overall score and customs clearance efficiency sub-score.
* **Trade Integration:** Merchandise trade openness (% of GDP) and export concentration indicators.
* **Currency & Price Stability:** Official exchange rate movement, CPI inflation (%), and reserve adequacy (months of imports).
* **Corridor Readiness Ranking:** Automated relative ranking across requested supplier countries.

## Quick MCP Setup (Claude Desktop / Cursor)

```json
{
  "mcpServers": {
    "global-south-trade-logistics": {
      "url": "[https://mcp.apify.com/?actors=honey_branchlet/global-south-trade-logistics-mcp](https://mcp.apify.com/?actors=honey_branchlet/global-south-trade-logistics-mcp)",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN"
      }
    }
  }
}
```

## Example Input

```json
{
  "countries": ["IND", "VNM", "IDN", "KEN", "MEX"]
}
```

## Example Output

```json
{
  "countryCode": "VNM",
  "countryName": "Vietnam",
  "lpiOverallScore": 3.3,
  "lpiCustomsScore": 3.1,
  "tradeOpennessPctGdp": 165.42,
  "cpiInflationPct": 3.63,
  "riskSignals": [
    "Contained CPI inflation (3.63%)",
    "High trade openness (165.42% of GDP)"
  ],
  "corridorReadinessRank": 1
}
```

## Pricing & Attribution
* **Pay-Per-Event:** `$0.015` per country corridor record returned (first **15 records free** per run).
* **Data Source:** World Bank Open Data API (CC BY 4.0). LPI and macro series reflect the latest published World Bank benchmark releases.

---

## Related Global South MCP Tools

* **[Global South Multi-Origin Landed Cost & Preferential Tariff MCP](https://apify.com/honey_branchlet/global-south-landed-cost-mcp)** — Batch UK/US tariff, preferential duty, and VAT comparison across Global South supplier markets.
* **[Global South Sovereign & Macro Risk MCP](https://apify.com/honey_branchlet/global-south-macro-risk-mcp)** — Sovereign debt, FX volatility, CPI inflation, and reserve adequacy screening via World Bank APIs.
* **[Global South Trade, Logistics & Currency Exposure MCP](https://apify.com/honey_branchlet/global-south-trade-logistics-mcp)** — Logistics Performance Index (LPI), customs readiness, trade openness, and FX exposure metrics.
