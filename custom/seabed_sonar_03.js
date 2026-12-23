(function () {
  const scene = {
    render(el, t) {
      if (!el.dataset.init) {
        el.dataset.init = '1';
        el.innerHTML = `
          <div style="position:absolute;inset:0;background:#030812;font-family:monospace;color:#cbd5e1;overflow:hidden;">
            <svg viewBox="0 0 1280 720" width="1280" height="720" style="display:block;">
              <defs>
                <linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#0b2948"/>
                  <stop offset="40%" stop-color="#061529"/>
                  <stop offset="100%" stop-color="#02050a"/>
                </linearGradient>
                <linearGradient id="coneGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
                  <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.03"/>
                </linearGradient>
              </defs>
              <rect width="1280" height="720" fill="url(#seaGrad)"/>
              <line x1="0" y1="110" x2="1280" y2="110" stroke="#38bdf8" stroke-width="2" opacity="0.6"/>
              <text x="50" y="96" fill="#38bdf8" font-size="14">SEA SURFACE — 0 M</text>

              <!-- Depth markers -->
              <g stroke="#1e3a5f" stroke-width="1" stroke-dasharray="4 6" opacity="0.55">
                <line x1="0" y1="260" x2="1280" y2="260"/>
                <line x1="0" y1="410" x2="1280" y2="410"/>
                <line x1="0" y1="560" x2="1280" y2="560"/>
              </g>
              <text x="50" y="252" fill="#64748b" font-size="13">-2,000 M</text>
              <text x="50" y="402" fill="#64748b" font-size="13">-4,000 M</text>
              <text x="50" y="552" fill="#64748b" font-size="13">-6,000 M (ABYSSAL PLAIN)</text>

              <!-- Jagged Seabed (Broken Ridge) -->
              <polygon points="0,720 0,580 140,560 250,495 360,575 490,520 620,610 740,480 860,590 990,515 1130,605 1280,550 1280,720" fill="#0b1320" stroke="#334155" stroke-width="2"/>

              <!-- Sonar Cone & AUV -->
              <g id="sb_auv">
                <polygon id="sb_cone" points="0,0 -110,190 110,190" fill="url(#coneGrad)"/>
                <rect x="-26" y="-8" width="52" height="16" rx="8" fill="#f59e0b" stroke="#fef08a" stroke-width="1.5"/>
                <text x="0" y="-16" text-anchor="middle" fill="#f59e0b" font-size="13" font-weight="bold">AUV SONAR</text>
              </g>

              <!-- Telemetry HUD -->
              <rect x="860" y="45" width="370" height="150" rx="6" fill="#07111f" stroke="#1e3a5f" stroke-width="1.5"/>
              <text x="880" y="75" fill="#38bdf8" font-size="15" font-weight="bold">BATHYMETRY // 7TH ARC</text>
              <text x="880" y="105" fill="#e2e8f0" font-size="14" id="sb_depth">DEPTH: 4,820 METERS</text>
              <text x="880" y="130" fill="#e2e8f0" font-size="14">PRESSURE: 540 ATM // TEMP: 1.4°C</text>
              <text x="880" y="155" fill="#f59e0b" font-size="14">TERRAIN: VOLCANIC RIDGES &amp; TRENCHES</text>
              <text x="880" y="180" fill="#ef4444" font-size="14" font-weight="bold" id="sb_status">SCANNING SEABED...</text>
            </svg>
          </div>`;
      }
      const x = 180 + (t / 20.0) * 900;
      const y = 395 + Math.sin(t * 0.9) * 28;
      const auv = el.querySelector('#sb_auv');
      auv.setAttribute('transform', `translate(${x.toFixed(1)}, ${y.toFixed(1)})`);

      const depth = Math.round(4600 + Math.sin(t * 1.1) * 650);
      el.querySelector('#sb_depth').textContent = `DEPTH: ${depth.toLocaleString()} METERS`;
      const st = el.querySelector('#sb_status');
      if (t > 13.0) {
        st.textContent = 'WRECKAGE DETECTED: 0% // SEARCH ONGOING';
      } else {
        st.textContent = 'SIDE-SCAN SONAR: ACTIVE SWEEP';
      }
    }
  };
  window.CUSTOM_SCENES = window.CUSTOM_SCENES || {};
  window.GLOBE_SCENES = window.GLOBE_SCENES || {};
  window.CUSTOM_SCENES['seabed_sonar_03'] = scene;
  window.GLOBE_SCENES['seabed_sonar_03'] = scene;
})();
