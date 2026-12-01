const dryAir = [
  { name: "Oxygen", symbol: "O₂", percentage: "20.95%", color: "#facc15" },
  { name: "Nitrogen", symbol: "N₂", percentage: "78.08%", color: "#60a5fa" },
  { name: "Carbon dioxide", symbol: "CO₂", percentage: "0.04%", color: "#f87171" },
  { name: "Argon", symbol: "Ar", percentage: "0.93%", color: "#4ade80" },
];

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
  .air-questions {
    position: absolute; top: 60%; left: 50%; translate: -50%;
    width: min(calc(100% - 24px), 600px); margin: 0; padding: 0;
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; list-style: none;
  }
  .air-questions:focus { outline: none; }
  .air-questions li {
    display: grid; place-items: center; padding: 14px 12px; text-align: center;
    border: 1px solid #c1edff; border-radius: 24px; background: #092b43f2;
    color: #f2fdff; font-size: clamp(1rem, 2.4vw, 1.3rem); font-weight: 750;
    box-shadow: 0 8px 24px #12334445;
  }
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
  .oxygen-button {
    position: absolute; inset: 0; width: 100%; border: 0; border-radius: 50%; padding: 0;
    background: transparent; cursor: zoom-in;
  }
  .oxygen-button:focus-visible { outline: 3px solid #082237; outline-offset: 3px; }
  .gas-bubbles[data-oxygen-focused] .oxygen-button { cursor: zoom-out; }
  .gas-bubbles[data-merging] .oxygen-button { pointer-events: none; }
  .gas-symbol { font-size: clamp(1.3rem, 3.6vw, 2.5rem); font-weight: 850; }
  .gas-name { font-size: clamp(.73rem, 1.5vw, 1rem); font-weight: 700; }
  .gas-percentage { font-size: clamp(.98rem, 2.2vw, 1.45rem); font-weight: 850; }
  .gas-bubbles[data-burst]:not([data-oxygen-focused]) .gas-bubble { animation: burst 650ms cubic-bezier(.18,.74,.26,1.12) both; }
  @keyframes burst {
    0% { opacity: 0; transform: translate(var(--burst-x), var(--burst-y)) scale(.16); }
    32% { opacity: 1; }
    100% { opacity: 1; transform: translate(0, 0) scale(1); }
  }
  .gas-bubbles[data-oxygen-focused] {
    --cloud-gap: calc(var(--bubble-size) / 2 + 10px);
    position: absolute; inset: 0; display: block; width: auto;
  }
  .gas-bubbles[data-oxygen-focused] .gas-bubble {
    position: absolute; margin: 0; width: var(--bubble-size); padding: 0;
    left: calc(50% + var(--cloud-offset, 0px)); top: clamp(40px, 10%, 72px);
    translate: -50% -50%; transform: scale(.5);
  }
  .gas-bubble:nth-child(2) { --cloud-offset: calc(-1 * var(--cloud-gap)); }
  .gas-bubble:nth-child(4) { --cloud-offset: var(--cloud-gap); }
  .gas-bubbles[data-oxygen-focused] .gas-bubble:has(.oxygen-button) {
    z-index: 1; left: 50%; top: 50%; transform: scale(2);
  }
  @media (max-width: 600px) {
    .scene { min-height: 440px; padding: 12px; }
    .air-questions { grid-template-columns: 1fr; width: min(calc(100% - 24px), 320px); }
    .gas-bubbles {
      --group-width: min(100cqw, 300px);
      --bubble-size: calc((var(--group-width) - var(--bubble-gap)) / 2);
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    .gas-bubble:nth-child(even) { margin-top: 0; }
  }
  @media (prefers-reduced-motion: reduce) {
    .air, .cascade, .gas-bubbles[data-burst]:not([data-oxygen-focused]) .gas-bubble { animation: none; }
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
        <ul class="air-questions" id="air-questions" role="list" aria-label="Questions about air" tabindex="-1" hidden>
          <li>Does air have weight?</li>
          <li>Does air have mass?</li>
        </ul>
        <ul class="gas-bubbles" role="list" aria-label="Approximate dry air composition" tabindex="-1" hidden>
          ${dryAir.map(({ name, symbol, percentage, color }) => `
            <li class="gas-bubble" style="--gas-color:${color}">
              <span class="gas-symbol" aria-hidden="true">${symbol}</span>
              <span class="gas-name">${name}</span>
              <span class="gas-percentage">${percentage}</span>
              ${symbol === "O₂" ? '<button class="oxygen-button" type="button" aria-label="Focus oxygen, 20.95%"></button>' : ""}
            </li>`).join("")}
        </ul>
      </div>`;

    const air = root.getElementById("air");
    const hint = root.querySelector(".scene-hint");
    const bubbles = root.querySelector(".gas-bubbles");
    const questions = root.getElementById("air-questions");
    const gasBubbles = Array.from(bubbles.children);
    const oxygen = root.querySelector(".oxygen-button");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const focusLabel = oxygen.getAttribute("aria-label");
    const focusedScale = bubble => bubble.contains(oxygen) ? 2 : .5;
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
          Array.from(questions.children).forEach((question, index) => {
            question.animate([
              { transform: bubbleTransform(centerOffset(origin, question.getBoundingClientRect()), .3), opacity: 0 },
              { transform: "scale(1)", opacity: 1 },
            ], { duration: 440, delay: index * 85, easing: "cubic-bezier(.2,.75,.25,1)", fill: "backwards" });
          });
        }
        questions.focus({ preventScroll: true });
        return;
      }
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
    });

    function resetAir() {
      bubbles.hidden = true;
      delete bubbles.dataset.burst;
      delete bubbles.dataset.oxygenFocused;
      delete bubbles.dataset.merging;
      delete air.dataset.reforming;
      hasRecombined = true;
      air.setAttribute("aria-label", "Show questions about air");
      air.setAttribute("aria-controls", questions.id);
      air.setAttribute("aria-expanded", "false");
      air.hidden = false;
      hint.hidden = false;
      oxygen.setAttribute("aria-label", focusLabel);
      air.focus({ preventScroll: true });
    }

    oxygen.addEventListener("click", async () => {
      if (Object.hasOwn(bubbles.dataset, "merging")) return;

      const initialBoxes = gasBubbles.map(bubble => bubble.getBoundingClientRect());
      if (!Object.hasOwn(bubbles.dataset, "oxygenFocused")) {
        bubbles.dataset.oxygenFocused = "";
        oxygen.setAttribute("aria-label", "Combine the gases back into AIR");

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
        focusAnimations.forEach(animation => animation.cancel());
        focusAnimations = [];
        resetAir();
        return;
      }

      bubbles.dataset.merging = "";
      air.dataset.reforming = "";
      air.hidden = false;
      const destination = air.getBoundingClientRect();

      focusAnimations.forEach(animation => animation.cancel());
      focusAnimations = [];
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
}

if (!customElements.get("atmosphere-module")) {
  customElements.define("atmosphere-module", AtmosphereModule);
}
