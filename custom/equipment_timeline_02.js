window.registerGlobeScene('equipment_timeline_02', {
  fullCover: true,
  dimMap: true,
  render(layer, t, dur, args, u) {
    if (!layer.dataset.init) {
      layer.dataset.init = '1';
      layer.innerHTML = `
        <style>
          .et02-bg { position:absolute; inset:0; background:radial-gradient(circle at 50% 45%, #111827 0%, #07090e 75%); font-family:'Inter','DejaVu Sans',Arial,sans-serif; color:#f1f5f9; overflow:hidden; }
          .et02-grid { position:absolute; inset:0; background-image:linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px); background-size:48px 48px; }
          .et02-stage { position:absolute; inset:0; transform-origin:50% 52%; }
          .et02-head { position:absolute; top:56px; left:72px; right:72px; border-bottom:1px solid rgba(255,255,255,0.14); padding-bottom:16px; display:flex; justify-content:space-between; align-items:flex-end; }
          .et02-title { font-size:26px; font-weight:800; letter-spacing:2.8px; color:#f8fafc; }
          .et02-sub { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:13px; letter-spacing:1.8px; color:#f59e0b; }
          .et02-svg { position:absolute; left:0; top:0; width:1280px; height:720px; }
          .et02-node { position:absolute; width:240px; transform:translateX(-50%); text-align:center; }
          .et02-date { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:24px; font-weight:900; letter-spacing:2px; margin-bottom:8px; }
          .et02-desc { font-size:15px; font-weight:700; line-height:1.4; letter-spacing:0.6px; color:#e2e8f0; background:rgba(15,20,30,0.92); border:1px solid rgba(255,255,255,0.14); padding:10px 14px; border-radius:6px; }
          .et02-delay { margin-top:8px; font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:13px; font-weight:800; letter-spacing:1.2px; padding:6px 10px; border-radius:4px; border:1px solid rgba(239,68,68,0.6); color:#fca5a5; background:rgba(239,68,68,0.16); }
          .et02-gap-box { position:absolute; left:420px; top:326px; height:88px; overflow:hidden; border-top:2px solid #ef4444; border-bottom:2px solid #ef4444; background:repeating-linear-gradient(-45deg, rgba(239,68,68,0.28), rgba(239,68,68,0.28) 12px, rgba(239,68,68,0.08) 12px, rgba(239,68,68,0.08) 24px); display:flex; align-items:center; justify-content:center; }
          .et02-gap-lbl { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:20px; font-weight:900; letter-spacing:2.4px; color:#fef2f2; background:rgba(153,27,27,0.94); padding:6px 16px; border-radius:4px; border:1px solid #f87171; white-space:nowrap; box-shadow:0 0 22px rgba(239,68,68,0.5); }
        </style>
        <div class="et02-bg">
          <div class="et02-grid"></div>
          <div class="et02-stage" id="et02-stage">
            <div class="et02-head" id="et02-head">
              <div class="et02-title">EQUIPMENT & RENTAL TIMELINE • NOVEMBER 1986</div>
              <div class="et02-sub">CHRONOLOGY RECONSTRUCTION</div>
            </div>
            <div class="et02-gap-box" id="et02-gap">
              <div class="et02-gap-lbl" id="et02-gap-lbl">48-HOUR GAP</div>
            </div>
            <svg class="et02-svg" viewBox="0 0 1280 720">
              <defs>
                <filter id="et02-glow"><feGaussianBlur stdDeviation="3.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>
              <line x1="120" y1="370" x2="1160" y2="370" stroke="rgba(255,255,255,0.12)" stroke-width="3" />
              <line id="et02-axis" x1="120" y1="370" x2="1160" y2="370" stroke="#f59e0b" stroke-width="4" filter="url(#et02-glow)" stroke-dasharray="1040" stroke-dashoffset="1040" />
              <circle id="et02-d1" cx="165" cy="370" r="10" fill="#f8fafc" stroke="#07090e" stroke-width="3" />
              <circle id="et02-d2" cx="420" cy="370" r="12" fill="#f59e0b" stroke="#07090e" stroke-width="3" />
              <circle id="et02-d3" cx="835" cy="370" r="12" fill="#ef4444" stroke="#07090e" stroke-width="3" />
              <circle id="et02-d4" cx="1105" cy="370" r="10" fill="#38bdf8" stroke="#07090e" stroke-width="3" />
            </svg>
            <div class="et02-node" id="et02-n1" style="left:165px; top:205px;">
              <div class="et02-date" style="color:#f8fafc;">NOV 17</div>
              <div class="et02-desc">NEW FREEZER DELIVERED</div>
            </div>
            <div class="et02-node" id="et02-n2" style="left:420px; top:418px;">
              <div class="et02-date" style="color:#f59e0b;">NOV 18</div>
              <div class="et02-desc">HELLE LAST SEEN</div>
              <div class="et02-delay" id="et02-delay">NEW TRUCK DELAYED</div>
            </div>
            <div class="et02-node" id="et02-n3" style="left:835px; top:185px; width:280px;">
              <div class="et02-date" style="color:#ef4444;">NOV 20</div>
              <div class="et02-desc" style="border-color:rgba(239,68,68,0.5);">RENTAL TRUCK +<br>WOOD CHIPPER PICKED UP</div>
            </div>
            <div class="et02-node" id="et02-n4" style="left:1105px; top:418px; width:250px;">
              <div class="et02-date" style="color:#38bdf8;">NOV 21</div>
              <div class="et02-desc">TRUCK & CHIPPER RETURNED</div>
            </div>
          </div>
        </div>
      `;
    }

    const stage = layer.querySelector('#et02-stage');
    const head = layer.querySelector('#et02-head');
    const axis = layer.querySelector('#et02-axis');
    const d1 = layer.querySelector('#et02-d1'), d2 = layer.querySelector('#et02-d2');
    const d3 = layer.querySelector('#et02-d3'), d4 = layer.querySelector('#et02-d4');
    const n1 = layer.querySelector('#et02-n1'), n2 = layer.querySelector('#et02-n2');
    const n3 = layer.querySelector('#et02-n3'), n4 = layer.querySelector('#et02-n4');
    const delayEl = layer.querySelector('#et02-delay');
    const gap = layer.querySelector('#et02-gap');
    const gapLbl = layer.querySelector('#et02-gap-lbl');

    // 0s - 4s: Ve truc ngang + moc 17 & 18
    head.style.opacity = u.easeOutCubic(u.clamp(t / 0.7, 0, 1)).toFixed(3);
    const axisP1 = u.easeOutCubic(u.clamp((t - 0.3) / 2.2, 0, 1)) * 0.34;
    const axisP2 = u.easeOutCubic(u.clamp((t - 4.6) / 3.0, 0, 1)) * 0.38;
    const axisP3 = u.easeOutCubic(u.clamp((t - 10.2) / 1.8, 0, 1)) * 0.28;
    const axisTot = u.clamp(axisP1 + axisP2 + axisP3, 0, 1);
    axis.setAttribute('stroke-dashoffset', ((1 - axisTot) * 1040).toFixed(1));

    const p1 = u.easeOutCubic(u.clamp((t - 1.1) / 0.7, 0, 1));
    d1.style.opacity = p1.toFixed(3);
    n1.style.opacity = p1.toFixed(3);
    n1.style.transform = `translate(-50%, ${u.lerp(-14, 0, p1).toFixed(1)}px)`;

    const p2 = u.easeOutCubic(u.clamp((t - 2.3) / 0.8, 0, 1));
    d2.style.opacity = p2.toFixed(3);
    n2.style.opacity = p2.toFixed(3);
    n2.style.transform = `translate(-50%, ${u.lerp(14, 0, p2).toFixed(1)}px)`;

    // 4s - 9s: Nhay do NEW TRUCK DELAYED + keo dan 48-HOUR GAP
    const pDelay = u.clamp((t - 4.0) / 0.5, 0, 1);
    const pulse = t >= 4.0 ? (0.55 + 0.45 * Math.sin((t - 4.0) * 7.5)) : 0;
    delayEl.style.opacity = pDelay.toFixed(3);
    delayEl.style.boxShadow = pDelay > 0.2 ? `0 0 ${(20 * pulse).toFixed(1)}px rgba(239,68,68,${(0.75 * pulse).toFixed(2)})` : 'none';
    delayEl.style.background = `rgba(239,68,68,${(0.16 + 0.28 * pulse).toFixed(2)})`;

    const pGap = u.easeInOutCubic(u.clamp((t - 4.8) / 2.8, 0, 1));
    gap.style.width = `${(415 * pGap).toFixed(1)}px`;
    gap.style.opacity = pGap > 0.01 ? '1' : '0';
    gapLbl.style.opacity = u.easeOutCubic(u.clamp((t - 6.2) / 0.8, 0, 1)).toFixed(3);

    // 9s - 18s: Bat sang NOV 20, NOV 21 + zoom nhe toan truc
    const p3 = u.easeOutCubic(u.clamp((t - 9.0) / 0.9, 0, 1));
    d3.style.opacity = p3.toFixed(3);
    n3.style.opacity = p3.toFixed(3);
    n3.style.transform = `translate(-50%, ${u.lerp(-16, 0, p3).toFixed(1)}px)`;

    const p4 = u.easeOutCubic(u.clamp((t - 11.4) / 0.9, 0, 1));
    d4.style.opacity = p4.toFixed(3);
    n4.style.opacity = p4.toFixed(3);
    n4.style.transform = `translate(-50%, ${u.lerp(16, 0, p4).toFixed(1)}px)`;

    const zoomP = u.easeInOutCubic(u.clamp((t - 9.0) / 9.0, 0, 1));
    stage.style.transform = `scale(${u.lerp(1.0, 1.055, zoomP).toFixed(4)})`;
  }
});
