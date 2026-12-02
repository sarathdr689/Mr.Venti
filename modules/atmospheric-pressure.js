const seaLevelPascals = 101325;
const seaLevelMillimetres = 760;
const summitAltitude = 4500;
const approximateMassPerSquareMetre = 10330;
const formatInteger = new Intl.NumberFormat("en");
const formatPartial = new Intl.NumberFormat("en", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const footprints = [1, 2, 5, 10];

const atmosphericPressureStyles = `
  .atmosphere-detail > * { width: min(100%, 1050px); }
  .atmosphere-detail header { gap: 5px 14px; }
  .atmosphere-detail .atmosphere-context { color: #9ee9f9; font-size: .82rem; font-weight: 700; }
  .atmosphere-split { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 14px; }
  .atmosphere-figure { display: grid; gap: 10px; margin: 0; padding: 12px; border-radius: 20px; background: #0d2a40e9; border: 1px solid #8ac9e26b; }
  .atmosphere-figure figcaption { color: #caeafb; font-size: .85rem; text-align: center; }
  .column-animation { display: block; width: 100%; height: clamp(242px, 46vh, 410px); }
  .atmosphere-values { display: grid; align-content: start; gap: 12px; padding: clamp(12px, 2vw, 20px); border: 1px solid #89c6df78; border-radius: 20px; background: #0b273bec; }
  .atmosphere-values h4, .atmosphere-values dl, .atmosphere-values dd { margin: 0; }
  .area-presets { display: flex; flex-wrap: wrap; gap: 6px; }
  .area-presets button { min-height: 36px; }
  .area-presets button[aria-pressed="true"] { background: #facc15; color: #172531; border-color: #fff39d; }
  .atmosphere-stats { display: grid; gap: 6px; }
  .atmosphere-stats div { display: grid; gap: 3px; padding: 8px 11px; border-radius: 10px; background: #143c52; }
  .atmosphere-stats dt { color: #c5e7f6; font-size: .85rem; }
  .atmosphere-stats dd { font-weight: 850; font-size: clamp(1.1rem, 3vw, 1.7rem); font-variant-numeric: tabular-nums; }
  .atmosphere-stats .unchanged-pressure { border: 1px solid #facc15a8; }
  .unchanged-pressure dd, .atmosphere-formula { color: #fde047; }
  .atmosphere-formula { font-weight: 750; font-variant-numeric: tabular-nums; }
  .atmosphere-table { width: 100%; margin-top: 8px; border-collapse: collapse; text-align: left; font-size: .82rem; }
  .atmosphere-table th, .atmosphere-table td { padding: 5px; border-bottom: 1px solid #739daf63; }
  .earth-stage { position: relative; display: grid; place-items: center; min-height: clamp(275px, 47vh, 440px); overflow: hidden; isolation: isolate;
    border-radius: 14px; background: radial-gradient(ellipse at 50% 55%, #163a5a, #071728 74%); }
  .earth-stage::before { content: ""; position: absolute; inset: 0; background:
    radial-gradient(circle at 10% 22%, #a1e9ff 1px, transparent 2px) 0 0 / 89px 73px,
    radial-gradient(circle at 42% 68%, #a1e9ff8a 1px, transparent 2px) 0 0 / 113px 94px; opacity: .64; }
  .earth-globe { --globe-size: clamp(154px, 28vh, 250px); position: relative; width: var(--globe-size); aspect-ratio: 1;
    border-radius: 50%; isolation: isolate; background: radial-gradient(circle at 33% 29%, #70dffc, #2e85b4 44%, #163968 73%, #091d37);
    box-shadow: inset 0 0 0 2px #d0f8ff9c, 0 0 46px #4be4ff57; }
  .earth-land { position: absolute; inset: 0; border-radius: 50%; overflow: hidden; }
  .earth-land i { position: absolute; background: linear-gradient(145deg, #b7e2a0, #58a982 53%, #237268); filter: drop-shadow(0 3px 3px #081629b0); }
  .earth-land i:nth-child(1) { inset: 13% 43% 43% 5%; clip-path: polygon(2% 31%, 16% 13%, 44% 8%, 68% 0, 94% 4%, 86% 22%, 98% 34%, 75% 45%, 70% 62%, 53% 56%, 44% 74%, 35% 93%, 24% 74%, 17% 52%, 5% 48%); }
  .earth-land i:nth-child(2) { inset: 51% 45% 7% 32%; clip-path: polygon(0 0, 48% 6%, 71% 13%, 99% 29%, 77% 52%, 56% 66%, 44% 93%, 35% 100%, 25% 72%, 18% 46%, 10% 29%); }
  .earth-land i:nth-child(3) { inset: 17% 1% 24% 54%; clip-path: polygon(9% 25%, 28% 13%, 33% 4%, 55% 15%, 76% 12%, 96% 28%, 100% 45%, 80% 54%, 69% 45%, 57% 56%, 51% 74%, 39% 95%, 25% 85%, 22% 63%, 6% 51%, 2% 39%); }
  .earth-globe::after { content: ""; position: absolute; inset: 0; border-radius: 50%;
    background: repeating-linear-gradient(0deg, transparent 0 13%, #d8faff28 13.3% 13.8%),
      linear-gradient(115deg, #d2f9ff44 0%, transparent 36%, #02163066 85%); }
  .atmosphere-shell { position: absolute; inset: -12%; border: 1px solid #72e7ff; border-radius: 50%; box-shadow: 0 0 24px #80e9ff77, inset 0 0 18px #40cfff55;
    animation: atmosphere-glow 4s ease-in-out infinite alternate; }
  .atmosphere-shell::after { content: ""; position: absolute; inset: -7%; border: 1px dashed #7ed8ef7a; border-radius: 50%; }
  .earth-column { position: absolute; inset: 0; transform: rotate(var(--bearing)); }
  .earth-column i { position: absolute; left: 47%; top: -17%; width: 6%; height: 20%; border: 1px solid #d0f9ff; border-radius: 3px;
    background: linear-gradient(transparent, var(--column-fill, #65d6f5b8)); }
  .earth-column:first-of-type i { --column-fill: #facc15; border-color: #fde047; }
  @keyframes atmosphere-glow { from { opacity: .68; } to { opacity: 1; transform: scale(1.028); } }
  .earth-total { display: grid; gap: 2px; padding: 10px; border-left: 3px solid #facc15; background: #123d53; border-radius: 5px 12px 12px 5px; }
  .earth-total strong { font-size: clamp(1.55rem, 4vw, 2.5rem); color: #fde047; }
  .dalton-chamber { position: relative; isolation: isolate; min-height: clamp(202px, 35vh, 307px); overflow: hidden; border-radius: 16px; border: 1px solid #97d9eea8;
    background: radial-gradient(ellipse at 50% 110%, #195471, #0a2337 68%); }
  .dalton-cloud {
    position: absolute; inset: 50% auto auto 50%; translate: -50% -50%; width: 100%; height: 100%;
    transition: width .55s ease, height .55s ease;
  }
  .dalton-dot { position: absolute; left: var(--x); top: var(--y); width: 9px; height: 9px; border-radius: 50%;
    background: var(--gas); box-shadow: 0 0 10px var(--gas); animation: air-mixture var(--speed) var(--delay) ease-in-out infinite alternate;
    transition: left .6s ease, top .6s ease, opacity .25s; }
  @keyframes air-mixture { to { transform: translate(var(--dx), var(--dy)); } }
  .dalton-disc { position: absolute; inset: 0; border-radius: 50%; opacity: 0; scale: .72; border: 1px solid #d5f6ffba;
    background: var(--gas-pie); box-shadow: inset 0 0 32px #0a243c59, 0 0 32px #6fdfff45; transition: opacity .45s, scale .55s ease; }
  .dalton-chamber[data-view="pie"] .dalton-cloud { width: min(63%, 238px, calc(100% - 24px)); height: auto; aspect-ratio: 1; }
  .dalton-chamber[data-view="pie"] .dalton-disc { opacity: .8; scale: 1; }
  .dalton-chamber[data-view="pie"] .dalton-dot {
    left: var(--pie-x); top: var(--pie-y); width: 7px; height: 7px; --dx: 2px; --dy: -3px;
    outline: 1px solid #e7faffd0; box-shadow: 0 0 5px #122b3d; }
  .dalton-figure .dalton-caption { display: grid; gap: 7px; }
  .dalton-view-controls { display: flex; justify-content: flex-end; }
  .dalton-view-controls button[aria-pressed="true"] { background: #facc15; color: #182531; }
  .dalton-pie-labels { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; padding: 0; margin: 0; list-style: none; }
  .dalton-pie-labels li { display: flex; align-items: center; gap: 5px; padding: 3px 6px; background: #143c52; border-radius: 5px; }
  .dalton-pie-labels i { width: 9px; height: 9px; border-radius: 50%; background: var(--gas); }
  #dalton-mixture[data-focus] .dalton-dot { opacity: .16; }
  #dalton-mixture[data-focus="0"] [data-gas="0"], #dalton-mixture[data-focus="1"] [data-gas="1"],
  #dalton-mixture[data-focus="2"] [data-gas="2"], #dalton-mixture[data-focus="3"] [data-gas="3"] { opacity: 1; }
  .dalton-segments { display: flex; width: 100%; height: 14px; overflow: hidden; border-radius: 12px; background: #123d53; }
  .dalton-segments i { flex: var(--share) 1 0; background: var(--gas); }
  .dalton-gases { display: grid; gap: 6px; }
  .dalton-gases button { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 8px; text-align: left; border-left: 4px solid var(--gas); }
  .dalton-gases button[aria-pressed="true"] { background: #245676; box-shadow: inset 0 0 0 1px var(--gas); }
  .dalton-gases button span { color: #cdf0ff; font-size: .82rem; }
  .dalton-gases button strong { white-space: nowrap; font-variant-numeric: tabular-nums; }
  .dalton-law {
    display: flex; flex-wrap: wrap; align-items: baseline; gap: 5px 13px; padding: 10px 13px;
    background: #102f44; border-left: 3px solid #facc15; border-radius: 6px;
  }
  .dalton-law b { color: #fde047; white-space: nowrap; }
  .dalton-formula { min-height: 43px; }
  @media (max-height: 760px) and (min-width: 721px) {
    #air-column-lesson { gap: 10px; padding-top: 24px; }
    #air-column-lesson .column-animation { height: clamp(210px, 41vh, 315px); }
    #air-column-lesson .atmosphere-values { gap: 8px; padding: 14px; }
    #air-column-lesson .atmosphere-stats div { padding-block: 6px; }
    #air-column-lesson .atmosphere-stats dd { line-height: 1.15; }
  }
  @media (max-width: 720px) {
    .atmosphere-split { grid-template-columns: 1fr; gap: 10px; }
    .column-animation { height: 245px; }
    .earth-stage { min-height: 245px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .atmosphere-shell, .dalton-dot { animation: none; }
    .dalton-dot, .dalton-cloud, .dalton-disc { transition: none; }
  }
`;

export function atmospherePressureMarkup(gases) {
  const gasColors = gases.map(({ color, percentage }) => `--gas:${color};--share:${parseFloat(percentage)}`);
  const pie = makeGasPie(gases);
  return `<style>${atmosphericPressureStyles}</style>
    <section class="mass-demo atmosphere-detail" id="air-column-lesson" aria-labelledby="air-column-title" hidden>
      <header><h3 id="air-column-title" tabindex="-1">How much air is above us?</h3><span class="atmosphere-context">Standard sea level</span></header>
      <p>Imagine a column of air rising from your patch of ground to the upper atmosphere. Gravity pulls the air down, producing pressure at the surface.</p>
      <div class="atmosphere-split">
        <figure class="atmosphere-figure">
          <canvas class="column-animation" id="air-column-canvas" aria-hidden="true"></canvas>
          <figcaption>Each square on the base is 1 m². Widen the patch to include more columns.</figcaption>
        </figure>
        <div class="atmosphere-values">
          <label class="volume-control" for="column-area">Surface area <output id="column-area-value" for="column-area">1 m²</output>
            <input id="column-area" type="range" min="1" max="10" step="1" value="1" aria-label="Surface area in square metres">
          </label>
          <div class="area-presets" role="group" aria-label="Area examples">
            ${footprints.map(area => `<button type="button" data-column-area="${area}" aria-pressed="${area === 1}">${area} m²</button>`).join("")}
          </div>
          <dl class="atmosphere-stats" aria-live="polite" aria-atomic="true">
            <div><dt>Approximate mass of air above the patch</dt><dd id="column-mass">10,330 kg</dd></div>
            <div><dt>Downward gravitational force</dt><dd id="column-force">101,325 N</dd></div>
            <div class="unchanged-pressure"><dt>Total atmospheric pressure</dt><dd>760 mmHg</dd></div>
          </dl>
          <div class="atmosphere-formula">Pressure = force ÷ area<br><output id="column-formula"></output></div>
        </div>
      </div>
      <p>The air above 1 m² has a mass of over ten tonnes. Widening the patch increases force and area by the same proportion, so pressure stays at 760 mmHg. The unit mmHg already expresses pressure, with the area division included.</p>
      <details class="air-mass-reference"><summary>Compare the area examples</summary>
        <table class="atmosphere-table"><thead><tr><th scope="col">Area</th><th scope="col">Air mass (approx.)</th><th scope="col">Force</th><th scope="col">Pressure</th></tr></thead><tbody>
        ${footprints.map(area => `<tr><th scope="row">${area} m²</th><td>${formatInteger.format(area * approximateMassPerSquareMetre)} kg</td><td>${formatInteger.format(area * seaLevelPascals)} N</td><td>760 mmHg</td></tr>`).join("")}
        </tbody></table>
      </details>
      <nav class="lesson-navigation" aria-label="Air column navigation"><button id="column-previous" type="button">← Previous</button><button class="mass-primary" id="column-next" type="button">Next →</button></nav>
    </section>
    <section class="mass-demo atmosphere-detail" id="whole-atmosphere-lesson" aria-labelledby="whole-atmosphere-title" hidden>
      <header><h3 id="whole-atmosphere-title" tabindex="-1">What about the entire atmosphere?</h3></header>
      <div class="atmosphere-split">
        <figure class="atmosphere-figure">
          <div class="earth-stage" role="img" aria-label="Earth surrounded by a glowing atmosphere, with separate air columns around its surface">
            <div class="earth-globe" aria-hidden="true"><div class="earth-land"><i></i><i></i><i></i></div><div class="atmosphere-shell"></div>
              ${[-29, 47, 121, 199, 255].map(angle => `<span class="earth-column" style="--bearing:${angle}deg"><i></i></span>`).join("")}
            </div>
          </div>
          <figcaption>Air covers the whole planet. Each column presses on its own patch.</figcaption>
        </figure>
        <div class="atmosphere-values">
          <div class="earth-total"><span>Estimated mass of Earth’s atmosphere</span><strong>5.15 × 10¹⁸ kg</strong></div>
          <h4>What happens when you combine patches?</h4>
          <p>Add the forces. Add the areas. Divide the combined force by the combined area.</p>
          <p>Mass and force are extensive: they grow with the amount of air you count. Pressure is intensive: it measures force per unit area.</p>
          <p>Actual atmospheric pressure varies with altitude and weather.</p>
        </div>
      </div>
      <nav class="lesson-navigation" aria-label="Whole atmosphere navigation"><button id="whole-atmosphere-previous" type="button">← Previous</button><button class="mass-primary" id="whole-atmosphere-next" type="button">Next →</button></nav>
    </section>
    <section class="mass-demo atmosphere-detail" id="dalton-lesson" aria-labelledby="dalton-title" hidden>
      <header><h3 id="dalton-title" tabindex="-1">Who contributes to the 760 mmHg?</h3><span class="atmosphere-context">Approximate dry air at standard sea level</span></header>
      <div class="atmosphere-split">
        <figure class="atmosphere-figure dalton-figure">
          <div class="dalton-view-controls"><button type="button" id="dalton-pie-toggle" aria-pressed="false">Pie chart</button></div>
          <div class="dalton-chamber" id="dalton-mixture" role="img" aria-label="Colored air molecules moving together in a chamber">
            <div class="dalton-cloud" style="--gas-pie:${pie.gradient}">
              <div class="dalton-disc" aria-hidden="true"></div>
              ${pie.dots.map(({ group, x, y }, i) => `<i class="dalton-dot" data-gas="${group}" aria-hidden="true" style="${gasColors[group]};--x:${7 + (i * 37) % 85}%;--y:${9 + (i * 53) % 78}%;--dx:${(i * 13) % 57 - 28}px;--dy:${(i * 21) % 53 - 26}px;--speed:${(1 + (i % 8) / 5) / 2}s;--delay:-${i * 71}ms;--pie-x:${x}%;--pie-y:${y}%"></i>`).join("")}
            </div>
          </div>
          <div class="dalton-segments" aria-hidden="true">${gasColors.map(color => `<i style="${color}"></i>`).join("")}</div>
          <figcaption class="dalton-caption">
            <ul class="dalton-pie-labels" id="dalton-pie-labels" role="list" hidden>${gases.map(({ symbol, percentage, color }) => `<li><i style="--gas:${color}" aria-hidden="true"></i>${symbol} ${percentage}</li>`).join("")}</ul>
            <span id="dalton-caption-text">The moving dots represent a mixture. The bar shows each gas’s share of the total pressure.</span>
          </figcaption>
        </figure>
        <div class="atmosphere-values">
          <h4>Tap a gas to see its contribution</h4>
          <div class="dalton-gases" role="group" aria-label="Gases in dry air">
            ${gases.map(({ name, symbol, percentage }, i) => `<button type="button" data-select-gas="${i}" aria-pressed="false" style="${gasColors[i]}">
              <span>${symbol} · ${name} · ${percentage}</span><strong>${formatPartial.format(parseFloat(percentage) / 100 * seaLevelMillimetres)} mmHg</strong>
            </button>`).join("")}
          </div>
          <dl class="atmosphere-stats"><div class="unchanged-pressure"><dt>Total pressure</dt><dd>760 mmHg</dd></div></dl>
          <div class="atmosphere-formula dalton-formula" id="dalton-formula" aria-live="polite">Partial pressure = fraction of the gas × total pressure</div>
        </div>
      </div>
      <aside class="dalton-law" aria-label="Dalton’s law">
        <strong>Dalton’s law · The partial pressures add up to the total.</strong>
        <span>P<sub>total</sub> = P<sub>N₂</sub> + P<sub>O₂</sub> + P<sub>Ar</sub> + P<sub>CO₂</sub></span>
        <span>${gases.map(({ percentage }) => formatPartial.format(parseFloat(percentage) / 100 * seaLevelMillimetres)).join(" + ")} = <b>760 mmHg</b></span>
      </aside>
      <nav class="lesson-navigation" aria-label="Dalton navigation"><button id="dalton-previous" type="button">← Previous</button><button class="mass-primary" id="dalton-next" type="button">Next →</button></nav>
    </section>
    ${altitudeMarkup()}
    ${pressureReferenceMarkup()}`;
}

function makeGasPie(gases) {
  let start = 0;
  const ranges = [];
  const dots = gases.flatMap(({ percentage, color }, group) => {
    const share = parseFloat(percentage);
    ranges.push(`${color} ${start}% ${start + share}%`);
    const count = [31, 10, 4, 3][group];
    const points = Array.from({ length: count }, (_, index) => {
      const fraction = (index + .5) / count;
      const angle = (start + share * fraction) * Math.PI / 50 - Math.PI / 2;
      const radius = 18 + ((index * 13 + group * 5) % 23);
      return { group, x: 50 + radius * Math.cos(angle), y: 50 + radius * Math.sin(angle) };
    });
    start += share;
    return points;
  });
  return { gradient: `conic-gradient(${ranges.join(",")})`, dots };
}

function paintColumn(context, width, height, area, time) {
  context.clearRect(0, 0, width, height);
  const side = Math.min(53, width / 7.7);
  const colCount = Math.min(area, 5);
  const rowCount = Math.ceil(area / 5);
  const top = height * .16;
  const startX = (width - colCount * side + rowCount * side * .62) / 2;
  const startY = height * .78 - colCount * side * .09;
  const polygon = (vertices, fill, stroke) => {
    context.beginPath();
    context.moveTo(...vertices[0]);
    vertices.slice(1).forEach(point => context.lineTo(...point));
    context.closePath();
    context.fillStyle = fill;
    context.strokeStyle = stroke;
    context.fill();
    context.stroke();
  };

  const background = context.createLinearGradient(0, 0, 0, height);
  background.addColorStop(0, "#061a2d");
  background.addColorStop(.71, "#164c6a");
  background.addColorStop(1, "#113b4a");
  context.fillStyle = background;
  context.fillRect(0, 0, width, height);
  for (let i = 0; i < 28; i++) {
    context.fillStyle = i % 3 ? "#8cdcf83b" : "#bceeff7f";
    context.fillRect((i * 97 + 11) % width, 9 + (i * 19) % (height * .55), 2, 2);
  }

  const airGlow = context.createLinearGradient(0, top, 0, height * .85);
  airGlow.addColorStop(0, "#61dfff14");
  airGlow.addColorStop(1, "#23c6f554");

  for (let i = 0; i < area; i++) {
    const column = i % 5;
    const row = Math.floor(i / 5);
    const x = startX + (column - row * .62) * side;
    const y = startY + (column * .18 + row * .39) * side;
    const rise = y - top;
    const base = [[x, y], [x + side, y + side * .18], [x + side * .38, y + side * .57], [x - side * .62, y + side * .39]];
    const upper = base.map(([px, py]) => [px, py - rise]);
    context.lineWidth = 1;
    polygon([upper[3], upper[2], base[2], base[3]], airGlow, "#53c6eb99");
    polygon([upper[2], upper[1], base[1], base[2]], "#55d7ff21", "#53c6eb80");
    polygon(upper, "#8bdfff21", "#8bdfffb3");
    polygon(base, "#e7ae29b8", "#ffdc71");

    for (let particle = 0; particle < 12; particle++) {
      const phase = (particle * .613 + i * .37) % 1;
      const wobble = time * 2 + particle * 1.3 + i;
      const px = x + side * (.05 + .65 * ((particle * .437 + i * .27) % 1)) + 2 * Math.sin(wobble);
      const py = y - 8 - phase * phase * (rise - 17) + 3 * Math.cos(wobble);
      context.fillStyle = particle % 3 ? "#76e8ffbf" : "#e6fcff";
      context.beginPath();
      context.arc(px, py, particle % 4 ? 1.6 : 2.3, 0, Math.PI * 2);
      context.fill();
    }
    const arrowX = x + side * .14;
    const arrowY = y - 12 - 5 * (Math.sin(time * 4) + 1);
    context.strokeStyle = "#ffe37a";
    context.lineWidth = 1.7;
    context.beginPath();
    context.moveTo(arrowX, arrowY - 18);
    context.lineTo(arrowX, arrowY);
    context.lineTo(arrowX - 4, arrowY - 5);
    context.moveTo(arrowX, arrowY);
    context.lineTo(arrowX + 4, arrowY - 5);
    context.stroke();
  }

  context.font = "600 12px system-ui, sans-serif";
  context.fillStyle = "#b7eaff";
  context.textBaseline = "top";
  context.fillText("UPPER ATMOSPHERE", 14, 12);
  context.fillStyle = "#ffe487";
  context.fillText("SEA LEVEL", 14, height - 25);
}

export function setupAtmospherePressure(root, gases, backToMercury) {
  const node = id => root.getElementById(id);
  const column = node("air-column-lesson");
  const whole = node("whole-atmosphere-lesson");
  const dalton = node("dalton-lesson");
  const meters = node("pressure-meter-lesson");
  const mountain = node("altitude-lesson");
  const lungs = node("lung-pressure-lesson");
  const canvas = node("air-column-canvas");
  const context = canvas.getContext("2d");
  const slider = node("column-area");
  const areaValue = node("column-area-value");
  const mass = node("column-mass");
  const force = node("column-force");
  const formula = node("column-formula");
  const presets = [...column.querySelectorAll("[data-column-area]")];
  const gasButtons = [...dalton.querySelectorAll("[data-select-gas]")];
  const mixture = node("dalton-mixture");
  const partialFormula = node("dalton-formula");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let frame;
  let size = { width: 0, height: 0 };

  function draw(time = 0) {
    if (!context || !size.width || !size.height) return;
    paintColumn(context, size.width, size.height, slider.valueAsNumber, time / 1000);
  }

  const resize = new ResizeObserver(() => {
    if (column.hidden || !context) return;
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    size = { width, height };
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  });

  function stop() {
    cancelAnimationFrame(frame);
    resize.disconnect();
  }

  function show(panel, heading) {
    stop();
    for (const screen of [column, whole, dalton, mountain, meters, lungs]) screen.hidden = screen !== panel;
    node(heading).focus({ preventScroll: true });
  }

  function showColumn() {
    show(column, "air-column-title");
    resize.observe(canvas);
    if (!motion.matches) {
      const tick = time => {
        draw(time);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
  }

  function updateArea() {
    const area = slider.valueAsNumber;
    const forceNewtons = formatInteger.format(area * seaLevelPascals);
    areaValue.textContent = `${area} m²`;
    mass.textContent = `${formatInteger.format(approximateMassPerSquareMetre * area)} kg`;
    force.textContent = `${forceNewtons} N`;
    formula.textContent = `${forceNewtons} N ÷ ${area} m² = 101,325 Pa`;
    presets.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.columnArea) === area)));
    if (motion.matches) draw();
  }

  slider.addEventListener("input", updateArea);
  for (const button of presets) {
    button.addEventListener("click", () => {
      slider.value = button.dataset.columnArea;
      updateArea();
    });
  }
  gasButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const { name, percentage } = gases[index];
      mixture.dataset.focus = index;
      gasButtons.forEach((gas, candidate) => gas.setAttribute("aria-pressed", String(candidate === index)));
      const contribution = formatPartial.format(parseFloat(percentage) / 100 * seaLevelMillimetres);
      partialFormula.textContent = `${name}: ${percentage} × 760 mmHg ≈ ${contribution} mmHg`;
    });
  });

  node("column-previous").addEventListener("click", () => {
    stop();
    column.hidden = true;
    backToMercury();
  });
  node("column-next").addEventListener("click", () => show(whole, "whole-atmosphere-title"));
  node("whole-atmosphere-previous").addEventListener("click", showColumn);
  node("whole-atmosphere-next").addEventListener("click", () => show(dalton, "dalton-title"));
  node("dalton-previous").addEventListener("click", () => show(whole, "whole-atmosphere-title"));
  const pieToggle = node("dalton-pie-toggle");
  pieToggle.addEventListener("click", () => {
    const pie = mixture.dataset.view !== "pie";
    mixture.dataset.view = pie ? "pie" : "mixture";
    pieToggle.setAttribute("aria-pressed", String(pie));
    pieToggle.textContent = pie ? "Show mixture" : "Pie chart";
    node("dalton-pie-labels").hidden = !pie;
    node("dalton-caption-text").textContent = pie
      ? "The slices show the exact shares in this model. The dots are a schematic guide."
      : "The moving dots represent a mixture. The bar shows each gas’s share of the total pressure.";
    mixture.setAttribute("aria-label", pie ? "Air molecules arranged in a labeled pie chart" : "Colored air molecules moving together in a chamber");
  });
  node("dalton-next").addEventListener("click", () => show(mountain, "altitude-title"));
  node("altitude-previous").addEventListener("click", () => show(dalton, "dalton-title"));
  node("altitude-next").addEventListener("click", () => show(meters, "pressure-meter-title"));
  node("pressure-meter-previous").addEventListener("click", () => show(mountain, "altitude-title"));
  node("pressure-meter-next").addEventListener("click", () => show(lungs, "lung-pressure-title"));
  node("lung-pressure-previous").addEventListener("click", () => show(meters, "pressure-meter-title"));
  setupAltitudeControls(node);
  setupPressureReferenceControls(node);
  updateArea();
  return { showColumn, stop };
}

