
import * as d3 from "d3";

import SectionHeader from "../components/layout/SectionHeader";
import LineChart from "../components/charts/LineChart";
import TopProducersChart from "../components/charts/TopProducersChart";

import {
    energySources,
    getLatestData,
    getTopNuclearProducers,
    calculatePercentage,
} from "../utils/energyData";

// =========================================================
// HISTORICAL EVENTS
// =========================================================


const nuclearHistoricalEvents = {
    1968: {
        title: "Nuclear Non-Proliferation Treaty",
        category: "INTERNATIONAL AGREEMENT",
        description:
            `The Nuclear Non-Proliferation Treaty was opened for signature,
            aiming to prevent the spread of nuclear weapons and promote
            international cooperation in the peaceful use of nuclear energy.`,
    },

    1973: {
        title: "First oil crisis",
        category: "ENERGY CRISIS",
        description:
            `The oil embargo and resulting energy crisis encouraged several countries
            to reduce their dependence on imported oil. Nuclear power became an
            increasingly important part of their long-term energy strategies.`,
    },

    1979: {
        title: "Three Mile Island accident",
        category: "NUCLEAR ACCIDENT",
        description:
            `A combination of equipment malfunctions, design-related problems and
            human error caused a partial meltdown of the reactor core at Three Mile
            Island Unit 2 in Pennsylvania. The accident led to major changes in
            nuclear safety regulations, operator training and emergency planning.`,
    },

    1986: {
        title: "Chernobyl disaster",
        category: "NUCLEAR DISASTER",
        description:
            `An explosion and fire destroyed reactor 4 at the Chernobyl nuclear power
            plant in present-day Ukraine. The accident released large amounts of
            radioactive material and had lasting environmental, health and
            political consequences.`,
    },

    1991: {
        title: "Soviet Union dissolution",
        category: "GEOPOLITICAL EVENT",
        description:
            `The dissolution of the Soviet Union transformed the political landscape
            of Eastern Europe and affected the management, ownership and safety
            oversight of several nuclear facilities across the former Soviet republics.`,
    },

    2011: {
        title: "Fukushima Daiichi disaster",
        category: "NUCLEAR DISASTER",
        description:
            `Following a powerful earthquake and tsunami in Japan, the Fukushima
            Daiichi nuclear power plant experienced a loss of electrical power
            and cooling capacity. Three reactor cores melted down, leading to
            widespread evacuations and renewed international debate about
            nuclear safety.`,
    },

    2015: {
        title: "Paris Agreement",
        category: "CLIMATE MILESTONE",
        description:
            `Countries adopted the Paris Agreement, committing to limit global
            warming through reductions in greenhouse gas emissions.
            The agreement reinforced interest in low-carbon energy sources,
            including nuclear power.`,
    },

    2022: {
        title: "European energy crisis",
        category: "ENERGY CRISIS",
        description:
            `Russia's invasion of Ukraine intensified disruptions in European
            energy markets. Concerns about energy security and dependence on
            imported fossil fuels renewed interest in nuclear power in several
            European countries.`,
    },

    2023: {
        title: "Vogtle Unit 3 enters commercial operation",
        category: "ENERGY MILESTONE",
        description:
            `Vogtle Unit 3 in Georgia, United States, entered commercial operation.
            It was the first new AP1000 nuclear reactor to begin commercial
            operation in the United States, marking an important development
            in the country's nuclear energy industry.`,
    },
};



// =========================================================
// NUCLEAR ENERGY COMPONENT
// =========================================================

