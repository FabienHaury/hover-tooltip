
import * as d3 from "d3";
import { useState } from "react";
import { createPortal } from "react-dom";
import ChartWrapper from "../layout/ChartWrapper";

export default function TopProducersChart({
    data,
    renderTooltip,
    showTooltip = true,
}) {
    const [activeItem, setActiveItem] = useState(null);

    const margin = {
        top: 12,
        right: 90,
        bottom: 30,
        left: 112,
    };

    const showTooltipHandler = (item, x, y) => {
        if (!showTooltip) return;

        const tooltipWidth = 245;

        setActiveItem({
            item,
            x: Math.max(
                8,
                Math.min(x + 14, window.innerWidth - tooltipWidth - 8)
            ),
            y: Math.max(
                8,
                Math.min(y + 14, window.innerHeight - 310)
            ),
        });
    };

    const formatValue = (value) =>
        d3.format(",.1f")(value).replace(/,/g, " ");

    return (
        <ChartWrapper height={300} minHeight={280}>
            {({ width, height }) => {
                const innerWidth = Math.max(
                    0,
                    width - margin.left - margin.right
                );

                const innerHeight = Math.max(
                    0,
                    height - margin.top - margin.bottom
                );

                if (
                    !data?.length ||
                    innerWidth <= 0 ||
                    innerHeight <= 0
                ) {
                    return null;
                }

                const xScale = d3
                    .scaleLinear()
                    .domain([
                        0,
                        d3.max(data, (d) => d.value) * 1.2,
                    ])
                    .nice()
                    .range([0, innerWidth]);

                const yScale = d3
                    .scaleBand()
                    .domain(data.map((d) => d.country))
                    .range([0, innerHeight])
                    .padding(0.3);

                const ticks = xScale.ticks(4);

                return (
                    <>
                        <svg
                            width="100%"
                            height="100%"
                            viewBox={`0 0 ${width} ${height}`}
                            role="img"
                            aria-label={`Top ${data.length} energy producers in ${data[0].year}`}
                        >
                            <g
                                transform={`translate(${margin.left}, ${margin.top})`}
                            >

                                {/* Grid lines */}
                                {ticks.map((tick) => (
                                    <g key={tick}>
                                        <line
                                            x1={xScale(tick)}
                                            x2={xScale(tick)}
                                            y1={0}
                                            y2={innerHeight}
                                            className="grid-line"
                                        />

                                        <text
                                            x={xScale(tick)}
                                            y={innerHeight + 20}
                                            textAnchor="middle"
                                            className="axis-label"
                                        >
                                            {d3.format("~s")(tick)}
                                        </text>
                                    </g>
                                ))}

                                {/* Country labels */}
                                {data.map((item) => (
                                    <text
                                        key={item.country}
                                        x={-12}
                                        y={
                                            yScale(item.country) +
                                            yScale.bandwidth() / 2
                                        }
                                        textAnchor="end"
                                        dominantBaseline="middle"
                                        className="bar-country-label"
                                    >
                                        {item.country}
                                    </text>
                                ))}

                                {/* Bars */}
                                {data.map((item, index) => {
                                    const barY = yScale(item.country);
                                    const barWidth = xScale(item.value);

                                    const isActive =
                                        activeItem?.item.country ===
                                        item.country;

                                    return (
                                        <g
                                            key={item.country}

                                            onPointerEnter={
                                                showTooltip
                                                    ? (event) =>
                                                        showTooltipHandler(
                                                            item,
                                                            event.clientX,
                                                            event.clientY
                                                        )
                                                    : undefined
                                            }

                                            onPointerMove={
                                                showTooltip
                                                    ? (event) =>
                                                        showTooltipHandler(
                                                            item,
                                                            event.clientX,
                                                            event.clientY
                                                        )
                                                    : undefined
                                            }

                                            onPointerLeave={() =>
                                                setActiveItem(null)
                                            }

                                            onFocus={
                                                showTooltip
                                                    ? (event) => {
                                                        const rect =
                                                            event.currentTarget.getBoundingClientRect();

                                                        showTooltipHandler(
                                                            item,
                                                            rect.right,
                                                            rect.top
                                                        );
                                                    }
                                                    : undefined
                                            }

                                            onBlur={() =>
                                                setActiveItem(null)
                                            }

                                            tabIndex={0}
                                            role="button"
                                            aria-label={`${item.country}: ${formatValue(item.value)}`}
                                            style={{ cursor: "default" }}
                                        >
                                            <rect
                                                x={0}
                                                y={barY}
                                                width={barWidth}
                                                height={yScale.bandwidth()}
                                                rx={4}
                                                className={
                                                    index === 0
                                                        ? "producer-bar producer-bar-first"
                                                        : "producer-bar"
                                                }
                                                opacity={
                                                    showTooltip &&
                                                        activeItem &&
                                                        !isActive
                                                        ? 0.45
                                                        : 1
                                                }
                                            />

                                            <text
                                                x={barWidth + 8}
                                                y={
                                                    barY +
                                                    yScale.bandwidth() / 2
                                                }
                                                dominantBaseline="middle"
                                                className="bar-value-label"
                                            >
                                                {formatValue(item.value)}
                                            </text>
                                        </g>
                                    );
                                })}
                            </g>
                        </svg>

                        {/* Tooltip */}
                        {showTooltip && activeItem &&
                            createPortal(
                                <div
                                    className="producer-tooltip"
                                    role="status"
                                    style={{
                                        left: activeItem.x,
                                        top: activeItem.y,
                                    }}
                                >
                                    {renderTooltip
                                        ? renderTooltip(activeItem.item)
                                        : (
                                            <>
                                                <strong>
                                                    {activeItem.item.country}
                                                </strong>

                                                <span>
                                                    {formatValue(
                                                        activeItem.item.value
                                                    )}
                                                </span>
                                            </>
                                        )}
                                </div>,
                                document.body
                            )}
                    </>
                );
            }}
        </ChartWrapper>
    );
}
