import { atmospherePressureMarkup, setupAtmospherePressure } from "./atmospheric-pressure.js?v=cdada85d";

const dryAir = [
  { name: "Oxygen", symbol: "O₂", percentage: "20.95%", color: "#facc15" },
  { name: "Nitrogen", symbol: "N₂", percentage: "78.08%", color: "#60a5fa" },
  { name: "Carbon dioxide", symbol: "CO₂", percentage: "0.04%", color: "#f87171" },
  { name: "Argon", symbol: "Ar", percentage: "0.93%", color: "#4ade80" },
];

const airMasses = [1, 10, 100, 1000, 10000, 100000];
const pressureGases = [...dryAir].sort((a, b) => parseFloat(b.percentage) - parseFloat(a.percentage));
const roomAirGramsPerLitre = 1.2;
const earthGravity = 9.81;
const gravityByPlace = { Earth: earthGravity, Moon: 1.62 };
const footballPumps = 4;
const gramsPerPump = 3;
const fullFootballAirMass = footballPumps * gramsPerPump;
const formatMass = new Intl.NumberFormat("en", { maximumFractionDigits: 1 });
const formatWeight = new Intl.NumberFormat("en", { maximumSignificantDigits: 3 });
const formatVolume = new Intl.NumberFormat("en", { maximumSignificantDigits: 2 });

const landscape = `<svg class="land" viewBox="0 0 900 450" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Illustrated clear sky, mountains, waterfall and river"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#269cd9"/><stop offset="1" stop-color="#e0faff"/></linearGradient><linearGradient id="rock" x2="0" y2="1"><stop stop-color="#758f9e"/><stop offset="1" stop-color="#355b64"/></linearGradient><linearGradient id="grass" x2="0" y2="1"><stop stop-color="#89c96a"/><stop offset="1" stop-color="#267a65"/></linearGradient><linearGradient id="water" x2="0" y2="1"><stop stop-color="#b5f7ff"/><stop offset="1" stop-color="#258eb4"/></linearGradient></defs><rect width="900" height="450" fill="url(#sky)"/><circle cx="755" cy="74" r="42" fill="#fff6b7"/><circle cx="755" cy="74" r="65" fill="#fff6b7" opacity=".15"/><g fill="#fff" opacity=".8"><path d="M20 87Q35 57 60 70Q76 40 103 66Q130 62 145 90Z"/><path d="M400 62Q420 35 445 52Q463 26 490 52Q521 48 530 65Z"/></g><path d="M0 270L158 86L286 241L410 55L588 259L728 100L900 260V450H0Z" fill="#81a8bf"/><path d="M0 302L136 180L251 320L410 95L565 260L683 139L900 300V450H0Z" fill="url(#rock)"/><path d="M348 166L410 95L478 178L438 158L410 170L391 150Z M642 189L683 139L735 199L691 184L672 196Z" fill="#f7fcff"/><path d="M0 313Q110 265 229 333T472 311Q625 277 900 320V450H0Z" fill="url(#grass)"/><path d="M616 230L773 230L803 365L600 362Z" fill="#54757a"/><path d="M665 230Q657 268 661 295T646 365H705Q715 317 704 285T718 230Z" fill="#c8faff"/><path class="cascade" d="M679 231Q666 268 678 298T663 363M700 232Q687 270 697 298T687 363" stroke="#fff" stroke-width="8" stroke-dasharray="24 15" fill="none"/><path d="M650 354Q752 341 785 389T900 430V450H451Q522 398 650 354Z" fill="url(#water)"/><g stroke="#e3ffff" opacity=".6" fill="none"><path d="M655 376q70 -12 101 3M595 407q130 -15 205 4M506 438q128 -17 260 2"/></g><g fill="#276b58"><path d="M29 392l25 -77 27 77zM96 382l19 -59 21 59zM836 370l24 -75 25 75z"/></g></svg>`;