export default function NuclearEnergy({ data, countryData }) {

    const latest = getLatestData(data);

    if (!latest) return null;

    const nuclearShare = calculatePercentage(
        latest.nuclear,
        latest.primary_energy
    );

    const topProducers = getTopNuclearProducers(countryData);


    // =====================================================
    // CUSTOM NUCLEAR ENERGY TOOLTIP
    // =====================================================

    const renderNuclearTooltip = (item) => {

        const series = energySources.nuclear;

        const total = series.reduce(
            (sum, source) =>
                sum + (Number(item[source.key]) || 0),
            0
        );

        const event =
            nuclearHistoricalEvents[Number(item.year)];

        const formatValue = (value) =>
            d3.format(",.1f")(value).replace(/,/g, " ");

        return (
            <>
                <div className="energy-tooltip-header">
                    <div>
                        <strong>{item.year}</strong>
                        <span>Global nuclear energy consumption</span>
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


    // =====================================================
    // RENDER
    // =====================================================

    return (
        <section id="nuclear" className="dashboard-section">

            <SectionHeader
                number="04"
                eyebrow="THE ATOMIC OPTION"
                title="Nuclear energy."
                description="A low-carbon source of electricity with a unique position in the global energy landscape. Explore its historical development and contribution."
            />


            {/* TOP ROW: INTRODUCTION + IMAGE */}

            <div className="nuclear-top-grid">

                <div className="nuclear-intro">

                    <span className="chart-kicker">
                        A POWERFUL ALTERNATIVE
                    </span>

                    <h3>
                        Harnessing the power of the atom.
                    </h3>

                    <p>
                        Nuclear energy occupies a distinctive
                        position in the global energy system.
                        By harnessing the energy released from
                        atomic reactions, nuclear power plants
                        generate large amounts of electricity
                        with very low operational carbon emissions.
                    </p>

                    <p>
                        Unlike fossil fuels, nuclear power does
                        not rely on combustion. Its ability to
                        deliver consistent electricity makes it
                        an important component of the energy mix
                        in countries around the world.
                    </p>

                    <p>
                        Today, nuclear energy represents
                        <strong> {nuclearShare.toFixed(1)}%</strong>
                        {" "}of global primary energy consumption,
                        highlighting its contribution to meeting
                        the world's energy needs.
                    </p>

                </div>


                <figure className="nuclear-visual">

                    <img
                        src={`${import.meta.env.BASE_URL}images/centrale-nucleaire-dubugey.jpg`}
                        alt="Nuclear power station"
                    />

                    <figcaption>
                        Nuclear power: a major source of low-carbon
                        electricity.
                    </figcaption>

                </figure>

            </div>


            {/* BOTTOM ROW: INSIGHT + COUNTRY RANKING */}

            <div className="nuclear-bottom-grid">

                <div className="nuclear-insight">

                    <span className="chart-kicker">
                        THE GLOBAL NUCLEAR RACE
                    </span>

                    <h3>
                        A technology led by a handful of countries.
                    </h3>

                    <p>
                        Nuclear energy production is concentrated
                        among a relatively small group of countries.
                        Their nuclear infrastructure and investment
                        shape the global distribution of atomic power.
                    </p>

                    <p>
                        The United States, China, France and other
                        major nuclear producers play a significant
                        role in generating electricity from nuclear
                        energy.
                    </p>

                    <p>
                        Comparing the world's leading producers
                        reveals the countries that currently
                        contribute most to global nuclear production.
                    </p>

                </div>


                <div className="chart-card producer-card nuclear-producer-card">

                    <div className="chart-heading">

                        <div>

                            <span className="chart-kicker">
                                COUNTRY RANKING · {topProducers[0]?.year ?? ""}
                            </span>

                            <h3>
                                The world's nuclear leaders.
                            </h3>

                            <p>
                                Top five countries by nuclear
                                primary energy consumption,
                                measured in TWh.
                            </p>

                        </div>

                    </div>

                    {topProducers.length > 0 ? (

                        <TopProducersChart
                            data={topProducers}
                            showTooltip={false}
                        />

                    ) : (

                        <p>No country-level nuclear data available.</p>

                    )}

                </div>

            </div>


            {/* HISTORICAL EVOLUTION */}

            <div className="chart-card">

                <div className="chart-heading">

                    <div>

                        <span className="chart-kicker">
                            HISTORICAL EVOLUTION
                        </span>

                        <h3>
                            The development of nuclear energy.
                        </h3>

                        <p>
                            Global nuclear primary energy
                            consumption over time. Hover over the
                            chart to explore major historical events.
                        </p>

                    </div>

                </div>

                <LineChart
                    data={data}
                    series={energySources.nuclear}
                    height={390}
                    yLabel="Global nuclear energy consumption"
                    renderTooltip={renderNuclearTooltip}
                    tooltipPosition="near-line"
                />

            </div>

        </section>
    );
}
