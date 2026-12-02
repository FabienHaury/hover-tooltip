
import { useEffect, useMemo, useState } from "react";
import * as d3 from "d3";

import SectionHeader from "../components/layout/SectionHeader";

// =========================================================
// ENERGY SOURCES
// =========================================================

const ENERGY_OPTIONS = [
    { key: "coal", label: "Coal" },
    { key: "oil", label: "Oil" },
    { key: "gas", label: "Natural gas" },
    { key: "nuclear", label: "Nuclear" },
    { key: "hydro", label: "Hydro" },
    { key: "wind", label: "Wind" },
    { key: "solar", label: "Solar" },
    { key: "biofuel", label: "Biofuels" },
    { key: "other_renewable", label: "Other renewables" },
];

const GEO_URL =
    "https://raw.githubusercontent.com/datasets/geo-countries/main/data/countries.geojson";

// =========================================================
// COUNTRY NAME NORMALIZATION
// =========================================================

function normalizeCountry(name) {
    return String(name ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/&/g, "and")
        .replace(/[^a-z0-9]/g, "");
}

const COUNTRY_ALIASES = {
    unitedstatesofamerica: "unitedstates",
    russianfederation: "russia",
    republicofkorea: "southkorea",
    korearepublicof: "southkorea",
    democraticpeoplesrepublicofkorea: "northkorea",
    koreademocraticpeoplesrepublicof: "northkorea",
    iranislamicrepublicof: "iran",
    syrianarabrepublic: "syria",
    vietnamsocialistrepublic: "vietnam",
    laopeoplesdemocraticrepublic: "laos",
    bolivarianrepublicofvenezuela: "venezuela",
    unitedrepublicoftanzania: "tanzania",
    tanzaniaunitedrepublicof: "tanzania",
    czechia: "czechrepublic",
    ivorycoast: "cotedivoire",
    swaziland: "eswatini",
    turkiye: "turkey",
    burma: "myanmar",
    brunei: "bruneidarussalam",
};

function countryKey(name) {
    const normalized = normalizeCountry(name);

    return COUNTRY_ALIASES[normalized] ?? normalized;
}

// =========================================================
// MAIN COMPONENT
// =========================================================