const styles = `
  :host { display: block; color: #eff8ff; font: 16px/1.5 system-ui, sans-serif; }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }
  .module-label { color: #a7cfde; font-size: .8rem; letter-spacing: .13em; text-transform: uppercase; }
  h2 { margin: 0 0 14px; }
  .scene {
    position: relative; isolation: isolate; overflow: hidden; display: grid; place-items: center;
    container-type: inline-size;
    min-height: clamp(500px, 65vh, 730px); padding: 16px; border: 1px solid #6fadc1; border-radius: 22px;
    background: #4c9bd2;
  }
  .land { position: absolute; inset: 0; width: 100%; height: 100%; z-index: -1; }
  .cascade { animation: fall 1s linear infinite; }
  @keyframes fall { to { stroke-dashoffset: -39; } }
  .air {
    position: absolute; left: 42%; top: 27%; width: 118px; height: 118px; border: 2px solid white;
    display: grid; place-items: center; border-radius: 50%; cursor: pointer;
    background: radial-gradient(circle at 28% 24%, #ffffffbc 0%, #d9fbff48 24%, #9bd7ff55 65%, #dbffffc9 100%);
    color: #10334c; font: 900 1.65rem/1 system-ui, sans-serif;
    box-shadow: inset 0 0 20px #fff9, 0 10px 35px #1c6b9150; animation: float 5s ease-in-out infinite;
  }
  .air[data-reforming] { visibility: hidden; animation-play-state: paused; }
  .air:hover { filter: brightness(1.1); }
  .air[aria-disabled="true"] { cursor: default; }
  .air:focus-visible { outline: 3px solid #fff; outline-offset: 4px; }
  @keyframes float {
    0%, 100% { transform: translate(-25%, -5%); }
    50% { transform: translate(15%, -20%); }
  }
  .scene-hint {
    position: absolute; bottom: 14px; left: 14px; max-width: calc(100% - 28px);
    border-radius: 10px; padding: 8px 12px; background: #092b43d9; color: white; font-weight: 600;
  }
  .scene:has(> .air-questions-panel:not([hidden]), > .mass-demo:not([hidden]), > .pressure-canvas:not([hidden])) {
    position: fixed; inset: 0; z-index: 30; width: 100%; height: 100%;
    min-height: 0; border: 0; border-radius: 0; padding: 0;
  }
  .air-questions-panel {
    position: absolute; inset: 0; display: grid; place-content: center; justify-items: center;
    padding: 16px 16px 86px; pointer-events: none;
  }
  .air-questions-panel > * { pointer-events: auto; }
  .air-questions-panel .air-questions, .air-questions-panel .pressure-question { margin-top: min(28vh, 220px); }
  .air-questions { width: min(calc(100vw - 32px), 620px); }
  .air-questions-panel:focus { outline: none; }
  .air-questions {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px;
    margin: 0; padding: 0; list-style: none;
  }
  .air-questions li { display: grid; }
  .air-questions button {
    display: grid; place-items: center; padding: 14px 12px; text-align: center;
    border: 1px solid #c1edff; border-radius: 24px; background: #092b43f2;
    color: #f2fdff; font-size: clamp(1rem, 2.4vw, 1.3rem); font-weight: 750;
    box-shadow: 0 8px 24px #12334445;
  }
  .air-questions button { font-family: inherit; cursor: pointer; }
  .air-questions button:hover { background: #164463; }
  .air-questions button:focus-visible, .mass-demo button:focus-visible,
  .scene-next:focus-visible, .pressure-question:focus-visible {
    outline: 3px solid #fde68a; outline-offset: 2px;
  }
  .mass-demo {
    position: absolute; inset: 0; z-index: 3; display: flex; flex-direction: column;
    align-items: center; gap: 14px; overflow: auto; overscroll-behavior: contain;
    padding: clamp(16px, 3vw, 34px); color: #f2fdff;
    background: linear-gradient(90deg, #071b2bdf, #071b2bb8 50%, #071b2bdf);
  }
  .mass-demo > * { width: min(100%, 800px); flex-shrink: 0; }
  .lesson-navigation { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 7px; }
  .mass-demo > .lesson-navigation {
    position: sticky; bottom: 0; margin-top: auto; padding: 10px 0 0;
    background: #0a2131ed; border-top: 1px solid #8dc7db70;
  }
  .air-questions-panel > .lesson-navigation, .scene > .lesson-navigation {
    position: absolute; bottom: clamp(12px, 3vh, 28px); left: max(16px, calc((100vw - 800px) / 2));
    right: max(16px, calc((100vw - 800px) / 2)); padding: 8px;
    background: #092b43df; border: 1px solid #9bd4e777; border-radius: 14px;
  }
  .lesson-navigation > :last-child { margin-left: auto; }
  .mass-demo header, .mass-controls { display: flex; align-items: center; gap: 8px 14px; flex-wrap: wrap; }
  .mass-demo header { justify-content: space-between; }
  .mass-demo h3, .mass-demo p, .mass-demo dl, .mass-demo dd { margin: 0; }
  .mass-demo h3 { font-size: clamp(1.3rem, 3vw, 1.95rem); line-height: 1.25; }
  .mass-demo h3:focus { outline: none; }
  .mass-demo button {
    min-height: 44px; padding: 7px 12px; border: 1px solid #8cbacf; border-radius: 10px;
    background: #163b53; color: inherit; font: inherit; font-weight: 650; cursor: pointer;
  }
  .mass-demo button:disabled, .scene-next:disabled { opacity: .55; cursor: default; }
  .mass-demo .mass-primary { background: #facc15; border-color: #fef08a; color: #172531; }
  .air-bottle-experiment { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
  .bottle-stage {
    display: grid; align-items: end; justify-items: center; min-height: 168px; padding: 10px;
    background: radial-gradient(ellipse at 50% 100%, #2d6580, #123c53 66%); border-radius: 14px;
  }
  .air-bottle {
    position: relative; width: 92px; height: 148px; transform: scale(var(--bottle-scale, .37));
    transform-origin: center bottom; transition: transform 220ms ease-out;
    filter: drop-shadow(0 6px 5px #061b2c80);
  }
  .bottle-cap, .bottle-neck, .bottle-body { position: absolute; left: 50%; translate: -50%; }
  .bottle-cap {
    top: 0; width: 33px; height: 15px; z-index: 2; border-radius: 5px 5px 2px 2px;
    background: repeating-linear-gradient(90deg, #287e9e 0 2px, #69d3e5 2px 4px);
    border: 2px solid #a1eaf4;
  }
  .bottle-neck {
    top: 12px; width: 25px; height: 21px; z-index: 1; border: 2px solid #9eeaf8; border-bottom: 0;
    background: linear-gradient(90deg, #beeef36b, #c7f9ff18 47%, #94def481);
  }
  .bottle-body {
    bottom: 0; width: 100%; height: 121px; overflow: hidden;
    border: 2px solid #9eeaf8; border-radius: 38px 38px 17px 17px / 25px 25px 16px 16px;
    background:
      linear-gradient(90deg, #d8faff77, #9ce9f622 20%, transparent 43%, #abf1ff16 76%, #9ce9f77a),
      #8ee9fa28;
    box-shadow: inset 0 -9px 0 #80d2e857, inset 0 5px 0 #e8fcff2b;
  }
  .bottle-body::before {
    content: ""; position: absolute; inset: 30% 9% 15%;
    background: repeating-linear-gradient(to bottom, transparent 0 17px, #c4f8ff76 17px 19px, #1e74985c 19px 21px);
  }
  .bottle-body::after {
    content: ""; position: absolute; top: 20%; bottom: 9%; left: 12%; width: 6px;
    background: #e2faff6e; border-radius: 50px;
  }
  .air-bottle-experiment .mass-readout { align-content: center; }
  .volume-control {
    display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; align-items: center;
    color: #f2fdff; font-weight: 650;
  }
  .volume-control output { color: #fde68a; font-variant-numeric: tabular-nums; }
  .volume-control input { grid-column: 1 / -1; width: 100%; margin: 0; min-height: 32px; accent-color: #facc15; }
  .volume-control input:focus-visible { outline: 3px solid #fde68a; outline-offset: 2px; border-radius: 5px; }
  .air-mass-reference summary { width: fit-content; color: #c6e6f5; font-size: .9rem; cursor: pointer; }
  .air-mass-reference[open] summary { margin-bottom: 8px; }
  .air-mass-table { width: 100%; border-collapse: collapse; text-align: left; }
  .air-mass-table th, .air-mass-table td { padding: 7px 12px; }
  .air-mass-table thead { background: #1c4b63; color: #e8f8ff; }
  .air-mass-table tbody { background: #123c53; }
  .air-mass-table tbody tr + tr { border-top: 1px solid #58819a70; }
  .air-mass-table tbody th { font-weight: 750; }
  .air-mass-table td { font-variant-numeric: tabular-nums; }
  .mass-experiment { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: center; }
  .scene-next, .pressure-question {
    min-height: 44px; padding: 9px 16px; border: 1px solid #fef08a; border-radius: 12px;
    background: #facc15; color: #172531; font: 750 1rem/1.25 system-ui, sans-serif; cursor: pointer;
  }
  .scene-next { justify-self: end; }
  .pressure-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .pressure-jar-figure {
    margin: 0; padding: 6px 0 2px; display: grid;
    grid-template-columns: 27px minmax(0, 1fr) 27px; grid-template-rows: auto 1fr auto;
    align-items: center; justify-items: center; column-gap: 7px;
    color: #fde047; font-size: 1.55rem; line-height: 1.1;
  }
  .jar-pressure-up { grid-column: 2; grid-row: 1; }
  .jar-pressure-down { grid-column: 2; grid-row: 3; }
  .jar-pressure-left { grid-column: 1; grid-row: 2; }
  .jar-pressure-right { grid-column: 3; grid-row: 2; }
  .pressure-jar {
    position: relative; grid-column: 2; grid-row: 2; width: 100%; padding: 11px 12px 10px;
    background: linear-gradient(90deg, #bcebf336, #123c53 12%, #123c53 88%, #bcebf336);
    border: 2px solid #a9e8f9; border-radius: 16px 16px 25px 25px;
  }
  .pressure-jar::before {
    content: ""; position: absolute; top: -4px; left: 0; right: 0; height: 10px;
    border-radius: 8px 8px 3px 3px; border: 1px solid #a9e8f9;
    background: repeating-linear-gradient(90deg, #287e9e 0 5px, #4bb1c6 5px 8px);
  }
  .pressure-jar canvas {
    display: block; width: 100%; height: clamp(120px, 26vh, 193px); border-radius: 6px 6px 14px 14px;
    outline: 1px solid #a9e8f95c;
  }
  .jar-impact-molecule, .jar-hit-patch {
    position: absolute; translate: -50% -50%; pointer-events: none;
  }
  .jar-impact-molecule {
    top: 34%; left: 20%; z-index: 1; width: 13px; height: 13px; border-radius: 50%;
    background: radial-gradient(circle at 33% 30%, #fff7ba, #facc15 68%);
    box-shadow: 0 0 12px #fde047b3; border: 1px solid #fff4a2;
  }
  .jar-hit-patch {
    top: 50%; left: calc(100% - 7px); z-index: 2; width: 12px; height: 46px;
    display: grid; place-items: center; border: 2px solid #fde047; border-radius: 7px;
    background: #facc1580; box-shadow: 0 0 9px #facc1580;
  }
  .pressure-jar[data-impact="zoomed"] .jar-hit-patch {
    left: 50%; width: min(calc(100% - 22px), 360px); height: min(calc(100% - 16px), 155px);
    overflow: hidden; border-radius: 14px; background: #0d2b41; box-shadow: 0 8px 24px #071722a3;
  }
  .jar-hit-formula {
    display: grid; justify-items: center; align-content: center; gap: 7px; padding: 8px;
    text-align: center; color: #effaff; line-height: 1.2;
  }
  .jar-hit-formula strong { color: #fde047; font-size: clamp(1.5rem, 4vw, 2.4rem); }
  .jar-hit-formula span { color: #d8eef7; font-size: clamp(.8rem, 2.4vw, 1rem); }
  .jar-depth { display: flex; flex-wrap: wrap; justify-content: center; column-gap: 16px; }
  .jar-depth strong { color: #fde047; }
  .mercury-demo { --mercury-silver: #d4e5f3; }
  .mercury-experiment { display: grid; grid-template-columns: minmax(0, .95fr) minmax(0, 1fr); gap: 14px; align-items: stretch; }
  .mercury-illustration { margin: 0; display: grid; gap: 4px; padding: 12px; border-radius: 18px; background: #123c53ee; }
  .mercury-illustration figcaption { text-align: center; color: #d9f4ff; font-size: .85rem; }
  .mercury-instrument { position: relative; height: clamp(235px, 43vh, 345px); overflow: hidden; }
  .mercury-tube {
    position: absolute; top: 0; bottom: 0; left: 45%; translate: -50%; width: min(34%, 102px);
    border: 2px solid #adf2ff; border-radius: 16px 16px 3px 3px;
    background: linear-gradient(90deg, #80c7df40, #0a2c42 30%, #173f57 70%, #8fd8ec38);
  }
  .mercury-liquid {
    position: absolute; left: 0; right: 0; top: 21%; height: 51%;
    background: linear-gradient(90deg, #71899e, var(--mercury-silver) 43%, #f1f6fc 54%, #8da2b6 88%);
    border-top: 2px solid #f2f6fb; border-radius: 5px 5px 0 0;
  }
  .mercury-platform {
    position: absolute; left: -5px; right: -5px; top: 72%; height: 10px; margin-top: -3px;
    border: 1px solid #fff3a6; border-radius: 4px; background: #facc15; box-shadow: 0 0 9px #facc15a6;
  }
  .mercury-scale {
    position: absolute; top: 21%; bottom: 28%; left: calc(45% + min(17%, 51px) + 8px);
    width: clamp(8px, 3vw, 22px); border-right: 1px solid #add8eb;
    background: repeating-linear-gradient(to bottom, #add8eb 0 1px, transparent 1px 12.5%);
  }
  .mercury-scale span {
    position: absolute; top: 0; left: calc(100% + 5px); color: #fef08a;
    white-space: nowrap; line-height: 1; font-size: clamp(.65rem, 2vw, .9rem); font-weight: 750;
  }
  .mercury-tube-label {
    position: absolute; left: 3px; right: 3px; top: 4%; text-align: center;
    color: #d2eef9; font-size: .69rem;
  }
  .mercury-air-dots { position: absolute; inset: 72% 0 0; overflow: hidden; }
  .mercury-air-dots i {
    position: absolute; left: var(--dot-x); top: var(--dot-y); width: 5px; height: 5px;
    border-radius: 50%; background: #a8edff; box-shadow: 0 0 5px #8ee8ffad;
    animation: mercury-collision 560ms var(--dot-delay) ease-in-out infinite alternate;
  }
  @keyframes mercury-collision { to { top: 0; transform: translateX(5px); } }
  .mercury-reading {
    display: grid; align-content: center; gap: 12px; padding: 16px; border: 1px solid #87c3d973;
    border-radius: 18px; background: #0c2a40ed;
  }
  .mercury-reading h4, .mercury-reading p { margin: 0; }
  .mercury-reading .mass-readout { padding: 8px; }
  .mercury-reading .mass-readout dd { font-size: clamp(.96rem, 3vw, 1.5rem); }
  .balance-icon { width: 78px; height: 33px; position: relative; margin: 2px auto 0; }
  .balance-icon::before, .balance-icon::after { content: ""; position: absolute; }
  .balance-icon::before { inset: 4px 0 auto; height: 5px; border-radius: 4px; background: #facc15; }
  .balance-icon::after {
    bottom: 0; left: 50%; translate: -50%; border-left: 12px solid transparent;
    border-right: 12px solid transparent; border-bottom: 20px solid #facc15;
  }
  .balance-icon span {
    position: absolute; top: 6px; height: 18px; width: 19px;
    border: 2px solid #ffe880; border-top: 0; border-radius: 0 0 12px 12px;
  }
  .balance-icon span:first-child { left: 2px; }
  .balance-icon span:last-child { right: 2px; }
  @media (max-width: 440px) {
    .mercury-experiment { grid-template-columns: 1fr; }
    .mercury-instrument { height: 235px; }
    .mercury-scale span { font-size: .8rem; }
  }
  @media (prefers-reduced-motion: reduce) { .mercury-air-dots i { animation: none; } }
  .gravity-demo .mass-controls button[aria-pressed="true"] {
    background: #facc15; border-color: #fef08a; color: #172531;
  }
  .gravity-experiment { align-items: stretch; }
  .gravity-ball-stage {
    display: grid; grid-template-columns: auto 30px; grid-template-rows: auto auto;
    align-content: center; justify-content: center; align-items: center; justify-items: center;
    column-gap: 8px; row-gap: 0;
  }
  .gravity-ball-stage .football { transform: none; }
  .gravity-pull-area { height: 74px; display: grid; align-items: start; justify-items: center; }
  .gravity-arrow {
    --gravity-pull: 1;
    display: block; position: relative; width: 7px; height: max(20px, calc(72px * var(--gravity-pull)));
    border-radius: 8px; background: #fde047; transition: height 230ms ease-out;
  }
  .gravity-arrow::after {
    position: absolute; bottom: -3px; left: 50%; translate: -50%; content: "";
    border-left: 10px solid transparent; border-right: 10px solid transparent; border-top: 11px solid #fde047;
  }
  .gravity-pull-label { grid-column: 1 / -1; padding-bottom: 6px; color: #c6e6f5; }
  .gravity-calculation { display: grid; gap: 3px; border-left: 3px solid #facc15; padding: 5px 9px; }
  .gravity-calculation output { color: #e2f6ff; font-variant-numeric: tabular-nums; }
  .ball-stage {
    display: grid; justify-items: center; align-content: center; gap: 4px;
    min-height: 158px; border-radius: 14px; background: #123c53;
  }
  .ball-area { width: 122px; height: 122px; display: grid; place-items: center; }
  .football {
    width: 110px; aspect-ratio: 1; position: relative; overflow: hidden; border-radius: 50%;
    background: conic-gradient(from 5deg at 50% 36%, #2b3740 1deg, #f4fafc 2deg 70deg,
      #65747a 71deg, #e1ebef 72deg 143deg, #65747a 144deg, #f7fcff 145deg 215deg,
      #65747a 216deg, #e1ebef 217deg 287deg, #65747a 288deg, #f7fcff 289deg 358deg, #65747a 359deg);
    box-shadow: inset 8px 8px 12px #fff8, inset -11px -13px 19px #101b2599;
    transform: rotate(var(--ball-tilt, -8deg)) scale(var(--ball-x, .84), var(--ball-y, .32));
    transition: transform 330ms cubic-bezier(.2,.75,.25,1);
  }
  .football::before, .football::after { content: ""; position: absolute; inset: 0; }
  .football::before {
    background: #26343d;
    clip-path: polygon(50% 14%, 68% 27%, 61% 49%, 39% 49%, 32% 27%, 50% 14%, 0 0,
      14% 0, 20% 15%, 13% 31%, 0 33%, 0 65%, 16% 65%, 29% 80%, 21% 100%, 71% 100%,
      66% 85%, 82% 66%, 100% 68%, 100% 28%, 84% 27%, 78% 10%, 86% 0%, 0 0);
  }
  .football::after { background: radial-gradient(ellipse at 34% 24%, #fff4, transparent 45%, #14223057 92%); }
  .mass-readout { display: grid; gap: 8px; padding: 10px 12px; border-radius: 14px; background: #123c53; }
  .mass-readout div { display: grid; gap: 2px; }
  .mass-readout dt { color: #c6e6f5; font-size: .86rem; }
  .mass-readout dd { color: #fff; font-size: clamp(1.05rem, 2.5vw, 1.35rem); font-weight: 800; }
  .mass-demo p { font-size: .9rem; color: #d1eaf4; }
  .gas-bubbles {
    --group-width: min(100cqw, 680px);
    --bubble-gap: clamp(8px, 2.5vw, 30px);
    --bubble-size: calc((var(--group-width) - 3 * var(--bubble-gap)) / 4);
    width: var(--group-width); display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
    align-items: start; gap: var(--bubble-gap); margin: 0; padding: 0; list-style: none;
  }
  .gas-bubbles:focus { outline: none; }
  .gas-bubble {
    position: relative; aspect-ratio: 1; display: grid; place-content: center; justify-items: center; gap: 3px;
    border-radius: 50%; border: 2px solid #f2fdff; padding: 10%; text-align: center;
    background: radial-gradient(circle at 28% 18%, #fff 3%, #ffffff9e 22%, transparent 53%), var(--gas-color);
    box-shadow: inset 0 0 16px #ffffff8f, 0 9px 24px #12334460; color: #082237; line-height: 1.12;
  }
  .gas-bubble:nth-child(even) { margin-top: 24%; }
  .gas-bubble-button {
    position: absolute; inset: 0; width: 100%; border: 0; border-radius: 50%; padding: 0;
    background: transparent; cursor: zoom-in;
  }
  .gas-bubble-button:focus-visible { outline: 3px solid #082237; outline-offset: 3px; }
  .gas-bubble[data-focused] .gas-bubble-button { cursor: zoom-out; }
  .gas-bubbles[data-merging] .gas-bubble-button { pointer-events: none; }
  .gas-symbol { font-size: clamp(1.3rem, 3.6vw, 2.5rem); font-weight: 850; }
  .gas-name { font-size: clamp(.73rem, 1.5vw, 1rem); font-weight: 700; }
  .gas-percentage { font-size: clamp(.98rem, 2.2vw, 1.45rem); font-weight: 850; }
  .gas-bubbles[data-burst]:not([data-gas-focused]) .gas-bubble { animation: burst 650ms cubic-bezier(.18,.74,.26,1.12) both; }
  @keyframes burst {
    0% { opacity: 0; transform: translate(var(--burst-x), var(--burst-y)) scale(.16); }
    32% { opacity: 1; }
    100% { opacity: 1; transform: translate(0, 0) scale(1); }
  }
  .gas-bubbles[data-gas-focused] {
    --cloud-gap: calc(var(--bubble-size) / 2 + 10px);
    position: absolute; inset: 0; display: block; width: auto;
  }
  .gas-bubbles[data-gas-focused] .gas-bubble {
    position: absolute; margin: 0; width: var(--bubble-size); padding: 0;
    left: calc(50% + var(--cloud-position, 0) * var(--cloud-gap)); top: clamp(40px, 10%, 72px);
    translate: -50% -50%; transform: scale(.5);
  }
  .gas-bubbles[data-gas-focused] .gas-bubble[data-focused] {
    z-index: 1; left: 50%; top: 50%; transform: scale(2);
  }
  @media (max-width: 600px) {
    .scene { min-height: 440px; padding: 12px; }
    .mass-experiment { gap: 8px; }
    .ball-stage { min-height: 130px; }
    .ball-area { width: 98px; height: 98px; }
    .air-bottle-experiment { gap: 8px; }
    .gravity-ball-stage { grid-template-columns: minmax(0, 1fr) 22px; }
    .gravity-ball-stage .ball-area { width: min(100%, 98px); }
    .football { width: 82px; }
    .gravity-ball-stage .football { width: min(82px, 100%); }
    .gas-bubbles {
      --group-width: min(100cqw, 300px);
      --bubble-size: calc((var(--group-width) - var(--bubble-gap)) / 2);
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .gas-bubble:nth-child(even) { margin-top: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .football, .air-bottle, .gravity-arrow { transition: none; }
    .air, .cascade, .gas-bubbles[data-burst]:not([data-gas-focused]) .gas-bubble { animation: none; }
  }
`;

