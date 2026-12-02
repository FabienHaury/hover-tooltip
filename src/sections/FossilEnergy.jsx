
import * as d3 from "d3";

import SectionHeader from "../components/layout/SectionHeader";
import LineChart from "../components/charts/LineChart";
import StatCard from "../components/layout/StatCard";

import { energySources } from "../utils/energyData";

import { TrendingDown, TrendingUp, Minus } from "lucide-react";

// =========================================================
// HISTORICAL EVENTS
// =========================================================

const historicalEvents = {
    1973: {
        title: "First oil crisis",
        category: "OIL CRISIS",
        description:
            `Following the Yom Kippur War, OAPEC members imposed an oil embargo on several Western countries. 
            Supply restrictions and rising prices contributed to a slowdown in oil consumption.`,
    },

    1979: {
        title: "Second oil crisis",
        category: "OIL CRISIS",
        description:
            `The Iranian Revolution disrupted oil production and exports. 
            The resulting supply uncertainty and price increases put additional pressure on global oil consumption.`,
    },

    1986: {
        title: "Oil price collapse",
        category: "ENERGY MILESTONE",
        description:
            `A period of excess supply, particularly following increased production by Saudi Arabia, 
            caused international oil prices to collapse.`,
    },

    1991: {
        title: "Gulf War",
        category: "GEOPOLITICAL EVENT",
        description:
            `Iraq's invasion of Kuwait and the subsequent Gulf War created significant uncertainty in international oil 
            markets and disrupted regional production.`,
    },

    2008: {
        title: "Global financial crisis",
        category: "ECONOMIC CRISIS",
        description:
            `The global financial crisis triggered an economic slowdown. 
            Falling industrial activity and transportation demand contributed to a decline in global oil consumption, particularly towards the end of the year.`,
    },

    2014: {
        title: "Oil price collapse",
        category: "ENERGY MILESTONE",
        description:
            `Rapid growth in unconventional oil production, particularly in the United States, 
            contributed to a global supply surplus and a sharp fall in oil prices.`,
    },

    2020: {
        title: "COVID-19 pandemic",
        category: "GLOBAL EVENT",
        description:
            `Lockdowns and travel restrictions caused an unprecedented collapse in transportation activity 
            and global oil demand.`,
    },

    2022: {
        title: "Global energy crisis",
        category: "GEOPOLITICAL EVENT",
        description:
            `Russia's invasion of Ukraine intensified global energy market disruption, 
            particularly affecting natural gas and oil trade. Countries reconsidered their energy security strategies.`,
    },
};

