const seaLevelPascals = 101325;
const seaLevelMillimetres = 760;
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
  .dalton-dot { position: absolute; left: var(--x); top: var(--y); width: 9px; height: 9px; border-radius: 50%;
    background: var(--gas); box-shadow: 0 0 10px var(--gas); animation: air-mixture var(--speed) var(--delay) ease-in-out infinite alternate; }
  @keyframes air-mixture { to { transform: translate(var(--dx), var(--dy)); } }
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
  @media (prefers-reduced-motion: reduce) { .atmosphere-shell, .dalton-dot { animation: none; } }
`;

export function atmospherePressureMarkup(gases) {
  const gasColors = gases.map(({ color, percentage }) => `--gas:${color};--share:${parseFloat(percentage)}`);
  const dotGroups = gases.flatMap((_, group) => Array.from({ length: [31, 10, 4, 3][group] }, () => group));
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
        <figure class="atmosphere-figure">
          <div class="dalton-chamber" id="dalton-mixture" role="img" aria-label="Colored molecules mixed together and moving in a chamber">
            ${dotGroups.map((group, i) => `<i class="dalton-dot" data-gas="${group}" aria-hidden="true" style="${gasColors[group]};--x:${7 + (i * 37) % 85}%;--y:${9 + (i * 53) % 78}%;--dx:${(i * 13) % 57 - 28}px;--dy:${(i * 21) % 53 - 26}px;--speed:${1 + (i % 8) / 5}s;--delay:-${i * 71}ms"></i>`).join("")}
          </div>
          <div class="dalton-segments" aria-hidden="true">${gasColors.map(color => `<i style="${color}"></i>`).join("")}</div>
          <figcaption>The moving dots represent a mixture. The bar shows each gas’s share of the total pressure.</figcaption>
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
      <p><b>Dalton’s law</b> says the partial pressures of all the gases add up to the total pressure. The molecules of each gas contribute through their collisions.</p>
      <nav class="lesson-navigation" aria-label="Dalton navigation"><button id="dalton-previous" type="button">← Previous</button><button class="mass-primary" type="button" disabled>Next →</button></nav>
    </section>`;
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
    for (const screen of [column, whole, dalton]) screen.hidden = screen !== panel;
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
  updateArea();
  return { showColumn, stop };
}