function centerOffset(from, to) {
  return {
    x: from.left + from.width / 2 - to.left - to.width / 2,
    y: from.top + from.height / 2 - to.top - to.height / 2,
  };
}

function bubbleTransform({ x, y }, scale) {
  return `translate(${x}px, ${y}px) scale(${scale})`;
}

function animatePressureParticles(canvas, count, origin) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const moving = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const burst = Boolean(origin) && moving;
  const particles = Array.from({ length: count }, (_, index) => {
    const angle = index * 2.399963;
    const speed = 38 + (index * 19) % 65;
    return {
      x: 0, y: 0,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      radius: (origin ? 5 : 3) + (index % 4) * .65,
      color: ["#e9fbff", "#a7f3ff", "#78c8f7"][index % 3],
      impact: 0,
    };
  });

  let width = 0;
  let height = 0;
  let previousTime = 0;
  let elapsed = 0;
  let frame;

  function draw() {
    context.clearRect(0, 0, width, height);
    for (const particle of particles) {
      context.beginPath();
      context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      context.fillStyle = particle.color;
      context.fill();
      context.lineWidth = 1.3;
      context.strokeStyle = "#16435e";
      context.stroke();
      if (!origin && particle.impact > 0) {
        context.beginPath();
        context.arc(particle.x, particle.y, particle.radius + 4, 0, Math.PI * 2);
        context.strokeStyle = `rgba(253, 224, 71, ${particle.impact})`;
        context.stroke();
      }
    }
  }

  function fit() {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const oldWidth = width;
    const oldHeight = height;
    width = bounds.width;
    height = bounds.height;
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);

    particles.forEach((particle, index) => {
      if (oldWidth && oldHeight) {
        particle.x *= width / oldWidth;
        particle.y *= height / oldHeight;
      } else if (burst) {
        particle.x = origin.x * width;
        particle.y = origin.y * height;
      } else {
        particle.x = 8 + ((index * 37 + 13) % 101) / 100 * (width - 16);
        particle.y = 8 + ((index * 43 + 23) % 97) / 96 * (height - 16);
      }
    });
    draw();
  }

  function tick(time) {
    const seconds = Math.min((previousTime ? time - previousTime : 0) / 1000, .04);
    previousTime = time;
    elapsed += seconds;
    const distanceScale = burst ? 1 + 5 * Math.max(0, 1 - elapsed / .7) : 1;

    for (const p of particles) {
      p.x += p.vx * seconds * distanceScale;
      p.y += p.vy * seconds * distanceScale;
      p.impact = Math.max(0, p.impact - seconds * 3.5);
      if (p.x <= p.radius || p.x >= width - p.radius) {
        p.x = Math.max(p.radius, Math.min(width - p.radius, p.x));
        p.vx *= -1;
        p.impact = 1;
      }
      if (p.y <= p.radius || p.y >= height - p.radius) {
        p.y = Math.max(p.radius, Math.min(height - p.radius, p.y));
        p.vy *= -1;
        p.impact = 1;
      }
    }

    draw();
    frame = requestAnimationFrame(tick);
  }

  const observer = new ResizeObserver(fit);
  observer.observe(canvas);
  fit();
  if (moving) frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
  };
}

