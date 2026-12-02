
export default function Introduction() {
    return (
        <section
            id="introduction"
            className="dashboard-section introduction-section"
        >

            <div className="introduction-layout">

                <div className="introduction-copy">
                    <span className="section-eyebrow">
                        01 — INTRODUCTION
                    </span>

                    <h1>
                        The energy that powers our world is changing.
                    </h1>

                    <div className="introduction-body">
                        <p className="introduction-lead">
                            Energy has been an essential part of human development
                            since the discovery of fire. Throughout history, humanity
                            has learned to harness an ever-growing range of energy
                            sources, from fire and flowing water to fossil fuels
                            and nuclear power. What once served as a basic means
                            of survival gradually became the driving force behind
                            technological progress, industrialisation and the
                            development of modern civilisation.
                        </p>

                        <p>
                            Among the many forms of energy we rely on today,
                            electricity has become particularly important.
                            It powers our homes, industries, infrastructure
                            and technologies, making it one of the most
                            versatile and valuable forms of energy in
                            modern society. Few aspects of our daily lives
                            remain untouched by it.
                        </p>

                        <p>
                            For more than a century, fossil fuels have been at
                            the centre of this development. Coal, oil and natural
                            gas have powered industrialisation, transformed
                            transportation and enabled unprecedented economic
                            growth. Yet the energy systems that helped build
                            the modern world are now facing profound challenges.
                        </p>
                    </div>
                </div>

                <figure className="introduction-visual">
                    <div className="energy-image-loop">

                        <img
                            className="energy-image energy-image-coal"
                            src={`${import.meta.env.BASE_URL}images/coal-power.jpg`}
                            alt="Traditional coal-fired power plant"
                        />

                        <img
                            className="energy-image energy-image-renewable"
                            src={`${import.meta.env.BASE_URL}images/energy-landscape.jpg`}
                            alt="Renewable energy landscape with wind turbines and solar panels"
                        />

                    </div>

                    <figcaption>
                        From traditional fossil fuel production to renewable energy.
                    </figcaption>
                </figure>

                <div className="introduction-bottom">

                    <p>
                        The consequences of our dependence on fossil fuels
                        are becoming increasingly difficult to ignore.
                        Rising greenhouse gas emissions, accelerating climate
                        change and growing energy demands have placed the
                        need for cleaner, more sustainable alternatives at
                        the forefront of global priorities.
                    </p>

                    <p>
                        But transforming an energy system built over
                        generations is no simple task. It requires
                        technological breakthroughs, economic investment
                        and fundamental changes in the way societies
                        operate. To understand the scale of this
                        transformation, we must first look back at the
                        forces that shaped the energy landscape we know today.
                    </p>
                </div>

            </div>

        </section>
    );
}
