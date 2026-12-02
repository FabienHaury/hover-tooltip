import useDimensions from "../../hooks/useDimensions";

export default function ChartWrapper({
    children,
    height = 360,
    minHeight = 260,
}) {
    const { width, height: measuredHeight, containerRef } =
        useDimensions();

    return (
        <div
            ref={containerRef}
            className="chart-wrapper"
            style={{
                height: `max(${height}px, 100%)`,
                minHeight,
            }}
        >
            {width > 0 && measuredHeight > 0
                ? children({ width, height: measuredHeight })
                : null}
        </div>
    );
}