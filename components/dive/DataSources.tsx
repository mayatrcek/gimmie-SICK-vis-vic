"use client";
// Where every number on this page comes from, one line each. Still server-rendered
// (a client component SSRs too): the rest of /forecast is client-only, so this is
// what a crawler reads. "use client" is only for the scroll on open.
// Keep it honest and keep it short: if a feed changes, change it here too.
// Only what this page reads. Chlorophyll, satellite imagery, the wave buoy and
// CoastKit contours belong to /live/* and /geo/depth, and are listed there.
const SOURCES: [string, string, string?][] = [
  ["Swell height", "Open-Meteo Marine", "https://open-meteo.com/en/docs/marine-weather-api"],
  ["Swell period", "Open-Meteo Marine", "https://open-meteo.com/en/docs/marine-weather-api"],
  ["Swell direction", "Open-Meteo Marine", "https://open-meteo.com/en/docs/marine-weather-api"],
  ["Wind speed", "Open-Meteo Forecast", "https://open-meteo.com/en/docs"],
  ["Wind direction", "Open-Meteo Forecast", "https://open-meteo.com/en/docs"],
  ["Rainfall", "Open-Meteo Forecast", "https://open-meteo.com/en/docs"],
  ["Water temperature", "NOAA ACSPO", "https://coastwatch.noaa.gov/erddap/"],
  ["Tides", "Bureau of Meteorology sea level gauges", "http://www.bom.gov.au/oceanography/projects/abslmp/data/"],
  ["Tides, Port Phillip", "CSIRO Williamstown gauge", "https://data.csiro.au/collection/csiro:55471"],
  ["Tides, sites with no gauge", "Open-Meteo", "https://open-meteo.com/en/docs/marine-weather-api"],
  ["Map", "Esri", "https://www.esri.com/"],
  ["Seabed shading", "Mapzen ETOPO1", "https://registry.opendata.aws/terrain-tiles/"],
];

// The list sits at the foot of the page, so opening it rolls it out below the
// fold. Scroll the page with the roll: every frame, pin the card's growing
// bottom edge to the bottom of the screen, so the scroll rides the roll's own
// easing. A single smooth scroll can't: the page is still short while the roll
// runs, and the browser clamps a scroll to the height the page has right then.
// It stops before the tab would go up under the sticky tab bar.
function follow(d: HTMLDetailsElement) {
  const tabh = parseFloat(getComputedStyle(d).getPropertyValue("--tabh")) || 0;
  // ponytail: runs a little past the .3s roll in overworld.css; stretch it if the roll gets longer
  const end = performance.now() + 450;
  const step = () => {
    const r = d.getBoundingClientRect();
    const by = Math.min(r.bottom + 16 - innerHeight, r.top - tabh - 12);
    if (by > 0) scrollBy({ top: by, behavior: "instant" });
    if (d.open && performance.now() < end) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function onToggle(e: React.SyntheticEvent<HTMLDetailsElement>) {
  if (e.currentTarget.open) follow(e.currentTarget);
}

export default function DataSources() {
  return (
    // Native <details>: the list stays in the server HTML for crawlers, and a
    // #sources link or find-in-page opens it on its own.
    <details className="srcs-dd" id="sources" onToggle={onToggle}>
      <summary className="srcs-tab">
        <h2>Where the data comes from</h2>
        <span className="srcs-arrow" aria-hidden="true" />
      </summary>
      <div className="panel">
        <div className="panel-bd">
          <p className="srcs-rating">
            1&ndash;10 rating: subjective to the reader. Below 5 is not recommended. Above 7 implies
            comfortable dive conditions.
          </p>
          <dl className="srcs">
            {SOURCES.map(([what, source, href]) => (
              <div key={what}>
                <dt>{what}:</dt>
                <dd>
                  {href ? (
                    <a href={href} target="_blank" rel="noopener">
                      {source}
                    </a>
                  ) : (
                    source
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <p className="srcs-note">
            For planning only. Check official forecasts and tides before you get in the water.
          </p>
        </div>
      </div>
    </details>
  );
}
