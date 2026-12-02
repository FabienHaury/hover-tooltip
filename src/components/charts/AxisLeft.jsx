export default function AxisLeft({
    scale,
    boundsWidth,
    tickCount = 5,
    format = (value) => value,
}) {
    const ticks = scale.ticks(tickCount);

    return (
        <g>
            <line
                x1={0}
                x2={0}
                y1={0}
                y2={scale.range()[0]}
                className="axis-line"
            />

            {ticks.map((tick) => (
                <g key={tick} transform={`translate(0, ${scale(tick)})`}>
                    <line x2={boundsWidth} className="grid-line" />

                    <text
                        x={-12}
                        dy="0.32em"
                        textAnchor="end"
                        className="axis-label"
                    >
                        {format(tick)}
                    </text>
                </g>
            ))}
        </g>
    );
}