class AtmosphereModule extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return;

    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `
      <style>${styles}</style>
      <div class="module-label">Module 01 · Respiratory physiology</div>
      <h2>Atmosphere and Gas Physics</h2>
      <div class="scene">
        ${landscape}
        <button class="air" id="air" type="button" aria-label="Split AIR into its gases">AIR</button>
        <div class="scene-hint">Tap the floating AIR bubble to explore</div>
        <div class="air-questions-panel" id="air-questions" tabindex="-1" role="group" aria-label="Questions about air" hidden>
          <ul class="air-questions" role="list">
            <li><button id="open-mass" type="button">Does air have mass?</button></li>
            <li><button id="open-gravity" type="button">Does air have weight?</button></li>
          </ul>
          <nav class="lesson-navigation" aria-label="Question navigation">
            <button class="scene-next" id="questions-previous" type="button">← Previous</button>
            <button class="scene-next" id="next-to-pressure" type="button" hidden>Next →</button>
          </nav>
        </div>
        <div class="air-questions-panel" id="pressure-question-panel" hidden>
          <button class="pressure-question" id="pressure-question" type="button">Does air exert pressure?</button>
          <nav class="lesson-navigation" aria-label="Pressure question navigation">
            <button class="scene-next" id="pressure-question-previous" type="button">← Previous</button>
            <button class="scene-next" id="pressure-question-next" type="button">Next →</button>
          </nav>
        </div>
        <canvas class="pressure-canvas" id="open-air-particles" role="img" aria-label="Many air molecules move in different directions" hidden></canvas>
        <nav class="lesson-navigation" id="open-air-navigation" aria-label="Moving molecule navigation" hidden>
          <button class="scene-next" id="open-air-previous" type="button">← Previous</button>
          <button class="scene-next" id="next-to-jar" type="button">Next →</button>
        </nav>
        <section class="mass-demo" id="mass-demo" aria-labelledby="mass-title" hidden>
          <header>
            <h3 id="mass-title" tabindex="-1">Does air have mass?</h3>
          </header>
          <div class="mass-experiment">
            <div class="ball-stage">
              <div class="ball-area" aria-hidden="true"><div class="football"></div></div>
              <strong id="ball-state">Deflated</strong>
            </div>
            <dl class="mass-readout" aria-live="polite" aria-atomic="true">
              <div><dt>Mass of air added</dt><dd id="air-mass">0 g</dd></div>
              <div><dt>Football mass</dt><dd id="football-mass">Shell mass</dd></div>
            </dl>
          </div>
          <div class="mass-controls">
            <button class="mass-primary" id="pump-air" type="button">Pump air</button>
            <button id="deflate" type="button" disabled>Deflate</button>
          </div>
          <p>The shell already has mass. As you pump air in, the ball gets bigger and gains mass. The amounts shown are examples.</p>
          <nav class="lesson-navigation" aria-label="Football navigation">
            <button id="back-to-questions" type="button">← Previous</button>
            <button class="mass-primary" id="see-air-masses" type="button">Next →</button>
          </nav>
        </section>
        <section class="mass-demo" id="air-mass-examples" aria-labelledby="air-mass-title" hidden>
          <header>
            <h3 id="air-mass-title" tabindex="-1">Mass of air</h3>
          </header>
          <div class="air-bottle-experiment">
            <div class="bottle-stage" aria-hidden="true">
              <div class="air-bottle" id="air-bottle"><span class="bottle-cap"></span><span class="bottle-neck"></span><span class="bottle-body"></span></div>
            </div>
            <dl class="mass-readout" aria-live="polite" aria-atomic="true">
              <div><dt>Mass of the air</dt><dd id="bottle-air-mass">1.2 g</dd></div>
              <div><dt>Weight on Earth</dt><dd id="bottle-air-weight">0.0118 N</dd></div>
            </dl>
          </div>
          <label class="volume-control" for="air-litres">
            Bottle volume <output id="air-litres-value" for="air-litres">1 L</output>
            <input id="air-litres" type="range" min="1" max="20" step="0.5" value="1" aria-label="Bottle volume">
          </label>
          <p>At room temperature and sea-level pressure, each litre of air has a mass of about 1.2 g. The readings are for the air inside the bottle.</p>
          <details class="air-mass-reference">
            <summary>Compare other amounts of air</summary>
            <table class="air-mass-table">
              <thead><tr><th scope="col">Mass of air</th><th scope="col">Space it fills (approx.)</th></tr></thead>
              <tbody>
                ${airMasses.map(grams => {
                  const useKilograms = grams >= 1000;
                  const mass = useKilograms ? `${grams / 1000} kg` : `${grams} g`;
                  const litres = grams / roomAirGramsPerLitre;
                  const volume = useKilograms ? `${formatVolume.format(litres / 1000)} m³` : `${formatVolume.format(litres)} L`;
                  return `<tr><th scope="row">${mass}</th><td>${volume}</td></tr>`;
                }).join("")}
              </tbody>
            </table>
          </details>
          <nav class="lesson-navigation" aria-label="Bottle navigation">
            <button id="back-to-football" type="button">← Previous</button>
            <button class="mass-primary" id="bottle-back-to-questions" type="button">Next → Back to questions</button>
          </nav>
        </section>
        <section class="mass-demo gravity-demo" id="gravity-demo" aria-labelledby="gravity-title" hidden>
          <header>
            <h3 id="gravity-title" tabindex="-1">Does air have weight?</h3>
          </header>
          <p>Would the air inside the same football weigh the same on the Moon?</p>
          <div class="mass-controls" role="group" aria-label="Choose Earth or Moon">
            <button id="gravity-earth" type="button" aria-pressed="true">Earth</button>
            <button id="gravity-moon" type="button" aria-pressed="false">Moon</button>
          </div>
          <div class="mass-experiment gravity-experiment">
            <div class="ball-stage gravity-ball-stage">
              <div class="ball-area" aria-hidden="true"><div class="football"></div></div>
              <div class="gravity-pull-area" aria-hidden="true"><span class="gravity-arrow" id="gravity-arrow"></span></div>
              <small class="gravity-pull-label">Gravity pulls down</small>
            </div>
            <dl class="mass-readout" aria-live="polite" aria-atomic="true">
              <div><dt>Mass of the air inside</dt><dd>${fullFootballAirMass} g</dd></div>
              <div><dt id="gravity-weight-label">Weight of the air on Earth</dt><dd id="gravity-weight">0.12 N</dd></div>
            </dl>
          </div>
          <div class="gravity-calculation">
            <strong>Weight = mass × gravity <span aria-hidden="true">(W = m × g)</span></strong>
            <output id="gravity-calculation"></output>
          </div>
          <p id="gravity-answer" hidden>The mass stays ${fullFootballAirMass} g. Gravity pulls less strongly on the Moon, so the same air weighs about one-sixth as much.</p>
          <nav class="lesson-navigation" aria-label="Weight navigation">
            <button id="gravity-back-to-questions" type="button">← Previous</button>
            <button class="mass-primary" id="gravity-next" type="button" disabled>Next → Back to questions</button>
          </nav>
        </section>
        <section class="mass-demo" id="pressure-jar-demo" aria-labelledby="pressure-jar-title" hidden>
          <header>
            <h3 id="pressure-jar-title" tabindex="-1">Air molecules in a jar</h3>
            <div class="mass-controls">
              <button id="replay-jar-impact" type="button">Replay impact</button>
            </div>
          </header>
          <figure class="pressure-jar-figure" aria-label="Molecules bounce off the jar. Arrows show pressure pushing outward in every direction.">
            <span class="jar-pressure-up" aria-hidden="true">↑</span>
            <span class="jar-pressure-left" aria-hidden="true">←</span>
            <div class="pressure-jar" id="pressure-jar">
              <canvas id="jar-particles" aria-hidden="true"></canvas>
              <span class="jar-impact-molecule" id="jar-impact-molecule" aria-hidden="true" hidden></span>
              <div class="jar-hit-patch" id="jar-hit-patch">
                <div class="jar-hit-formula" id="jar-hit-formula" role="status" hidden>
                  <strong aria-label="P equals F divided by A">P = F ÷ A</strong>
                  <span>Pressure = average force on the patch ÷ area of the patch</span>
                  <span>Patch area <b>1 m²</b></span>
                </div>
              </div>
            </div>
            <span class="jar-pressure-right" aria-hidden="true">→</span>
            <span class="jar-pressure-down" aria-hidden="true">↓</span>
          </figure>
          <p class="jar-depth"><span><strong aria-hidden="true">⊙</strong> Toward you</span><span><strong aria-hidden="true">⊗</strong> Away from you</span></p>
          <p>Every time a molecule hits the jar, it gives the wall a tiny push. Together, those pushes create air pressure in every direction.</p>
          <nav class="lesson-navigation" aria-label="Jar navigation">
            <button id="jar-previous" type="button">← Previous</button>
            <button class="mass-primary" id="many-molecule-hits" type="button" disabled>Next → Many molecule hits</button>
          </nav>
        </section>
        <section class="mass-demo mercury-demo" id="mercury-demo" aria-labelledby="mercury-title" hidden>
          <header>
            <h3 id="mercury-title" tabindex="-1">Air pressure at standard sea level</h3>
            <button id="replay-mercury" type="button">Replay balance</button>
          </header>
          <p>Many air molecules push up on the same <b>1 m² patch</b>. The patch becomes a sliding platform. Mercury in the tube pushes down.</p>
          <div class="mercury-experiment">
            <figure class="mercury-illustration" aria-label="Air molecules strike a sliding platform below a column of mercury with a vacuum above it.">
              <figcaption>Mercury column pushes down ↓</figcaption>
              <div class="mercury-instrument">
                <div class="mercury-tube">
                  <span class="mercury-tube-label">Vacuum</span>
                  <div class="mercury-liquid" id="mercury-liquid"></div>
                  <div class="mercury-platform" id="mercury-platform"></div>
                  <div class="mercury-air-dots" id="mercury-air-dots" aria-hidden="true">
                    ${Array.from({length: 15}, (_, i) => `<i style="--dot-x:${(i * 37 + 8) % 95}%;--dot-y:${(i * 13) % 74}%;--dot-delay:-${i * 57}ms"></i>`).join("")}
                  </div>
                </div>
                <div class="mercury-scale" aria-hidden="true"><span id="mercury-level" hidden>760 mm</span></div>
              </div>
              <figcaption>↑ Air molecules push up</figcaption>
            </figure>
            <div class="mercury-reading" id="mercury-result" role="status" hidden>
              <div class="balance-icon" aria-hidden="true"><span></span><span></span></div>
              <h4>The pushes balance</h4>
              <dl class="mass-readout">
                <div><dt>Height of the mercury</dt><dd>760 mm</dd></div>
                <div><dt>Force from air on the 1 m² patch</dt><dd>101,325 N</dd></div>
                <div><dt>Pressure at standard sea level</dt><dd>760 mmHg ≈ 101,325 Pa</dd></div>
              </dl>
              <p>P = F ÷ A<br>101,325 N ÷ 1 m² = 101,325 Pa</p>
            </div>
          </div>
          <nav class="lesson-navigation" aria-label="Mercury balance navigation">
            <button id="mercury-previous" type="button">← Previous</button>
            <button class="mass-primary" id="mercury-next" type="button" disabled>Next →</button>
          </nav>
        </section>
        ${atmospherePressureMarkup(pressureGases)}
        <ul class="gas-bubbles" role="list" aria-label="Approximate dry air composition" tabindex="-1" hidden>
          ${dryAir.map(({ name, symbol, percentage, color }) => `
            <li class="gas-bubble" style="--gas-color:${color}">
              <span class="gas-symbol" aria-hidden="true">${symbol}</span>
              <span class="gas-name">${name}</span>
              <span class="gas-percentage">${percentage}</span>
              <button class="gas-bubble-button" type="button" aria-label="Focus ${name.toLowerCase()}, ${percentage}"></button>
            </li>`).join("")}
        </ul>
      </div>`;

    const air = root.getElementById("air");
    const hint = root.querySelector(".scene-hint");
    const bubbles = root.querySelector(".gas-bubbles");
    const questions = root.getElementById("air-questions");
    const nextToPressure = root.getElementById("next-to-pressure");
    const completedQuestions = new Set();
    const completeQuestion = question => {
      completedQuestions.add(question);
      nextToPressure.hidden = completedQuestions.size < 2;
    };

    this.setupMassDemo(root, air, questions, () => completeQuestion("mass"));
    this.setupBottle(root);
    this.setupGravityDemo(root, air, questions, () => completeQuestion("weight"));
    this.setupPressureDemo(root, air, questions);
    const gasBubbles = Array.from(bubbles.children);
    const gasControls = gasBubbles.map(bubble => {
      const button = bubble.querySelector(".gas-bubble-button");
      return { bubble, button, focusLabel: button.getAttribute("aria-label") };
    });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let focusedBubble;
    const focusedScale = bubble => bubble === focusedBubble ? 2 : .5;
    let focusAnimations = [];
    let hasRecombined = false;

    air.addEventListener("click", () => {
      const origin = air.getBoundingClientRect();
      if (hasRecombined) {
        if (!questions.hidden) return;

        hint.hidden = true;
        questions.hidden = false;
        air.setAttribute("aria-expanded", "true");
        air.setAttribute("aria-disabled", "true");
        if (!motion.matches) {
          questions.querySelectorAll(".air-questions li").forEach((question, index) => {
            question.animate([
              { transform: bubbleTransform(centerOffset(origin, question.getBoundingClientRect()), .3), opacity: 0 },
              { transform: "scale(1)", opacity: 1 },
            ], { duration: 440, delay: index * 85, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" });
          });
        }
        questions.focus({ preventScroll: true });
        return;
      }
      showGasBubbles(origin);
    });
    root.getElementById("questions-previous").addEventListener("click", () => {
      questions.hidden = true;
      showGasBubbles(air.getBoundingClientRect());
    });

    function showGasBubbles(origin) {
      air.hidden = true;
      hint.hidden = true;
      bubbles.hidden = false;

      for (const bubble of gasBubbles) {
        const { x, y } = centerOffset(origin, bubble.getBoundingClientRect());
        bubble.style.setProperty("--burst-x", `${x}px`);
        bubble.style.setProperty("--burst-y", `${y}px`);
      }
      bubbles.dataset.burst = "";
      bubbles.focus({ preventScroll: true });
    }

    function resetAir() {
      bubbles.hidden = true;
      delete bubbles.dataset.burst;
      delete bubbles.dataset.gasFocused;
      delete bubbles.dataset.merging;
      delete air.dataset.reforming;
      hasRecombined = true;
      air.setAttribute("aria-label", "Show questions about air");
      air.setAttribute("aria-controls", questions.id);
      air.setAttribute("aria-expanded", "false");
      air.hidden = false;
      hint.hidden = false;
      focusedBubble = undefined;
      for (const { bubble, button, focusLabel } of gasControls) {
        delete bubble.dataset.focused;
        button.setAttribute("aria-label", focusLabel);
      }
      air.focus({ preventScroll: true });
    }

    bubbles.addEventListener("click", async event => {
      const selected = event.target.closest(".gas-bubble-button")?.parentElement;
      if (!selected || Object.hasOwn(bubbles.dataset, "merging")) return;

      const initialBoxes = gasBubbles.map(bubble => bubble.getBoundingClientRect());
      focusAnimations.forEach(animation => animation.cancel());
      focusAnimations = [];

      if (focusedBubble !== selected) {
        focusedBubble = selected;
        bubbles.dataset.gasFocused = "";
        let cloudPosition = -1;
        for (const { bubble, button, focusLabel } of gasControls) {
          if (bubble === selected) {
            bubble.dataset.focused = "";
            button.setAttribute("aria-label", "Combine the gases back into AIR");
          } else {
            delete bubble.dataset.focused;
            bubble.style.setProperty("--cloud-position", cloudPosition++);
            button.setAttribute("aria-label", focusLabel);
          }
        }

        if (motion.matches) return;
        focusAnimations = gasBubbles.map((bubble, index) => {
          const start = initialBoxes[index];
          const end = bubble.getBoundingClientRect();
          const scale = focusedScale(bubble);
          return bubble.animate([
            { transform: bubbleTransform(centerOffset(start, end), start.width / end.width * scale) },
            { transform: `scale(${scale})` },
          ], { duration: 650, easing: "cubic-bezier(.2,.75,.25,1)" });
        });
        return;
      }

      if (motion.matches) {
        resetAir();
        return;
      }

      bubbles.dataset.merging = "";
      air.dataset.reforming = "";
      air.hidden = false;
      const destination = air.getBoundingClientRect();

      const mergeAnimations = gasBubbles.map((bubble, index) => {
        const start = initialBoxes[index];
        const anchor = bubble.getBoundingClientRect();
        const scale = focusedScale(bubble);
        const baseWidth = anchor.width / scale;
        return bubble.animate([
          { transform: bubbleTransform(centerOffset(start, anchor), start.width / baseWidth), opacity: 1 },
          { transform: bubbleTransform(centerOffset(destination, anchor), .18), opacity: 0 },
        ], { duration: 650, easing: "cubic-bezier(.4,0,.2,1)", fill: "forwards" });
      });

      await Promise.allSettled(mergeAnimations.map(animation => animation.finished));
      resetAir();
      mergeAnimations.forEach(animation => animation.cancel());
      air.animate([{ opacity: .3, scale: ".8" }, { opacity: 1, scale: "1" }], {
        duration: 180,
        easing: "ease-out",
      });
    });
  }

  disconnectedCallback() {
    this.stopPressureParticles?.();
  }

  setupPressureDemo(root, air, questions) {
    const nextQuestion = root.getElementById("next-to-pressure");
    const questionPanel = root.getElementById("pressure-question-panel");
    const question = root.getElementById("pressure-question");
    const questionPrevious = root.getElementById("pressure-question-previous");
    const questionNext = root.getElementById("pressure-question-next");
    const openAir = root.getElementById("open-air-particles");
    const openAirNavigation = root.getElementById("open-air-navigation");
    const openAirPrevious = root.getElementById("open-air-previous");
    const nextJar = root.getElementById("next-to-jar");
    const jarPanel = root.getElementById("pressure-jar-demo");
    const jarTitle = root.getElementById("pressure-jar-title");
    const jar = root.getElementById("jar-particles");
    const replay = root.getElementById("replay-jar-impact");
    const jarPrevious = root.getElementById("jar-previous");
    const mercuryNext = root.getElementById("many-molecule-hits");
    const mercuryPanel = root.getElementById("mercury-demo");
    const mercuryTitle = root.getElementById("mercury-title");
    const mercuryPrevious = root.getElementById("mercury-previous");
    const airColumnsNext = root.getElementById("mercury-next");
    const replayMercury = root.getElementById("replay-mercury");
    const patch = root.getElementById("jar-hit-patch");
    const { playImpact, stopImpact } = this.setupJarImpact(root, mercuryNext);
    const { playBalance, stopBalance } = this.setupMercuryBalance(root, airColumnsNext);

    function showPressureQuestion() {
      questions.hidden = true;
      air.hidden = false;
      air.setAttribute("aria-expanded", "false");
      questionPanel.hidden = false;
      question.focus({ preventScroll: true });
    }

    const showMovingAir = (fromBubble) => {
      const airBounds = air.getBoundingClientRect();
      air.hidden = true;
      questionPanel.hidden = true;
      openAir.hidden = false;
      openAirNavigation.hidden = false;

      const canvasBounds = openAir.getBoundingClientRect();
      const origin = fromBubble ? {
        x: (airBounds.left + airBounds.width / 2 - canvasBounds.left) / canvasBounds.width,
        y: (airBounds.top + airBounds.height / 2 - canvasBounds.top) / canvasBounds.height,
      } : undefined;
      this.stopPressureParticles = animatePressureParticles(openAir, 44, origin);
      nextJar.focus({ preventScroll: true });
    };

    const showJar = () => {
      this.stopPressureParticles?.();
      openAir.hidden = true;
      openAirNavigation.hidden = true;
      mercuryPanel.hidden = true;
      jarPanel.hidden = false;
      const stopJarParticles = animatePressureParticles(jar, 28);
      this.stopPressureParticles = () => {
        stopJarParticles?.();
        stopImpact();
      };
      jarTitle.focus({ preventScroll: true });
      playImpact();
    };

    nextQuestion.addEventListener("click", showPressureQuestion);
    questionPrevious.addEventListener("click", () => {
      questionPanel.hidden = true;
      questions.hidden = false;
      air.setAttribute("aria-expanded", "true");
      nextQuestion.focus({ preventScroll: true });
    });
    question.addEventListener("click", () => showMovingAir(true));
    questionNext.addEventListener("click", () => showMovingAir(true));
    openAirPrevious.addEventListener("click", () => {
      this.stopPressureParticles?.();
      openAir.hidden = true;
      openAirNavigation.hidden = true;
      showPressureQuestion();
    });
    nextJar.addEventListener("click", showJar);
    replay.addEventListener("click", playImpact);
    jarPrevious.addEventListener("click", () => {
      this.stopPressureParticles?.();
      jarPanel.hidden = true;
      showMovingAir(false);
    });
    const showMercury = origin => {
      this.stopPressureParticles?.();
      jarPanel.hidden = true;
      mercuryPanel.hidden = false;
      this.stopPressureParticles = stopBalance;
      mercuryTitle.focus({ preventScroll: true });
      playBalance(origin);
    };
    const airColumnLesson = setupAtmospherePressure(root, pressureGases, () => showMercury());
    mercuryNext.addEventListener("click", () => showMercury(patch.getBoundingClientRect()));
    mercuryPrevious.addEventListener("click", showJar);
    replayMercury.addEventListener("click", () => playBalance());
    airColumnsNext.addEventListener("click", () => {
      stopBalance();
      mercuryPanel.hidden = true;
      this.stopPressureParticles = airColumnLesson.stop;
      airColumnLesson.showColumn();
    });
  }

  setupMercuryBalance(root, next) {
    const platform = root.getElementById("mercury-platform");
    const mercury = root.getElementById("mercury-liquid");
    const airDots = root.getElementById("mercury-air-dots");
    const result = root.getElementById("mercury-result");
    const level = root.getElementById("mercury-level");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let animations = [];
    let attempt = 0;

    function stopBalance() {
      attempt++;
      animations.forEach(animation => animation.cancel());
      animations = [];
    }

    async function playBalance(origin) {
      stopBalance();
      const current = attempt;
      result.hidden = level.hidden = true;
      next.disabled = true;
      if (!motion.matches) {
        let delay = 0;
        if (origin) {
          const bounds = platform.getBoundingClientRect();
          const { x, y } = centerOffset(origin, bounds);
          const morph = platform.animate([
            { transform: `translate(${x}px, ${y}px) scale(${origin.width / bounds.width}, ${origin.height / bounds.height})`, background: "#0d2b41" },
            { transform: "none", background: "#facc15" },
          ], { duration: 500, easing: "ease-out" });
          animations.push(morph);
          delay = 500;
        }

        const positions = [
          [72, 72, 0],
          [80, 58, .24],
          [67, 34, .5],
          [76, 25, .73],
          [70, 19, .88],
          [72, 21, 1],
        ];
        const travel = { delay, duration: 2800, fill: "backwards" };
        const platformTravel = positions.map(([bottom, , offset]) => ({
          top: `${bottom}%`, offset, easing: "ease-in-out",
        }));
        animations.push(platform.animate(platformTravel, travel), airDots.animate(platformTravel, travel));
        animations.push(mercury.animate(positions.map(([bottom, top, offset]) => ({
          top: `${top}%`, height: `${bottom - top}%`, offset, easing: "ease-in-out",
        })), travel));
        await Promise.allSettled(animations.map(animation => animation.finished));
        if (current !== attempt) return;
      }
      level.hidden = result.hidden = false;
      next.disabled = false;
    }

    return { playBalance, stopBalance };
  }

  setupJarImpact(root, next) {
    const jar = root.getElementById("pressure-jar");
    const molecule = root.getElementById("jar-impact-molecule");
    const patch = root.getElementById("jar-hit-patch");
    const formula = root.getElementById("jar-hit-formula");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let activeAnimation;

    function stopImpact() {
      const previous = activeAnimation;
      activeAnimation = undefined;
      previous?.cancel();
      molecule.hidden = true;
      formula.hidden = true;
      next.disabled = true;
      delete jar.dataset.impact;
    }

    function waitForImpactStep(animation) {
      activeAnimation = animation;
      return animation.finished.then(() => activeAnimation === animation, () => false);
    }

    async function playImpact() {
      stopImpact();
      if (motion.matches) {
        jar.dataset.impact = "zoomed";
        formula.hidden = false;
        next.disabled = false;
        return;
      }

      molecule.hidden = false;
      const flight = molecule.animate([
        { left: "20%", top: "34%" },
        { left: "calc(100% - 18px)", top: "50%" },
      ], { delay: 500, duration: 950, easing: "linear", fill: "both" });
      if (!await waitForImpactStep(flight)) return;

      molecule.hidden = true;
      flight.cancel();
      const flash = patch.animate([
        { background: "#fde047", boxShadow: "0 0 24px 10px #fde047a6" },
        { background: "#facc1580", boxShadow: "0 0 9px #facc1580" },
      ], { duration: 200, easing: "ease-out" });
      if (!await waitForImpactStep(flash)) return;

      const before = patch.getBoundingClientRect();
      jar.dataset.impact = "zoomed";
      const after = patch.getBoundingClientRect();
      const { x, y } = centerOffset(before, after);
      const zoom = patch.animate([
        { transform: `translate(${x}px, ${y}px) scale(${before.width / after.width}, ${before.height / after.height})` },
        { transform: "none" },
      ], { duration: 560, easing: "cubic-bezier(.2,.75,.25,1)" });
      if (!await waitForImpactStep(zoom)) return;

      formula.hidden = false;
      next.disabled = false;
      activeAnimation = formula.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170 });
    }

    return { playImpact, stopImpact };
  }

  setupGravityDemo(root, air, questions, complete) {
    const open = root.getElementById("open-gravity");
    const demo = root.getElementById("gravity-demo");
    const title = root.getElementById("gravity-title");
    const back = root.getElementById("gravity-back-to-questions");
    const next = root.getElementById("gravity-next");
    const earth = root.getElementById("gravity-earth");
    const moon = root.getElementById("gravity-moon");
    const arrow = root.getElementById("gravity-arrow");
    const weightLabel = root.getElementById("gravity-weight-label");
    const weight = root.getElementById("gravity-weight");
    const calculation = root.getElementById("gravity-calculation");
    const answer = root.getElementById("gravity-answer");
    const kilograms = fullFootballAirMass / 1000;

    function showWeight(place) {
      const gravity = gravityByPlace[place];
      const onEarth = place === "Earth";
      const newtons = `${(kilograms * gravity).toFixed(2)} N`;
      earth.setAttribute("aria-pressed", String(onEarth));
      moon.setAttribute("aria-pressed", String(!onEarth));
      arrow.style.setProperty("--gravity-pull", gravity / earthGravity);
      weightLabel.textContent = `Weight of the air on ${place}`;
      weight.textContent = newtons;
      calculation.textContent = `${kilograms} kg × ${gravity} m/s² ≈ ${newtons}`;
      if (!onEarth) {
        answer.hidden = false;
        next.disabled = false;
      }
    }

    open.addEventListener("click", () => {
      air.hidden = true;
      questions.hidden = true;
      answer.hidden = true;
      next.disabled = true;
      showWeight("Earth");
      demo.hidden = false;
      title.focus({ preventScroll: true });
    });
    function returnToQuestions() {
      demo.hidden = true;
      air.hidden = false;
      questions.hidden = false;
      open.focus({ preventScroll: true });
    }
    back.addEventListener("click", returnToQuestions);
    next.addEventListener("click", returnToQuestions);
    earth.addEventListener("click", () => showWeight("Earth"));
    moon.addEventListener("click", () => {
      showWeight("Moon");
      complete();
    });
  }

  setupBottle(root) {
    const slider = root.getElementById("air-litres");
    const volume = root.getElementById("air-litres-value");
    const mass = root.getElementById("bottle-air-mass");
    const weight = root.getElementById("bottle-air-weight");
    const bottle = root.getElementById("air-bottle");

    function showVolume() {
      const litres = slider.valueAsNumber;
      const grams = litres * roomAirGramsPerLitre;
      volume.textContent = `${formatMass.format(litres)} L`;
      mass.textContent = `${formatMass.format(grams)} g`;
      weight.textContent = `${formatWeight.format(grams / 1000 * earthGravity)} N`;
      slider.setAttribute("aria-valuetext", `${formatMass.format(litres)} ${litres === 1 ? "litre" : "litres"}`);
      bottle.style.setProperty("--bottle-scale", Math.cbrt(litres / Number(slider.max)));
    }

    slider.addEventListener("input", showVolume);
    showVolume();
  }

  setupMassDemo(root, air, questions, complete) {
    const open = root.getElementById("open-mass");
    const demo = root.getElementById("mass-demo");
    const title = root.getElementById("mass-title");
    const back = root.getElementById("back-to-questions");
    const next = root.getElementById("see-air-masses");
    const examples = root.getElementById("air-mass-examples");
    const examplesTitle = root.getElementById("air-mass-title");
    const backToFootball = root.getElementById("back-to-football");
    const bottleBackToQuestions = root.getElementById("bottle-back-to-questions");
    const pump = root.getElementById("pump-air");
    const deflate = root.getElementById("deflate");
    const ball = demo.querySelector(".football");
    const ballState = root.getElementById("ball-state");
    const airMass = root.getElementById("air-mass");
    const footballMass = root.getElementById("football-mass");
    let pumps = 0;

    function showPumpCount(count) {
      pumps = count;
      const inflation = count / footballPumps;
      const addedMass = count * gramsPerPump;
      ball.style.setProperty("--ball-x", .84 + .16 * inflation);
      ball.style.setProperty("--ball-y", .32 + .68 * inflation);
      ball.style.setProperty("--ball-tilt", `${-8 * (1 - inflation)}deg`);
      ballState.textContent = count === 0 ? "Deflated" : count === footballPumps ? "Inflated" : "Inflating";
      airMass.textContent = `${addedMass} g`;
      footballMass.textContent = addedMass ? `Shell mass + ${addedMass} g` : "Shell mass";
      pump.disabled = count === footballPumps;
      deflate.disabled = count === 0;
    }

    open.addEventListener("click", () => {
      air.hidden = true;
      questions.hidden = true;
      showPumpCount(0);
      demo.hidden = false;
      title.focus({ preventScroll: true });
    });
    function showQuestions(fromPanel) {
      fromPanel.hidden = true;
      air.hidden = false;
      questions.hidden = false;
      open.focus({ preventScroll: true });
    }

    back.addEventListener("click", () => showQuestions(demo));
    bottleBackToQuestions.addEventListener("click", () => showQuestions(examples));
    next.addEventListener("click", () => {
      demo.hidden = true;
      examples.hidden = false;
      complete();
      examplesTitle.focus({ preventScroll: true });
    });
    backToFootball.addEventListener("click", () => {
      examples.hidden = true;
      demo.hidden = false;
      next.focus({ preventScroll: true });
    });
    pump.addEventListener("click", () => showPumpCount(pumps + 1));
    deflate.addEventListener("click", () => {
      showPumpCount(0);
      pump.focus({ preventScroll: true });
    });
  }
}

if (!customElements.get("atmosphere-module")) {
  customElements.define("atmosphere-module", AtmosphereModule);
}
