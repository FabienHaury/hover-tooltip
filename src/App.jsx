
import { useMemo } from "react";
import { Zap } from "lucide-react";

import Navigation from "./components/Navigation";

import Introduction from "./sections/Introduction";
import BigPicture from "./sections/BigPicture";
import FossilEnergy from "./sections/FossilEnergy";
import NuclearEnergy from "./sections/NuclearEnergy";
import RenewableEnergy from "./sections/RenewableEnergy";
import WorldMap from "./sections/WorldMap";

import rawData from "./data/energy";
import { getWorldData } from "./utils/energyData";

export default function App() {
  const worldData = useMemo(
    () => getWorldData(rawData),
    []
  );

  return (
    <>
      <Navigation />

      <main>
        <div className="dashboard-container">
          {worldData.length > 0 ? (
            <>
              <Introduction data={worldData} />

              <div className="section-divider" />

              <BigPicture
                data={worldData}
                countryData={rawData}
              />

              <div className="section-divider" />

              <FossilEnergy data={worldData} />

              <div className="section-divider" />

              <NuclearEnergy
                data={worldData}
                countryData={rawData}
              />

              <div className="section-divider" />

              <RenewableEnergy data={worldData} />

              <div className="section-divider" />

              <WorldMap countryData={rawData} />
            </>
          ) : (
            <div className="empty-state">
              No global energy data available.
              Check your dataset and its country field.
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <div className="footer-brand">
          <Zap size={19} />
          ENERGY TODAY
        </div>

        <p>
          Exploring the past, understanding the present,
          imagining the future.
        </p>

        <span>
          Fabien Haury 2026 for{" "}
          <a
            href="https://www.react-graph-gallery.com/react-d3-dataviz-course"
            target="_blank"
            rel="noopener noreferrer"
          >
            react-d3-dataviz-course
          </a>
        </span>
      </footer>

      <button
        className="back-to-top"
        onClick={() =>
          window.scrollTo({ top: 0, behavior: "smooth" })
        }
        aria-label="Back to top"
      >
        ↑
      </button>
    </>
  );
}
