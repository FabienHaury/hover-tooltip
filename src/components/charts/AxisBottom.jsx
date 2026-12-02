export default function AxisBottom({
    scale,
    boundsHeight,
    tickCount = 6,
    format = (value) => value,
}) {
    const ticks = scale.ticks(tickCount);

    return (
        <g transform={`translate(0, ${boundsHeight})`}>
            <line
                x1={0}
                x2={scale.range()[1]}
                y1={0}
                y2={0}
                className="axis-line"
            />

            {ticks.map((tick) => (
                <g key={tick} transform={`translate(${scale(tick)}, 0)`}>
                    <line y2={6} className="axis-tick" />

                    <text
                        y={22}
                        textAnchor="middle"
                        className="axis-label"
                    >
                        {format(tick)}
                    </text>
                </g>
            ))}
        </g>
    );
}