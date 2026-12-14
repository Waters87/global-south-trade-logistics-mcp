import { Actor } from 'apify';

const WB_BASE = 'https://api.worldbank.org/v2/country';

const INDICATORS = {
    tradePctGdp: 'NE.TRD.GNFS.ZS',        // Trade (% of GDP)
    merchandiseTradePctGdp: 'TG.VAL.TOTL.GD.ZS', // Merchandise trade (% of GDP)
    lpiOverall: 'LP.LPI.OVRL.XQ',         // Logistics Performance Index: Overall (1-5)
    lpiCustoms: 'LP.LPI.CUST.XQ',         // Logistics Performance Index: Customs (1-5)
    officialFxPerUsd: 'PA.NUS.FCRF',      // Official exchange rate (LCU per US$)
    inflationCpiPct: 'FP.CPI.TOTL.ZG',    // Inflation, consumer prices (annual %)
    reservesMonthsImports: 'FI.RES.TOTL.MO', // FX reserves in months of imports
};

async function fetchIndicatorBatch(codes, indicator, lookbackYears) {
    const currentYear = new Date().getFullYear();
    const startYear = currentYear - Math.max(lookbackYears, 5); // LPI is published periodically
    const url = `${WB_BASE}/${codes.join(';')}/indicator/${indicator}?format=json&per_page=2000&date=${startYear}:${currentYear}`;

    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) return {};

    const json = await res.json();
    const rows = Array.isArray(json) && Array.isArray(json[1]) ? json[1] : [];

    const latestByIso3 = {};
    for (const row of rows) {
        if (row.value === null || row.value === undefined) continue;
        const iso3 = row.countryiso3code;
        const year = Number(row.date);
        if (!iso3 || Number.isNaN(year)) continue;

        if (!latestByIso3[iso3] || year > latestByIso3[iso3].year) {
            latestByIso3[iso3] = {
                value: Number(Number(row.value).toFixed(2)),
                year,
                countryName: row.country?.value || iso3,
            };
        }
    }
    return latestByIso3;
}

function scoreRecord(rec) {
    let score = 40;
    const signals = [];

    if (rec.lpiOverall !== null) {
        if (rec.lpiOverall >= 3.4) {
            score -= 15;
            signals.push(`Strong logistics performance (LPI ${rec.lpiOverall}/5)`);
        } else if (rec.lpiOverall < 2.7) {
            score += 18;
            signals.push(`Elevated logistics friction (LPI ${rec.lpiOverall}/5)`);
        }
    }

    if (rec.lpiCustoms !== null && rec.lpiCustoms < 2.5) {
        score += 10;
        signals.push(`Slower customs clearance proxy (${rec.lpiCustoms}/5)`);
    }

    if (rec.inflationCpiPct !== null) {
        if (rec.inflationCpiPct >= 10) {
            score += 18;
            signals.push(`High CPI inflation pressure (${rec.inflationCpiPct}%)`);
        } else if (rec.inflationCpiPct <= 4) {
            score -= 6;
            signals.push(`Contained CPI inflation (${rec.inflationCpiPct}%)`);
        }
    }

    if (rec.reservesMonthsImports !== null) {
        if (rec.reservesMonthsImports >= 6) {
            score -= 10;
            signals.push(`Healthy FX import cover (${rec.reservesMonthsImports} months)`);
        } else if (rec.reservesMonthsImports < 3) {
            score += 16;
            signals.push(`Thin FX import cover (${rec.reservesMonthsImports} months)`);
        }
    }

    if (rec.tradePctGdp !== null && rec.tradePctGdp >= 70) {
        score -= 5;
        signals.push(`High trade openness (${rec.tradePctGdp}% of GDP)`);
    }

    const bounded = Math.max(0, Math.min(100, Math.round(score)));
    const tier = bounded <= 35 ? 'Low' : bounded <= 65 ? 'Moderate' : 'Elevated';

    return { tradeFrictionScore: bounded, tradeFrictionTier: tier, riskSignals: signals };
}

await Actor.init();

try {
    const input = (await Actor.getInput()) || {};
    const rawCodes = Array.isArray(input.countryCodes) && input.countryCodes.length > 0
        ? input.countryCodes
        : ['IN', 'BR', 'ZA', 'KE', 'VN', 'NG', 'ID', 'MX'];

    const countryCodes = [...new Set(
        rawCodes
            .map((c) => String(c).trim().toUpperCase())
            .filter((c) => /^[A-Z]{2,3}$/.test(c))
    )].slice(0, 40);

    const lookbackYears = Math.min(10, Math.max(1, Number(input.lookbackYears) || 3));

    const entries = Object.entries(INDICATORS);
    const fetched = await Promise.all(
        entries.map(async ([key, code]) => [key, await fetchIndicatorBatch(countryCodes, code, lookbackYears)])
    );
    const dataMap = Object.fromEntries(fetched);

    const allIso3 = new Set();
    for (const indicatorObj of Object.values(dataMap)) {
        for (const iso3 of Object.keys(indicatorObj)) allIso3.add(iso3);
    }

    const records = [];
    for (const iso3 of allIso3) {
        const nameSource =
            dataMap.tradePctGdp[iso3] ||
            dataMap.lpiOverall[iso3] ||
            dataMap.inflationCpiPct[iso3] ||
            dataMap.officialFxPerUsd[iso3];

        const rec = {
            iso3,
            countryName: nameSource?.countryName || iso3,
            tradePctGdp: dataMap.tradePctGdp[iso3]?.value ?? null,
            tradeYear: dataMap.tradePctGdp[iso3]?.year ?? null,
            merchandiseTradePctGdp: dataMap.merchandiseTradePctGdp[iso3]?.value ?? null,
            lpiOverall: dataMap.lpiOverall[iso3]?.value ?? null,
            lpiCustoms: dataMap.lpiCustoms[iso3]?.value ?? null,
            lpiYear: dataMap.lpiOverall[iso3]?.year ?? dataMap.lpiCustoms[iso3]?.year ?? null,
            officialFxPerUsd: dataMap.officialFxPerUsd[iso3]?.value ?? null,
            fxYear: dataMap.officialFxPerUsd[iso3]?.year ?? null,
            inflationCpiPct: dataMap.inflationCpiPct[iso3]?.value ?? null,
            inflationYear: dataMap.inflationCpiPct[iso3]?.year ?? null,
            reservesMonthsImports: dataMap.reservesMonthsImports[iso3]?.value ?? null,
            reservesYear: dataMap.reservesMonthsImports[iso3]?.year ?? null,
            sources: ['World Bank Open Data API'],
        };

        const scored = scoreRecord(rec);
        records.push({ ...rec, ...scored });
    }

    records.sort((a, b) => a.tradeFrictionScore - b.tradeFrictionScore);
    const ranked = records.map((r, idx) => ({ ...r, corridorReadinessRank: idx + 1 }));

    if (ranked.length > 0) {
        await Actor.pushData(ranked, 'trade_logistics_record');
    }

    console.log(`Pushed ${ranked.length} trade & logistics records.`);
} finally {
    await Actor.exit();
}