const pressureReferenceStyles = `
  .meter-pair { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .pressure-meter { padding: 15px; text-align: center; border-radius: 20px; background: #0e3046ee; border: 1px solid #8bd9ed75; }
  .pressure-meter > span { color: #d1ebf8; font-weight: 700; }
  .meter-face { position: relative; isolation: isolate; width: min(100%, 245px); aspect-ratio: 1; margin: 10px auto;
    border-radius: 50%; border: 3px solid #a3e7fb; background: radial-gradient(circle at 46% 33%, #225772, #0b2438 65%);
    box-shadow: inset 0 0 25px #061a2f, 0 0 22px #51dcff38; }
  .meter-face::before { content: ""; position: absolute; inset: 9%; border-radius: 50%; opacity: .8;
    background: repeating-conic-gradient(from 240deg, #c5f4ff 0 1.5deg, transparent 1.5deg 10deg);
    mask-image: radial-gradient(transparent 64%, #000 65% 71%, transparent 72%); }
  .meter-needle { position: absolute; left: calc(50% - 2px); bottom: 50%; width: 4px; height: 35%;
    background: #facc15; border-radius: 4px; box-shadow: 0 0 12px #facc15a1; transform-origin: 50% 100%;
    transform: rotate(var(--meter-needle)); }
  .meter-face::after { content: ""; position: absolute; top: 50%; left: 50%; width: 13px; height: 13px;
    translate: -50% -50%; border-radius: 50%; background: #fde047; border: 3px solid #27465a; }
  .pressure-meter strong { display: block; font-size: clamp(1.4rem, 5vw, 2.65rem); color: #fde047; font-variant-numeric: tabular-nums; }
  .meter-reading { display: grid; gap: 3px; }
  .meter-answer { padding: 11px; border-left: 3px solid #facc15; border-radius: 6px; background: #10354be8; }
  .lungs-stage { position: relative; display: grid; place-items: center; min-height: clamp(240px, 43vh, 360px);
    overflow: hidden; border-radius: 14px; background: radial-gradient(ellipse at 50% 95%, #214e68, #081e32 77%); }
  .lungs-drawing { --lung-scale: 1; position: relative; width: min(92%, 315px); aspect-ratio: 1.22;
    background: radial-gradient(ellipse at 50% 62%, #75dafa22, transparent 68%); }
  .lung-lobe { position: absolute; top: 32%; width: 36%; height: 59%; border: 2px solid #fbc2d9;
    background: radial-gradient(ellipse at 40% 33%, #ffd1e4aa, #cc6c9dd0 60%, #702e5de6);
    box-shadow: inset 0 0 19px #ffb1d075, 0 0 22px #ed96c050; transition: transform .25s ease; }
  .lung-lobe.left { left: 11%; border-radius: 71% 34% 46% 41% / 77% 48% 45% 34%;
    transform: rotate(10deg) scale(var(--lung-scale)); }
  .lung-lobe.right { right: 11%; border-radius: 34% 71% 41% 46% / 48% 77% 34% 45%;
    transform: rotate(-10deg) scale(var(--lung-scale)); }
  .lung-airway { position: absolute; z-index: 1; top: 8%; left: 50%; translate: -50%; width: 19px; height: 43%;
    border: 2px solid #bdeafa; border-radius: 9px 9px 4px 4px; background: repeating-linear-gradient(#1b5670 0 8px, #8ad1e499 9px 10px); }
  .lung-branch { position: absolute; z-index: 1; top: 47%; left: 50%; width: 10px; height: 29%; border-radius: 8px;
    background: #9edcf0bc; transform-origin: 50% 0%; }
  .lung-branch.left { transform: rotate(41deg); }
  .lung-branch.right { transform: rotate(-41deg); }
  .lung-air-particle { position: absolute; z-index: 2; width: 6px; height: 6px; left: calc(50% - 3px); top: 5%; border-radius: 50%;
    background: #fde047; box-shadow: 0 0 8px #facc15; animation: lung-air 1s var(--delay) linear infinite; }
  [data-phase="rest"] .lung-air-particle { display: none; }
  [data-phase="expiration"] .lung-air-particle { animation-direction: reverse; }
  @keyframes lung-air { from { top: 2%; opacity: .2; } 20%, 75% { opacity: 1; } to { top: 49%; opacity: .12; } }
  .lung-phase { position: absolute; bottom: 10px; left: 10px; padding: 4px 9px; border-radius: 6px; background: #061d2de8;
    border: 1px solid #9be1f0a1; color: #fff8c2; font-size: .88rem; font-weight: 700; }
  .lung-slider-ticks { display: flex; justify-content: space-between; color: #c1e7f7; font-size: .78rem; }
  .lung-equivalent { display: block; font-size: .82rem; color: #cae6f5; font-weight: 550; }
  @media (max-width: 460px) {
    .pressure-meter { padding: 8px; }
    .meter-face { max-width: 155px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .lung-lobe { transition: none; }
    .lung-air-particle { animation: none; top: 24%; }
  }
`;

