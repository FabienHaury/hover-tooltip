
import { useMemo, useState, useRef, useEffect } from "react";
import * as d3 from "d3";

import ChartWrapper from "../layout/ChartWrapper";
import AxisBottom from "./AxisBottom";
import AxisLeft from "./AxisLeft";

export default function LineChart({
    data,
    series,
    height = 320,
    yLabel = "Energy",
    renderTooltip,
    tooltipPosition = "default",
}) {
    return (
        <ChartWrapper height={height}>
            {({ width, height }) => (
                <LineChartContent
                    data={data}
                    series={series}
                    width={width}
                    height={height}
                    yLabel={yLabel}
                    renderTooltip={renderTooltip}
                    tooltipPosition={tooltipPosition}
                />
            )}
        </ChartWrapper>
    );
}

function LineChartContent({
    data,
    series,
    width,
    height,
    yLabel,
    renderTooltip,
    tooltipPosition,
}) {
    const [activeItem, setActiveItem] = useState(null);

    const containerRef = useRef(null);
    const tooltipRef = useRef(null);

    const [tooltipHeight, setTooltipHeight] = useState(290);
    const [tooltipActualWidth, setTooltipActualWidth] = useState(215);

    const margin = {
        top: 20,
        right: width < 420 ? 85 : 105,
        bottom: 42,
        left: width < 420 ? 54 : 68,
    };

    const boundsWidth = Math.max(0, width - margin.left - margin.right);
    const boundsHeight = Math.max(0, height - margin.top - margin.bottom);

    const sortedData = useMemo(
        () => [...(data || [])].sort(
            (a, b) => Number(a.year) - Number(b.year)
        ),
        [data]
    );

    const { xScale, yScale, paths } = useMemo(() => {
        if (
            !sortedData.length ||
            !series?.length ||
            !boundsWidth ||
            !boundsHeight
        ) {
            return {
                xScale: null,
                yScale: null,
                paths: [],
            };
        }

        const xScale = d3
            .scaleLinear()
            .domain(d3.extent(sortedData, d => Number(d.year)))
            .range([0, boundsWidth]);

        const maximum = d3.max(sortedData, d =>
            d3.max(series, s => Number(d[s.key]) || 0)
        );

        const yScale = d3
            .scaleLinear()
            .domain([0, maximum * 1.12 || 1])
            .nice()
            .range([boundsHeight, 0]);

        const paths = series.map(item => ({
            ...item,
            path: d3
                .line()
                .defined(d => Number.isFinite(Number(d[item.key])))
                .x(d => xScale(Number(d.year)))
                .y(d => yScale(Number(d[item.key])))
                .curve(d3.curveMonotoneX)(sortedData),
        }));

        return {
            xScale,
            yScale,
            paths,
        };
    }, [sortedData, series, boundsWidth, boundsHeight]);

    // =====================================================
    // TOOLTIP DIMENSIONS OBSERVER
    // =====================================================

    useEffect(() => {
        if (!tooltipRef.current) return;

        const observer = new ResizeObserver(entries => {
            const rect = entries[0].contentRect;

            setTooltipHeight(rect.height);
            setTooltipActualWidth(rect.width);
        });

        observer.observe(tooltipRef.current);

        return () => observer.disconnect();
    }, [activeItem, renderTooltip]);

    if (!xScale || !yScale) return null;

    // =====================================================
    // FIND CLOSEST YEAR
    // =====================================================

    const handleMouseMove = (event) => {
        const rect = event.currentTarget.getBoundingClientRect();

        // IMPORTANT FIX:
        // The interaction rectangle is already inside the
        // translated SVG group.
        // Do NOT subtract margin.left again.

        const mouseX = event.clientX - rect.left;

        // Keep the mouse position within the plot area.

        const clampedMouseX = Math.max(
            0,
            Math.min(mouseX, boundsWidth)
        );

        const year = xScale.invert(clampedMouseX);

        const index = d3.bisector(
            d => Number(d.year)
        ).left(sortedData, year);

        const left = sortedData[Math.max(0, index - 1)];
        const right = sortedData[Math.min(sortedData.length - 1, index)];

        const closest =
            !left ? right :
                !right ? left :
                    year - Number(left.year) <= Number(right.year) - year
                        ? left
                        : right;

        setActiveItem(closest);
    };

    // =====================================================
    // TOOLTIP POSITION
    // =====================================================

    const tooltipX = activeItem
        ? margin.left + xScale(Number(activeItem.year))
        : 0;

    const tooltipGap = 4;
    const edgePadding = 6;

    let tooltipLeft;

    if (tooltipPosition === "near-line") {

        // FOSSIL AND NUCLEAR
        // Use the actual rendered tooltip width.

        const rightEdge =
            tooltipX + tooltipGap + tooltipActualWidth;

        if (rightEdge <= width - edgePadding) {
            tooltipLeft = tooltipX + tooltipGap;
        } else {
            tooltipLeft =
                tooltipX - tooltipActualWidth - tooltipGap;
        }

        // Keep tooltip inside chart boundaries.

        tooltipLeft = Math.max(
            edgePadding,
            Math.min(
                tooltipLeft,
                width - tooltipActualWidth - edgePadding
            )
        );

    } else {

        // ORIGINAL RENEWABLE POSITIONING
        // Preserved.

        const defaultTooltipWidth = renderTooltip
            ? (width < 600 ? 340 : 390)
            : (width < 600 ? 200 : 215);

        const rightPosition = tooltipX + 12;

        const leftPosition =
            tooltipX - defaultTooltipWidth - 12;

        tooltipLeft =
            rightPosition + defaultTooltipWidth > width - 18
                ? leftPosition - 8
                : tooltipX + 4;

        tooltipLeft = Math.max(
            6,
            Math.min(
                tooltipLeft,
                width - defaultTooltipWidth - 6
            )
        );
    }

    const tooltipStyle = {
        left: tooltipLeft,

        top: Math.max(
            6,
            Math.min(
                margin.top - 80,
                height - tooltipHeight - 8
            )
        ),
    };

    // =====================================================
    // RENDER
    // =====================================================

    return (
        <div
            ref={containerRef}
            className="line-chart-container"
            onMouseLeave={() => setActiveItem(null)}
        >
            <svg
                width={width}
                height={height}
                viewBox={`0 0 ${width} ${height}`}
                role="img"
                aria-label={yLabel}
            >
                <g transform={`translate(${margin.left}, ${margin.top})`}>

                    {/* AXES */}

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

                    {/* LINES */}

                    {paths.map(item => (
                        <path
                            key={item.key}
                            d={item.path || ""}
                            fill="none"
                            stroke={item.color}
                            strokeWidth={2.5}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            pointerEvents="none"
                        />
                    ))}

                    {/* LAST POINTS */}

                    {paths.map(item => {
                        const last = sortedData[sortedData.length - 1];

                        return (
                            <circle
                                key={`${item.key}-last`}
                                cx={xScale(Number(last.year))}
                                cy={yScale(Number(last[item.key]))}
                                r={4}
                                fill={item.color}
                                stroke="white"
                                strokeWidth={2}
                                pointerEvents="none"
                            />
                        );
                    })}

                    {/* END LABELS */}

                    {paths.map(item => {
                        const last = sortedData[sortedData.length - 1];

                        return (
                            <text
                                key={`${item.key}-label`}
                                x={xScale(Number(last.year)) + 8}
                                y={yScale(Number(last[item.key]))}
                                fill={item.color}
                                fontSize={11}
                                fontWeight={700}
                                dominantBaseline="middle"
                                pointerEvents="none"
                            >
                                {item.label}
                            </text>
                        );
                    })}

                    {/* HOVER LINE */}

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

                    {/* HOVER INTERACTION */}

                    <rect
                        x={0}
                        y={0}
                        width={boundsWidth}
                        height={boundsHeight}
                        fill="transparent"
                        style={{ cursor: "crosshair" }}
                        onMouseMove={handleMouseMove}
                    />

                </g>
            </svg>

            {/* TOOLTIP */}

            {activeItem && (
                <div
                    ref={tooltipRef}
                    className="producer-tooltip energy-tooltip"
                    style={{
                        ...tooltipStyle,
                        pointerEvents: "none",
                    }}
                    role="status"
                >
                    {renderTooltip
                        ? renderTooltip(activeItem)
                        : (
                            <>
                                <div className="energy-tooltip-header">
                                    <div>
                                        <strong>{activeItem.year}</strong>
                                        <span>Energy consumption</span>
                                    </div>
                                </div>

                                <div className="energy-tooltip-sources">
                                    {series.map(source => (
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
                                                {d3.format(",.1f")(
                                                    Number(activeItem[source.key]) || 0
                                                )}
                                            </strong>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )
                    }
                </div>
            )}

        </div>
    );
}
