
import * as d3 from "d3";

export const energySources = {
    fossil: [
        { key: "coal", label: "Coal", color: "#78716c" },
        { key: "oil", label: "Oil", color: "#d97706" },
        { key: "gas", label: "Natural gas", color: "#eab308" },
    ],

    nuclear: [
        { key: "nuclear", label: "Nuclear", color: "#8b5cf6" },
    ],

    renewable: [
        { key: "hydro", label: "Hydro", color: "#0ea5e9" },
        { key: "wind", label: "Wind", color: "#14b8a6" },
        { key: "solar", label: "Solar", color: "#f59e0b" },
        { key: "biofuel", label: "Biofuels", color: "#84cc16" },
        {
            key: "other_renewable",
            label: "Other renew.",
            color: "#a78bfa",
        },
    ],
};


// =========================================================
// WORLD DATA
// =========================================================

export function getWorldData(data) {
    return data
        .filter((item) => item.country === "World")
        .sort((a, b) => a.year - b.year)
        .map((item) => ({
            ...item,
            year: Number(item.year),
        }));
}


// =========================================================
// LATEST DATA
// =========================================================

export function getLatestData(data) {
    return data[data.length - 1] ?? null;
}

export function getPreviousData(data) {
    return data.length > 1 ? data[data.length - 2] : null;
}


// =========================================================
// CALCULATIONS
// =========================================================

export function calculatePercentage(value, total) {
    if (!total) return 0;
    return (value / total) * 100;
}

export function calculateFossilTotal(item) {
    return item.coal + item.oil + item.gas;
}

export function calculateRenewableTotal(item) {
    return (
        item.hydro +
        item.wind +
        item.solar +
        item.biofuel +
        item.other_renewable
    );
}

export function calculateChange(current, previous) {
    if (!previous || previous === 0) return null;

    return ((current - previous) / previous) * 100;
}


// =========================================================
// TOP GLOBAL ENERGY PRODUCERS
// =========================================================


export function getTopEnergyProducers(data, limit = 5) {
    const countryData = data.filter(
        (item) =>
            item.country !== "World" &&
            Number.isFinite(Number(item.primary_energy))
    );

    if (countryData.length === 0) return [];

    const latestYear = d3.max(
        countryData,
        (d) => Number(d.year)
    );

    return d3
        .sort(
            countryData.filter(
                (item) => Number(item.year) === latestYear
            ),
            (a, b) =>
                d3.descending(
                    Number(a.primary_energy),
                    Number(b.primary_energy)
                )
        )
        .slice(0, limit)
        .map((item) => ({
            country: item.country,
            year: Number(item.year),
            value: Number(item.primary_energy),

            breakdown: {
                coal: Number(item.coal) || 0,
                oil: Number(item.oil) || 0,
                gas: Number(item.gas) || 0,
                nuclear: Number(item.nuclear) || 0,
                hydro: Number(item.hydro) || 0,
                wind: Number(item.wind) || 0,
                solar: Number(item.solar) || 0,
                biofuel: Number(item.biofuel) || 0,
                other_renewable: Number(item.other_renewable) || 0,
            },
        }));
}



// =========================================================
// TOP NUCLEAR ENERGY PRODUCERS
// =========================================================

export function getTopNuclearProducers(data, limit = 5) {
    const countryData = data.filter(
        (item) =>
            item.country !== "World" &&
            Number.isFinite(Number(item.nuclear)) &&
            Number(item.nuclear) > 0
    );

    if (countryData.length === 0) return [];

    const latestYear = d3.max(
        countryData,
        (d) => Number(d.year)
    );

    return d3
        .sort(
            countryData.filter(
                (item) => Number(item.year) === latestYear
            ),
            (a, b) =>
                d3.descending(
                    Number(a.nuclear),
                    Number(b.nuclear)
                )
        )
        .slice(0, limit)
        .map((item) => ({
            country: item.country,
            year: Number(item.year),
            value: Number(item.nuclear),
        }));
}
