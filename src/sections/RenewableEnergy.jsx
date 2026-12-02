
import * as d3 from "d3";

import SectionHeader from "../components/layout/SectionHeader";
import LineChart from "../components/charts/LineChart";

import { energySources } from "../utils/energyData";


// =========================================================
// HISTORICAL EVENTS
// =========================================================

const renewableHistoricalEvents = {
    1991: {
        title: "German feed-in tariff law",
        category: "ENERGY POLICY",
        country: "Germany",
        description:
            "Germany introduced an early electricity feed-in tariff framework, helping establish financial incentives for renewable electricity generation.",
    },

    1997: {
        title: "Kyoto Protocol",
        category: "CLIMATE AGREEMENT",
        country: "International",
        description:
            "The Kyoto Protocol was adopted, establishing legally binding greenhouse gas emission reduction targets for industrialized countries.",
    },

    2000: {
        title: "German Renewable Energy Act",
        category: "ENERGY POLICY",
        country: "Germany",
        description:
            "Germany introduced its Renewable Energy Act (EEG), establishing guaranteed payments for renewable electricity producers and accelerating investment in wind and solar.",
    },

    2005: {
        title: "Kyoto Protocol enters into force",
        category: "CLIMATE MILESTONE",
        country: "International",
        description:
            "The Kyoto Protocol officially entered into force, reinforcing international commitments to reduce greenhouse gas emissions.",
    },

    2015: {
        title: "Paris Agreement",
        category: "CLIMATE AGREEMENT",
        country: "International",
        description:
            "Nearly 200 countries adopted the Paris Agreement, committing to limit global warming to well below 2°C while pursuing efforts to limit it to 1.5°C.",
    },

    2020: {
        title: "Renewable energy resilience during COVID-19",
        category: "ENERGY MILESTONE",
        country: "Global",
        description:
            "Despite the economic disruption caused by COVID-19, renewable electricity capacity continued expanding, with around 280 GW of new renewable capacity added worldwide.",
    },

    2022: {
        title: "European energy crisis",
        category: "ENERGY CRISIS",
        country: "Europe",
        description:
            "Russia's invasion of Ukraine intensified disruptions in European energy markets, encouraging countries to accelerate renewable energy investment and reduce dependence on imported fossil fuels.",
    },

    2023: {
        title: "Record renewable energy expansion",
        category: "ENERGY MILESTONE",
        country: "Global",
        description:
            "Global renewable energy capacity additions reached approximately 510 GW, driven largely by the rapid expansion of solar power.",
    },

    2024: {
        title: "Another record year for renewables",
        category: "ENERGY MILESTONE",
        country: "Global",
        description:
            "Global renewable energy capacity additions reached approximately 700 GW, with solar power accounting for the largest share.",
    },
};


// =========================================================
// RENEWABLE ENERGY COMPONENT
// =========================================================

