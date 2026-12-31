// ===== EDIT THESE =====
const SECRET = "2027";
const GREETING = "Wishing you a year filled with happiness, beautiful memories, new adventures, and every little thing your heart desires.";
// Tip: share as 2027.html?to=Sara to fill in the name automatically.

const $ = id => document.getElementById(id);
const cv = $("c"), x = cv.getContext("2d");
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const R = (a, b) => a + Math.random() * (b - a);
const COL = ["#ffc53d", "#fff6e4", "#ff6b8b", "#57e6d9"];
let W, H, dots = [], sparks = [], lanterns = [], timers = [];
let word = "2026", holding = false, p = 0, phase = "lock", mouse = {x: -999, y: -999};

// ----- particle words -----
function shape(text) {
  word = text;
  const o = document.createElement("canvas"); o.width = W; o.height = H;
  const c = o.getContext("2d");
  let s = Math.min(W * .42, H * .24);
  const font = () => c.font = `800 ${s}px "Bricolage Grotesque",sans-serif`;
  font();
  while (c.measureText(text).width > W * .9 && s > 20) { s -= 4; font(); }
  c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(text, W / 2, H * .25);
  const d = c.getImageData(0, 0, W, H).data, pts = [], g = Math.max(4, Math.round(s / 34));
  for (let j = 0; j < H; j += g) for (let i = 0; i < W; i += g)
    if (d[(j * W + i) * 4 + 3] > 128) pts.push([i, j]);
  pts.sort(() => Math.random() - .5);
  const n = Math.min(pts.length, 1600);
  while (dots.length < n) dots.push({x: R(0, W), y: R(0, H), vx: 0, vy: 0, c: COL[Math.random() < .7 ? 0 : Math.floor(R(1, 4))]});
  dots.length = n;
  dots.forEach((q, i) => { [q.tx, q.ty] = pts[i]; if (calm) { q.x = q.tx; q.y = q.ty; } });
}
function resize() { W = cv.width = innerWidth; H = cv.height = innerHeight; shape(word); }

// ----- sound -----
let ac, hum, humGain, sound = true;
function tone(f, to, dur, vol, type = "sine", delay = 0) {
  if (!ac || !sound) return;
  const t = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur);
}
function stopHum() { if (hum) { hum.stop(); hum = null; } }