function pressureReferenceMarkup() {
  return `<style>${pressureReferenceStyles}</style>
    <section class="mass-demo atmosphere-detail" id="pressure-meter-lesson" aria-labelledby="pressure-meter-title" hidden>
      <header><h3 id="pressure-meter-title" tabindex="-1">Which pressure meter is wrong?</h3><span class="atmosphere-context">Same atmosphere · Standard sea level</span></header>
      <div class="meter-pair">
        ${[["A", "68deg", "760 mmHg"], ["B", "0deg", "0 mmHg"]].map(([letter, needle, reading]) => `
          <div class="pressure-meter"><span>Meter ${letter}</span><div class="meter-face" style="--meter-needle:${needle}" aria-hidden="true"><i class="meter-needle"></i></div>
            <div class="meter-reading"><strong>${reading}</strong><span id="meter-reference-${letter}" hidden>${letter === "A" ? "Absolute pressure · Zero is a vacuum" : "Gauge pressure · Zero is the surrounding atmosphere"}</span></div>
          </div>`).join("")}
      </div>
      <div class="mass-controls"><button id="reveal-meters" class="mass-primary" type="button" aria-controls="meter-answer" aria-expanded="false">Reveal the answer</button></div>
      <p class="meter-answer" id="meter-answer" role="status" hidden><b>Both meters are right.</b> They measure the same atmosphere from different zero points.</p>
      <nav class="lesson-navigation" aria-label="Pressure meters navigation"><button id="pressure-meter-previous" type="button">← Previous</button><button class="mass-primary" id="pressure-meter-next" type="button">Next →</button></nav>
    </section>
    <section class="mass-demo atmosphere-detail" id="lung-pressure-lesson" aria-labelledby="lung-pressure-title" hidden>
      <header><h3 id="lung-pressure-title" tabindex="-1">Control lung pressure</h3><span class="atmosphere-context">Atmosphere at standard sea level · 760 mmHg</span></header>
      <div class="atmosphere-split">
        <figure class="atmosphere-figure">
          <div class="lungs-stage" id="lung-stage" data-phase="expiration" role="img" aria-label="Schematic lungs with particles showing airflow through an open airway">
            <div class="lungs-drawing" id="lungs-drawing" aria-hidden="true">
              <i class="lung-lobe left"></i><i class="lung-lobe right"></i><i class="lung-airway"></i><i class="lung-branch left"></i><i class="lung-branch right"></i>
              ${[0, 210, 420, 630].map(delay => `<i class="lung-air-particle" style="--delay:-${delay}ms"></i>`).join("")}
            </div>
            <span class="lung-phase" id="lung-phase">↑ Air flows out</span>
          </div>
          <figcaption>Spontaneous breathing with an open airway. Lung expansion is schematic.</figcaption>
        </figure>
        <div class="atmosphere-values">
          <label class="volume-control" for="lung-gauge-control">Alveolar gauge pressure <output id="lung-slider-value" for="lung-gauge-control">+1 cmH₂O</output>
            <input id="lung-gauge-control" type="range" min="-3" max="3" step="0.1" value="1" aria-label="Alveolar gauge pressure">
          </label>
          <div class="lung-slider-ticks" aria-hidden="true"><span>−3</span><span>0</span><span>+3 cmH₂O</span></div>
          <div class="area-presets" role="group" aria-label="Breathing examples">
            <button type="button" data-lung-pressure="-1" aria-pressed="false">Inspiration</button>
            <button type="button" data-lung-pressure="0" aria-pressed="false">Rest</button>
            <button type="button" data-lung-pressure="1" aria-pressed="true">Expiration</button>
          </div>
          <dl class="atmosphere-stats" aria-live="polite" aria-atomic="true">
            <div><dt>Absolute alveolar pressure</dt><dd><span id="alveolar-absolute">760.74 mmHg</span><span class="lung-equivalent" id="alveolar-water"></span></dd></div>
            <div class="unchanged-pressure"><dt>Gauge alveolar pressure</dt><dd id="alveolar-gauge">+1 cmH₂O</dd></div>
          </dl>
          <p id="lung-explanation" aria-live="polite"></p>
        </div>
      </div>
      <nav class="lesson-navigation" aria-label="Lung pressure navigation"><button id="lung-pressure-previous" type="button">← Previous</button><button class="mass-primary" type="button" disabled>Next →</button></nav>
    </section>`;
}