export default function RenewableEnergy({ data }) {
    const latest = data[data.length - 1];
    const previous = data[data.length - 2];

    if (!latest) return null;

    const series = energySources.renewable;


    // =====================================================
    // CUSTOM TOOLTIP
    // =====================================================

    const renderRenewableTooltip = (item) => {
        const total = series.reduce(
            (sum, source) =>
                sum + (Number(item[source.key]) || 0),
            0
        );

        const event =
            renewableHistoricalEvents[Number(item.year)];

        const formatValue = (value) =>
            d3.format(",.1f")(value).replace(/,/g, " ");

        return (
            <div className="renewable-tooltip-content">

                {/* HEADER */}

                <div className="renewable-tooltip-header">
                    <div>
                        <strong>{item.year}</strong>
                        <span>Global renewable energy mix</span>
                    </div>

                    <div className="renewable-tooltip-total">
                        {formatValue(total)}
                        <small> TWh</small>
                    </div>
                </div>


                {/* ENERGY DATA AND OPTIONAL HISTORICAL EVENT */}

                <div
                    className={`renewable-tooltip-columns ${event ? "has-event" : "single-column"
                        }`}
                >

                    {/* LEFT COLUMN: ENERGY DATA */}

                    <div className="renewable-tooltip-data">

                        <div className="renewable-tooltip-data-heading">
                            ENERGY SOURCE
                        </div>

                        <div className="renewable-tooltip-sources">

                            {series.map((source) => {
                                const value =
                                    Number(item[source.key]) || 0;

                                const percentage = total
                                    ? (value / total) * 100
                                    : 0;

                                return (
                                    <div
                                        key={source.key}
                                        className="renewable-tooltip-source"
                                    >
                                        <span
                                            className="renewable-tooltip-dot"
                                            style={{
                                                background: source.color,
                                            }}
                                        />

                                        <span className="renewable-tooltip-label">
                                            {source.label}
                                        </span>

                                        <strong>
                                            {formatValue(value)}
                                        </strong>

                                        <span className="renewable-tooltip-percent">
                                            {percentage.toFixed(1)}%
                                        </span>
                                    </div>
                                );
                            })}

                        </div>

                    </div>


                    {/* RIGHT COLUMN: ONLY WHEN AN EVENT EXISTS */}

                    {event && (
                        <div className="renewable-tooltip-event">

                            <div className="renewable-tooltip-event-heading">
                                {event.category}
                            </div>

                            <strong className="renewable-tooltip-event-title">
                                {event.title}
                            </strong>

                            <span className="renewable-tooltip-event-country">
                                {event.country}
                            </span>

                            <p className="renewable-tooltip-event-description">
                                {event.description}
                            </p>

                        </div>
                    )}

                </div>

            </div>
        );
    };


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section id="renewable" className="dashboard-section">

            <SectionHeader
                number="05"
                eyebrow="THE ENERGY TRANSITION"
                title="Powering a renewable future."
                description="From hydroelectricity to wind and solar, renewable energy sources are transforming the global energy landscape. Discover their growth and relative importance."
            />


            {/* OVERVIEW */}

            <div className="renewable-overview">

                <div className="renewable-intro">

                    <span className="chart-kicker">
                        THE GREEN CHANGEOVER
                    </span>

                    <h3>The rise of renewables</h3>

                    <p>
                        The global energy landscape is undergoing a major transformation.
                        As countries seek to reduce carbon emissions and move away from fossil fuels,
                        renewable energy has become an increasingly important part of the world's electricity supply.
                        Hydropower, wind, solar and other renewable technologies are reshaping how energy is produced and consumed.
                    </p>

                    <p>
                        But the transition is not happening at the same pace for every technology.
                        While hydropower remains an established source of renewable electricity,
                        wind and solar have experienced particularly significant growth over recent decades.
                        Their expanding role reflects technological progress, falling costs and growing investment
                        in cleaner energy systems.
                    </p>

                    <p>
                        Understanding these trends is essential to measuring the progress of the energy transition.
                        By comparing production levels and annual changes, we can explore which technologies are driving
                        renewable growth and how the global energy mix is evolving over time.
                    </p>

                </div>


                {/* RENEWABLE TABLE */}

                <div className="renewable-table-container">

                    <div className="renewable-table-heading">
                        <div>
                            <span className="chart-kicker">
                                LATEST DATA
                            </span>

                            <h3>Renewable energy production</h3>
                        </div>
                    </div>

                    <table className="renewable-table">

                        <thead>
                            <tr>
                                <th>Energy source</th>
                                <th>Production</th>
                                <th>Annual change</th>
                            </tr>
                        </thead>

                        <tbody>

                            {series.map((source) => {

                                const currentValue = latest[source.key];
                                const previousValue = previous?.[source.key];

                                const change =
                                    previousValue != null && previousValue !== 0
                                        ? ((currentValue - previousValue) /
                                            previousValue) * 100
                                        : null;

                                return (
                                    <tr key={source.key}>

                                        <td>
                                            <span
                                                className="renewable-energy-name"
                                                style={{
                                                    color: source.color,
                                                }}
                                            >
                                                {source.label}
                                            </span>
                                        </td>

                                        <td>
                                            {d3.format(",.0f")(currentValue)}
                                            <span className="table-unit">
                                                TWh
                                            </span>
                                        </td>

                                        <td>
                                            {change !== null ? (
                                                <span
                                                    className={`table-change ${change >= 0
                                                            ? "positive"
                                                            : "negative"
                                                        }`}
                                                >
                                                    {change >= 0 ? "+" : ""}
                                                    {change.toFixed(1)}%
                                                </span>
                                            ) : (
                                                <span className="table-na">
                                                    —
                                                </span>
                                            )}
                                        </td>

                                    </tr>
                                );
                            })}

                        </tbody>

                    </table>

                    <p className="renewable-table-note">
                        Production in TWh · Annual change compared with
                        the previous year.
                    </p>

                </div>

            </div>


            {/* HISTORICAL CHART */}

            <div className="chart-card secondary-chart">

                <div className="chart-heading">

                    <div>
                        <span className="chart-kicker">
                            INDIVIDUAL EVOLUTION
                        </span>

                        <h3>
                            Which technologies are growing?
                        </h3>

                        <p>
                            Historical evolution of each renewable source.
                            Hover over the chart to explore historical events.
                        </p>
                    </div>

                </div>

                <LineChart
                    data={data}
                    series={series}
                    height={480}
                    yLabel="Global renewable energy consumption"
                    renderTooltip={renderRenewableTooltip}
                />

            </div>

        </section>
    );
}
