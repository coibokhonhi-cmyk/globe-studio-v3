const http = require('http');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright');

const ROOT = process.cwd();
const INPUT_DIR = path.join(ROOT, 'input');
const ASSETS_DIR = path.join(ROOT, 'assets');
const SFX_DIR = path.join(ROOT, 'sfx');
const PLUGINS_DIR = path.join(ROOT, 'plugins');
const CUSTOM_DIR = path.join(ROOT, 'custom');

function getSceneScripts() {
  const out = [];
  for (const dir of [PLUGINS_DIR, CUSTOM_DIR]) {
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir).sort()) {
      if (/\.js$/i.test(f)) out.push(path.join(dir, f));
    }
  }
  return out;
}
const TMP_ROOT = path.join(os.tmpdir(), 'globe_v3_work');
const CHUNK_DIR = path.join(TMP_ROOT, 'chunks');
const SFX_BATCH_DIR = path.join(TMP_ROOT, 'sfx_batches');
const PORT = 8787;
const RAW_FILE = path.join(ROOT, 'raw_globe_video.mp4');
const OUT_FILE = path.join(ROOT, process.env.OUT_NAME || 'output_1080p.mp4');
const CHUNK_SEC = Math.max(15, parseInt(process.env.CHUNK_SEC || '120', 10));
const SFX_GAIN_MULT = Math.max(0.2, parseFloat(process.env.SFX_GAIN || '1.15'));
const SFX_TARGET_PEAK_DB = -3.0;
const sfxPeakCache = new Map();

const DEFAULT_TEST_SCRIPT = `
# TEST GLOBE STUDIO v3.0 (32s) — CHAPTER + LABELS + STAT + QUOTE + PHOTO FULL
00:00.0 | CASE "CASE FILE #1986 • GLOBE STUDIO v3.0"
00:00.0 | AMB night 0.20
00:00.0 | CHAPTER "ACT I" "THE DISAPPEARANCE" 3.2 "ACT I / II"
00:03.2 | HUD "NORTH AMERICA • WINTER 1986" "CONNECTICUT, USA"
00:03.2 | MAP satellite
00:03.2 | LABELS on
00:03.2 | SFX whoosh 0.72
00:03.2 | FLY 41.4048 -73.2412 13.6 48 -12 4.8
00:08.0 | TIMELINE "1986" "NOV 18 • 21:14"
00:08.0 | HUD "PRIMARY CRIME SCENE" "LAKE ZOAR, CONNECTICUT"
00:08.2 | PIN p1 41.4048 -73.2412 "LAKE ZOAR BRIDGE" red
00:08.2 | ZONE z1 41.4048 -73.2412 95 "SEARCH RADIUS"
00:08.2 | ORBIT 3.2 18 0.15 2
00:11.4 | MAP dark
00:11.4 | HUD "TACTICAL OVERLAY" "SUSPECT ROUTE"
00:11.4 | FLY 41.4094 -73.2724 12.6 44 6 2.0
00:13.4 | PIN p2 41.4140 -73.3036 "NEWTOWN RESIDENCE" gold
00:13.8 | ROUTE r1 "41.4140,-73.3036;41.4126,-73.2895;41.4092,-73.2740;41.4064,-73.2580;41.4048,-73.2412" "ROUTE 34 • 9 MIN" gold 2.2
00:14.8 | STRING p2 p1 "5.4 KM DIRECT" red 1.4
00:17.2 | STAT "5.4 KM" "FROM ALIBI TO CRIME SCENE" red
00:17.2 | SFX boom 0.80
00:19.8 | STAT_CLOSE
00:19.8 | CHAPTER "ACT II" "THE EVIDENCE" 2.8 "ACT II / II" clear
00:22.6 | MAP satellite
00:22.6 | LABELS off
00:22.6 | QUOTE "I stayed home all night during the blizzard." "SUSPECT STATEMENT • NOV 1986"
00:25.8 | QUOTE_CLOSE
00:25.8 | PRESS "THE HARTFORD COURANT" "DEC 1986" "POLICE SEARCH LAKE ZOAR RIVERBANK" "LAKE ZOAR RIVERBANK" left
00:28.2 | PRESS_CLOSE
00:28.2 | PHOTO auto "LAKE ZOAR — SCENE #01" "NOV 1986" "Physical evidence recovered along the riverbank." full
00:31.2 | PHOTO_CLOSE all
00:31.2 | TIMELINE off
`;

const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp'
};

let SEEK_META = null;

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const cleanUrl = decodeURIComponent((req.url || '/').split('?')[0]);
      if (cleanUrl === '/__seek_meta.json') {
        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify(SEEK_META || {}));
        return;
      }
      const relPath = cleanUrl === '/' ? 'globe_studio.html' : cleanUrl.replace(/^\/+/, '');
      const fullPath = path.join(ROOT, relPath);
      if (!fullPath.startsWith(ROOT) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        res.writeHead(404); res.end('Not found'); return;
      }
      const ext = path.extname(fullPath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(fullPath).pipe(res);
    });
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

function getMediaDurationSec(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return 0;
  const r = spawnSync('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration',
    '-of', 'default=noprint_wrappers=1:nokey=1', filePath
  ], { encoding: 'utf8' });
  const v = parseFloat((r.stdout || '').trim());
  return Number.isFinite(v) ? v : 0;
}