function setupPressureReferenceControls(node) {
  const reveal = node("reveal-meters");
  reveal.addEventListener("click", () => {
    for (const id of ["meter-answer", "meter-reference-A", "meter-reference-B"]) node(id).hidden = false;
    reveal.setAttribute("aria-expanded", "true");
    reveal.hidden = true;
    const next = node("pressure-meter-next");
    next.focus({ preventScroll: true });
  });

  const slider = node("lung-gauge-control");
  const stage = node("lung-stage");
  const drawing = node("lungs-drawing");
  const presets = [...node("lung-pressure-lesson").querySelectorAll("[data-lung-pressure]")];
  const centimetreOfWaterInPascals = 98.0665;
  const flowByPhase = {
    inspiration: ["↓ Air flows in", "Alveolar pressure is lower than atmospheric pressure. Air flows into the lungs."],
    rest: ["No net airflow", "Alveolar pressure equals atmospheric pressure. There is no net airflow."],
    expiration: ["↑ Air flows out", "Alveolar pressure is higher than atmospheric pressure. Air flows out of the lungs."],
  };

  function updatePressure() {
    const gauge = slider.valueAsNumber;
    const absolutePa = seaLevelPascals + gauge * centimetreOfWaterInPascals;
    const absoluteMmHg = absolutePa / seaLevelPascals * seaLevelMillimetres;
    const signed = gauge < 0 ? `−${Math.abs(gauge)}` : gauge > 0 ? `+${gauge}` : "0";
    const gaugeReading = `${signed} cmH₂O`;
    const phase = gauge < 0 ? "inspiration" : gauge > 0 ? "expiration" : "rest";
    const [flow, explanation] = flowByPhase[phase];
    node("lung-slider-value").textContent = gaugeReading;
    node("alveolar-gauge").textContent = gaugeReading;
    node("alveolar-absolute").textContent = `${Number(absoluteMmHg.toFixed(2))} mmHg`;
    node("alveolar-water").textContent = `≈ ${formatInteger.format(absolutePa / centimetreOfWaterInPascals)} cmH₂O`;
    node("lung-phase").textContent = flow;
    node("lung-explanation").textContent = explanation;
    stage.dataset.phase = phase;
    drawing.style.setProperty("--lung-scale", 1 - gauge * .033);
    slider.setAttribute("aria-valuetext", gaugeReading);
    for (const button of presets) {
      button.setAttribute("aria-pressed", String(Number(button.dataset.lungPressure) === gauge));
    }
  }

  slider.addEventListener("input", updatePressure);
  for (const preset of presets) preset.addEventListener("click", () => {
    slider.value = preset.dataset.lungPressure;
    updatePressure();
  });
  updatePressure();
}