export default function FossilEnergy({ data }) {
    const latest = data[data.length - 1];

    if (!latest) return null;

    const previous = data[data.length - 2];

    const fossilTotal =
        latest.coal + latest.oil + latest.gas;

    const previousFossilTotal = previous
        ? previous.coal + previous.oil + previous.gas
        : null;

    const fossilChange = previousFossilTotal
        ? ((fossilTotal - previousFossilTotal) /
            previousFossilTotal) * 100
        : null;

    const series = energySources.fossil;

    const fossilDescriptions = {
        coal: `Coal was the first fossil energy discovered by humans. From making and keeping fire alive to helping smelt tools, it became the backbone for millennia.
Coal was the driving force behind the Industrial Revolution, powering factories, railways and electricity generation.
Today, it remains an important source of energy, particularly for electricity production.`,

        oil: `Oil became one of the most influential energy sources during the Industrial Revolution and the 20th century.
Its widespread use transformed transportation, powering cars, trucks, ships and aircraft, while also supporting the growth of modern industries.
Today, oil remains essential to the global economy, particularly for transport, manufacturing and petrochemical production.`,

        gas: `Natural gas became widely used during the 20th century as pipeline networks and extraction technologies developed.
Its versatility made it an important energy source for electricity generation, residential heating and industrial processes.
Today, it is often considered a transition fuel because it produces less CO₂ than coal when burned, although it remains a significant contributor to climate change.`,
    };

    // =====================================================
    // CUSTOM FOSSIL ENERGY TOOLTIP
    // =====================================================

    const renderFossilTooltip = (item) => {
        const total = series.reduce(
            (sum, source) =>
                sum + (Number(item[source.key]) || 0),
            0
        );

        const event = historicalEvents[Number(item.year)];

        const formatValue = (value) =>
            d3.format(",.1f")(value).replace(/,/g, " ");

        return (
            <>
                <div className="energy-tooltip-header">
                    <div>
                        <strong>{item.year}</strong>
                        <span>Global fossil energy mix</span>
                    </div>
                </div>

                <div className="energy-tooltip-total">
                    {formatValue(total)}
                    <small> TWh</small>
                </div>

                <div className="energy-tooltip-divider" />

                <div className="energy-tooltip-sources">
                    {series.map((source) => {
                        const value =
                            Number(item[source.key]) || 0;

                        const percentage = total
                            ? (value / total) * 100
                            : 0;

                        return (
                            <div
                                key={source.key}
                                className="energy-tooltip-row"
                            >
                                <span
                                    className="energy-tooltip-dot"
                                    style={{
                                        background: source.color,
                                    }}
                                />

                                <span className="energy-tooltip-label">
                                    {source.label}
                                </span>

                                <strong>
                                    {formatValue(value)}
                                </strong>

                                <span className="energy-tooltip-percent">
                                    {percentage.toFixed(1)}%
                                </span>
                            </div>
                        );
                    })}
                </div>

                {/* HISTORICAL CONTEXT */}

                {event && (
                    <div className="fossil-tooltip-event">

                        <div className="fossil-tooltip-event-divider" />

                        <span className="fossil-tooltip-event-category">
                            {event.category}
                        </span>

                        <strong className="fossil-tooltip-event-title">
                            {event.title}
                        </strong>

                        <p className="fossil-tooltip-event-description">
                            {event.description}
                        </p>

                    </div>
                )}
            </>
        );
    };

    return (
        <section id="fossil" className="dashboard-section">

            <SectionHeader
                number="03"
                eyebrow="THE TRADITIONAL SYSTEM"
                title="The fossil fuel era."
                description="Coal, oil and natural gas have powered industrialization and economic growth. Together, they remain a major part of the global energy system."
            />

            {/* THREE FOSSIL FUEL CARDS */}

            <div className="fossil-grid">
                {series.map((source) => {
                    const previous = data[data.length - 2];

                    const change = previous && previous[source.key]
                        ? ((latest[source.key] - previous[source.key]) /
                            previous[source.key]) * 100
                        : null;

                    return (
                        <div key={source.key} className="fossil-column">

                            <h3 className="fossil-title">
                                {source.label}
                            </h3>

                            <StatCard
                                label="Energy consumption"
                                value={d3.format(",.0f")(latest[source.key])}
                                unit=" TWh"
                                color="orange"
                                change={change}
                                style={{
                                    "--fossil-color": source.color,
                                }}
                            />

                            <p className="fossil-description">
                                {fossilDescriptions[source.key]}
                            </p>

                        </div>
                    );
                })}
            </div>

            {/* THREE FUELS - ONE ENERGY SYSTEM */}

            <div className="chart-card">

                <div className="chart-heading">
                    <div>
                        <span className="chart-kicker">
                            FOSSIL ENERGY
                        </span>

                        <h3>Three fuels, one energy system.</h3>

                        <p>
                            Evolution of coal, oil and natural gas consumption.
                            Hover over the chart to explore historical events.
                        </p>
                    </div>
                </div>

                <LineChart
                    data={data}
                    series={series}
                    height={360}
                    yLabel="Global fossil fuel consumption"
                    renderTooltip={renderFossilTooltip}
                    tooltipPosition="near-line"
                />

            </div>

            {/* KEY FIGURE */}

            <div className="insight-card">
                <span className="insight-label">KEY FIGURE</span>

                <h3>
                    {((fossilTotal / latest.primary_energy) * 100).toFixed(1)}%
                </h3>

                {fossilChange !== null && (
                    <div className={`stat-change ${fossilChange < 0 ? "negative" : "positive"}`}>
                        {fossilChange > 0 ? (
                            <TrendingUp size={15} />
                        ) : fossilChange < 0 ? (
                            <TrendingDown size={15} />
                        ) : (
                            <Minus size={15} />
                        )}

                        {fossilChange > 0 ? "+" : fossilChange < 0 ? "−" : ""}
                        {Math.abs(fossilChange).toFixed(1)}% vs previous year
                    </div>
                )}

                <p>
                    Of global primary energy comes from fossil fuels in {latest.year}.
                </p>
            </div>

        </section>
    );
}