function findInputAssets() {
  const audioExts = /\.(mp3|wav|m4a|ogg)$/i;
  const imgExts = /\.(jpg|jpeg|png|webp)$/i;
  const files = fs.existsSync(INPUT_DIR) ? fs.readdirSync(INPUT_DIR).sort() : [];
  const scriptPath = path.join(INPUT_DIR, 'script.txt');
  const rawScript = fs.existsSync(scriptPath) ? fs.readFileSync(scriptPath, 'utf8') : '';
  const isGlobeScript = /^\s*\d+:\d+(?:\.\d+)?\s*\|\s*(FLY|ORBIT|MAP|LABELS|PIN|STRING|ROUTE|ZONE|PHOTO|PRESS|CHAPTER|QUOTE|STAT|BGM|SCENE)\b/im.test(rawScript);

  const voName = files.find((f) => /^vo\./i.test(f) && audioExts.test(f));
  const bgmFiles = files.filter((f) => /^bgm/i.test(f) && audioExts.test(f)).map((f) => ({
    name: f.toLowerCase(),
    base: f.toLowerCase().replace(audioExts, ''),
    path: path.join(INPUT_DIR, f)
  }));
  const inputImgs = files.filter((f) => imgExts.test(f)).map((f) => ({ name: f.toLowerCase(), url: '/input/' + encodeURIComponent(f) }));
  const assetImgs = fs.existsSync(ASSETS_DIR)
    ? fs.readdirSync(ASSETS_DIR).sort().filter((f) => imgExts.test(f)).map((f) => ({ name: f.toLowerCase(), url: '/assets/' + encodeURIComponent(f) }))
    : [];

  return {
    useCustomScript: isGlobeScript,
    scriptText: isGlobeScript ? rawScript : DEFAULT_TEST_SCRIPT,
    voFile: isGlobeScript && voName ? path.join(INPUT_DIR, voName) : null,
    bgmFiles,
    allImgs: [...inputImgs, ...assetImgs]
  };
}

function resolveBgmFile(rawName, bgmFiles) {
  const key = String(rawName || '').trim().toLowerCase().replace(/\.(mp3|wav|m4a|ogg)$/i, '');
  if (!key) return null;
  const found = bgmFiles.find((b) => b.name === rawName.toLowerCase() || b.base === key || b.name.startsWith(key));
  if (found) return found.path;
  const direct = path.join(INPUT_DIR, rawName);
  return fs.existsSync(direct) ? direct : null;
}

function resolvePhotoUrl(name, allImgs) {
  if (!allImgs.length) return '';
  const key = String(name || 'auto').trim().toLowerCase();
  const autoM = key.match(/^auto(\d+)$/);
  if (autoM) {
    const idx = Math.max(0, parseInt(autoM[1], 10) - 1);
    return (allImgs[idx] || allImgs[0]).url;
  }
  if (!key || key === 'auto') return allImgs[0].url;
  const exact = allImgs.find((i) => i.name === key || i.name.startsWith(key + '.'));
  return exact ? exact.url : allImgs[0].url;
}

function findSfxFile(rawName) {
  const key = String(rawName || '').trim().toLowerCase().replace(/\.(mp3|wav|ogg|m4a)$/i, '');
  if (!key) return null;
  for (const ext of ['.wav', '.mp3', '.ogg', '.m4a']) {
    const p = path.join(SFX_DIR, key + ext);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function findAmbFile(rawName) {
  const clean = String(rawName || '').trim().toLowerCase().replace(/\.(mp3|wav|ogg|m4a)$/i, '');
  if (!clean) return null;
  const pref = clean.startsWith('amb_') ? clean : 'amb_' + clean;
  for (const name of [pref, clean]) {
    const f = findSfxFile(name);
    if (f) return f;
  }
  return null;
}

function listSfxFiles() {
  if (!fs.existsSync(SFX_DIR)) return [];
  return fs.readdirSync(SFX_DIR).filter((f) => /\.(mp3|wav|ogg|m4a)$/i.test(f)).sort();
}

function findFirstSfx(names) {
  const arr = Array.isArray(names) ? names : [names];
  for (const n of arr) {
    const f = findSfxFile(n);
    if (f) return { name: String(n).toLowerCase(), file: f };
  }
  return null;
}

function measurePeakDb(filePath) {
  if (sfxPeakCache.has(filePath)) return sfxPeakCache.get(filePath);
  const res = spawnSync('ffmpeg', [
    '-hide_banner', '-i', filePath, '-af', 'volumedetect', '-f', 'null', '-'
  ], { encoding: 'utf8' });
  const m = String(res.stderr || '').match(/max_volume:\s*(-?\d+(?:\.\d+)?)\s*dB/i);
  const db = m ? parseFloat(m[1]) : null;
  sfxPeakCache.set(filePath, db);
  return db;
}

function getSfxNormalizedVol(filePath, cueVol) {
  const peakDb = measurePeakDb(filePath);
  let norm = 1.0;
  if (Number.isFinite(peakDb) && peakDb > -60) {
    norm = Math.pow(10, (SFX_TARGET_PEAK_DB - peakDb) / 20);
  }
  const gain = Math.max(0.5, Math.min(4.5, norm * SFX_GAIN_MULT));
  return Number((Math.max(0.05, cueVol) * gain).toFixed(3));
}

function dedupeSfxCues(cues) {
  const manuals = cues.filter((c) => !c.auto);
  const sorted = [...cues].sort((a, b) => (a.ms - b.ms) || ((a.auto ? 1 : 0) - (b.auto ? 1 : 0)));
  const out = [];
  const lastAutoByFile = new Map();
  for (const c of sorted) {
    if (c.auto) {
      if (manuals.some((m) => Math.abs(m.ms - c.ms) <= 600)) continue;
      const prevMs = lastAutoByFile.get(c.file);
      if (prevMs !== undefined && Math.abs(c.ms - prevMs) <= 700) continue;
      lastAutoByFile.set(c.file, c.ms);
    }
    out.push(c);
  }
  return out;
}

function sliceSegmentsToWindow(segs, winStartMs, winEndMs) {
  return segs.map((s) => {
    if (s.endMs <= winStartMs || s.startMs >= winEndMs) return null;
    return {
      ...s,
      startMs: Math.max(0, s.startMs - winStartMs),
      endMs: Math.min(winEndMs, s.endMs) - winStartMs
    };
  }).filter((s) => s && s.endMs - s.startMs >= 150);
}

function tokenizeArgs(str) {
  const tokens = []; const re = /"([^"]*)"|(\S+)/g; let m;
  while ((m = re.exec(str)) !== null) tokens.push(m[1] !== undefined ? m[1] : m[2]);
  return tokens;
}