const altitudeStyles = `
  .altitude-figure { display: grid; grid-template-rows: minmax(245px, 1fr) auto; align-content: start; }
  .altitude-landscape {
    --route-x: 17%; --route-y: 77%; position: relative; isolation: isolate; height: clamp(245px, 44vh, 365px);
    overflow: hidden; border-radius: 13px; background:
      radial-gradient(circle at 26% 19%, #fff3bd 0 3.5%, #fef5c833 3.7% 9%, transparent 9.2%),
      linear-gradient(#236f9e, #75bedc 64%, #bce9f0 88%);
  }
  .altitude-landscape > div { position: absolute; inset: 0; }
  .altitude-landscape .altitude-clouds {
    background:
      radial-gradient(ellipse 11% 5.5% at 24% 39%, #e8f7ff88 90%, transparent),
      radial-gradient(ellipse 10% 6% at 34% 42%, #f1feff86 89%, transparent),
      radial-gradient(ellipse 14% 5% at 85% 24%, #e0f8ff73 90%, transparent);
    animation: altitude-cloud-drift 10s ease-in-out infinite alternate;
  }
  @keyframes altitude-cloud-drift { to { transform: translateX(7px); } }
  .altitude-ridge {
    clip-path: polygon(0 78%, 14% 54%, 24% 65%, 42% 43%, 55% 58%, 73% 37%, 100% 64%, 100% 100%, 0 100%);
    background: linear-gradient(110deg, #4a7d96, #77a9b9);
  }
  .altitude-mountain {
    clip-path: polygon(0 88%, 17% 77%, 72% 22%, 85% 49%, 100% 72%, 100% 100%, 0 100%);
    background: linear-gradient(143deg, #78b488 9%, #538f79 44%, #2c615f 72%);
  }
  .altitude-snow {
    clip-path: polygon(60% 34%, 72% 22%, 81% 40%, 74% 36%, 68% 43%, 67% 36%);
    background: #d3f4f5;
  }
  .altitude-landscape .altitude-sea {
    inset: 77% 83% 0 0; background: linear-gradient(#80d8e2, #378da4);
    border-top: 2px solid #d6f5f6;
  }
  .altitude-sea-label, .altitude-summit-label {
    position: absolute; color: #f8ffff; text-shadow: 0 1px 4px #0c3348; font-size: .78rem; font-weight: 750;
  }
  .altitude-sea-label { left: 3%; top: 83%; }
  .altitude-summit-label { top: 19%; left: 77%; }
  .altitude-air-column {
    position: absolute; left: var(--route-x); top: 7%; width: 26px; translate: -50%;
    height: calc(var(--route-y) - 7%); border-inline: 1px dashed #ecfaffde;
    background: linear-gradient(transparent, #e5f9ff70); color: #fff5ae; text-align: center;
    transition: left .2s ease-out, height .2s ease-out; pointer-events: none;
  }
  .altitude-air-column b { position: absolute; top: 42%; left: 50%; translate: -50%; text-shadow: 0 1px 4px #1c4655; }
  .altitude-pin {
    position: absolute; left: var(--route-x); top: var(--route-y); translate: -50% -50%;
    border: 2px solid #fff5b1; width: 15px; height: 15px; border-radius: 50%;
    background: #facc15; box-shadow: 0 0 0 4px #fef08a64, 0 0 18px #fde047;
    transition: left .2s ease-out, top .2s ease-out;
  }
  .altitude-figures { display: grid; gap: 8px; }
  .altitude-comparison { display: grid; gap: 5px; color: #c5e7f6; font-size: .8rem; }
  .altitude-comparison div { height: 9px; width: 100%; border-radius: 10px; background: #143d52; overflow: hidden; }
  .altitude-comparison i { height: 100%; display: block; background: #81d3ea; }
  .altitude-comparison .current { background: #facc15; width: var(--altitude-pressure-share, 100%); transition: width .2s ease-out; }
  @media (max-width: 460px) { .altitude-summit-label { font-size: .69rem; } }
  @media (prefers-reduced-motion: reduce) {
    .altitude-landscape .altitude-clouds { animation: none; }
    .altitude-air-column, .altitude-pin, .altitude-comparison .current { transition: none; }
  }
`;