export default function WorldMap({ countryData }) {
    const [energyKey, setEnergyKey] = useState("coal");

    const [features, setFeatures] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    const [tooltip, setTooltip] = useState(null);

    // =====================================================
    // LOAD GEOJSON
    // =====================================================

    useEffect(() => {
        let active = true;

        d3.json(GEO_URL)
            .then((geoData) => {
                if (!active) return;

                if (!geoData?.features) {
                    throw new Error("Invalid GeoJSON data");
                }

                setFeatures(geoData.features);
                setLoading(false);
            })
            .catch((err) => {
                console.error("World map loading error:", err);

                if (!active) return;

                setError(true);
                setLoading(false);
            });

        return () => {
            active = false;
        };
    }, []);

    // =====================================================
    // SELECTED ENERGY SOURCE
    // =====================================================

    const selectedEnergy = ENERGY_OPTIONS.find(
        (source) => source.key === energyKey
    );

    // =====================================================
    // LATEST DATA BY COUNTRY
    // =====================================================

    const latestByCountry = useMemo(() => {
        const grouped = d3.group(
            countryData.filter(
                (item) =>
                    item.country !== "World" &&
                    Number.isFinite(Number(item.year))
            ),
            (item) => countryKey(item.country)
        );

        const result = new Map();

        grouped.forEach((records, key) => {
            const sorted = d3.sort(
                records,
                (a, b) => Number(b.year) - Number(a.year)
            );

            const latest = sorted[0];

            if (!latest) return;

            const latestYear = Number(latest.year);

            const previous = sorted.find(
                (item) => Number(item.year) === latestYear - 1
            );

            const rawValue = latest[energyKey];

            const hasValue =
                rawValue != null &&
                Number.isFinite(Number(rawValue));

            const value = hasValue
                ? Number(rawValue)
                : null;

            const rawPreviousValue = previous?.[energyKey];

            const hasPrevious =
                rawPreviousValue != null &&
                Number.isFinite(Number(rawPreviousValue));

            const previousValue = hasPrevious
                ? Number(rawPreviousValue)
                : null;

            const difference =
                value !== null && previousValue !== null
                    ? value - previousValue
                    : null;

            const percentage =
                difference !== null && previousValue !== 0
                    ? (difference / previousValue) * 100
                    : null;

            result.set(key, {
                country: latest.country,
                year: latestYear,
                value,
                previousValue,
                difference,
                percentage,
            });
        });

        return result;
    }, [countryData, energyKey]);

    // =====================================================
    // MAP PROJECTION
    // =====================================================

    const projection = useMemo(() => {
        return d3.geoNaturalEarth1()
            .fitExtent(
                [[15, 15], [945, 495]],
                {
                    type: "FeatureCollection",
                    features,
                }
            );
    }, [features]);

    const pathGenerator = useMemo(
        () => d3.geoPath(projection),
        [projection]
    );

    // =====================================================
    // COLOR SCALE
    // =====================================================

    const colorScale = useMemo(() => {
        const values = [...latestByCountry.values()]
            .map((item) => item.value)
            .filter(
                (value) =>
                    value !== null &&
                    Number.isFinite(value) &&
                    value > 0
            );

        if (values.length === 0) {
            return () => "#edf0ec";
        }

        const min = d3.min(values);
        const max = d3.max(values);

        if (min === max) {
            return (value) =>
                value == null || value <= 0
                    ? "#edf0ec"
                    : "#328466";
        }

        const color = d3.scaleSequential()
            .domain([min, max])
            .interpolator(
                d3.interpolateRgbBasis([
                    "#e4f0e9",
                    "#acd2bd",
                    "#69ad8e",
                    "#328466",
                    "#145b43",
                ])
            )
            .clamp(true);

        return (value) => {
            if (
                value == null ||
                !Number.isFinite(value) ||
                value <= 0
            ) {
                return "#edf0ec";
            }

            return color(value);
        };
    }, [latestByCountry]);

    // =====================================================
    // FORMATTERS
    // =====================================================

    const formatValue = (value) => {
        if (value == null) return "No data";

        return `${d3.format(",.1f")(value)} TWh`;
    };

    const formatDifference = (value) => {
        if (value == null) return "N/A";

        const formatted = d3.format(",.1f")(Math.abs(value));

        return `${value > 0 ? "+" : value < 0 ? "-" : ""}${formatted} TWh`;
    };

    const formatPercentage = (value) => {
        if (value == null) return "N/A";

        return `${value > 0 ? "+" : ""}${value.toFixed(1)}%`;
    };

    // =====================================================
    // TOOLTIP POSITION
    // =====================================================

    function handleMouseMove(event, feature, record) {
        const container = event.currentTarget.closest(
            ".world-map-container"
        );

        if (!container) return;

        const bounds = container.getBoundingClientRect();

        const tooltipWidth = 215;
        const tooltipHeight = 190;

        const x = event.clientX - bounds.left;
        const y = event.clientY - bounds.top;

        let left = x + 15;

        if (left + tooltipWidth > bounds.width) {
            left = x - tooltipWidth - 15;
        }

        left = Math.max(
            5,
            Math.min(left, bounds.width - tooltipWidth - 5)
        );

        let top = y - 20;

        if (top + tooltipHeight > bounds.height) {
            top = bounds.height - tooltipHeight - 5;
        }

        top = Math.max(5, top);

        const countryName = feature.properties.name ?? "Unknown country";

        setTooltip({
            country: countryName,
            record,
            x: left,
            y: top,
        });
    }

    // =====================================================
    // CHANGE ENERGY SOURCE
    // =====================================================

    function handleEnergyChange(event) {
        setEnergyKey(event.target.value);
        setTooltip(null);
    }

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section id="world-map" className="dashboard-section">

            <SectionHeader
                number="06"
                eyebrow="THE GLOBAL ENERGY LANDSCAPE"
                title="Energy consumption, country by country."
                description="Explore how energy consumption varies across the world. Select an energy source to discover how much each country consumes and how its consumption has changed compared with the previous year."
            />

            <div className="world-map-card">

                {/* HEADER */}

                <div className="world-map-header">

                    <div>
                        <span className="chart-kicker">
                            EXPLORE THE WORLD
                        </span>

                        <h3>Global energy consumption</h3>

                        <p>
                            Available 2024 data · Annual consumption
                        </p>
                    </div>

                    <div className="world-map-select">

                        <label htmlFor="energy-source-select">
                            ENERGY SOURCE:
                        </label>

                        <select
                            id="energy-source-select"
                            value={energyKey}
                            onChange={handleEnergyChange}
                        >
                            {ENERGY_OPTIONS.map((source) => (
                                <option
                                    key={source.key}
                                    value={source.key}
                                >
                                    {source.label}
                                </option>
                            ))}
                        </select>

                    </div>

                </div>

                {/* LEGEND */}

                <div className="world-map-legend">

                    <span>Lower consumption</span>

                    <div className="legend-gradient" />

                    <span>Higher consumption</span>

                </div>

                {/* MAP */}

                <div
                    className="world-map-container"
                    onMouseLeave={() => setTooltip(null)}
                >

                    {loading && (
                        <div className="world-map-message">
                            Loading world map...
                        </div>
                    )}

                    {error && (
                        <div className="world-map-message">
                            Unable to load country boundaries.
                            Check your GeoJSON file.
                        </div>
                    )}

                    {!loading && !error && (

                        <svg
                            viewBox="0 0 960 510"
                            className="world-map-svg"
                            role="img"
                            aria-label="Interactive world map showing energy consumption by country"
                        >

                            {features.map((feature, index) => {

                                const name = feature.properties.name;

                                const record = latestByCountry.get(
                                    countryKey(name)
                                );

                                return (
                                    <path
                                        key={
                                            feature.properties.ISO_A3 &&
                                                feature.properties.ISO_A3 !== "-99"
                                                ? feature.properties.ISO_A3
                                                : `${name}-${index}`
                                        }
                                        d={pathGenerator(feature) ?? ""}
                                        fill={colorScale(record?.value)}
                                        className="world-map-country"
                                        tabIndex={0}
                                        onMouseEnter={(event) =>
                                            handleMouseMove(
                                                event,
                                                feature,
                                                record
                                            )
                                        }
                                        onMouseMove={(event) =>
                                            handleMouseMove(
                                                event,
                                                feature,
                                                record
                                            )
                                        }
                                        onFocus={(event) =>
                                            handleMouseMove(
                                                event,
                                                feature,
                                                record
                                            )
                                        }
                                        onBlur={() => setTooltip(null)}
                                    >

                                        <title>
                                            {name}: {formatValue(record?.value)}
                                        </title>

                                    </path>
                                );
                            })}

                        </svg>
                    )}

                    {/* TOOLTIP */}

                    {tooltip && (

                        <div
                            className="world-map-tooltip"
                            style={{
                                left: tooltip.x,
                                top: tooltip.y,
                            }}
                        >

                            <span className="tooltip-country">
                                {tooltip.country}
                            </span>

                            {tooltip.record ? (
                                <>

                                    <strong className="tooltip-value">
                                        {formatValue(
                                            tooltip.record.value
                                        )}
                                    </strong>

                                    <span className="tooltip-year">
                                        {selectedEnergy.label} · {tooltip.record.year}
                                    </span>

                                    <div className="tooltip-divider" />

                                    <div className="tooltip-change-row">

                                        <span>Change vs N-1</span>

                                        <strong
                                            className={
                                                tooltip.record.difference == null
                                                    ? ""
                                                    : tooltip.record.difference >= 0
                                                        ? "change-positive"
                                                        : "change-negative"
                                            }
                                        >
                                            {formatDifference(
                                                tooltip.record.difference
                                            )}
                                        </strong>

                                    </div>

                                    <div className="tooltip-change-row">

                                        <span>Annual change</span>

                                        <strong
                                            className={
                                                tooltip.record.percentage == null
                                                    ? ""
                                                    : tooltip.record.percentage >= 0
                                                        ? "change-positive"
                                                        : "change-negative"
                                            }
                                        >
                                            {formatPercentage(
                                                tooltip.record.percentage
                                            )}
                                        </strong>

                                    </div>

                                </>
                            ) : (
                                <span className="tooltip-year">
                                    No data available
                                </span>
                            )}

                        </div>
                    )}

                </div>

            </div>

        </section>
    );
}
