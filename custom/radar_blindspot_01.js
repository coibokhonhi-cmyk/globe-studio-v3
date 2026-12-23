(function () {
  const scene = {
    render(el, t) {
      if (!el.dataset.init) {
        el.dataset.init = '1';
        el.innerHTML = `
          <div style="position:absolute;inset:0;background:#050a12;font-family:monospace;color:#cbd5e1;overflow:hidden;">
            <svg viewBox="0 0 1280 720" width="1280" height="720" style="display:block;">
              <defs>
                <radialGradient id="rg1" cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stop-color="#0f2942" stop-opacity="0.45"/>
                  <stop offset="100%" stop-color="#050a12" stop-opacity="0.95"/>
                </radialGradient>
              </defs>
              <rect width="1280" height="720" fill="url(#rg1)"/>
              <g stroke="#1e3a5f" stroke-width="1" opacity="0.55">
                <circle cx="640" cy="360" r="110" fill="none"/>
                <circle cx="640" cy="360" r="220" fill="none"/>
                <circle cx="640" cy="360" r="330" fill="none"/>
                <line x1="0" y1="360" x2="1280" y2="360"/>
                <line x1="640" y1="0" x2="640" y2="720"/>
              </g>
              <line x1="640" y1="60" x2="640" y2="660" stroke="#f59e0b" stroke-width="2" stroke-dasharray="10 8" opacity="0.85"/>
              <text x="410" y="95" fill="#38bdf8" font-size="18" font-weight="bold" letter-spacing="2">KUALA LUMPUR FIR</text>
              <text x="690" y="95" fill="#38bdf8" font-size="18" font-weight="bold" letter-spacing="2">HO CHI MINH FIR</text>
              <polygon id="rb_sweep" points="640,360 640,30 740,55" fill="#38bdf8" opacity="0.14"/>
              <line x1="260" y1="540" x2="980" y2="180" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 6" opacity="0.45"/>
              <polygon points="640,348 650,366 630,366" fill="none" stroke="#f59e0b" stroke-width="2"/>
              <text x="658" y="365" fill="#f59e0b" font-size="15" font-weight="bold">IGARI (6°56'N 103°35'E)</text>
              <g id="rb_plane">
                <circle id="rb_dot" cx="420" cy="460" r="6" fill="#38bdf8"/>
                <circle id="rb_ring" cx="420" cy="460" r="14" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.8"/>
                <rect x="435" y="428" width="215" height="52" rx="4" fill="#0b1626" stroke="#38bdf8" stroke-width="1.5" id="rb_tagbox"/>
                <text x="445" y="449" fill="#f8fafc" font-size="14" font-weight="bold" id="rb_tag1">MH370 // FL350</text>
                <text x="445" y="469" fill="#38bdf8" font-size="13" id="rb_tag2">SSR: ACTIVE • 471 KTS</text>
              </g>
              <g id="rb_alert" opacity="0">
                <rect x="340" y="560" width="600" height="74" rx="6" fill="#2a0a0a" stroke="#ef4444" stroke-width="2"/>
                <text x="640" y="592" text-anchor="middle" fill="#ef4444" font-size="20" font-weight="bold" letter-spacing="2">SECONDARY RADAR SIGNAL LOST — 01:21 MYT</text>
                <text x="640" y="618" text-anchor="middle" fill="#fca5a5" font-size="15" id="rb_sub">TRANSPONDER OFF AT AIRSPACE HANDOFF</text>
              </g>
              <text x="48" y="54" fill="#94a3b8" font-size="14" letter-spacing="2">ATC RADAR RECONSTRUCTION // 01:19 - 01:38 MYT</text>
              <text x="1232" y="54" text-anchor="end" fill="#f59e0b" font-size="16" font-weight="bold" id="rb_clock">01:19:30 MYT</text>
            </svg>
          </div>`;
      }
      const sweep = el.querySelector('#rb_sweep');
      const deg = (t * 65) % 360;
      sweep.setAttribute('transform', `rotate(${deg} 640 360)`);

      const prog = Math.min(1, t / 7.5);
      const px = 420 + (640 - 420) * prog;
      const py = 460 + (360 - 460) * prog;
      const dot = el.querySelector('#rb_dot');
      const ring = el.querySelector('#rb_ring');
      const tagbox = el.querySelector('#rb_tagbox');
      const tag1 = el.querySelector('#rb_tag1');
      const tag2 = el.querySelector('#rb_tag2');
      const alertBox = el.querySelector('#rb_alert');
      const sub = el.querySelector('#rb_sub');
      const clock = el.querySelector('#rb_clock');

      dot.setAttribute('cx', px); dot.setAttribute('cy', py);
      ring.setAttribute('cx', px); ring.setAttribute('cy', py);
      tagbox.setAttribute('x', px + 16); tagbox.setAttribute('y', py - 32);
      tag1.setAttribute('x', px + 26); tag1.setAttribute('y', py - 11);
      tag2.setAttribute('x', px + 26); tag2.setAttribute('y', py + 9);

      if (t < 7.5) {
        const sec = Math.floor(30 + t * 12);
        const mm = 19 + Math.floor(sec / 60);
        const ss = String(sec % 60).padStart(2, '0');
        clock.textContent = `01:${mm}:${ss} MYT`;
        dot.setAttribute('fill', '#38bdf8');
        ring.setAttribute('stroke', '#38bdf8');
        ring.setAttribute('r', 12 + (t * 14) % 10);
        alertBox.setAttribute('opacity', '0');
      } else {
        const pulse = 0.5 + 0.5 * Math.sin(t * 7);
        dot.setAttribute('fill', '#ef4444');
        dot.setAttribute('opacity', (0.3 + 0.7 * pulse).toFixed(2));
        ring.setAttribute('stroke', '#ef4444');
        ring.setAttribute('r', 14 + ((t - 7.5) * 28) % 36);
        ring.setAttribute('opacity', (0.9 - (((t - 7.5) * 28) % 36) / 40).toFixed(2));
        tagbox.setAttribute('stroke', '#ef4444');
        tag2.setAttribute('fill', '#ef4444');
        tag2.textContent = 'SSR: NO TARGET';
        alertBox.setAttribute('opacity', Math.min(1, (t - 7.5) * 2).toFixed(2));
        if (t > 12.5) {
          clock.textContent = '01:38:00 MYT';
          sub.textContent = '17 MINUTES ELAPSED BEFORE HO CHI MINH ATC INQUIRY';
        } else {
          clock.textContent = '01:21:00 MYT';
          sub.textContent = 'TRANSPONDER OFF AT AIRSPACE HANDOFF';
        }
      }
    }
  };
  window.CUSTOM_SCENES = window.CUSTOM_SCENES || {};
  window.GLOBE_SCENES = window.GLOBE_SCENES || {};
  window.CUSTOM_SCENES['radar_blindspot_01'] = scene;
  window.GLOBE_SCENES['radar_blindspot_01'] = scene;
})();