// ----- flow -----
function show(id) { phase = id; document.body.dataset.s = id; ["lock", "charge", "hero", "end"].forEach(k => $(k).hidden = k !== id); }
const later = (f, ms) => timers.push(setTimeout(f, ms));
function unlock() {
  if ($("code").value.trim().toLowerCase() !== SECRET.toLowerCase()) { $("err").textContent = "That is not the secret. Try again."; return; }
  try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch (e) {}
  show("charge"); $("hold").focus();
}
function press() {
  if (phase !== "charge" || holding) return;
  holding = true;
  if (ac && sound) {
    hum = ac.createOscillator(); humGain = ac.createGain();
    hum.type = "triangle"; humGain.gain.value = .08;
    hum.connect(humGain).connect(ac.destination); hum.start();
  }
}
function release() { holding = false; stopHum(); }
function midnight() {
  release(); p = 0;
  $("charge").hidden = true; phase = "boom";
  tone(160, 30, 1.2, .5);
  [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 1.6, .12, "sine", .3 + i * .15));
  if (!calm) {
    document.body.style.filter = "brightness(2.5)";
    later(() => document.body.style.filter = "", 120);
    dots.forEach(q => { const a = R(0, 7), s = R(8, 34); q.vx = Math.cos(a) * s; q.vy = Math.sin(a) * s; q.free = 50; });
    for (let i = 0; i < 6; i++) later(() => firework(R(.1, .9) * W, R(.1, .6) * H), i * 220);
  }
  if (!calm) for (let i = 0; i < 220; i++) sparks.push({x: i % 2 ? W : 0, y: H, vx: (i % 2 ? -1 : 1) * R(2, W / 55), vy: -R(8, Math.sqrt(H) * .8), c: COL[i % 4], life: R(1.2, 2), big: true});
  const name = $("name").value.trim();
  later(() => {
    dots = []; word = "";
    let n = 0;
    $("hny").innerHTML = ["Happy", "New Year"].map(w => "<div>" + [...w].map(l => `<span style="animation-delay:${n * .1}s,${n++ * .1}s">${l === " " ? "&nbsp;" : l}</span>`).join("") + "</div>").join("");
    $("who").textContent = name || "My dear friend";
    $("title").textContent = name ? `Happy New Year, ${name}!` : "Happy New Year!";
    $("msg").textContent = GREETING;
    show("hero");
    [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, f, .5, .12, "triangle", i * .18));
    for (let i = 0; i < 12; i++) later(balloon, i * 500);
  }, calm ? 0 : 700);
}
const BLESSINGS = ["Big success is coming your way!", "May your home be full of laughter.", "Good health, all year long.", "A dream of yours takes off.", "New friends, great memories.", "Luck follows you everywhere."];
function balloon() {
  if (calm || (phase !== "hero" && phase !== "end")) return;
  const b = document.createElement("button");
  b.className = "balloon"; b.setAttribute("aria-label", "Pop balloon");
  b.style.left = R(2, 85) + "%"; b.style.backgroundColor = COL[Math.floor(R(0, 4))];
  b.onclick = () => {
    const q = b.getBoundingClientRect(); firework(q.x + 26, q.y + 30); b.remove();
    $("toast").textContent = BLESSINGS[Math.floor(R(0, BLESSINGS.length))]; $("toast").hidden = false;
    clearTimeout(balloon.t); balloon.t = setTimeout(() => $("toast").hidden = true, 3000);
  };
  b.onanimationend = () => b.remove();
  document.body.append(b);
}
function firework(fx, fy, quiet) {
  const c = COL[Math.floor(R(0, 4))], heart = Math.random() < .3;
  for (let i = 0; i < 90; i++) {
    const t = i / 90 * Math.PI * 2, s = R(1.5, 6);
    const vx = heart ? Math.sin(t) ** 3 * 5 : Math.cos(t) * s;
    const vy = heart ? -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * .3 : Math.sin(t) * s;
    sparks.push({x: fx, y: fy, vx, vy, c, life: 1});
  }
  if (!quiet) tone(R(90, 140), 35, .5, .25);
}
function sendWish() {
  const t = $("wish").value.trim();
  if (!t) { $("wish").focus(); return; }
  lanterns.push({x: R(.25, .75) * W, y: H * .7, t, a: 0});
  $("wish").value = ""; $("wish").blur();
  tone(440, 880, 1.2, .1);
}

