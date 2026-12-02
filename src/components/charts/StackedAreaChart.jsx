
import { useMemo, useState } from "react";
import * as d3 from "d3";

import ChartWrapper from "../layout/ChartWrapper";
import AxisBottom from "./AxisBottom";
import AxisLeft from "./AxisLeft";

export default function StackedAreaChart({
    data,
    series,
    height = 380,
    renderTooltip,
}) {
    return (
        <ChartWrapper height={height}>
            {({ width, height }) => (
                <StackedAreaContent
                    data={data}
                    series={series}
                    width={width}
                    height={height}
                    renderTooltip={renderTooltip}
                />
            )}
        </ChartWrapper>
    );
}

function StackedAreaContent({
    data,
    series,
    width,
    height,
    renderTooltip,
}) {
    const [activeItem, setActiveItem] = useState(null);

    const margin = {
        top: 20,
        right: 24,
        bottom: 42,
        left: width < 420 ? 54 : 68,
    };

    const boundsWidth = Math.max(
        0,
        width - margin.left - margin.right
    );

    const boundsHeight = Math.max(
        0,
        height - margin.top - margin.bottom
    );

    const sortedData = useMemo(
        () =>
            [...(data || [])].sort(
                (a, b) => Number(a.year) - Number(b.year)
            ),
        [data]
    );

    const { xScale, yScale, areas } = useMemo(() => {
        if (
            !sortedData.length ||
            !series?.length ||
            !boundsWidth ||
            !boundsHeight
        ) {
            return {
                xScale: null,
                yScale: null,
                areas: [],
            };
        }

        const keys = series.map((item) => item.key);

        const stacked = d3
            .stack()
            .keys(keys)
            .value((d, key) => Number(d[key]) || 0)(
                sortedData
            );

        const maximum = d3.max(stacked, (layer) =>
            d3.max(layer, (point) => point[1])
        );

        const xScale = d3
            .scaleLinear()
            .domain(
                d3.extent(sortedData, (d) => Number(d.year))
            )
            .range([0, boundsWidth]);

        const yScale = d3
            .scaleLinear()
            .domain([0, maximum * 1.08 || 1])
            .nice()
            .range([boundsHeight, 0]);

        const areas = stacked.map((layer) => {
            const config = series.find(
                (s) => s.key === layer.key
            );

            return {
                key: layer.key,
                color: config.color,
                label: config.label,
                path: d3
                    .area()
                    .x((d) => xScale(d.data.year))
                    .y0((d) => yScale(d[0]))
                    .y1((d) => yScale(d[1]))
                    .curve(d3.curveMonotoneX)(layer),
            };
        });

        return {
            xScale,
            yScale,
            areas,
        };
    }, [
        sortedData,
        series,
        boundsWidth,
        boundsHeight,
    ]);

    if (!xScale || !yScale) return null;

    const formatValue = (value) =>
        d3.format(",.1f")(value).replace(/,/g, " ");

    const getTotal = (item) =>
        Number(item.primary_energy) ||
        series.reduce(
            (sum, source) =>
                sum + (Number(item[source.key]) || 0),
            0
        );

    // Find the closest available year
    const handleMouseMove = (event) => {
        const [mouseX] = d3.pointer(event);

        const year = xScale.invert(mouseX);

        const index = d3.bisector(
            (d) => Number(d.year)
        ).left(sortedData, year);

        const left = sortedData[
            Math.max(0, index - 1)
        ];

        const right = sortedData[
            Math.min(sortedData.length - 1, index)
        ];

        const closest =
            !left ? right :
                !right ? left :
                    year - Number(left.year) <=
                        Number(right.year) - year
                        ? left
                        : right;

        setActiveItem(closest);
    };

    const activeTotal = activeItem
        ? getTotal(activeItem)
        : 0;

    // Tooltip position follows the vertical line
    const tooltipWidth = width < 600 ? 220 : 245;
    const tooltipHeight = 250; // Approximate tooltip height

    const tooltipX = activeItem
        ? margin.left + xScale(Number(activeItem.year))
        : 0;

    const tooltipLeft =
        tooltipX + 12 + tooltipWidth > width
            ? tooltipX - tooltipWidth - 12
            : tooltipX + 12;

    const tooltipStyle = {
        left: Math.max(
            6,
            Math.min(tooltipLeft, width - tooltipWidth - 6)
        ),
        top: Math.max(
            4,
            Math.min(
                margin.top - 80,
                height - tooltipHeight - 4
            )
        ),
    };

    return (
        <div className="stacked-area-container">

            <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label="Global energy composition over time"
            >
                <g
                    transform={`translate(${margin.left}, ${margin.top})`}
                >
                    <AxisLeft
                        scale={yScale}
                        boundsWidth={boundsWidth}
                        format={d3.format(".2s")}
                    />

                    <AxisBottom
                        scale={xScale}
                        boundsHeight={boundsHeight}
                        tickCount={width < 480 ? 4 : 7}
                        format={d3.format("d")}
                    />

                    {/* Stacked areas */}
                    {areas.map((area) => (
                        <path
                            key={area.key}
                            d={area.path || ""}
                            fill={area.color}
                            fillOpacity={0.82}
                            stroke={area.color}
                            strokeWidth={0.8}
                            pointerEvents="none"
                        />
                    ))}

                    {/* Vertical dotted hover line */}
                    {activeItem && (
                        <line
                            x1={xScale(Number(activeItem.year))}
                            x2={xScale(Number(activeItem.year))}
                            y1={0}
                            y2={boundsHeight}
                            stroke="#263b35"
                            strokeWidth={1.2}
                            strokeDasharray="4 4"
                            pointerEvents="none"
                        />
                    )}

                    {/* Hover interaction layer */}
                    <rect
                        x={0}
                        y={0}
                        width={boundsWidth}
                        height={boundsHeight}
                        fill="transparent"
                        style={{ cursor: "crosshair" }}
                        onMouseMove={handleMouseMove}
                        onMouseLeave={() => setActiveItem(null)}
                    />
                </g>
            </svg>

            {/* Tooltip */}
            {activeItem && (
                <div
                    className="producer-tooltip energy-tooltip"
                    style={tooltipStyle}
                    role="status"
                >
                    {renderTooltip ? (
                        renderTooltip(activeItem)
                    ) : (
                        <>
                            <div className="energy-tooltip-header">
                                <div>
                                    <strong>{activeItem.year}</strong>
                                    <span>Global energy mix</span>
                                </div>
                            </div>

                            <div className="energy-tooltip-total">
                                {formatValue(activeTotal)}
                                <small> TWh</small>
                            </div>

                            <div className="energy-tooltip-divider" />

                            <div className="energy-tooltip-sources">
                                {series.map((source) => {
                                    const value =
                                        Number(activeItem[source.key]) || 0;

                                    const percentage =
                                        activeTotal > 0
                                            ? (value / activeTotal) * 100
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
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
