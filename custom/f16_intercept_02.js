(function () {
  const scene = {
    render(el, t) {
      if (!el.dataset.init) {
        el.dataset.init = '1';
        el.innerHTML = `
          <div style="position:absolute;inset:0;background:#050811;font-family:monospace;color:#cbd5e1;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;">
            <div style="width:90%;max-width:1100px;background:#0a0f1d;border:1px solid #1e293b;border-radius:8px;padding:25px;box-shadow:0 10px 30px rgba(0,0,0,0.5);">
              <div style="display:flex;justify-content:space-between;border-bottom:1px solid #334155;padding-bottom:12px;margin-bottom:15px;">
                <span style="color:#38bdf8;font-weight:bold;font-size:16px;">HELLENIC AIR FORCE INTERCEPT // 111th COMBAT WING</span>
                <span style="color:#ef4444;font-weight:bold;font-size:14px;">VISUAL OBSERVATION (11:24 - 11:49 AM)</span>
              </div>
              <div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;">
                <div style="background:#040711;border:1px solid #38bdf8;border-radius:6px;padding:15px;height:280px;position:relative;display:flex;flex-direction:column;justify-content:center;align-items:center;">
                  <div style="font-size:11px;color:#38bdf8;position:absolute;top:10px;left:15px;">F-16 HUD SIMULATION // RANGE: 50M</div>
                  <svg width="380" height="200" viewBox="0 0 380 200">
                    <line x1="30" y1="100" x2="350" y2="100" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4,4"/>
                    <line x1="190" y1="20" x2="190" y2="180" stroke="#38bdf8" stroke-width="1" stroke-dasharray="4,4"/>
                    <rect x="120" y="60" width="140" height="80" fill="none" stroke="#ef4444" stroke-width="2"/>
                    <text x="130" y="52" fill="#ef4444" font-size="10" font-weight="bold">TARGET: HCY 522 (B737)</text>
                    <text x="130" y="155" fill="#38bdf8" font-size="9">RANGE: 48M // SPD: 420KTS // ALT: FL340</text>
                    <circle cx="190" cy="100" r="12" fill="none" stroke="#38bdf8" stroke-width="1.5"/>
                  </svg>
                </div>
                <div style="display:flex;flex-direction:column;justify-content:space-between;gap:10px;">
                  <div style="background:#111827;border-left:4px solid #ef4444;padding:12px;border-radius:4px;">
                    <div style="font-size:11px;color:#94a3b8;font-weight:bold;">COCKPIT OBSERVATION (11:25 AM)</div>
                    <div style="font-size:13px;color:#f87171;margin-top:5px;line-height:1.4;">
                      • CAPTAIN'S SEAT: VACANT<br>
                      • FIRST OFFICER: SLUMPED OVER CONTROLS
                    </div>
                  </div>
                  <div style="background:#111827;border-left:4px solid #f59e0b;padding:12px;border-radius:4px;">
                    <div style="font-size:11px;color:#94a3b8;font-weight:bold;">CABIN OBSERVATION (11:28 AM)</div>
                    <div style="font-size:13px;color:#fbbf24;margin-top:5px;line-height:1.4;">
                      • OXYGEN MASKS DEPLOYED<br>
                      • PASSENGERS UNRESPONSIVE IN SEATS
                    </div>
                  </div>
                  <div style="background:#111827;border-left:4px solid #10b981;padding:12px;border-radius:4px;">
                    <div style="font-size:11px;color:#94a3b8;font-weight:bold;">CRITICAL OBSERVATION (11:49 AM)</div>
                    <div style="font-size:13px;color:#34d399;margin-top:5px;line-height:1.4;">
                      • ANDREAS PRODROMOU ENTERS COCKPIT<br>
                      • TAKES CAPTAIN'S SEAT // WAVES AT F-16
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;
      }
    }
  };
  window.CUSTOM_SCENES['f16_intercept_02'] = scene;
  window.GLOBE_SCENES['f16_intercept_02'] = scene;
})();
