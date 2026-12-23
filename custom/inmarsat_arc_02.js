(function () {
  const scene = {
    render(el, t) {
      if (!el.dataset.init) {
        el.dataset.init = '1';
        el.innerHTML = `
          <div style="position:absolute;inset:0;background:#040811;font-family:monospace;color:#e2e8f0;overflow:hidden;">
            <svg viewBox="0 0 1280 720" width="1280" height="720" style="display:block;">
              <rect width="1280" height="720" fill="#040811"/>
              <text x="50" y="54" fill="#94a3b8" font-size="14" letter-spacing="2">INMARSAT-3 F1 TELEMETRY // BTO &amp; BFO ANALYSIS</text>
              <text x="1230" y="54" text-anchor="end" fill="#38bdf8" font-size="15" font-weight="bold">ALTITUDE: 35,800 KM (64.5°E)</text>

              <!-- Satellite -->
              <g transform="translate(210, 360)">
                <rect x="-18" y="-12" width="36" height="24" rx="3" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/>
                <rect x="-52" y="-6" width="30" height="12" fill="#1d4ed8" stroke="#38bdf8" stroke-width="1"/>
                <rect x="22" y="-6" width="30" height="12" fill="#1d4ed8" stroke="#38bdf8" stroke-width="1"/>
                <text x="0" y="42" text-anchor="middle" fill="#38bdf8" font-size="14" font-weight="bold">INMARSAT-3 F1</text>
              </g>

              <!-- Ping waves -->
              <g id="im_waves" stroke="#38bdf8" fill="none" stroke-width="2"></g>

              <!-- Earth Arc Representation -->
              <circle cx="880" cy="360" r="245" fill="#071326" stroke="#1e3a5f" stroke-width="2"/>
              <ellipse cx="880" cy="360" rx="245" ry="75" fill="none" stroke="#1e3a5f" stroke-width="1" stroke-dasharray="5 5"/>

              <!-- Distance Ring (BTO) -->
              <path id="im_north" d="M 880 115 A 245 245 0 0 1 1125 360" fill="none" stroke="#f59e0b" stroke-width="4" stroke-dasharray="10 6" opacity="0.25"/>
              <path id="im_south" d="M 1125 360 A 245 245 0 0 1 880 605" fill="none" stroke="#ef4444" stroke-width="5" opacity="0.25"/>

              <text id="im_lbl_n" x="1055" y="185" fill="#f59e0b" font-size="15" font-weight="bold" opacity="0">NORTHERN CORRIDOR</text>
              <text id="im_lbl_n2" x="1055" y="206" fill="#94a3b8" font-size="13" opacity="0">RULED OUT BY DOPPLER</text>
              <text id="im_lbl_s" x="1045" y="545" fill="#ef4444" font-size="16" font-weight="bold" opacity="0">7TH ARC (08:19 MYT)</text>
              <text id="im_lbl_s2" x="1045" y="567" fill="#fca5a5" font-size="13" opacity="0">SOUTHERN INDIAN OCEAN</text>

              <!-- Data Box -->
              <rect x="60" y="520" width="440" height="135" rx="6" fill="#0b1526" stroke="#1e3a5f" stroke-width="1.5"/>
              <text x="82" y="552" fill="#38bdf8" font-size="15" font-weight="bold" id="im_step">STEP 1: BURST TIMING OFFSET (BTO)</text>
              <text x="82" y="582" fill="#cbd5e1" font-size="14" id="im_desc1">Measures round-trip ping time to satellite.</text>
              <text x="82" y="608" fill="#cbd5e1" font-size="14" id="im_desc2">Locks aircraft onto a fixed distance ring.</text>
              <text x="82" y="636" fill="#f59e0b" font-size="13" id="im_desc3">7 AUTOMATED HANDSHAKES LOGGED</text>
            </svg>
          </div>`;
      }
      const waves = el.querySelector('#im_waves');
      let wHtml = '';
      for (let i = 0; i < 4; i++) {
        const p = ((t * 0.45) + i * 0.25) % 1;
        const x = 250 + p * 390;
        const op = (1 - p) * 0.75;
        wHtml += `<line x1="${x}" y1="${360 - 25 - p * 45}" x2="${x}" y2="${360 + 25 + p * 45}" opacity="${op.toFixed(2)}"/>`;
      }
      waves.innerHTML = wHtml;

      const north = el.querySelector('#im_north');
      const south = el.querySelector('#im_south');
      const lblN = el.querySelector('#im_lbl_n');
      const lblN2 = el.querySelector('#im_lbl_n2');
      const lblS = el.querySelector('#im_lbl_s');
      const lblS2 = el.querySelector('#im_lbl_s2');
      const step = el.querySelector('#im_step');
      const d1 = el.querySelector('#im_desc1');
      const d2 = el.querySelector('#im_desc2');
      const d3 = el.querySelector('#im_desc3');

      if (t < 10.0) {
        const op = Math.min(1, t / 3.0);
        north.setAttribute('opacity', (0.3 + 0.6 * op).toFixed(2));
        south.setAttribute('opacity', (0.3 + 0.6 * op).toFixed(2));
        lblN.setAttribute('opacity', op.toFixed(2));
        lblN2.setAttribute('opacity', '0');
        lblS.setAttribute('opacity', op.toFixed(2));
        lblS2.setAttribute('opacity', '0');
        step.textContent = 'STEP 1: BURST TIMING OFFSET (BTO)';
        step.setAttribute('fill', '#38bdf8');
        d1.textContent = 'Measures exact ping travel time to satellite.';
        d2.textContent = 'Creates two possible corridors: North or South.';
        d3.textContent = '7 AUTOMATED HANDSHAKES (02:25 - 08:19 MYT)';
      } else {
        const p2 = Math.min(1, (t - 10.0) / 2.5);
        north.setAttribute('opacity', (0.9 - 0.7 * p2).toFixed(2));
        south.setAttribute('opacity', '1');
        south.setAttribute('stroke-width', (5 + 2 * Math.sin(t * 5)).toFixed(1));
        lblN.setAttribute('opacity', (0.9 - 0.55 * p2).toFixed(2));
        lblN2.setAttribute('opacity', p2.toFixed(2));
        lblS.setAttribute('opacity', '1');
        lblS2.setAttribute('opacity', p2.toFixed(2));
        step.textContent = 'STEP 2: BURST FREQUENCY OFFSET (BFO)';
        step.setAttribute('fill', '#ef4444');
        d1.textContent = 'Doppler shift reveals aircraft heading direction.';
        d2.textContent = 'Confirms MH370 flew SOUTH into the Indian Ocean.';
        d3.textContent = 'FINAL SIGNAL AT 08:19 MYT — FUEL EXHAUSTED';
      }
    }
  };
  window.CUSTOM_SCENES = window.CUSTOM_SCENES || {};
  window.GLOBE_SCENES = window.GLOBE_SCENES || {};
  window.CUSTOM_SCENES['inmarsat_arc_02'] = scene;
  window.GLOBE_SCENES['inmarsat_arc_02'] = scene;
})();
