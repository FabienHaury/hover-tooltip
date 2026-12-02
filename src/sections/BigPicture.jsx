
import * as d3 from "d3";

import SectionHeader from "../components/layout/SectionHeader";
import StatCard from "../components/layout/StatCard";
import StackedAreaChart from "../components/charts/StackedAreaChart";
import TopProducersChart from "../components/charts/TopProducersChart";

import {
    energySources,
    getLatestData,
    getPreviousData,
    calculateChange,
    getTopEnergyProducers,
} from "../utils/energyData";

const allSources = [
    ...energySources.fossil,
    ...energySources.nuclear,
    ...energySources.renewable,
];

export default function BigPicture({ data, countryData }) {
    const latest = getLatestData(data);
    const previous = getPreviousData(data);

    if (!latest) return null;

    const fossilTotal =
        latest.coal + latest.oil + latest.gas;

    const renewableTotal =
        latest.hydro +
        latest.wind +
        latest.solar +
        latest.biofuel +
        latest.other_renewable;

    const nuclearTotal = latest.nuclear;

    const topProducers = getTopEnergyProducers(countryData);

    return (
        <section id="bigPicture" className="dashboard-section">
            <SectionHeader
                number="02"
                eyebrow="THE BIG PICTURE"
                title="Understanding our energy world."
                description="Explore how humanity powers its civilization by examining the evolution of global primary energy consumption and discovering the sources of our energy."
            />

            {/* TOP ROW: INTRODUCTION + STATISTICS */}
            <div className="big-picture-top-grid">
                <div className="big-picture-intro">
                    <span className="chart-kicker">
                        A GLOBAL OVERVIEW
                    </span>

                    <h3>
                        A world powered by different energy sources.
                    </h3>

                    <p>
                        The global energy system relies on a combination
                        of fossil fuels, nuclear power and renewable
                        sources. Each plays a different role in meeting
                        the world's growing energy needs.
                    </p>

                    <p>
                        Looking at global consumption reveals which
                        sources dominate, how their contributions
                        compare and how the balance between them
                        has evolved over time.
                    </p>
                </div>


                <div className="stats-grid big-picture-stats">
                    <StatCard
                        label="Global energy consumption"
                        value={d3.format(",.0f")(latest.primary_energy)}
                        unit=" TWh"
                        change={calculateChange(
                            latest.primary_energy,
                            previous?.primary_energy
                        )}
                        color="blue"
                        tooltip="Total global primary energy consumption from all energy sources. This indicator provides an overview of the world's overall energy demand."
                    />

                    <StatCard
                        label="Fossil energy"
                        value={d3.format(",.0f")(fossilTotal)}
                        unit=" TWh"
                        change={calculateChange(
                            fossilTotal,
                            previous
                                ? previous.coal + previous.oil + previous.gas
                                : null
                        )}
                        color="orange"
                        tooltip="Combined primary energy consumption from coal, oil and natural gas. These non-renewable sources remain major contributors to the global energy mix."
                    />

                    <StatCard
                        label="Nuclear energy"
                        value={d3.format(",.0f")(nuclearTotal)}
                        unit=" TWh"
                        change={calculateChange(
                            nuclearTotal,
                            previous?.nuclear
                        )}
                        color="purple"
                        tooltip="Primary energy attributed to nuclear power. This indicator tracks the contribution of nuclear energy to the global energy system."
                    />

                    <StatCard
                        label="Renewable energy"
                        value={d3.format(",.0f")(renewableTotal)}
                        unit=" TWh"
                        change={calculateChange(
                            renewableTotal,
                            previous
                                ? previous.hydro +
                                previous.wind +
                                previous.solar +
                                previous.biofuel +
                                previous.other_renewable
                                : null
                        )}
                        color="green"
                        tooltip="Combined primary energy consumption from hydro, wind, solar, biofuels and other renewable sources. Tracks the contribution of renewable energy to the global energy mix."
                    />
                </div>

            </div>

            {/* SECOND ROW: EDITORIAL INSIGHT + TOP PRODUCERS */}
            <div className="big-picture-bottom-grid">

                <div className="big-picture-insight">
                    <span className="chart-kicker">
                        A CLOSER LOOK
                    </span>

                    <h3>
                        Energy is not distributed equally.
                    </h3>

                    <p>
                        A small group of countries accounts for
                        a significant share of the world's energy
                        activity. Comparing their contributions
                        helps reveal the scale and geography of
                        the global energy system.
                    </p>

                    <p>
                        The ranking identifies the five biggest consumers
                        based on the most recent year of data available.
                    </p>
                </div>


                <div className="chart-card producer-card">
                    <div className="chart-heading">
                        <div>
                            <span className="chart-kicker">
                                COUNTRY RANKING · {topProducers[0]?.year ?? ""}
                            </span>

                            <h3>The top five energy consumers.</h3>

                            <p>
                                Countries ranked by primary energy,
                                measured in TWh.
                            </p>
                        </div>
                    </div>


                    <TopProducersChart
                        data={topProducers}
                        showTooltip={true}
                        renderTooltip={(item) => {
                            const sources = allSources.map((source) => ({
                                ...source,
                                value: item.breakdown[source.key] ?? 0,
                            }));

                            const total = d3.sum(
                                sources,
                                (source) => source.value
                            );

                            return (
                                <div className="energy-tooltip">
                                    <div className="energy-tooltip-header">
                                        <div>
                                            <strong>{item.country}</strong>
                                            <span>{item.year}</span>
                                        </div>

                                        <div className="energy-tooltip-total">
                                            {d3.format(",.1f")(item.value)}
                                            <small>TWh</small>
                                        </div>
                                    </div>

                                    <div className="energy-tooltip-divider" />

                                    <div className="energy-tooltip-sources">
                                        {sources.map((source) => {
                                            const percentage = total
                                                ? (source.value / total) * 100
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
                                                        <span className="energy-tooltip-value">
                                                            {d3.format(",.1f")(source.value)}
                                                        </span>
                                                    </strong>

                                                    <span className="energy-tooltip-percent">
                                                        {percentage.toFixed(1)}%
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        }}
                    />

                </div>


            </div>

            {/* FULL-WIDTH GLOBAL ENERGY MIX */}
            <div className="chart-card big-picture-area-chart">
                <div className="chart-heading">
                    <div>
                        <span className="chart-kicker">
                            GLOBAL ENERGY MIX
                        </span>

                        <h3>Where does our energy come from?</h3>

                        <p>
                            Evolution of primary energy consumption
                            by source.
                        </p>
                    </div>
                </div>

                <StackedAreaChart
                    data={data}
                    series={allSources}
                    height={390}
                />

                <div className="chart-legend">
                    {allSources.map((source) => (
                        <div
                            key={source.key}
                            className="legend-item"
                        >
                            <span
                                style={{ background: source.color }}
                            />
                            {source.label}
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
