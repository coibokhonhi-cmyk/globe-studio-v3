window.registerGlobeScene('alibi_contradiction_01', {
  fullCover: false,
  dimMap: true,
  render(layer, t, dur, args, u) {
    if (!layer.dataset.init) {
      layer.dataset.init = '1';
      layer.innerHTML = `
        <style>
          .ac01-wrap { position:absolute; left:70px; right:70px; top:84px; bottom:102px; display:flex; flex-direction:column; justify-content:space-between; font-family:'Inter','DejaVu Sans',Arial,sans-serif; color:#f1f5f9; }
          .ac01-panel { position:relative; width:100%; height:100%; background:rgba(9,11,16,0.90); border:1px solid rgba(255,255,255,0.14); border-radius:8px; padding:26px 34px 24px; box-sizing:border-box; box-shadow:0 24px 60px rgba(0,0,0,0.75); display:flex; flex-direction:column; justify-content:space-between; overflow:hidden; }
          .ac01-head { display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid rgba(255,255,255,0.12); padding-bottom:14px; }
          .ac01-title { font-size:22px; font-weight:800; letter-spacing:2.4px; color:#f8fafc; }
          .ac01-tag { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:12px; letter-spacing:1.6px; color:#f59e0b; border:1px solid rgba(245,158,11,0.45); padding:4px 10px; border-radius:3px; background:rgba(245,158,11,0.10); }
          .ac01-cards-area { position:relative; display:flex; align-items:center; justify-content:space-between; gap:44px; margin:12px 0; flex:1; }
          .ac01-svg { position:absolute; inset:0; width:100%; height:100%; pointer-events:none; z-index:1; }
          .ac01-card { position:relative; z-index:2; flex:1; background:rgba(15,19,28,0.95); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:20px 20px 22px; box-sizing:border-box; min-height:205px; display:flex; flex-direction:column; justify-content:space-between; }
          .ac01-step { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:12px; letter-spacing:1.8px; color:#94a3b8; display:flex; justify-content:space-between; }
          .ac01-date { color:#f59e0b; font-weight:700; }
          .ac01-quote { font-size:20px; font-weight:700; line-height:1.35; color:#f8fafc; margin:14px 0; }
          .ac01-loc { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:13px; letter-spacing:1.6px; color:#38bdf8; padding-top:10px; border-top:1px dashed rgba(255,255,255,0.14); }
          .ac01-bottom { position:relative; z-index:2; background:rgba(17,21,30,0.96); border:1px solid rgba(255,255,255,0.14); border-radius:6px; padding:16px 26px; display:flex; align-items:center; justify-content:space-between; font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; }
          .ac01-col { flex:1; text-align:center; }
          .ac01-col-lbl { font-size:12px; letter-spacing:1.8px; color:#94a3b8; margin-bottom:5px; }
          .ac01-col-val { font-size:21px; font-weight:800; letter-spacing:1.4px; }
          .ac01-div { width:2px; height:42px; background:rgba(255,255,255,0.18); margin:0 20px; }
          .ac01-stamp { position:absolute; right:48px; bottom:74px; z-index:5; border:4px solid #ef4444; color:#ef4444; background:rgba(20,5,8,0.88); padding:10px 22px; font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:24px; font-weight:900; letter-spacing:3px; border-radius:4px; box-shadow:0 0 28px rgba(239,68,68,0.45); pointer-events:none; }
        </style>
        <div class="ac01-wrap">
          <div class="ac01-panel" id="ac01-panel">
            <div class="ac01-head">
              <div class="ac01-title">STATEMENT COMPARISON • RICHARD CRAFTS</div>
              <div class="ac01-tag">CASE CONTRADICTION LOG</div>
            </div>
            <div class="ac01-cards-area">
              <svg class="ac01-svg" viewBox="0 0 1070 240" preserveAspectRatio="none">
                <line id="ac01-l1" x1="330" y1="120" x2="375" y2="120" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 6" />
                <line id="ac01-l2" x1="695" y1="120" x2="740" y2="120" stroke="#94a3b8" stroke-width="3" stroke-dasharray="8 6" />
              </svg>
              <div class="ac01-card" id="ac01-c1">
                <div class="ac01-step"><span>STATEMENT 01</span><span class="ac01-date">NOV 19</span></div>
                <div class="ac01-quote">"LEFT FOR RELATIVE'S HOUSE"</div>
                <div class="ac01-loc">LOCATION: WESTPORT</div>
              </div>
              <div class="ac01-card" id="ac01-c2">
                <div class="ac01-step"><span>STATEMENT 02</span><span class="ac01-date">LATE NOV</span></div>
                <div class="ac01-quote">"VISITING MOTHER IN DENMARK"</div>
                <div class="ac01-loc">LOCATION: DENMARK</div>
              </div>
              <div class="ac01-card" id="ac01-c3">
                <div class="ac01-step"><span>STATEMENT 03</span><span class="ac01-date">DEC 4 INTERVIEW</span></div>
                <div class="ac01-quote">"FRIEND IN CANARY ISLANDS"</div>
                <div class="ac01-loc">LOCATION: CANARY ISLANDS</div>
              </div>
            </div>
            <div class="ac01-bottom" id="ac01-bot">
              <div class="ac01-col">
                <div class="ac01-col-lbl">WITNESSES</div>
                <div class="ac01-col-val" style="color:#f59e0b;">LAST SEEN NOV 18</div>
              </div>
              <div class="ac01-div"></div>
              <div class="ac01-col">
                <div class="ac01-col-lbl">RICHARD'S CLAIM</div>
                <div class="ac01-col-val" style="color:#ef4444;">LAST SEEN NOV 19</div>
              </div>
            </div>
            <div class="ac01-stamp" id="ac01-stamp">STORY & DATE SHIFT</div>
          </div>
        </div>
      `;
    }

    const panel = layer.querySelector('#ac01-panel');
    const c1 = layer.querySelector('#ac01-c1');
    const c2 = layer.querySelector('#ac01-c2');
    const c3 = layer.querySelector('#ac01-c3');
    const l1 = layer.querySelector('#ac01-l1');
    const l2 = layer.querySelector('#ac01-l2');
    const bot = layer.querySelector('#ac01-bot');
    const stamp = layer.querySelector('#ac01-stamp');

    // 0s - 3s: Khung truot vao, the 1 & 2 hien
    const pIn = u.easeOutCubic(u.clamp(t / 0.8, 0, 1));
    let shakeX = 0, shakeY = 0;
    if (t >= 9.2 && t <= 9.85) {
      const k = 1 - (t - 9.2) / 0.65;
      shakeX = Math.sin((t - 9.2) * 62) * 7 * k;
      shakeY = Math.cos((t - 9.2) * 50) * 5 * k;
    }
    panel.style.transform = `translate(${shakeX.toFixed(1)}px, ${(u.lerp(28, 0, pIn) + shakeY).toFixed(1)}px)`;

    const p1 = u.easeOutCubic(u.clamp((t - 0.5) / 0.7, 0, 1));
    c1.style.opacity = p1.toFixed(3);
    c1.style.transform = `translateY(${u.lerp(18, 0, p1).toFixed(1)}px)`;

    const p2 = u.easeOutCubic(u.clamp((t - 1.4) / 0.7, 0, 1));
    c2.style.opacity = p2.toFixed(3);
    c2.style.transform = `translateY(${u.lerp(18, 0, p2).toFixed(1)}px)`;

    const pl1 = u.clamp((t - 1.1) / 0.6, 0, 1);
    l1.style.opacity = pl1.toFixed(3);

    // 3s - 7s: The 3 dap sang vien gold, duong noi chuyen do
    const p3 = u.easeOutCubic(u.clamp((t - 3.2) / 0.7, 0, 1));
    c3.style.opacity = p3.toFixed(3);
    c3.style.transform = `translateY(${u.lerp(18, 0, p3).toFixed(1)}px) scale(${u.lerp(0.96, 1, p3).toFixed(3)})`;

    const pl2 = u.clamp((t - 3.0) / 0.6, 0, 1);
    l2.style.opacity = pl2.toFixed(3);

    const goldGlow = u.clamp((t - 3.4) / 0.8, 0, 1);
    c3.style.borderColor = goldGlow > 0.05 ? `rgba(245,158,11,${(0.2 + 0.8 * goldGlow).toFixed(2)})` : 'rgba(255,255,255,0.14)';
    c3.style.boxShadow = goldGlow > 0.05 ? `0 0 ${(26 * goldGlow).toFixed(1)}px rgba(245,158,11,${(0.32 * goldGlow).toFixed(2)})` : 'none';

    const redPhase = u.clamp((t - 4.8) / 1.0, 0, 1);
    const lineColor = redPhase > 0.5 ? '#ef4444' : '#94a3b8';
    l1.setAttribute('stroke', lineColor);
    l2.setAttribute('stroke', lineColor);
    l1.setAttribute('stroke-width', redPhase > 0.5 ? '4' : '3');
    l2.setAttribute('stroke-width', redPhase > 0.5 ? '4' : '3');

    // 7s - 14s: Khung doi chieu ngay + dong dau do
    const pBot = u.easeOutCubic(u.clamp((t - 7.0) / 0.8, 0, 1));
    bot.style.opacity = pBot.toFixed(3);
    bot.style.transform = `translateY(${u.lerp(16, 0, pBot).toFixed(1)}px)`;
    bot.style.borderColor = pBot > 0.5 ? 'rgba(239,68,68,0.55)' : 'rgba(255,255,255,0.14)';

    const pSt = u.easeOutCubic(u.clamp((t - 8.9) / 0.35, 0, 1));
    stamp.style.opacity = pSt.toFixed(3);
    stamp.style.transform = `rotate(-8deg) scale(${u.lerp(2.2, 1.0, pSt).toFixed(3)})`;
  }
});
