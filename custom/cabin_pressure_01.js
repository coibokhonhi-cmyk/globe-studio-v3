(function () {
  const scene = {
    render(el, t) {
      if (!el.dataset.init) {
        el.dataset.init = '1';
        el.innerHTML = `
          <div style="position:absolute;inset:0;background:#060911;font-family:monospace;color:#cbd5e1;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <div style="width:90%;max-width:1100px;background:#0a0f1d;border:1px solid #1e293b;border-radius:8px;padding:25px;box-shadow:0 10px 30px rgba(0,0,0,0.5);">
              <div style="display:flex;justify-content:space-between;border-bottom:1px solid #334155;padding-bottom:12px;margin-bottom:20px;">
                <span style="color:#f59e0b;font-weight:bold;font-size:16px;">BOEING 737-300 // CABIN DEPRESSURIZATION TELEMETRY</span>
                <span style="color:#94a3b8;font-size:14px;">ALTITUDE: 12,040 - 18,000 FT</span>
              </div>
              <div style="display:grid;grid-template-columns:2fr 1fr;gap:20px;">
                <div style="background:#040711;border:1px solid #1e293b;border-radius:6px;padding:15px;position:relative;height:320px;display:flex;flex-direction:column;justify-content:center;align-items:center;">
                  <div style="font-size:13px;color:#64748b;position:absolute;top:10px;left:15px;">AIRCRAFT CROSS-SECTION (SCHEMATIC)</div>
                  <svg width="450" height="240" viewBox="0 0 450 240">
                    <circle cx="225" cy="120" r="100" fill="none" stroke="#1e293b" stroke-width="4"/>
                    <line x1="125" y1="120" x2="325" y2="120" stroke="#334155" stroke-width="2"/>
                    <text x="225" y="100" fill="#94a3b8" font-size="12" text-anchor="middle">PASSENGER CABIN</text>
                    <g opacity="0.9">
                      <line x1="175" y1="60" x2="175" y2="90" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2,2"/>
                      <circle cx="175" cy="95" r="5" fill="#ef4444"/>
                      <line x1="225" y1="60" x2="225" y2="90" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2,2"/>
                      <circle cx="225" cy="95" r="5" fill="#ef4444"/>
                      <line x1="275" y1="60" x2="275" y2="90" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="2,2"/>
                      <circle cx="275" cy="95" r="5" fill="#ef4444"/>
                    </g>
                    <path d="M 315 140 L 335 150" stroke="#ef4444" stroke-width="3" stroke-linecap="round"/>
                    <text x="342" y="154" fill="#ef4444" font-size="10" font-weight="bold">OUTFLOW VALVE: OPEN</text>
                  </svg>
                  <div style="color:#ef4444;font-size:12px;font-weight:bold;margin-top:10px;">CABIN ALTITUDE EXCEEDS 10,000 FT // HORN ACTIVE</div>
                </div>
                <div style="display:flex;flex-direction:column;gap:12px;">
                  <div style="background:#111827;border:1px solid #ef4444;border-radius:6px;padding:12px;">
                    <div style="font-size:11px;color:#94a3b8;">CABIN PRESSURE</div>
                    <div style="font-size:24px;color:#ef4444;font-weight:bold;">7.3 PSI</div>
                    <div style="font-size:11px;color:#64748b;">DROP RATE: -0.4 PSI/MIN</div>
                  </div>
                  <div style="background:#111827;border:1px solid #f59e0b;border-radius:6px;padding:12px;">
                    <div style="font-size:11px;color:#94a3b8;">USEFUL CONSCIOUSNESS</div>
                    <div style="font-size:22px;color:#f59e0b;font-weight:bold;">3 - 5 MINUTES</div>
                    <div style="font-size:11px;color:#64748b;">AT 28,000 - 30,000 FT</div>
                  </div>
                  <div style="background:#111827;border:1px solid #1e293b;border-radius:6px;padding:12px;">
                    <div style="font-size:11px;color:#94a3b8;">OXYGEN MASKS</div>
                    <div style="font-size:16px;color:#10b981;font-weight:bold;">DEPLOYED (14,000 FT)</div>
                    <div style="font-size:11px;color:#64748b;">12-15 MIN CHEMICAL SUPPLY</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }
    }
  };
  window.CUSTOM_SCENES['cabin_pressure_01'] = scene;
  window.GLOBE_SCENES['cabin_pressure_01'] = scene;
})();
