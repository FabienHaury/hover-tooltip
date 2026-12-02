import * as d3 from "d3";

export const formatNumber = d3.format(",.0f");
export const formatDecimal = d3.format(",.1f");

export const formatEnergy = (value) => {
    if (value >= 1000) {
        return `${d3.format(".2s")(value)}`;
    }

    return formatNumber(value);
};

export const formatYear = (value) => String(value);