function altitudeMarkup() {
  return `<style>${altitudeStyles}</style>
    <section class="mass-demo atmosphere-detail" id="altitude-lesson" aria-labelledby="altitude-title" hidden>
      <header><h3 id="altitude-title" tabindex="-1">Why does pressure fall as we climb?</h3><span class="atmosphere-context">Standard atmosphere model</span></header>
      <div class="atmosphere-split">
        <figure class="atmosphere-figure altitude-figure">
          <div class="altitude-landscape" id="altitude-landscape" role="img" aria-label="A marker climbs from the sea to a mountain summit. The shaded column of air above the marker gets shorter as it climbs.">
            <div class="altitude-clouds"></div><div class="altitude-ridge"></div><div class="altitude-mountain"></div>
            <div class="altitude-snow"></div><div class="altitude-sea"></div>
            <span class="altitude-sea-label">Sea level</span><span class="altitude-summit-label">Summit</span>
            <span class="altitude-air-column" aria-hidden="true"><b>↓</b></span><span class="altitude-pin" aria-hidden="true"></span>
          </div>
          <figcaption>The highlighted column shows the air above you.</figcaption>
        </figure>
        <div class="atmosphere-values">
          <label class="volume-control" for="altitude-slider">Altitude <output id="altitude-height" for="altitude-slider">0 m</output>
            <input id="altitude-slider" type="range" min="0" max="${summitAltitude}" step="50" value="0" aria-label="Altitude above sea level">
          </label>
          <div class="area-presets" role="group" aria-label="Stops on the mountain">
            <button type="button" data-altitude="0" aria-pressed="true">Sea level</button>
            <button type="button" data-altitude="2250" aria-pressed="false">Midway</button>
            <button type="button" data-altitude="${summitAltitude}" aria-pressed="false">Summit</button>
          </div>
          <dl class="atmosphere-stats altitude-figures" aria-live="polite" aria-atomic="true">
            <div class="unchanged-pressure"><dt>Atmospheric pressure here</dt><dd id="altitude-pressure">760 mmHg</dd></div>
            <div><dt>Downward force from the air above 1 m²</dt><dd id="altitude-force">101,325 N</dd></div>
          </dl>
          <div class="altitude-comparison" id="altitude-comparison" aria-hidden="true">
            <span>Sea level · 760 mmHg</span><div><i></i></div>
            <span>At your altitude</span><div><i class="current"></i></div>
          </div>
        </div>
      </div>
      <p>As you climb, there is less air above you. Its weight over the same 1 m² is smaller, so atmospheric pressure falls. Actual readings vary with the weather.</p>
      <nav class="lesson-navigation" aria-label="Altitude navigation"><button id="altitude-previous" type="button">← Previous</button><button class="mass-primary" id="altitude-next" type="button">Next →</button></nav>
    </section>`;
}