// ----- drawing -----
function frame(time) {
  if (holding) {
    p = Math.min(1, p + .007);
    if (hum) hum.frequency.value = 90 + p * p * 700;
    if (p === 1) midnight();
  } else p = Math.max(0, p - .02);
  $("bg").style.filter = `hue-rotate(${p * 110}deg) brightness(${1 + p * .4})`;
  if (!calm && Math.random() < .012) sparks.push({x: R(0, W), y: R(0, H * .4), vx: R(9, 14), vy: R(2, 5), c: "#fff6e4", life: .8});
  if (!calm && (phase === "end" || phase === "hero") && Math.random() < .03) firework(R(.1, .9) * W, R(.08, .5) * H, true);
  $("hold").style.setProperty("--p", p);

  x.globalCompositeOperation = "destination-out";
  x.fillStyle = "rgba(0,0,0,.35)"; x.fillRect(0, 0, W, H);
  x.globalCompositeOperation = "source-over";

  const cx = W / 2, cy = H * .25;
  for (const q of dots) {
    if (q.free > 0) q.free--;
    else {
      let tx = q.tx, ty = q.ty;
      if (p && !calm) { // the year spirals into a vortex while held
        const dx = tx - cx, dy = ty - cy, a = p * p * time * .006, k = 1 - p * .85;
        tx = cx + (dx * Math.cos(a) - dy * Math.sin(a)) * k;
        ty = cy + (dx * Math.sin(a) + dy * Math.cos(a)) * k;
      }
      q.vx += (tx - q.x) * .03; q.vy += (ty - q.y) * .03;
      const mx = q.x - mouse.x, my = q.y - mouse.y, d = Math.hypot(mx, my);
      if (d < 70 && d) { q.vx += mx / d * 4; q.vy += my / d * 4; }
    }
    q.vx *= .86; q.vy *= .86; q.x += q.vx; q.y += q.vy;
    x.fillStyle = q.c; x.beginPath(); x.arc(q.x, q.y, 2, 0, 7); x.fill();
  }
  for (const s of sparks) {
    s.x += s.vx; s.y += s.vy; s.vx *= .97; s.vy = s.vy * .97 + .05; s.life -= .012;
    x.globalAlpha = Math.max(0, s.life); x.fillStyle = s.c; x.fillRect(s.x, s.y, s.big ? 8 : 3, s.big ? 5 : 3);
  }
  x.globalAlpha = 1;
  sparks = sparks.filter(s => s.life > 0);
  for (const l of lanterns) {
    l.y -= calm ? 0 : .9; l.a++;
    const lx = l.x + Math.sin(l.a / 40) * 18;
    x.shadowColor = "#ffc53d"; x.shadowBlur = 30; x.fillStyle = "#ffb347";
    x.beginPath(); x.moveTo(lx - 22, l.y - 26); x.quadraticCurveTo(lx, l.y - 40, lx + 22, l.y - 26);
    x.lineTo(lx + 14, l.y + 22); x.lineTo(lx - 14, l.y + 22); x.fill();
    x.shadowColor = "#000"; x.shadowBlur = 6; x.fillStyle = "#fff6e4";
    x.font = '15px "Bricolage Grotesque",sans-serif'; x.textAlign = "center";
    x.fillText(l.t, lx, l.y + 44); x.shadowBlur = 0;
  }
  lanterns = lanterns.filter(l => l.y > -60);
  requestAnimationFrame(frame);
}

// ----- events -----
$("open").onclick = unlock;
$("code").onkeydown = $("name").onkeydown = e => { if (e.key === "Enter") unlock(); };
const h = $("hold");
h.onpointerdown = press;
h.onpointerup = h.onpointerleave = h.onpointercancel = h.onblur = release;
h.onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); press(); } };
h.onkeyup = release;
h.oncontextmenu = e => e.preventDefault();
$("send").onclick = sendWish;
$("next").onclick = () => { show("end"); shape("2027"); for (let i = 0; i < 8; i++) later(balloon, i * 800); };
$("wish").onkeydown = e => { if (e.key === "Enter") sendWish(); };
$("again").onclick = () => { timers.forEach(clearTimeout); timers = []; lanterns = []; sparks = []; document.querySelectorAll(".balloon").forEach(e => e.remove()); $("toast").hidden = true; document.body.style.filter = ""; shape("2026"); show("charge"); };
document.body.dataset.s = "lock";
$("mute").onclick = () => { sound = !sound; $("mute").textContent = sound ? "on" : "off"; };
cv.onpointermove = e => mouse = {x: e.clientX, y: e.clientY};
cv.onpointerup = cv.onpointerleave = () => mouse = {x: -999, y: -999};
cv.onpointerdown = e => { mouse = {x: e.clientX, y: e.clientY}; if ((phase === "end" || phase === "hero") && !calm) firework(e.clientX, e.clientY); };
onresize = resize;
$("name").value = (new URLSearchParams(location.search).get("to") || "").slice(0, 14);

resize();
document.fonts && document.fonts.load('800 100px "Bricolage Grotesque"').then(() => shape(word));
requestAnimationFrame(frame);
