window.registerGlobeScene('dental_xray_match_03', {
  fullCover: true,
  dimMap: true,
  render(layer, t, dur, args, u) {
    if (!layer.dataset.init) {
      layer.dataset.init = '1';
      layer.innerHTML = `
        <style>
          .dx03-bg { position:absolute; inset:0; background:#05080d; font-family:'Inter','DejaVu Sans',Arial,sans-serif; color:#e2e8f0; overflow:hidden; }
          .dx03-grid { position:absolute; inset:0; background-image:linear-gradient(rgba(56,189,248,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(56,189,248,0.08) 1px, transparent 1px); background-size:36px 36px; }
          .dx03-head { position:absolute; top:38px; left:64px; right:64px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid rgba(56,189,248,0.28); padding-bottom:12px; }
          .dx03-title { font-size:23px; font-weight:800; letter-spacing:2.4px; color:#f8fafc; }
          .dx03-badge { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:12px; letter-spacing:1.6px; color:#38bdf8; border:1px solid rgba(56,189,248,0.45); padding:4px 10px; border-radius:3px; background:rgba(56,189,248,0.10); }
          .dx03-frame { position:absolute; top:112px; width:490px; height:420px; background:rgba(6,13,22,0.94); border:1px solid rgba(56,189,248,0.35); border-radius:6px; overflow:hidden; box-shadow:0 16px 40px rgba(0,0,0,0.75); }
          .dx03-fhead { background:rgba(56,189,248,0.10); border-bottom:1px solid rgba(56,189,248,0.25); padding:12px 18px; }
          .dx03-ftitle { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:14px; font-weight:800; letter-spacing:1.5px; color:#38bdf8; }
          .dx03-fsub { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:12px; letter-spacing:1.1px; color:#cbd5e1; margin-top:4px; }
          .dx03-scan { position:absolute; left:0; right:0; height:3px; background:#38bdf8; box-shadow:0 0 18px 4px rgba(56,189,248,0.75); pointer-events:none; }
          .dx03-overlay { position:absolute; inset:0; width:1280px; height:720px; pointer-events:none; z-index:4; }
          .dx03-foot { position:absolute; left:64px; right:64px; bottom:42px; display:flex; align-items:center; justify-content:space-between; border-top:1px solid rgba(255,255,255,0.14); padding-top:16px; }
          .dx03-doc { font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:15px; font-weight:700; letter-spacing:1.8px; color:#cbd5e1; }
          .dx03-stamp { position:absolute; left:50%; bottom:108px; z-index:6; border:4px solid #f59e0b; color:#f59e0b; background:rgba(12,9,4,0.92); padding:11px 28px; font-family:'JetBrains Mono','DejaVu Sans Mono',monospace; font-size:25px; font-weight:900; letter-spacing:3px; border-radius:4px; box-shadow:0 0 34px rgba(245,158,11,0.45); white-space:nowrap; }
        </style>
        <div class="dx03-bg" id="dx03-root">
          <div class="dx03-grid"></div>
          <div class="dx03-head" id="dx03-head">
            <div class="dx03-title">FORENSIC ODONTOLOGY • PRE-DNA IDENTIFICATION</div>
            <div class="dx03-badge">LAB COMPARISON // 1986</div>
          </div>

          <div class="dx03-frame" id="dx03-left" style="left:64px;">
            <div class="dx03-fhead">
              <div class="dx03-ftitle">RECOVERED REMAINS (LAKE ZOAR)</div>
              <div class="dx03-fsub">TOOTH FRAGMENT & GOLD CROWN</div>
            </div>
            <svg viewBox="0 0 490 350" style="width:100%; height:350px;">
              <rect x="20" y="18" width="450" height="314" fill="#03070c" stroke="rgba(56,189,248,0.18)" />
              <g transform="translate(245,175)">
                <path d="M-44,-78 C-26,-92 26,-92 44,-78 C54,-56 50,-16 42,10 C32,48 24,82 14,96 C6,88 0,60 -4,44 C-10,64 -18,88 -26,94 C-38,76 -42,36 -46,8 C-52,-20 -54,-56 -44,-78 Z" fill="rgba(186,230,253,0.16)" stroke="#bae6fd" stroke-width="2.5" />
                <path d="M-42,-74 C-24,-88 24,-88 42,-74 C48,-54 46,-26 38,-14 L-38,-14 C-46,-26 -48,-54 -42,-74 Z" fill="rgba(245,158,11,0.42)" stroke="#f59e0b" stroke-width="3" />
                <path d="M-12,-14 L-6,40 M10,-14 L14,56" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" opacity="0.8" />
                <circle id="dx03-lp1" cx="32" cy="-58" r="6" fill="#f59e0b" />
                <circle id="dx03-lp2" cx="28" cy="-14" r="6" fill="#f59e0b" />
                <circle id="dx03-lp3" cx="14" cy="54" r="6" fill="#f59e0b" />
              </g>
            </svg>
            <div class="dx03-scan" id="dx03-s1"></div>
          </div>

          <div class="dx03-frame" id="dx03-right" style="right:64px;">
            <div class="dx03-fhead">
              <div class="dx03-ftitle">ANTEMORTEM DENTAL X-RAY</div>
              <div class="dx03-fsub">HELLE CRAFTS (PRE-NOV 1986)</div>
            </div>
            <svg viewBox="0 0 490 350" style="width:100%; height:350px;">
              <rect x="20" y="18" width="450" height="314" fill="#03070c" stroke="rgba(56,189,248,0.18)" />
              <g opacity="0.38" stroke="#7dd3fc" stroke-width="2" fill="rgba(125,211,252,0.08)">
                <path d="M72,96 C88,82 132,82 146,96 L142,210 C130,248 118,266 108,268 C94,264 82,240 76,204 Z" />
                <path d="M342,98 C358,84 402,84 416,98 L412,208 C400,246 388,264 378,266 C364,262 352,238 346,202 Z" />
              </g>
              <g transform="translate(245,175)">
                <path d="M-44,-78 C-26,-92 26,-92 44,-78 C54,-56 50,-16 42,10 C32,48 24,82 14,96 C6,88 0,60 -4,44 C-10,64 -18,88 -26,94 C-38,76 -42,36 -46,8 C-52,-20 -54,-56 -44,-78 Z" fill="rgba(186,230,253,0.18)" stroke="#e0f2fe" stroke-width="2.5" />
                <path d="M-42,-74 C-24,-88 24,-88 42,-74 C48,-54 46,-26 38,-14 L-38,-14 C-46,-26 -48,-54 -42,-74 Z" fill="rgba(245,158,11,0.42)" stroke="#f59e0b" stroke-width="3" />
                <path d="M-12,-14 L-6,40 M10,-14 L14,56" stroke="#38bdf8" stroke-width="2" stroke-dasharray="4 3" opacity="0.85" />
                <circle id="dx03-rp1" cx="-32" cy="-58" r="6" fill="#f59e0b" />
                <circle id="dx03-rp2" cx="-28" cy="-14" r="6" fill="#f59e0b" />
                <circle id="dx03-rp3" cx="-14" cy="54" r="6" fill="#f59e0b" />
              </g>
            </svg>
            <div class="dx03-scan" id="dx03-s2"></div>
          </div>

          <svg class="dx03-overlay" viewBox="0 0 1280 720">
            <line id="dx03-m1" x1="341" y1="292" x2="939" y2="292" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="598" stroke-dashoffset="598" />
            <line id="dx03-m2" x1="337" y1="336" x2="943" y2="336" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="606" stroke-dashoffset="606" />
            <line id="dx03-m3" x1="323" y1="404" x2="957" y2="404" stroke="#f59e0b" stroke-width="2.2" stroke-dasharray="634" stroke-dashoffset="634" />
            <g id="dx03-mlbl" font-family="JetBrains Mono, DejaVu Sans Mono, monospace" font-size="11" fill="#fde68a" text-anchor="middle">
              <rect x="572" y="274" width="136" height="20" rx="3" fill="rgba(5,8,13,0.9)" stroke="#f59e0b" stroke-width="1" />
              <text x="640" y="288">CROWN CONTOUR</text>
              <rect x="572" y="318" width="136" height="20" rx="3" fill="rgba(5,8,13,0.9)" stroke="#f59e0b" stroke-width="1" />
              <text x="640" y="332">MARGIN FIT</text>
              <rect x="572" y="386" width="136" height="20" rx="3" fill="rgba(5,8,13,0.9)" stroke="#f59e0b" stroke-width="1" />
              <text x="640" y="400">ROOT STRUCTURE</text>
            </g>
          </svg>

          <div class="dx03-stamp" id="dx03-stamp">POSITIVE X-RAY MATCH</div>

          <div class="dx03-foot" id="dx03-foot">
            <div class="dx03-doc">DR. CONSTANTINE KARAZULAS • MAY 1988 TESTIMONY</div>
            <div class="dx03-badge" style="color:#f59e0b; border-color:rgba(245,158,11,0.5);">ID STATUS: VERIFIED</div>
          </div>
        </div>
      `;
    }

    const head = layer.querySelector('#dx03-head');
    const leftF = layer.querySelector('#dx03-left');
    const rightF = layer.querySelector('#dx03-right');
    const s1 = layer.querySelector('#dx03-s1'), s2 = layer.querySelector('#dx03-s2');
    const m1 = layer.querySelector('#dx03-m1'), m2 = layer.querySelector('#dx03-m2'), m3 = layer.querySelector('#dx03-m3');
    const mlbl = layer.querySelector('#dx03-mlbl');
    const foot = layer.querySelector('#dx03-foot');
    const stamp = layer.querySelector('#dx03-stamp');
    const pts = ['#dx03-lp1','#dx03-rp1','#dx03-lp2','#dx03-rp2','#dx03-lp3','#dx03-rp3'].map(s => layer.querySelector(s));

    // 0s - 3s: Hien 2 khung lab X-quang
    head.style.opacity = u.easeOutCubic(u.clamp(t / 0.7, 0, 1)).toFixed(3);
    const pF = u.easeOutCubic(u.clamp((t - 0.5) / 1.1, 0, 1));
    const shiftClose = u.easeInOutCubic(u.clamp((t - 8.0) / 1.4, 0, 1));
    const xOffset = u.lerp(0, 34, shiftClose);
    leftF.style.opacity = pF.toFixed(3);
    rightF.style.opacity = pF.toFixed(3);
    leftF.style.transform = `translateX(${(u.lerp(-24, 0, pF) + xOffset).toFixed(1)}px)`;
    rightF.style.transform = `translateX(${(u.lerp(24, 0, pF) - xOffset).toFixed(1)}px)`;

    // 3s - 8s: Tia quet laser + 3 diem khop + 3 duong giong
    const scanP = u.clamp((t - 3.0) / 2.6, 0, 1);
    const scanVis = t >= 3.0 && t <= 5.8 ? (1 - Math.abs(scanP - 0.5) * 1.4) : 0;
    const scanY = u.lerp(68, 412, scanP);
    s1.style.top = `${scanY.toFixed(1)}px`;
    s2.style.top = `${scanY.toFixed(1)}px`;
    s1.style.opacity = u.clamp(scanVis, 0, 1).toFixed(3);
    s2.style.opacity = u.clamp(scanVis, 0, 1).toFixed(3);

    const k1 = u.easeOutCubic(u.clamp((t - 4.0) / 0.7, 0, 1));
    const k2 = u.easeOutCubic(u.clamp((t - 4.9) / 0.7, 0, 1));
    const k3 = u.easeOutCubic(u.clamp((t - 5.8) / 0.7, 0, 1));
    pts[0].style.opacity = k1.toFixed(3); pts[1].style.opacity = k1.toFixed(3);
    pts[2].style.opacity = k2.toFixed(3); pts[3].style.opacity = k2.toFixed(3);
    pts[4].style.opacity = k3.toFixed(3); pts[5].style.opacity = k3.toFixed(3);

    const lineFade = 1 - u.clamp((t - 8.2) / 0.6, 0, 1) * 0.45;
    m1.setAttribute('stroke-dashoffset', ((1 - k1) * 598).toFixed(1));
    m2.setAttribute('stroke-dashoffset', ((1 - k2) * 606).toFixed(1));
    m3.setAttribute('stroke-dashoffset', ((1 - k3) * 634).toFixed(1));
    m1.style.opacity = (k1 * lineFade).toFixed(3);
    m2.style.opacity = (k2 * lineFade).toFixed(3);
    m3.style.opacity = (k3 * lineFade).toFixed(3);
    mlbl.style.opacity = (u.clamp((t - 6.2) / 0.7, 0, 1) * lineFade).toFixed(3);

    // 8s - 14s: Sang dong bo + chu thich bac si + dong dau xac nhan
    if (shiftClose > 0.2) {
      const glow = `0 0 ${(26 * shiftClose).toFixed(1)}px rgba(245,158,11,${(0.35 * shiftClose).toFixed(2)})`;
      leftF.style.borderColor = `rgba(245,158,11,${(0.35 + 0.55 * shiftClose).toFixed(2)})`;
      rightF.style.borderColor = `rgba(245,158,11,${(0.35 + 0.55 * shiftClose).toFixed(2)})`;
      leftF.style.boxShadow = glow;
      rightF.style.boxShadow = glow;
    }

    foot.style.opacity = u.easeOutCubic(u.clamp((t - 8.4) / 0.8, 0, 1)).toFixed(3);
    const pSt = u.easeOutCubic(u.clamp((t - 9.4) / 0.35, 0, 1));
    stamp.style.opacity = pSt.toFixed(3);
    stamp.style.transform = `translateX(-50%) rotate(-4deg) scale(${u.lerp(2.0, 1.0, pSt).toFixed(3)})`;
  }
});