function parseRoutePoints(str) {
  return String(str || '').split(';').map((pair) => {
    const [la, ln] = pair.trim().split(',');
    const lat = parseFloat(la), lng = parseFloat(ln);
    return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
  }).filter(Boolean);
}

function parseGlobeScript(text, allImgs, bgmFiles) {
  const tl = {
    duration: 15, flights: [], mapModes: [], labelEvents: [], cases: [], acts: [],
    chapters: [], huds: [], timelines: [], pins: [], strings: [], routes: [],
    zones: [], photos: [], presses: [], quotes: [], stats: [], scenes: []
  };
  const sfxCues = [], ambEvents = [], bgmEvents = [], missingSfx = new Set();
  let curCam = { lat: 28, lng: -38, zoom: 1.5, pitch: 0, bearing: -15 };
  let maxT = 12;
  let draftCfg = null;
  let engine = 'playwright';

  const pushSfx = (names, timeSec, vol, auto) => {
    const found = findFirstSfx(names);
    if (found) {
      sfxCues.push({ name: found.name, file: found.file, ms: Math.round(timeSec * 1000), vol, auto });
    } else if (!auto) {
      missingSfx.add(String(Array.isArray(names) ? names[0] : names));
    }
  };

  const closeOverlays = (t) => {
    for (const ph of tl.photos) if (ph.end === null) ph.end = t;
    for (const pr of tl.presses) if (pr.end === null) pr.end = t;
    for (const q of tl.quotes) if (q.end === null) q.end = t;
    for (const st of tl.stats) if (st.end === null) st.end = t;
    for (const sc of tl.scenes) if (sc.end === null) sc.end = t;
  };
  const clearMapItems = (t) => {
    for (const p of tl.pins) if (p.end === null) p.end = t;
    for (const z of tl.zones) if (z.end === null) z.end = t;
    for (const s of tl.strings) if (s.end === null) s.end = t;
    for (const r of tl.routes) if (r.end === null) r.end = t;
  };

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const em = line.match(/^#?\s*ENGINE\s+(\S+)$/i);
    if (em) { engine = em[1].toLowerCase(); continue; }
    const dm = line.match(/^#?\s*DRAFT(?:\s+(\d+(?:\.\d+)?))?(?:\s+(\d+(?:\.\d+)?))?$/i);
    if (dm) {
      draftCfg = {
        startSec: Math.max(0, parseFloat(dm[1] || '0') || 0),
        durSec: Math.max(5, parseFloat(dm[2] || '60') || 60)
      };
      continue;
    }
    if (line.startsWith('#')) continue;
    const m = line.match(/^(\d+):(\d+(?:\.\d+)?)\s*\|\s*(\S+)(.*)$/);
    if (!m) continue;
    const t = parseInt(m[1], 10) * 60 + parseFloat(m[2]);
    const cmd = m[3].toUpperCase();
    const args = tokenizeArgs(m[4].trim());
    if (t > maxT) maxT = t;

    if (cmd === 'CASE') tl.cases.push({ time: t, text: args[0] || '' });
    else if (cmd === 'ACT') tl.acts.push({ time: t, label: args[0] || '' });
    else if (cmd === 'HUD') tl.huds.push({ time: t, sub: args[0] || '', title: args[1] || '' });
    else if (cmd === 'TIMELINE') {
      const f0 = (args[0] || '').toLowerCase();
      tl.timelines.push(f0 === 'off' || f0 === 'close' ? { time: t, off: true } : { time: t, year: args[0] || '', detail: args[1] || '' });
    } else if (cmd === 'MAP') {
      tl.mapModes.push({ time: t, mode: (args[0] || 'satellite').toLowerCase() });
    } else if (cmd === 'LABELS') {
      const v = (args[0] || 'on').toLowerCase();
      tl.labelEvents.push({ time: t, on: !(v === 'off' || v === 'false' || v === '0') });
    } else if (cmd === 'CHAPTER') {
      closeOverlays(t);
      const dur = parseFloat(args[2]) || 3.5;
      const badge = args[3] && args[3].toLowerCase() !== 'clear' ? args[3] : (args[0] || '');
      const shouldClear = args.some((a) => /^(clear|reset)$/i.test(a));
      if (shouldClear) clearMapItems(t);
      tl.chapters.push({ act: args[0] || 'CHAPTER', title: args[1] || '', start: t, end: t + dur });
      if (badge) tl.acts.push({ time: t, label: badge });
      if (t + dur > maxT) maxT = t + dur;
      pushSfx('boom', t, 0.90, true);
    } else if (cmd === 'FLY') {
      const to = {
        lat: parseFloat(args[0]) || 0, lng: parseFloat(args[1]) || 0,
        zoom: parseFloat(args[2]) || 12,
        pitch: args[3] !== undefined ? parseFloat(args[3]) : 45,
        bearing: args[4] !== undefined ? parseFloat(args[4]) : 0
      };
      const dur = Math.max(0.2, parseFloat(args[5]) || 3.5);
      const dz = Math.abs(to.zoom - curCam.zoom);
      const dist = Math.hypot(to.lng - curCam.lng, to.lat - curCam.lat);
      tl.flights.push({ start: t, end: t + dur, from: { ...curCam }, to: { ...to }, isOrbit: false });
      if (dur >= 2.2 && (dz >= 1.5 || dist >= 0.4)) pushSfx('whoosh', t, 0.68, true);
      curCam = { ...to }; if (t + dur > maxT) maxT = t + dur;
    } else if (cmd === 'ORBIT') {
      const dur = Math.max(0.5, parseFloat(args[0]) || 4.0);
      const to = {
        lat: curCam.lat, lng: curCam.lng,
        zoom: Math.max(1, Math.min(17.5, curCam.zoom + (args[2] !== undefined ? parseFloat(args[2]) : 0))),
        pitch: Math.max(0, Math.min(65, curCam.pitch + (args[3] !== undefined ? parseFloat(args[3]) : 0))),
        bearing: curCam.bearing + (args[1] !== undefined ? parseFloat(args[1]) : 18)
      };
      tl.flights.push({ start: t, end: t + dur, from: { ...curCam }, to: { ...to }, isOrbit: true });
      curCam = { ...to }; if (t + dur > maxT) maxT = t + dur;
    } else if (cmd === 'PIN') {
      tl.pins.push({ id: args[0] || 'p' + tl.pins.length, lat: parseFloat(args[1]) || 0, lng: parseFloat(args[2]) || 0, label: args[3] || '', color: (args[4] || 'red').toLowerCase(), start: t, end: null });
      pushSfx('pin', t, 0.85, true);
    } else if (cmd === 'UNPIN') {
      const tg = args[0] || 'all'; for (const p of tl.pins) if ((tg === 'all' || p.id === tg) && p.end === null) p.end = t;
    } else if (cmd === 'ZONE') {
      tl.zones.push({ id: args[0] || 'z' + tl.zones.length, lat: parseFloat(args[1]) || 0, lng: parseFloat(args[2]) || 0, radius: parseFloat(args[3]) || 90, label: args[4] || '', start: t, end: null });
      pushSfx(['radar', 'ping', 'alert', 'pin'], t, 0.70, true);
    } else if (cmd === 'UNZONE') {
      const tg = args[0] || 'all'; for (const z of tl.zones) if ((tg === 'all' || z.id === tg) && z.end === null) z.end = t;
    } else if (cmd === 'ROUTE') {
      const pts = parseRoutePoints(args[1]), dur = parseFloat(args[4]) || 2.4;
      if (pts.length >= 2) {
        tl.routes.push({ id: args[0] || 'r' + tl.routes.length, points: pts, label: args[2] || '', color: (args[3] || 'gold').toLowerCase(), dur, start: t, end: null });
        if (t + dur > maxT) maxT = t + dur;
        pushSfx(['highlight', 'scratch'], t, 0.82, true);
      }
    } else if (cmd === 'UNROUTE') {
      const tg = args[0] || 'all'; for (const r of tl.routes) if ((tg === 'all' || r.id === tg) && r.end === null) r.end = t;
    } else if (cmd === 'STRING') {
      const dur = parseFloat(args[4]) || 1.6;
      tl.strings.push({ from: args[0], to: args[1], label: args[2] || '', color: (args[3] || 'red').toLowerCase(), dur, start: t, end: null });
      if (t + dur > maxT) maxT = t + dur;
      pushSfx(['scratch', 'highlight'], t, 0.85, true);
    } else if (cmd === 'UNSTRING') {
      for (const s of tl.strings) if (s.end === null) s.end = t;
    } else if (cmd === 'PHOTO') {
      const pos = (args[4] || 'right').toLowerCase();
      for (const ph of tl.photos) if (ph.pos === pos && ph.end === null) ph.end = t;
      tl.photos.push({ src: resolvePhotoUrl(args[0], allImgs), title: args[1] || 'EVIDENCE', tag: args[2] || '', caption: args[3] || '', pos, start: t, end: null });
      pushSfx('paper', t, 0.85, true);
    } else if (cmd === 'PHOTO_CLOSE') {
      const tg = (args[0] || 'all').toLowerCase();
      for (const ph of tl.photos) if ((tg === 'all' || ph.pos === tg) && ph.end === null) ph.end = t;
    } else if (cmd === 'PRESS') {
      for (const pr of tl.presses) if (pr.end === null) pr.end = t;
      tl.presses.push({ paper: args[0] || 'ARCHIVAL PRESS', year: args[1] || '', headline: args[2] || '', highlight: args[3] || '', pos: (args[4] || 'left').toLowerCase(), start: t, end: null });
      pushSfx('paper', t, 0.85, true);
      pushSfx('highlight', t + 0.55, 0.78, true);
    } else if (cmd === 'PRESS_CLOSE') {
      for (const pr of tl.presses) if (pr.end === null) pr.end = t;
    } else if (cmd === 'QUOTE') {
      for (const q of tl.quotes) if (q.end === null) q.end = t;
      tl.quotes.push({ text: args[0] || '', author: args[1] || '', start: t, end: null });
      pushSfx('tension', t, 0.65, true);
    } else if (cmd === 'QUOTE_CLOSE') {
      for (const q of tl.quotes) if (q.end === null) q.end = t;
    } else if (cmd === 'STAT') {
      for (const st of tl.stats) if (st.end === null) st.end = t;
      tl.stats.push({ value: args[0] || '', label: args[1] || '', color: (args[2] || 'red').toLowerCase(), start: t, end: null });
      pushSfx(['stamp', 'boom'], t, 0.85, true);
    } else if (cmd === 'STAT_CLOSE') {
      for (const st of tl.stats) if (st.end === null) st.end = t;
    } else if (cmd === 'SCENE') {
      const sName = (args[0] || '').toLowerCase();
      if (sName) {
        for (const sc of tl.scenes) if (sc.name === sName && sc.end === null) sc.end = t;
        tl.scenes.push({ uid: sName + '_' + tl.scenes.length, name: sName, args: args.slice(1), start: t, end: null });
      }
    } else if (cmd === 'SCENE_CLOSE') {
      const tg = (args[0] || 'all').toLowerCase();
      for (const sc of tl.scenes) if ((tg === 'all' || sc.name === tg) && sc.end === null) sc.end = t;
    } else if (cmd === 'SFX') {
      pushSfx(args[0], t, parseFloat(args[1]) || 0.90, false);
    } else if (cmd === 'AMB') {
      const name = (args[0] || '').toLowerCase();
      if (name === 'off' || name === 'stop') ambEvents.push({ action: 'stop', ms: Math.round(t * 1000) });
      else { const f = findAmbFile(name); if (f) ambEvents.push({ action: 'play', file: f, ms: Math.round(t * 1000), vol: parseFloat(args[1]) || 0.20 }); }
    } else if (cmd === 'BGM') {
      const name = (args[0] || '').toLowerCase();
      if (name === 'off' || name === 'stop') bgmEvents.push({ action: 'stop', ms: Math.round(t * 1000), fade: parseFloat(args[1]) || 1.2 });
      else { const f = resolveBgmFile(args[0], bgmFiles); if (f) bgmEvents.push({ action: 'play', file: f, ms: Math.round(t * 1000), vol: parseFloat(args[1]) || 0.18, fade: parseFloat(args[2]) || 1.5 }); }
    }
  }

  if (!bgmEvents.length && bgmFiles.length) {
    bgmEvents.push({ action: 'play', file: bgmFiles[0].path, ms: 0, vol: 0.18, fade: 1.5 });
  }
  tl.duration = Math.ceil(maxT + 1.5);
  return { tl, sfxCues: dedupeSfxCues(sfxCues), ambEvents, bgmEvents, draftCfg, engine, missingSfx: Array.from(missingSfx) };
}

function buildSegments(events, totalMs) {
  const segs = []; let active = null;
  for (const ev of events) {
    if (ev.action === 'play') {
      if (active) segs.push({ ...active, endMs: ev.ms });
      active = { file: ev.file, startMs: ev.ms, vol: ev.vol, fade: ev.fade || 0.8 };
    } else if (ev.action === 'stop' && active) {
      segs.push({ ...active, endMs: ev.ms, fadeOut: ev.fade || active.fade || 0.8 });
      active = null;
    }
  }
  if (active) segs.push({ ...active, endMs: totalMs, fadeOut: active.fade || 1.2 });
  return segs.filter((s) => s.endMs - s.startMs >= 150);
}

async function renderOneChunk(chunkIdx, startFrame, endFrame, tl, cfg) {
  const chunkFile = path.join(CHUNK_DIR, `chunk_${String(chunkIdx).padStart(4, '0')}.mp4`);
  const startT = startFrame / cfg.fps;
  const endT = (endFrame - 1) / cfg.fps;
  const count = endFrame - startFrame;
  const t0 = Date.now();

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox', '--disable-dev-shm-usage',
      '--use-gl=angle', '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'
    ]
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const cdp = await page.context().newCDPSession(page);
    page.on('pageerror', (e) => console.log(`[C${chunkIdx}-ERR]`, e.message));

    await page.goto(`http://127.0.0.1:${PORT}/globe_studio.html`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    for (const sp of getSceneScripts()) { await page.addScriptTag({ path: sp }); }
    await page.evaluate((data) => window.loadTimeline(data), tl);
    await page.evaluate(() => window.waitMapReady());

    console.log(`[C${chunkIdx}] Prewarm ${startT.toFixed(1)}s -> ${endT.toFixed(1)}s (${count} frames)...`);
    await page.evaluate(([s, e]) => window.prewarmRange(s, e), [startT, endT]);

    const ffArgs = ['-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(cfg.fps), '-i', '-'];
    if (!cfg.draft) ffArgs.push('-vf', 'scale=1920:1080:flags=bicubic');
    ffArgs.push('-c:v', 'libx264', '-preset', cfg.preset, '-crf', cfg.crf, '-pix_fmt', 'yuv420p', chunkFile);

    const ffmpeg = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'ignore', 'ignore'] });

    const logEvery = cfg.draft ? 60 : 120;
    for (let i = 0; i < count; i++) {
      const f = startFrame + i;
      const t = f / cfg.fps;
      await page.evaluate((sec) => window.renderAt(sec), t);
      const shot = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: cfg.jpegQ });
      const buf = Buffer.from(shot.data, 'base64');
      if (!ffmpeg.stdin.write(buf)) {
        await new Promise((r) => ffmpeg.stdin.once('drain', r));
      }
      if ((i + 1) % logEvery === 0 || i === count - 1) {
        console.log(`[C${chunkIdx}] ${i + 1}/${count} frames (${t.toFixed(1)}s)`);
      }
    }

    ffmpeg.stdin.end();
    await new Promise((r) => ffmpeg.on('close', r));
    console.log(`[C${chunkIdx}] Xong sau ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    return chunkFile;
  } finally {
    await browser.close();
  }
}

function mixSfxInBatches(sfxCues, durationSec) {
  if (!sfxCues.length) return [];
  fs.mkdirSync(SFX_BATCH_DIR, { recursive: true });
  const batchFiles = [];
  const BATCH_SIZE = 20;

  for (let b = 0; b < sfxCues.length; b += BATCH_SIZE) {
    const slice = sfxCues.slice(b, b + BATCH_SIZE);
    const outWav = path.join(SFX_BATCH_DIR, `sfx_batch_${Math.floor(b / BATCH_SIZE)}.wav`);
    const filterFile = path.join(SFX_BATCH_DIR, `filter_${Math.floor(b / BATCH_SIZE)}.txt`);
    const args = ['-y'];
    const filters = [`anullsrc=r=44100:cl=stereo:d=${durationSec.toFixed(3)}[base]`];
    const mixIns = ['[base]'];

    slice.forEach((c, i) => {
      const finalVol = getSfxNormalizedVol(c.file, c.vol);
      args.push('-i', c.file);
      filters.push(`[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,adelay=${c.ms}|${c.ms},volume=${finalVol}[s${i}]`);
      mixIns.push(`[s${i}]`);
    });
    filters.push(`${mixIns.join('')}amix=inputs=${mixIns.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]`);
    fs.writeFileSync(filterFile, filters.join(';\n'));

    args.push('-filter_complex_script', filterFile, '-map', '[aout]', '-t', durationSec.toFixed(3), '-c:a', 'pcm_s16le', outWav);
    const res = spawnSync('ffmpeg', args, { stdio: 'inherit' });
    if (res.status === 0 && fs.existsSync(outWav)) batchFiles.push(outWav);
  }
  return batchFiles;
}

function mixFinalAudio({ durationSec, winStartSec, voFile, voDur, bgmSegments, ambSegments, sfxCues }) {
  const sfxBatchFiles = mixSfxInBatches(sfxCues, durationSec);
  const filterFile = path.join(TMP_ROOT, 'final_mix_filter.txt');
  const args = ['-y', '-i', RAW_FILE];
  const filters = [`anullsrc=r=44100:cl=stereo:d=${durationSec.toFixed(3)}[base]`];
  const mixIns = ['[base]'];
  let idx = 1;

  const activeVo = voFile && winStartSec < voDur ? voFile : null;
  const hasBgmDuck = Boolean(activeVo && bgmSegments.length > 0);
  if (activeVo) {
    args.push('-ss', winStartSec.toFixed(3), '-t', durationSec.toFixed(3), '-i', activeVo);
    if (hasBgmDuck) {
      filters.push(`[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.90,asplit=2[vo][vo_sc_raw]`);
      filters.push(`[vo_sc_raw]apad=whole_dur=${durationSec.toFixed(3)},atrim=0:${durationSec.toFixed(3)},asetpts=PTS-STARTPTS[vo_sc]`);
    } else {
      filters.push(`[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=0.90[vo]`);
    }
    mixIns.push('[vo]'); idx++;
  }

  const bgmMixIns = [];
  bgmSegments.forEach((seg, i) => {
    args.push('-stream_loop', '-1', '-i', seg.file);
    const durSec = Math.max(0.2, (seg.endMs - seg.startMs) / 1000);
    const fIn = Math.min(seg.fade || 1.2, durSec / 3);
    const fOut = Math.min(seg.fadeOut || 1.2, durSec / 3);
    const outSt = Math.max(0, durSec - fOut);
    filters.push(`[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:${durSec.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${fIn.toFixed(3)},afade=t=out:st=${outSt.toFixed(3)}:d=${fOut.toFixed(3)},adelay=${seg.startMs}|${seg.startMs},volume=${seg.vol}[b${i}]`);
    if (hasBgmDuck) bgmMixIns.push(`[b${i}]`);
    else mixIns.push(`[b${i}]`);
    idx++;
  });
  if (hasBgmDuck) {
    filters.push(`anullsrc=r=44100:cl=stereo:d=${durationSec.toFixed(3)}[bgm_base]`);
    filters.push(`[bgm_base]${bgmMixIns.join('')}amix=inputs=${1 + bgmMixIns.length}:duration=first:dropout_transition=0:normalize=0[bgm_raw]`);
    filters.push(`[bgm_raw][vo_sc]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=500[bgm_duck]`);
    mixIns.push('[bgm_duck]');
  }

  ambSegments.forEach((seg, i) => {
    args.push('-stream_loop', '-1', '-i', seg.file);
    const durSec = Math.max(0.2, (seg.endMs - seg.startMs) / 1000);
    const fadeSec = Math.min(0.6, durSec / 3);
    const outSt = Math.max(0, durSec - fadeSec);
    filters.push(`[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=0:${durSec.toFixed(3)},asetpts=PTS-STARTPTS,afade=t=in:d=${fadeSec.toFixed(3)},afade=t=out:st=${outSt.toFixed(3)}:d=${fadeSec.toFixed(3)},adelay=${seg.startMs}|${seg.startMs},volume=${seg.vol}[a${i}]`);
    mixIns.push(`[a${i}]`); idx++;
  });
  sfxBatchFiles.forEach((wav, i) => {
    args.push('-i', wav);
    filters.push(`[${idx}:a]aformat=sample_rates=44100:channel_layouts=stereo[sb${i}]`);
    mixIns.push(`[sb${i}]`); idx++;
  });

  filters.push(`${mixIns.join('')}amix=inputs=${mixIns.length}:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.95[aout]`);
  fs.writeFileSync(filterFile, filters.join(';\n'));

  args.push('-filter_complex_script', filterFile, '-map', '0:v', '-map', '[aout]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT_FILE);
  console.log(`[AUDIO] VO:${activeVo ? 'co (headroom 0.90 + duck BGM)' : 'khong'} | BGM doan:${bgmSegments.length} | AMB doan:${ambSegments.length} | SFX:${sfxCues.length} (${sfxBatchFiles.length} lo)`);
  const res = spawnSync('ffmpeg', args, { stdio: 'inherit' });
  if (res.status !== 0) fs.renameSync(RAW_FILE, OUT_FILE);
  else if (fs.existsSync(RAW_FILE)) fs.unlinkSync(RAW_FILE);
}

(async () => {
  const tStart = Date.now();
  fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  fs.mkdirSync(CHUNK_DIR, { recursive: true });

  const sfxBank = listSfxFiles();
  console.log('[SFX-BANK]', sfxBank.length
    ? sfxBank.map((f) => `${f}(${measurePeakDb(path.join(SFX_DIR, f))}dB)`).join(', ')
    : '(trong)');

  const server = await startServer();
  const { useCustomScript, scriptText, voFile, bgmFiles, allImgs } = findInputAssets();
  const { tl, sfxCues, ambEvents, bgmEvents, draftCfg, engine, missingSfx } = parseGlobeScript(scriptText, allImgs, bgmFiles);
  const voDur = getMediaDurationSec(voFile);
  if (voDur > tl.duration) tl.duration = Math.ceil(voDur + 1.5);

  if (missingSfx.length) console.log('[SFX-WARN] Khong tim thay file:', missingSfx.join(', '));
  const cueStats = {};
  for (const c of sfxCues) cueStats[c.name] = (cueStats[c.name] || 0) + 1;
  console.log('[SFX-PLAN]', Object.keys(cueStats).length
    ? Object.entries(cueStats).map(([k, v]) => `${k}x${v}`).join(', ')
    : '(chua co)');

  const envDraft = process.env.DRAFT_MODE;
  const draft = envDraft === '1' ? true : (envDraft === '0' ? false : Boolean(draftCfg));
  const winStartSec = Math.max(0, Math.min(tl.duration - 2,
    process.env.START_SEC !== undefined && process.env.START_SEC !== ''
      ? (parseFloat(process.env.START_SEC) || 0)
      : (draftCfg ? draftCfg.startSec : 0)
  ));
  const envMaxSec = parseFloat(process.env.MAX_SEC || '0') || 0;
  const rawDur = envMaxSec > 0
    ? envMaxSec
    : (draft ? (draftCfg ? draftCfg.durSec : 60) : (tl.duration - winStartSec));
  const winEndSec = Math.min(tl.duration, winStartSec + Math.max(2, rawDur));
  const clipDurSec = Math.max(2, winEndSec - winStartSec);

  const cfg = draft
    ? { draft: true, fps: 12, preset: 'ultrafast', crf: '28', jpegQ: 70 }
    : { draft: false, fps: 24, preset: 'veryfast', crf: String(parseInt(process.env.CRF || '22', 10)), jpegQ: 86 };

  const winStartFrame = Math.round(winStartSec * cfg.fps);
  const winEndFrame = Math.ceil(winEndSec * cfg.fps);
  const totalFrames = Math.max(1, winEndFrame - winStartFrame);

  const cpus = os.cpus().length;
  const maxWorkers = process.env.WORKERS ? parseInt(process.env.WORKERS, 10) : (cpus >= 4 ? 3 : 2);
  const targetChunkFrames = (draft || totalFrames < CHUNK_SEC * cfg.fps)
    ? Math.max(60, Math.ceil(totalFrames / maxWorkers))
    : CHUNK_SEC * cfg.fps;

  const chunks = [];
  for (let s = winStartFrame, idx = 0; s < winEndFrame; s += targetChunkFrames, idx++) {
    chunks.push({ idx, s, e: Math.min(winEndFrame, s + targetChunkFrames) });
  }
  const workers = Math.max(1, Math.min(maxWorkers, chunks.length));

  console.log(`[1/4] Globe Studio v3.1 | ${draft ? 'DRAFT 720p/12fps' : 'FINAL 1080p/24fps'} | ${useCustomScript ? 'input/script.txt' : 'Test 32s'} | ${winStartSec.toFixed(1)}s->${winEndSec.toFixed(1)}s (${totalFrames} frames) | ${chunks.length} goi | ${workers} luong | CRF ${cfg.crf}`);

  const useSeek = process.env.ENGINE === 'seek2mp4' || engine === 'seek2mp4';
  if (useSeek) {
    console.log(`[1/4] ENGINE: seek2mp4 | ${clipDurSec.toFixed(1)}s @ ${cfg.fps}fps (1280x720)`);
    SEEK_META = {
      tl, winStartSec, winEndSec,
      scripts: getSceneScripts().map((p) => '/' + path.relative(ROOT, p).replace(/\\/g, '/'))
    };
    if (!fs.existsSync(path.join(ROOT, 'node_modules', 'seek2mp4'))) {
      console.log('[seek2mp4] Dang cai seek2mp4...');
      const inst = spawnSync('npm', ['install', '--no-save', 'seek2mp4'], { stdio: 'inherit' });
      if (inst.status !== 0) throw new Error('Loi cai seek2mp4');
    }
    console.log('[seek2mp4] Dang chay setup...');
    const stp = spawnSync('npx', ['seek2mp4', 'setup'], { stdio: 'inherit' });
    if (stp.status !== 0) throw new Error('Loi seek2mp4 setup');

    const url = `http://127.0.0.1:${PORT}/globe_studio.html`;
    console.log('[2/4] Dang render bang seek2mp4...');
    const exitCode = await new Promise((resolve, reject) => {
      const child = spawn('npx', [
        'seek2mp4', 'render', url,
        '-o', RAW_FILE,
        '--width', '1280', '--height', '720',
        '--fps', String(cfg.fps),
        '--duration', clipDurSec.toFixed(3),
        '--query', 'seek2mp4=1',
        '--seek', 'custom', '--segment-seconds', 'auto', '--no-composite-transforms'
      ], { stdio: 'inherit' });
      child.on('error', reject);
      child.on('close', (code) => resolve(code));
    });
    if (exitCode !== 0) throw new Error('Loi seek2mp4 render');
  } else {
    const results = new Array(chunks.length);
    let nextIdx = 0;
    async function workerLoop() {
      while (true) {
        const i = nextIdx++;
        if (i >= chunks.length) break;
        const ch = chunks[i];
        results[i] = await renderOneChunk(ch.idx, ch.s, ch.e, tl, cfg);
      }
    }
    await Promise.all(Array.from({ length: workers }, () => workerLoop()));

    console.log('[2/4] Ghep cac goi video...');
    const concatFile = path.join(TMP_ROOT, 'concat.txt');
    fs.writeFileSync(concatFile, results.map((p) => `file '${p.replace(/'/g, "'\\''")}'`).join('\n'));
    const catRes = spawnSync('ffmpeg', ['-y', '-f', 'concat', '-safe', '0', '-i', concatFile, '-c', 'copy', RAW_FILE], { stdio: 'inherit' });
    if (catRes.status !== 0) throw new Error('Loi ghep goi video');
  }
  server.close();

  console.log('[3/4] Tron am thanh (VO headroom + BGM ducking + SFX can bang)...');
  const winStartMs = Math.round(winStartSec * 1000);
  const winEndMs = Math.round(winEndSec * 1000);
  const bgmSegments = sliceSegmentsToWindow(buildSegments(bgmEvents, tl.duration * 1000), winStartMs, winEndMs);
  const ambSegments = sliceSegmentsToWindow(buildSegments(ambEvents, tl.duration * 1000), winStartMs, winEndMs);
  const winSfxCues = sfxCues.filter((c) => c.ms >= winStartMs && c.ms < winEndMs).map((c) => ({ ...c, ms: c.ms - winStartMs }));
  mixFinalAudio({ durationSec: clipDurSec, winStartSec, voFile, voDur, bgmSegments, ambSegments, sfxCues: winSfxCues });

  fs.rmSync(TMP_ROOT, { recursive: true, force: true });
  console.log(`[4/4] XONG GLOBE STUDIO v3.1 (${((Date.now() - tStart) / 1000).toFixed(1)}s):`, OUT_FILE);
  process.exit(0);
})();