function setupAltitudeControls(node) {
  const slider = node("altitude-slider");
  const landscape = node("altitude-landscape");
  const compare = node("altitude-comparison");
  const stops = [...node("altitude-lesson").querySelectorAll("[data-altitude]")];

  function updateAltitude() {
    const altitude = slider.valueAsNumber;
    const climb = altitude / summitAltitude;
    // Standard-atmosphere troposphere: sea-level temperature 288.15 K and a 6.5 K/km lapse rate.
    const pressureShare = (1 - .0065 * altitude / 288.15) ** 5.25588;
    const height = formatInteger.format(altitude);
    node("altitude-height").textContent = `${height} m`;
    node("altitude-pressure").textContent = `${Math.round(seaLevelMillimetres * pressureShare)} mmHg`;
    node("altitude-force").textContent = `${formatInteger.format(Math.round(seaLevelPascals * pressureShare))} N`;
    landscape.style.setProperty("--route-x", `${17 + 55 * climb}%`);
    landscape.style.setProperty("--route-y", `${77 - 55 * climb}%`);
    compare.style.setProperty("--altitude-pressure-share", `${pressureShare * 100}%`);
    slider.setAttribute("aria-valuetext", `${height} metres above sea level`);
    stops.forEach(button => button.setAttribute("aria-pressed", String(Number(button.dataset.altitude) === altitude)));
  }

  slider.addEventListener("input", updateAltitude);
  for (const button of stops) button.addEventListener("click", () => {
    slider.value = button.dataset.altitude;
    updateAltitude();
  });
  updateAltitude();
}
