
import { TrendingDown, TrendingUp, Minus, Info } from "lucide-react";

export default function StatCard({
    label,
    value,
    unit,
    change,
    color = "blue",
    style,
    tooltip,
}) {
    const positive = change > 0;
    const negative = change < 0;

    const Icon = positive
        ? TrendingUp
        : negative
            ? TrendingDown
            : Minus;

    return (
        <div className={`stat-card stat-${color}`} style={style}>
            <span className="stat-label">
                {label}

                {tooltip && (
                    <span className="stat-tooltip-wrapper">
                        <Info
                            size={13}
                            className="stat-info-icon"
                            tabIndex={0}
                        />

                        <span className="stat-tooltip">
                            {tooltip}
                        </span>
                    </span>
                )}
            </span>

            <div className="stat-value">
                {value}
                <span>{unit}</span>
            </div>

            {change !== null && change !== undefined && (
                <div className={`stat-change ${negative ? "negative" : "positive"}`}>
                    <Icon size={15} />
                    {positive ? "+" : negative ? "−" : ""}
                    {Math.abs(change).toFixed(1)}% vs previous year
                </div>
            )}
        </div>
    );
}
