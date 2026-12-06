/* BoDevs Cricket extras: Monday digest, season story, partnerships, toss & tactics, phases of play,
   player share cards, prediction game, fixtures, gallery and the live bar.
   Loaded after the main script in index.html; uses its globals (M, P, WEEKS, H, byName, helpers). */

// Links people share should point at the public site, even from the Claude preview.
var SITE_BASE = /waqarahmed\.net$|^localhost$|^127\.0\.0\.1$/.test(location.hostname) ? location.origin : "https://cricket.waqarahmed.net";
const ON_SITE = SITE_BASE === location.origin;   // the server's /api routes only exist on our own host
const isoDay = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const chrono = () => [...M].reverse();             // oldest match first
const upName = new Map();                          // "WAQAR" -> player id, for commentary text
const legalRuns = (c) => { const k = c.badge.kind, mk = String(c.badge.mark), nb = k === "noball" || c.badge.extra === "noball";
  const bat = k === "six" ? 6 : k === "four" ? 4 : /^\d+$/.test(mk) ? +mk : 0;
  if (k === "wide") return { legal: false, bat: 0, conceded: parseInt(mk) || 1, nb: false };
  return { legal: true, bat, conceded: bat + (nb ? 1 : 0), nb };
};
const copyText = (txt, msgEl) => {
  const ok = () => msgEl && (msgEl.textContent = "Copied. Paste it into WhatsApp.");
  const fail = () => { if (!msgEl) return; msgEl.innerHTML = `Copy isn't available here. Select the text and copy it.<textarea class="copybox" readonly rows="8">${esc(txt)}</textarea>`; msgEl.querySelector("textarea").select(); };
  try { navigator.clipboard.writeText(txt).then(ok, fail); } catch { fail(); }
};
const copyCanvas = (canvas, msgEl) => {
  try { navigator.clipboard.write([new ClipboardItem({ "image/png": new Promise(r => canvas.toBlob(r, "image/png")) })])
    .then(() => msgEl.textContent = "Image copied. Paste it into WhatsApp.", () => msgEl.textContent = "Copying images isn't allowed here. Right-click or long-press the image to save it."); }
  catch { msgEl.textContent = "Copying images isn't supported here. Right-click or long-press the image to save it."; }
};
const downloadCanvas = (canvas, name) => { const a = document.createElement("a"); a.href = canvas.toDataURL("image/png"); a.download = name; a.click(); };
const fitFont = (x, t, w, size, weight, fam) => { let s = size; do { x.font = `${weight} ${s}px ${fam}`; s -= 2; } while (x.measureText(t).width > w && s > 14); return s + 2; };
const DISP = '"Big Shoulders Display","Arial Narrow",Impact,sans-serif', MONO = '"IBM Plex Mono",Consolas,monospace', SERIF = 'Newsreader,Georgia,serif';
const CC = { paper: "#f5f5f1", ink: "#141413", muted: "#6e6d67", rule: "#d6d5cd", red: "#d42a1f", t: "#e2601a", f: "#1d5bd0", gold: "#ffd23f" };
async function canvasBase(kicker) {
  await Promise.all(['900 120px "Big Shoulders Display"', '800 60px "Big Shoulders Display"', '600 28px "IBM Plex Mono"', '500 28px "IBM Plex Mono"'].map(f => document.fonts.load(f).catch(() => {})));
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d");
  x.fillStyle = CC.paper; x.fillRect(0, 0, 1080, 1350); x.fillStyle = "#0d0d0c"; x.fillRect(0, 0, 1080, 150);
  const logo = await loadImg("assets/logo.png"); let lx = 60;
  if (logo) { x.drawImage(logo, 60, 42, logo.width * 66 / logo.height, 66); lx += logo.width * 66 / logo.height + 28; }
  x.fillStyle = CC.paper; x.font = `800 50px ${DISP}`; x.fillText("CRICKET", lx, 95);
  x.textAlign = "right"; x.font = `600 24px ${MONO}`; x.fillText(kicker.toUpperCase(), 1020, 92); x.textAlign = "left";
  x.fillStyle = CC.red; x.fillRect(0, 1220, 1080, 130); x.fillStyle = "#fff"; x.font = `800 44px ${DISP}`; x.fillText("CRICKET.WAQARAHMED.NET", 60, 1278);
  x.font = `500 24px ${MONO}`; x.fillText("SportsX, G-12 Islamabad · Challenge us: 0313 5052165", 60, 1316);
  return { c, x };
}
async function drawPhoto(x, p, X, Y, S) {
  const ph = p?.photo ? await loadImg(p.photo) : null;
  x.fillStyle = p?.tm.key === "f" ? "#dbe6fa" : "#fbe3d3"; x.fillRect(X, Y, S, S);
  if (ph) { const cw = ph.width * 0.8; x.drawImage(ph, ph.width * 0.1, ph.height * 0.06, cw, cw, X, Y, S, S); }
  else { x.fillStyle = p?.tm.key === "f" ? CC.f : CC.t; x.font = `900 ${Math.round(S * .45)}px ${DISP}`; x.textAlign = "center"; x.fillText((p?.full_name || p?.name || "?").split(" ").map(w => w[0]).join("").slice(0, 2), X + S / 2, Y + S * .62); x.textAlign = "left"; }
  x.fillStyle = p?.tm.key === "f" ? CC.f : CC.t; x.fillRect(X, Y + S - 8, S, 8);
}
function shareUI(id, canvas, fname, waText, msgId) {
  const msg = document.getElementById(msgId);
  document.getElementById(id + "Copy").onclick = () => copyCanvas(canvas, msg);
  const tb = document.getElementById(id + "Text"); if (tb) tb.onclick = () => copyText(waText, msg);
  const dl = document.getElementById(id + "Dl");
  if (IS_LOCAL || !window.claude?.use) { dl.hidden = false; dl.onclick = () => downloadCanvas(canvas, fname); }
  else Promise.resolve(window.claude.use("downloads")).then(d => { if (!d) return; dl.hidden = false;
    dl.onclick = async () => { const blob = await new Promise(r => canvas.toBlob(r, "image/png")); try { await d.save({ filename: fname, data: blob }); msg.textContent = "Saved."; } catch (e) { if (e?.code !== "declined") msg.textContent = "Saving isn't available here. Right-click or long-press the image instead."; } }; }).catch(() => {});
  document.getElementById(id + "Wa").href = "https://wa.me/?text=" + encodeURIComponent(waText);
}

/* ---------------- milestones reached in a given week (for the digest) ---------------- */
function milestonesIn(Wk) {
  const ids = new Set(Wk.WM.map(m => m.id)), out = [];
  P.forEach(p => {
    const log = [...p.log.values()].sort((a, b) => a.mm.date - b.mm.date || a.mm.id - b.mm.id), tot = { r: 0, w: 0, s: 0, c: 0, m: 0 };
    log.forEach(l => { const before = { ...tot };
      tot.r += l.bat.reduce((a, x) => a + x.r, 0); tot.s += l.bat.reduce((a, x) => a + x.s, 0); tot.w += l.bowl.reduce((a, x) => a + x.w, 0); tot.c += l.c; tot.m++;
      if (ids.has(l.mm.id)) MS.forEach(m => m.k !== "m" && m.steps.forEach(st => { if (before[m.k] < st && tot[m.k] >= st) out.push(`${p.full_name || p.name}: ${st.toLocaleString()} ${m.name}`); })); });
  });
  return out;
}

/* ---------------- 1. Monday digest ---------------- */
// the week's headline: who won the week, by how much
function weekHeadline(W) {
  const tw = Object.entries(W.tw).map(([n, v]) => ({ k: team(n).key, short: team(n).short, ...v }));
  if (tw.length < 2) return { h: `Issue ${W.issue}`, d: "" };
  const [a, b] = tw.sort((x, y) => y.w - x.w || (y.for - y.against) - (x.for - x.against)), rd = a.for - a.against;
  if (a.w === b.w) return { h: `Honours even, ${a.w}–${b.w}`, d: rd ? `The ${esc(rd > 0 ? a.short : b.short)} edge it on runs, +${Math.abs(rd)}.` : "Level on runs too." };
  return { h: `${esc(a.short)} ${b.w ? "win" : "sweep"} the week ${a.w}–${b.w}`, d: `A run difference of ${rd > 0 ? "+" : ""}${rd} for the ${esc(a.short)}.` };
}
function renderDigest() {
  const el = $("#digestBody"); if (!el || !WEEK) return;
  const W = selW(), now = W === WEEK, hd = weekHeadline(W), t = M.filter(m => m.win?.key === "t").length, f = M.filter(m => m.win?.key === "f").length;
  $("#digest .kicker").textContent = "Share the week"; $("#digest h2").textContent = now ? "Post it to the group" : `Issue ${W.issue}, ready to post`;
  // the week as a WhatsApp message: results, MVPs, the standout numbers, the season score
  const res = [...W.WM].map(m => `#${m.id} ${m.win ? `${m.win.short} won by ${m.margin}` : m.m.status_label}`).join("\n");
  const tops = [W.knock && `Best knock: ${pname(W.knock.id)} ${W.knock.r}${W.knock.no ? "*" : ""} off ${W.knock.b}`, W.spell && `Best spell: ${pname(W.spell.id)} ${W.spell.w}/${W.spell.r}`, `Sixes: ${W.sixes}`].filter(Boolean).join("\n");
  const msg = `🏏 BoDevs Cricket · Issue ${W.issue} (${weekRange(W)})\n${hd.h}.\n\n${res}\n\n${W.joint ? "Joint MVPs" : "MVP"}: ${W.mvps.map(z => `${pname(z.id)} (${z.pts})${z.snMvp ? " · Scorenama MVP" : ""}`).join(", ")}\n${tops}\n\nSeason: Tigers ${t}–${f} Falcons\n${SITE_BASE}`;
  el.innerHTML = `<div class="dg-main">
      <div class="dg-mast"><span>Share the week</span><span>Issue ${W.issue} · ${esc(weekRange(W))}</span></div>
      <h3 class="dg-h">${hd.h}.</h3>
      <p class="dg-d">${hd.d} Season: <b>Tigers ${t}–${f} Falcons</b>.</p>
      <pre class="dg-msg" id="dgMsg">${esc(msg)}</pre>
      <div class="pick-actions"><button type="button" class="btn solid" id="dgCopy">Copy the text</button><a class="btn" href="https://wa.me/?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Send on WhatsApp ↗</a></div>
      <p class="label" id="dgNote"></p>
    </div>`;
  $("#dgCopy").onclick = async () => { try { await navigator.clipboard.writeText(msg); $("#dgNote").textContent = "Copied. Paste it in the group."; } catch (e) { $("#dgNote").textContent = "Couldn't copy here: select the text above instead."; } };
}

/* ---------------- 2. Season story (charts) ---------------- */
function renderStory() {
  const el = $("#storyBody"); if (!el) return;
  const ms = chrono(), n = ms.length; if (!n) return;
  let t = 0, f = 0; const pts = ms.map(m => { if (m.win?.key === "t") t++; if (m.win?.key === "f") f++; return { m, t, f }; });
  const W = 900, Hh = 300, L = 40, R = 100, T = 20, B = 46, iw = W - L - R, ih = Hh - T - B, maxY = Math.max(t, f, 1);
  const xs = i => L + (i / n) * iw, ys = v => T + ih - (v / maxY) * ih;
  const weeks = [...WEEKS].reverse();
  // week bands with labels
  let bands = "", gx = 0;
  weeks.forEach((w, wi) => { const start = ms.findIndex(m => m.week === w.WM[0].week), cnt = w.WM.length; if (start < 0) return;
    const x0 = xs(start + .5) - (iw / n) / 2 + (iw / n) / 2, x1 = xs(start + cnt) + 0;
    bands += `<rect x="${xs(start)}" y="${T}" width="${xs(start + cnt) - xs(start)}" height="${ih}" fill="${wi % 2 ? "var(--paper-2)" : "transparent"}"/>
      <text x="${(xs(start) + xs(start + cnt)) / 2}" y="${Hh - 22}" text-anchor="middle" class="ch-ax">W${w.issue}</text>`; });
  let grid = ""; for (let v = 0; v <= maxY; v += Math.max(1, Math.ceil(maxY / 4))) grid += `<line x1="${L}" x2="${L + iw}" y1="${ys(v)}" y2="${ys(v)}" class="ch-grid"/><text x="${L - 8}" y="${ys(v) + 4}" text-anchor="end" class="ch-ax">${v}</text>`;
  const line = k => `M${xs(0)},${ys(0)} ` + pts.map((p, i) => `L${xs(i + 1)},${ys(p[k])}`).join(" ");
  const dots = k => pts.map((p, i) => p.m.win?.key === k ? `<circle cx="${xs(i + 1)}" cy="${ys(p[k])}" r="4.5" fill="var(--${k === "t" ? "tiger" : "falcon"})" stroke="var(--paper)" stroke-width="2"/>` : "").join("");
  const hits = pts.map((p, i) => `<rect class="ch-hit" x="${xs(i + .5)}" y="${T}" width="${iw / n}" height="${ih}" fill="transparent" data-i="${i}"/>`).join("");
  el.innerHTML = `<div class="ch-card"><div class="ch-head"><h3 class="tbl-title">The race, match by match</h3>
      <div class="ch-legend"><span class="t"><i></i>Tigers</span><span class="f"><i></i>Falcons</span></div></div>
    <div class="ch-wrap"><svg viewBox="0 0 ${W} ${Hh}" class="ch" role="img" aria-label="Running wins: Tigers ${t}, Falcons ${f} after ${n} matches">
      ${bands}${grid}
      <path d="${line("f")}" fill="none" stroke="var(--falcon)" stroke-width="2.5"/><path d="${line("t")}" fill="none" stroke="var(--tiger)" stroke-width="2.5"/>
      ${dots("f")}${dots("t")}
      <text x="${xs(n) + 10}" y="${ys(t) + 5}" class="ch-end t">Tigers ${t}</text><text x="${xs(n) + 10}" y="${ys(f) + (Math.abs(ys(f) - ys(t)) < 18 ? 20 : 5)}" class="ch-end f">Falcons ${f}</text>
      <line class="ch-cross" x1="0" x2="0" y1="${T}" y2="${T + ih}" visibility="hidden"/>${hits}</svg>
      <div class="ch-tip" id="raceTip" hidden></div></div>
    <p class="rank-note">Wins added up after each match. Shaded columns mark each week (W = issue number). Dots show who won that match.</p></div>
    <div class="story-weeks" id="storyWeeks"></div>`;
  const svg = el.querySelector("svg.ch"), tip = $("#raceTip"), cross = svg.querySelector(".ch-cross");
  svg.querySelectorAll(".ch-hit").forEach(r => { const show = () => { const p = pts[+r.dataset.i], cx = xs(+r.dataset.i + 1);
      cross.setAttribute("x1", cx); cross.setAttribute("x2", cx); cross.setAttribute("visibility", "visible");
      tip.hidden = false; tip.innerHTML = `<b>#${p.m.id} · ${fmtD(p.m.date, { day: "numeric", month: "short" })}</b>${p.m.win ? `${p.m.win.short} won by ${esc(p.m.margin)}` : esc(p.m.m.status_label)}<br><span class="t">Tigers ${p.t}</span> · <span class="f">Falcons ${p.f}</span>`;
      const box = svg.getBoundingClientRect(); tip.style.left = Math.min(box.width - 190, Math.max(0, cx / W * box.width - 90)) + "px"; };
    r.addEventListener("mouseenter", show); r.addEventListener("click", show);
    r.addEventListener("mouseleave", () => { tip.hidden = true; cross.setAttribute("visibility", "hidden"); }); });
  // weekly columns: runs and sixes as two small charts sharing the week axis, with each week's MVP underneath
  const maxR = Math.max(...weeks.map(w => w.runs)), maxS = Math.max(...weeks.map(w => w.sixes));
  $("#storyWeeks").innerHTML = `<div class="sw-row"><span class="label sw-lab">Runs</span>${weeks.map(w => `<div class="sw-col" title="Issue ${w.issue}: ${w.runs} runs"><span class="sw-v">${w.runs === maxR ? w.runs : ""}</span><i style="height:${Math.round(w.runs / maxR * 100)}%"></i></div>`).join("")}</div>
    <div class="sw-row"><span class="label sw-lab">Sixes</span>${weeks.map(w => `<div class="sw-col six" title="Issue ${w.issue}: ${w.sixes} sixes"><span class="sw-v">${w.sixes === maxS ? w.sixes : ""}</span><i style="height:${Math.round(w.sixes / maxS * 100)}%"></i></div>`).join("")}</div>
    <div class="sw-row mvps"><span class="label sw-lab">MVP</span>${weeks.map(w => { const p = P.get(w.pow.id); return `<a class="sw-mvp" href="${purl(p.id)}" title="Issue ${w.issue} ${w.joint ? "joint MVPs" : "MVP"}: ${w.mvps.map(x => esc(pname(x.id))).join(" & ")}">${miniThumb(p)}<small>W${w.issue}</small><b>${esc(short(p.id))}</b></a>`; }).join("")}</div>`;
}

/* ---------------- 3. Partnerships ---------------- */
function buildPartnerships() {
  P.forEach(p => upName.set((p.src || p.name).toUpperCase(), p.id));
  const stands = [];
  M.forEach(mm => mm.s.scorecards.forEach(sc => {
    const bl = (sc.commentary || []).filter(c => c.type === "ball").slice().reverse(), fow = [...(sc.fow || [])].sort((a, b) => a.wicket - b.wicket);
    const segs = []; let cur = { faced: new Set(), balls: 0 }, wi = 0;
    for (const c of bl) { const t = String(c.text).match(/^(.+?) TO (.+?), /); if (!t) continue; cur.faced.add(t[2]); if (legalRuns(c).legal) cur.balls++;
      if (c.badge.kind === "wicket") { const fw = fow[wi++]; if (fw) cur.faced.add(fw.player.toUpperCase()); segs.push(cur); cur = { faced: new Set(), balls: 0 }; } }
    segs.push(cur);
    let carry = null, prev = 0;
    segs.forEach((s, i) => {
      const fw = fow[i], runs = (fw ? fw.score : sc.runs) - prev; prev = fw ? fw.score : prev;
      let who = [...s.faced]; if (who.length === 1 && carry && !s.faced.has(carry)) who.push(carry);
      const dism = fw ? fw.player.toUpperCase() : null; carry = who.find(x => x !== dism) || null;
      if (!who.length || (runs <= 0 && !s.balls)) return;
      stands.push({ ids: who.map(n => upName.get(n)).filter(Boolean), runs, balls: s.balls, wkt: i + 1, unbroken: !fw, team: sc.batting_team, mm, ino: sc.innings_no });
    });
  }));
  return stands;
}
function renderPartnerships() {
  const el = $("#partnersBody"); if (!el) return;
  const st = buildPartnerships(), pairName = s => s.ids.length > 1 ? s.ids.map(id => plink(id, short(id))).join(" & ") : `${plink(s.ids[0], short(s.ids[0]))} <span class="label">(last man)</span>`;
  const top = [...st].filter(s => s.ids.length > 1).sort((a, b) => b.runs - a.runs || a.balls - b.balls).slice(0, 10);
  const pairs = new Map(); st.filter(s => s.ids.length === 2).forEach(s => { const k = [...s.ids].sort((a, b) => a - b).join("|"); const e = pairs.get(k) || { ids: [...s.ids].sort((a, b) => a - b), runs: 0, balls: 0, n: 0, best: 0 }; e.runs += s.runs; e.balls += s.balls; e.n++; e.best = Math.max(e.best, s.runs); pairs.set(k, e); });
  const best = [...pairs.values()].sort((a, b) => b.runs - a.runs).slice(0, 10);
  const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 - 20) % 10] || ["th", "st", "nd", "rd"][n % 100] || "th");
  el.innerHTML = `<div class="tables">
    <div><h3 class="tbl-title">Highest stands</h3><div class="tbl-wrap"><table class="data"><thead><tr><th></th><th>Pair</th><th>Runs</th><th>Balls</th><th>Wkt</th><th>Match</th></tr></thead><tbody>
      ${top.map((s, i) => `<tr><td class="rk">${i + 1}</td><td class="nm ${team(s.team).key}"><span class="chip"></span>${pairName(s)}</td><td class="hi">${s.runs}${s.unbroken ? "*" : ""}</td><td>${s.balls}</td><td>${ord(s.wkt)}</td><td><a href="#match-${s.mm.id}-i${s.ino || 1}">#${s.mm.id} · ${fmtD(s.mm.date, { day: "numeric", month: "short" })}</a></td></tr>`).join("")}
    </tbody></table></div></div>
    <div><h3 class="tbl-title">Best pairs</h3><div class="tbl-wrap"><table class="data"><thead><tr><th></th><th>Pair</th><th>Runs</th><th>Stands</th><th>Avg</th><th>Best</th><th>Run rate</th></tr></thead><tbody>
      ${best.map((s, i) => `<tr><td class="rk">${i + 1}</td><td class="nm">${s.ids.map(id => plink(id, short(id))).join(" & ")}</td><td class="hi">${s.runs}</td><td>${s.n}</td><td>${r1(s.runs / s.n)}</td><td>${s.best}</td><td>${s.balls ? r1(s.runs / s.balls * 6) : "–"}</td></tr>`).join("")}
    </tbody></table></div></div></div>
    <p class="rank-note" style="margin-top:12px">Stands are rebuilt from the fall of wickets and the ball-by-ball commentary, and include extras. * = unbroken. "Last man" stands come from games where one batter can carry on alone.</p>`;
}

/* ---------------- 4. Toss & tactics ---------------- */
function renderTactics() {
  const el = $("#tacticsBody"); if (!el) return;
  const done = M.filter(m => m.win);
  const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
  const tossWin = done.filter(m => m.m.toss_winner && m.m.toss_winner === m.win.name).length, tossN = done.filter(m => m.m.toss_winner).length;
  const batFirstWin = done.filter(m => m.m.batting_first === m.win.name).length;
  const choseBat = done.filter(m => m.m.toss_choice === "bat"), choseBowl = done.filter(m => m.m.toss_choice === "bowl");
  const byFmt = ["Test", "One-day"].map(f => { const ms = done.filter(m => m.fmt === f); return { f, n: ms.length, bf: ms.filter(m => m.m.batting_first === m.win.name).length }; }).filter(x => x.n);
  const outs = { t: {}, f: {} };
  M.forEach(m => m.s.scorecards.forEach(sc => sc.batting.forEach(b => { if (!b.out) return; const k = team(sc.batting_team).key; if (!outs[k]) return; outs[k][b.out] = (outs[k][b.out] || 0) + 1; })));
  const lbl = { caught: "Caught", bowled: "Bowled", run_out: "Run out", hit_wicket: "Hit wicket", lbw: "LBW", stumped: "Stumped" };
  const outBar = k => { const o = outs[k], n = Object.values(o).reduce((a, b) => a + b, 0); return `<div class="tc-out ${k}"><b>${k === "t" ? "Tigers" : "Falcons"}</b><div class="outbar">${Object.entries(o).sort((a, b) => b[1] - a[1]).map(([kk, v]) => `<span style="flex:${v}" class="ob-${kk}" title="${lbl[kk] || kk}: ${v}"><b>${lbl[kk] || kk}</b> ${pct(v, n)}%</span>`).join("")}</div></div>`; };
  const tile = (big, unit, line) => `<div class="stat"><div class="big">${big}</div><span class="what">${unit}</span><p>${line}</p></div>`;
  el.innerHTML = `<div class="numbers">
      ${tile(pct(tossWin, tossN) + "%", "toss winners win", `${tossWin} of ${tossN} matches. ${pct(tossWin, tossN) > 55 ? "The coin matters." : pct(tossWin, tossN) < 45 ? "Losing the toss is no bad thing." : "The toss barely matters."}`)}
      ${tile(pct(batFirstWin, done.length) + "%", "won by the side batting first", `${batFirstWin} of ${done.length}. Chasing has won ${done.length - batFirstWin}.`)}
      ${tile(choseBat.length + "–" + choseBowl.length, "chose to bat – chose to bowl", `Choosing to bat won ${choseBat.filter(m => m.m.toss_winner === m.win.name).length} of ${choseBat.length}; choosing to bowl won ${choseBowl.filter(m => m.m.toss_winner === m.win.name).length} of ${choseBowl.length}.`)}
      ${byFmt.map(x => tile(pct(x.bf, x.n) + "%", `${x.f}s won batting first`, `${x.bf} of ${x.n} ${x.f.toLowerCase()} matches.`)).join("")}
    </div>
    <h3 class="tbl-title" style="margin-top:36px">How each side gets out</h3>${outBar("t")}${outBar("f")}`;
}

/* ---------------- 5. Phases of play ---------------- */
function renderPhases() {
  const el = $("#phasesBody"); if (!el) return;
  P.forEach(p => upName.set((p.src || p.name).toUpperCase(), p.id));
  const ph = (o, Lm) => { const k = Math.max(1, Math.round(Lm / 3)); return o <= k ? "pp" : o > Lm - k ? "death" : "mid"; };
  const TR = { t: { pp: { r: 0, b: 0 }, mid: { r: 0, b: 0 }, death: { r: 0, b: 0 } }, f: { pp: { r: 0, b: 0 }, mid: { r: 0, b: 0 }, death: { r: 0, b: 0 } } };
  const bat = new Map(), bowl = new Map(); const g = (m, id, z) => { const k = id + "|" + z; if (!m.has(k)) m.set(k, { id, z, r: 0, b: 0, w: 0 }); return m.get(k); };
  M.forEach(mm => mm.s.scorecards.forEach(sc => { const tk = /tiger/i.test(sc.batting_team) ? "t" : /falcon/i.test(sc.batting_team) ? "f" : null;
    (sc.commentary || []).filter(c => c.type === "ball").forEach(c => { const t = String(c.text).match(/^(.+?) TO (.+?), /); if (!t) return;
      const z = ph(parseInt(c.over) || 1, mm.m.overs), lr = legalRuns(c), bw = upName.get(t[1]), bt = upName.get(t[2]);
      if (tk) { TR[tk][z].r += lr.conceded; if (lr.legal) TR[tk][z].b++; }
      if (bt && lr.legal) { const e = g(bat, bt, z); e.r += lr.bat; e.b++; }
      if (bw) { const e = g(bowl, bw, z); e.r += lr.conceded; if (lr.legal) e.b++; if (c.badge.kind === "wicket" && !/RUN OUT/.test(t[0] + c.text)) e.w++; } }); }));
  const Z = [["pp", "Opening overs"], ["mid", "Middle overs"], ["death", "Finishing overs"]], rr = o => o.b ? r1(o.r / o.b * 6) : "–";
  const best = (m, z, score, min) => [...m.values()].filter(e => e.z === z && e.b >= min).sort((a, b) => score(b) - score(a)).slice(0, 3);
  el.innerHTML = `<div class="tbl-wrap"><table class="data ph-tbl"><thead><tr><th>Run rate</th>${Z.map(([, l]) => `<th>${l}</th>`).join("")}</tr></thead><tbody>
      ${["t", "f"].map(k => `<tr class="${k}"><td class="nm"><span class="chip"></span>${k === "t" ? "Tigers" : "Falcons"}</td>${Z.map(([z]) => `<td class="hi">${rr(TR[k][z])}</td>`).join("")}</tr>`).join("")}
    </tbody></table></div>
    <div class="ph-grid">${Z.map(([z, l]) => `<div class="ph-col"><h3 class="tbl-title">${l}</h3>
      <p class="label">Fastest scorers · 20+ balls</p><ol class="ph-list">${best(bat, z, e => e.r / e.b, 20).map(e => `<li>${plink(e.id, short(e.id))}<b>SR ${Math.round(e.r / e.b * 100)}</b><small>${e.r} off ${e.b}</small></li>`).join("") || "<li>Not enough balls yet.</li>"}</ol>
      <p class="label">Tightest bowlers · 4+ overs</p><ol class="ph-list">${best(bowl, z, e => -e.r / e.b, 24).map(e => `<li>${plink(e.id, short(e.id))}<b>${r1(e.r / e.b * 6)} an over</b><small>${e.w} wkts in ${ovs(e.b)} ov</small></li>`).join("") || "<li>Not enough overs yet.</li>"}</ol></div>`).join("")}</div>
    <p class="rank-note" style="margin-top:12px">Each innings is split into thirds by its over limit: the opening overs, the middle and the finishing overs (in a 6-over innings: overs 1–2, 3–4 and 5–6). Team run rates include extras.</p>`;
}

/* ---------------- 6. Player share card (on profiles) ---------------- */
function shareBlockPlayer(p) {
  if (!p.matches) return "";
  return `<h2 class="sec-t">Share</h2><section class="share-wrap">
    <div class="share-copy"><p>A stats card for ${esc(p.full_name || p.name)}, sized for WhatsApp and Instagram, and a link that shows this player's photo when pasted.</p>
      <p class="pl-link"><span class="label">Link</span> <code id="plUrl">${SITE_BASE}/p/${p.slug}</code></p>
      <div class="pick-actions"><button type="button" class="btn solid" id="plText">Copy link</button><a class="btn" id="plWa" target="_blank" rel="noopener">Send on WhatsApp ↗</a><button type="button" class="btn" id="plCopy">Copy image</button><button type="button" class="btn" id="plDl" hidden>Download image</button></div>
      <p class="label" id="plMsg"></p></div>
    <img class="card-img" id="plImg" alt="Stats card for ${esc(p.full_name || p.name)}" data-pid="${p.id}"></section>`;
}
async function drawPlayerCard(p) {
  const { c, x } = await canvasBase(p.tm.short + (p.captain ? " · captain" : ""));
  await drawPhoto(x, p, 60, 210, 400);
  const tx = 500, tw = 520; x.fillStyle = CC.red; x.font = `600 24px ${MONO}`; fitFont(x, (p.title || "").toUpperCase(), tw, 24, 600, MONO); x.fillText((p.title || "").toUpperCase(), tx, 250);
  x.fillStyle = CC.ink; const words = (p.full_name || p.name).toUpperCase().split(" "); let ly = 340;
  const lines = []; let cur = ""; x.font = `900 100px ${DISP}`; words.forEach(w => { const t = cur ? cur + " " + w : w; if (x.measureText(t).width > tw && cur) { lines.push(cur); cur = w; } else cur = t; }); lines.push(cur);
  lines.slice(0, 2).forEach(l => { fitFont(x, l, tw, 100, 900, DISP); x.fillText(l, tx, ly); ly += 96; });
  // honours
  let hx = tx; [["MVP", p.mvpN, CC.ink, CC.gold], ["MOM", p.pomN, CC.gold, CC.ink]].forEach(([l, v, bg, fg]) => { if (!v) return; x.fillStyle = bg; x.fillRect(hx, ly - 30, 150, 64); x.fillStyle = fg; x.font = `800 34px ${DISP}`; x.fillText(`${v} × ${l}`, hx + 14, ly + 14); hx += 166; });
  const B = p.bat, Wb = p.bowl, rows = [["RUNS", B.r.toLocaleString()], ["AVERAGE", r1(B.avg)], ["STRIKE RATE", r1(B.sr)], ["HIGHEST", B.hs ? `${B.hs.r}${B.hs.no ? "*" : ""}` : "–"], ["SIXES", B.s], ["WICKETS", Wb.w], ["ECONOMY", r1(Wb.econ)], ["BEST", Wb.best ? `${Wb.best.w}/${Wb.best.r}` : "–"], ["CATCHES", p.fld.c]];
  let y = 690; x.strokeStyle = CC.ink; x.lineWidth = 4; x.beginPath(); x.moveTo(60, y - 40); x.lineTo(1020, y - 40); x.stroke();
  rows.forEach((r, i) => { const cx = 60 + (i % 3) * 330, cy = y + Math.floor(i / 3) * 160; x.fillStyle = CC.muted; x.font = `500 24px ${MONO}`; x.fillText(r[0], cx, cy); x.fillStyle = CC.ink; x.font = `900 92px ${DISP}`; x.fillText(String(r[1]), cx, cy + 92); });
  x.fillStyle = CC.muted; x.font = `500 24px ${MONO}`; x.fillText(`${p.matches} MATCHES · RANK #${p.kAll || "–"} ALL-ROUNDER`, 60, 1180);
  return c;
}
window.fillPlayerCard = async function (id) {
  const img = $("#plImg"); if (!img || +img.dataset.pid !== id) return; const p = P.get(id);
  const c = await drawPlayerCard(p); img.src = c.toDataURL("image/png");
  const url = `${SITE_BASE}/p/${p.slug}`, msg = $("#plMsg"), txt = `${p.full_name || p.name}, ${p.title}: ${p.bat.r} runs, ${p.bowl.w} wickets, ${p.mvpN} MVP, ${p.pomN} MOM.\n${url}`;
  $("#plText").onclick = () => copyText(url, msg); $("#plCopy").onclick = () => copyCanvas(c, msg); $("#plWa").href = "https://wa.me/?text=" + encodeURIComponent(txt);
  const dl = $("#plDl"), fname = `bodevs-cricket-${p.slug}.png`;
  if (IS_LOCAL || !window.claude?.use) { dl.hidden = false; dl.onclick = () => downloadCanvas(c, fname); }
  else Promise.resolve(window.claude.use("downloads")).then(d => { if (!d) return; dl.hidden = false; dl.onclick = async () => { try { await d.save({ filename: fname, data: await new Promise(r => c.toBlob(r, "image/png")) }); msg.textContent = "Saved."; } catch {} }; }).catch(() => {});
};

/* ---------------- 7. Prediction game ---------------- */
let PRED = null;
async function renderPredict() {
  const el = $("#predictBody"); if (!el) return;
  if (!ON_SITE) { el.innerHTML = `<p class="dnb">The prediction game runs on <a href="${SITE_BASE}/#predict" target="_blank" rel="noopener">cricket.waqarahmed.net</a>.</p>`; return; }
  try { PRED = await (await fetch("/api/predictions", { cache: "no-store" })).json(); } catch { el.innerHTML = `<p class="dnb">Predictions are unavailable right now. Try again later.</p>`; return; }
  const ps = [...P.values()].sort((a, b) => (a.full_name || a.name).localeCompare(b.full_name || b.name));
  const opts = ps.map(p => `<option value="${p.id}">${esc(p.full_name || p.name)}</option>`).join("");
  const dl = new Date(PRED.open.deadline), open = Date.now() < dl, who = Object.keys(PRED.weeks[PRED.open.week] || {}).map(id => short(+id));
  let me = ""; try { me = localStorage.getItem("bdc-me") || ""; } catch {}
  // leaderboard from finished weeks
  const pts = new Map(); const add = (id, k, v) => { const e = pts.get(id) || { id, weeks: 0, win: 0, mvp: 0, pts: 0 }; e[k] += v; pts.set(id, e); };
  Object.entries(PRED.weeks).forEach(([wk, entries]) => { const W = WEEKS.find(w => isoDay(w.ws) === wk); if (!W) return;
    const tw = Object.entries(W.tw).map(([n, v]) => ({ k: team(n).key, w: v.w })), tt = tw.find(x => x.k === "t")?.w || 0, ff = tw.find(x => x.k === "f")?.w || 0, actual = tt > ff ? "t" : ff > tt ? "f" : "draw";
    Object.entries(entries).forEach(([pid, v]) => { if (!v.winner) return; add(+pid, "weeks", 1); if (v.winner === actual) { add(+pid, "win", 1); add(+pid, "pts", 1); } if (W.isMvp(+v.mvp)) { add(+pid, "mvp", 1); add(+pid, "pts", 2); } }); });
  const board = [...pts.values()].sort((a, b) => b.pts - a.pts || b.mvp - a.mvp);
  el.innerHTML = `<div class="pick-grid">
    <form class="pred-form" id="predForm">
      <p class="label">${open ? `Open until ${dl.toLocaleString("en-GB", { weekday: "long", hour: "numeric", minute: "2-digit" })}` : "Closed for this week"} · week of ${new Date(PRED.open.week + "T00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</p>
      <label class="cmp-sel"><span class="label">Your name</span><select id="predMe" required><option value="">Choose…</option>${opts}</select></label>
      <fieldset class="pred-win"><legend class="label">Who wins more matches this Sunday?</legend>
        <label class="t"><input type="radio" name="pw" value="t" required> Tigers</label><label class="f"><input type="radio" name="pw" value="f"> Falcons</label><label><input type="radio" name="pw" value="draw"> Level</label></fieldset>
      <label class="cmp-sel"><span class="label">MVP of the week</span><select id="predMvp" required><option value="">Choose…</option>${opts}</select></label>
      <button class="btn solid" type="submit" ${open ? "" : "disabled"}>Save my prediction</button>
      <p class="label" id="predMsg" aria-live="polite"></p>
      <p class="pv-fav">${who.length ? `Predicted so far: ${who.map(esc).join(", ")}. Picks are revealed after the deadline.` : "Nobody has predicted yet this week."}</p>
    </form>
    <div><h3 class="tbl-title">Season leaderboard</h3>${board.length ? `<div class="tbl-wrap"><table class="data"><thead><tr><th></th><th>Player</th><th>Weeks</th><th>Winner right</th><th>MVP right</th><th>Points</th></tr></thead><tbody>
      ${board.map((e, i) => `<tr><td class="rk">${i + 1}</td><td class="nm">${plink(e.id)}</td><td>${e.weeks}</td><td>${e.win}</td><td>${e.mvp}</td><td class="hi">${e.pts}</td></tr>`).join("")}</tbody></table></div>`
      : `<p class="dnb">The table fills in after the first week of predictions is scored on Monday.</p>`}
      <p class="rank-note" style="margin-top:12px">1 point for the right winner of the week, 2 for the right MVP. Scored automatically after the Monday sync.</p></div></div>`;
  if (me) $("#predMe").value = me;
  renderNextSunday();
  $("#predForm").addEventListener("submit", async e => { e.preventDefault(); const msg = $("#predMsg");
    const body = { player: +$("#predMe").value, winner: (el.querySelector('input[name="pw"]:checked') || {}).value, mvp: +$("#predMvp").value };
    try { localStorage.setItem("bdc-me", body.player); } catch {}
    try { const r = await fetch("/api/predictions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const j = await r.json();
      if (!r.ok) throw new Error(j.error || "Couldn't save."); msg.textContent = "Saved. You can change it until the deadline."; setTimeout(renderPredict, 1200); }
    catch (err) { msg.textContent = err.message; } });
}

/* ---------------- 8. Fixtures & challengers ---------------- */
async function renderFixtures() {
  const el = $("#fixturesBody"); if (!el) return; let fx = [];
  try { fx = await (await fetch("data/fixtures.json", { cache: "no-cache" })).json(); } catch {}
  if (!Array.isArray(fx) || !fx.length) { markEmpty("fixtures", true); return; }
  markEmpty("fixtures", false);
  const up = fx.filter(f => f.status !== "played").sort((a, b) => a.date.localeCompare(b.date)), done = fx.filter(f => f.status === "played").sort((a, b) => b.date.localeCompare(a.date));
  const w = done.filter(f => f.result === "won").length, l = done.filter(f => f.result === "lost").length;
  const row = f => `<div class="fx-row"><span class="fx-d">${new Date(f.date + "T00:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</span><b>BoDevs v ${esc(f.opponent)}</b><span>${esc(f.venue || "SportsX, G-12")}${f.format ? " · " + esc(f.format) : ""}</span>${f.status === "played" ? `<span class="fx-r ${f.result}">${esc(f.result || "")} ${esc(f.score || "")}</span>` : `<span class="fx-r up">Upcoming</span>`}</div>`;
  el.innerHTML = `<div class="numbers" style="margin-bottom:24px"><div class="stat lead"><div class="big">${w}–${l}</div><span class="what">record v outside teams</span><p>${done.length} played · ${up.length} coming up</p></div></div>
    ${up.length ? `<h3 class="tbl-title">Coming up</h3>${up.map(row).join("")}` : ""}${done.length ? `<h3 class="tbl-title" style="margin-top:28px">Results</h3>${done.map(row).join("")}` : ""}`;
}

/* ---------------- 9. Gallery ---------------- */
let GALLERY = [];
async function renderGallery() {
  const el = $("#galleryBody"); if (!el) return;
  try { GALLERY = await (await fetch("assets/gallery/gallery.json", { cache: "no-cache" })).json(); } catch { GALLERY = []; }
  if (!Array.isArray(GALLERY) || !GALLERY.length) { markEmpty("gallery", true); return; }
  markEmpty("gallery", false);
  const byWeek = new Map(); GALLERY.forEach(g => { if (!byWeek.has(g.week)) byWeek.set(g.week, []); byWeek.get(g.week).push(g); });
  el.innerHTML = [...byWeek.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([wk, list]) => { const W = WEEKS.find(w => isoDay(w.ws) === wk);
    return `<div class="gal-week" id="gal-${wk}"><h3 class="tbl-title">${W ? `Issue ${W.issue} · week of ${weekRange(W)}` : wk}</h3><div class="gal-grid">${list.map(g => `<a href="${esc(g.src)}" target="_blank" rel="noopener"><img src="${esc(g.src)}" alt="${esc(g.caption || "Match night at SportsX")}" loading="lazy">${g.caption ? `<span>${esc(g.caption)}</span>` : ""}</a>`).join("")}</div></div>`; }).join("");
  // add a photos link to that week's MVP slide
  WEEKS.forEach(W => { const n = (byWeek.get(isoDay(W.ws)) || []).length, s = document.querySelector(`#mvp-${W.issue} .mvp-week`); if (n && s && !s.querySelector(".gal-link")) s.insertAdjacentHTML("beforeend", ` · <a class="gal-link" href="#gallery">${n} photo${n > 1 ? "s" : ""}</a>`); });
}

/* ---------------- 10. Live bar (only while a match is on, only while the page is open) ---------------- */
let liveTimer = null;
async function checkLive() {
  if (!ON_SITE || document.hidden) return;
  let j; try { j = await (await fetch("/api/live", { cache: "no-store" })).json(); } catch { return; }
  renderLiveCentre(j);
  const bar = $("#liveBar"), live = (j.matches || []).filter(m => m.state);
  if (!live.length) { bar.hidden = true; clearInterval(liveTimer); liveTimer = null; return; }
  bar.hidden = false;
  bar.innerHTML = `<div class="wrap">${live.map(m => { const sc = m.state.scorecards || [], cur = sc[sc.length - 1];
    const at = cur ? cur.batting.filter(b => b.at_crease).map(b => `${esc(b.name)} ${b.runs}${b.on_strike ? "*" : ""} (${b.balls})`).join(" · ") : "";
    const bw = cur ? cur.bowling.find(b => b.current) : null;
    return `<a class="live-m" href="https://scorenama.com/g/7142662p6r2u/m/${m.id}" target="_blank" rel="noopener"><span class="live-tag"><span class="dot"></span>Live · #${m.id}</span>
      <b>${cur ? `${esc(team(cur.batting_team).short)} ${cur.runs}/${cur.wickets} (${esc(cur.overs)} ov)` : esc(m.label)}</b>
      ${cur && cur.target ? `<span>Need ${cur.need} off ${cur.balls_left} balls</span>` : cur ? `<span>RR ${esc(cur.crr)}</span>` : ""}${at ? `<span>${at}</span>` : ""}${bw ? `<span>${esc(bw.name)} ${bw.wickets}/${bw.runs}</span>` : ""}</a>`; }).join("")}<span class="live-note">Updates every 30 seconds while a match is on</span></div>`;
  if (!liveTimer) liveTimer = setInterval(checkLive, 30e3);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) checkLive(); });

/* ---------------- section menu ---------------- */
document.addEventListener("click", e => { const m = document.querySelector(".navmenu[open]"); if (m && !m.contains(e.target)) m.open = false; if (e.target.closest(".navmenu a")) document.querySelector(".navmenu").open = false; });

/* ---------------- pages: This week / Players / Stats / Season / Club ---------------- */
const PAGES = [["live", "Live"], ["home", "This week"], ["players", "Players"], ["teams", "Teams"], ["rankings", "Rankings"], ["compare", "Compare"], ["strategy", "Strategy"], ["stats", "Stats"], ["season", "Season"], ["scorenama", "Scorenama"], ["club", "Club"]];
const PAGE_OF = { awardsnight: "home", top: "home", since: "home", weekawards: "home", weeknumbers: "home", nextsunday: "home", digest: "home", picker: "home", predict: "home", matches: "home",
  teamhero: "teams", teambody: "teams", stratboard: "strategy", strategy: "strategy", rankhero: "rankings", rankboard: "rankings", playershero: "players", debut: "players", comparehero: "compare", clubhero: "club", squads: "players", underrated: "players", form: "players", milestones: "players", tables: "players", compare: "compare",
  statshero: "stats", records: "stats", streaks: "stats", matchups: "stats", live: "live", archive: "club", getapp: "club", partners: "stats", tactics: "stats", phases: "stats", shame: "stats",
  seasonhero: "season", rivalry: "season", seasonawards: "season", seasonranks: "season", seasonbook: "season", story: "season", numbers: "season",
  fixtures: "club", gallery: "club", kit: "club", play: "club", scorenama: "scorenama" };
let CUR_PAGE = null;
const ANALYSIS = ["rankings", "compare", "strategy"];
// the Analysis tab opens whichever of its pages was used last
try { const last = localStorage.getItem("bdc-ana"); if (ANALYSIS.includes(last)) { const set = () => { const t = document.getElementById("anaTab"); if (t) t.href = "#" + last; }; document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", set) : set(); } } catch (x) {}
function tagPages() {
  Object.entries(PAGE_OF).forEach(([id, p]) => { const el = document.getElementById(id); if (el) el.dataset.page = p; });
  document.querySelector("section.cover")?.setAttribute("data-page", "home");
  document.querySelector(".ticker")?.setAttribute("data-page", "home");
}
function applyPage(p, target) {
  const changed = CUR_PAGE !== p; CUR_PAGE = p;
  document.querySelectorAll("[data-page]").forEach(el => { el.hidden = el.dataset.page !== p || el.dataset.empty === "1"; });
  // Rankings, Compare and Strategy sit under one Analysis tab, with their own sub-tabs
  const inAna = ANALYSIS.includes(p), sub = $("#anaTabs"), tab = $("#anaTab");
  document.querySelectorAll(".pagetabs a").forEach(a => a.setAttribute("aria-current", a.dataset.p === p || (a.dataset.p === "analysis" && inAna) ? "page" : "false"));
  // the sub-tabs stick just under the page tabs (which stick 64px from the top)
  if (sub && inAna) sub.style.setProperty("--subtop", `calc(64px + env(safe-area-inset-top, 0px) + ${document.querySelector(".pagetabs")?.offsetHeight || 48}px)`);
  if (sub) { sub.hidden = !inAna; sub.querySelectorAll("a").forEach(a => a.setAttribute("aria-current", a.dataset.p === p ? "page" : "false")); }
  if (inAna && tab) { tab.href = "#" + p; try { localStorage.setItem("bdc-ana", p); } catch (x) {} }
  if (target) target.scrollIntoView({ block: "start", behavior: changed ? "instant" : "smooth" });
  else if (changed) window.scrollTo({ top: 0, behavior: "instant" });
}
// Called by the main router for every hash that isn't a player or match page.
window.pageRoute = function (hash) {
  const h = String(hash || "").replace(/^#/, "");
  if (!h) return applyPage(CUR_PAGE || "home");
  if (PAGES.some(([k]) => k === h)) return applyPage(h);
  const el = document.getElementById(h), sec = el && (el.dataset.page ? el : el.closest("[data-page]"));
  if (sec) applyPage(sec.dataset.page, el); else if (!CUR_PAGE) applyPage("home");
};
// Empty sections (no fixtures or photos yet) stay hidden, along with their menu links.
function markEmpty(id, empty) {
  const s = document.getElementById(id); if (!s) return;
  if (empty) s.dataset.empty = "1"; else delete s.dataset.empty;
  document.querySelectorAll(`.nm-panel a[href="#${id}"]`).forEach(a => a.hidden = empty);
  if (CUR_PAGE) applyPage(CUR_PAGE);
}

/* ---------------- since last Monday: what changed with this week's sync ---------------- */
// Ratings as they stood before the latest week (same formula as rateAll in index.html; keep the two in step).
function ranksBefore(skip) { return ratingsFrom(M.filter(m => !skip.has(m.id))).rk; }
function ratingsFrom(ms) {
  const g = new Map(), e = id => { if (!g.has(id)) g.set(id, { id, inns: 0, no: 0, r: 0, b: 0, wb: 0, wr: 0, w: 0, n: 0, nb: 0 }); return g.get(id); };
  const OW = ownWeights(ms), BB = bowlBits(ms);
  let tr = 0, tb = 0;
  ms.forEach(mm => { mm.inns.forEach(i => { tr += i.runs; tb += i.b; });
    mm.s.scorecards.forEach(sc => { sc.batting.forEach(x => { const a = e(x.id), w = OW(x.id, mm.id); a.inns += w; a.n++; a.r += x.runs * w; a.b += x.balls * w; if (!x.out) a.no += w; });
      sc.bowling.forEach(x => { const a = e(x.id), w = OW(x.id, mm.id), bb = balls(x.overs); a.wb += bb * w; a.nb += bb; a.wr += x.runs * w; a.w += x.wickets * w; a.dots = (a.dots || 0) + (x.dots || 0) * w; a.ex = (a.ex || 0) + ((x.wides || 0) + (x.noballs || 0)) * w; }); }); });
  const RR = tb ? tr / tb * 6 : 0, out = new Map();
  g.forEach(a => { const avg = a.inns ? ((a.inns - a.no ? a.r / (a.inns - a.no) : a.r) + a.r / a.inns) / 2 : 0, sr = a.b ? a.r / a.b * 100 : 0;
    const rBat = a.n >= 3 ? Math.min(999, Math.round(avg * (sr / 100) * 6 * Math.min(1, a.n / 15))) : 0;
    const econ = a.wb ? a.wr / a.wb * 6 : NaN, adj = bowlAdj(a.dots || 0, a.ex || 0, a.wb, BB), rBowl = a.nb >= 36 && econ ? Math.min(999, Math.round(a.w / (a.wb / 6) * 10 * (RR / econ) * 230 * Math.min(1, a.nb / 180) * adj.dotF * adj.exF)) : 0;
    out.set(a.id, { rBat, rBowl, rAll: Math.round(rBat * rBowl / 1000) }); });
  if (typeof fldRatings === "function") fldRatings(ms).forEach((f, id) => { const v = out.get(id) || { rBat: 0, rBowl: 0, rAll: 0 }; v.rFld = f.r; out.set(id, v); });
  const rk = {}; ["rBat", "rBowl", "rAll", "rFld"].forEach(r => { rk[r] = new Map(); [...out.entries()].filter(([, v]) => v[r] > 0).sort((a, b) => b[1][r] - a[1][r]).forEach(([id], i) => rk[r].set(id, i + 1)); });
  return { val: out, rk };
}
let MOVES = new Map(); // "id|kBat" -> places moved (+ up, - down, "new")
function computeMoves() {
  MOVES = new Map(); if (!WEEK) return [];
  const prev = ranksBefore(new Set(WEEK.WM.map(m => m.id))), list = [];
  { const m = new Map(); WEEKS.filter(W => W !== WEEK).forEach(W => W.ranked.forEach(e => { const v = m.get(e.id) || { s: 0, n: 0 }; v.s += e.pts; v.n++; m.set(e.id, v); }));
    prev.rImp = new Map([...m].filter(([, v]) => v.n >= 3).sort((a, b) => b[1].s / b[1].n - a[1].s / a[1].n).map(([id], i) => [id, i + 1])); }
  [["kBat", "rBat", "batting"], ["kBowl", "rBowl", "bowling"], ["kAll", "rAll", "all-rounder"], ["kFld", "rFld", "fielding"], ["kImp", "rImp", "impact"]].forEach(([k, r, label]) => P.forEach(p => {
    if (!p[k]) return; const before = prev[r].get(p.id);
    const d = before ? before - p[k] : "new"; MOVES.set(p.id + "|" + k, d);
    if (d === "new" || d > 0) list.push({ p, k, label, d, now: p[k] }); }));
  return list.sort((a, b) => (b.d === "new" ? 0 : b.d) - (a.d === "new" ? 0 : a.d));
}
function renderSince() {
  const el = $("#sinceBody"); if (!el || !WEEK) return;
  const W = selW(), now = W === WEEK, moves = computeMoves(), items = [];
  const tw = Object.entries(W.tw);
  W.mvps.forEach(x => items.push(`<a class="sc-item" href="${purl(x.id)}"><span class="sc-k">${W.joint ? "Joint MVP" : "MVP"}</span>${esc(pname(x.id))} ${now ? "is" : "was"} player of the week</a>`));
  if (tw.length === 2) items.push(`<a class="sc-item" href="#digest"><span class="sc-k">Results</span>${team(tw[0][0]).short} ${tw[0][1].w}–${tw[1][1].w} ${team(tw[1][0]).short} ${now ? "this week" : "that week"}</a>`);
  milestonesIn(W).slice(0, 3).forEach(m => { const name = m.split(":")[0], id = [...P.values()].find(p => (p.full_name || p.name) === name)?.id;
    items.push(`<a class="sc-item" href="${id ? purl(id) : "#milestones"}"><span class="sc-k">Milestone</span>${esc(m)}</a>`); });
  // rank moves are measured against today's rankings, so only for the current week
  if (now) moves.filter(m => m.d !== "new").slice(0, 3).forEach(m => items.push(`<a class="sc-item" href="#tables"><span class="sc-k up">▲ ${m.d}</span>${esc(pname(m.p.id))} to #${m.now} in ${m.label}</a>`));
  // debut: the player's first match falls in this week
  const firstIds = new Set(W.WM.map(m => m.id));
  P.forEach(p => { const first = [...p.log.values()].sort((a, b) => a.mm.date - b.mm.date || a.mm.id - b.mm.id)[0]; if (first && firstIds.has(first.mm.id)) items.push(`<a class="sc-item" href="${purl(p.id)}"><span class="sc-k">Debut</span>${esc(pname(p.id))}</a>`); });
  el.innerHTML = `<span class="label sc-lab">${now ? "Since last Monday" : `Issue ${W.issue} · ${esc(weekRange(W))}`}</span><div class="sc-row">${items.join("")}</div>`;
  // rank-change arrows in the rankings lists
  const keys = ["kBat", "kBowl", "kAll", "kFld", "kImp"];
  document.querySelectorAll("#rankings .rank-col").forEach((col, ci) => col.querySelectorAll(".rank-list a").forEach(a => {
    const id = BySlug.get(a.getAttribute("href").slice(1)) ?? +(a.getAttribute("href").match(/player-(\d+)/) || [])[1], d = MOVES.get(id + "|" + keys[ci]);
    if (d === undefined || d === 0 || a.querySelector(".mv")) return;
    const e = WEEK.ranked.find(y => y.id === id), bat = e && e.b ? `${e.r} off ${e.b}` : "", bowl = e && e.bb ? `${e.w}/${e.rc}` : "";
    const why = !e ? "did not play this week" : keys[ci] === "kImp" ? `${ptsN(e.pts)} points this week` : keys[ci] === "kFld" ? `${e.c} catch${e.c === 1 ? "" : "es"}, ${e.ro} run out${e.ro === 1 ? "" : "s"}${e.dr ? `, ${e.dr} dropped` : ""} this week` : keys[ci] === "kBat" ? (bat ? `${bat} this week` : "did not bat this week") : keys[ci] === "kBowl" ? (bowl ? `${bowl} this week` : "did not bowl this week") : [bat, bowl].filter(Boolean).join(" and ") + " this week";
    a.querySelector(".rk-pts")?.insertAdjacentHTML("afterbegin", d === "new" ? `<span class="mv new">New</span>` : `<span class="mv ${d > 0 ? "up" : "down"}" title="${d > 0 ? "Up" : "Down"} ${Math.abs(d)} since last week: ${why}">${d > 0 ? "▲" : "▼"}${Math.abs(d)}</span>`);
    if (d !== "new") a.querySelector(".rk-who")?.insertAdjacentHTML("beforeend", `<small class="mv-why ${d > 0 ? "up" : "down"}">${d > 0 ? "▲" : "▼"}${Math.abs(d)} ${e ? `after ${esc(why)}` : "without playing this week"}</small>`); }));
}

/* ---------------- weekly awards + records broken ---------------- */
function recordsThisWeek(W) {
  if (typeof RECS === "undefined" || !RECS) return [];
  // one line per category and player; "most runs conceded" is not one to celebrate
  const ids = new Set(W.WM.map(m => m.id)), out = [], seen = new Set();
  ["bat", "bowl", "fld"].forEach(tab => RECS[tab].forEach(cat => !["exp", "exs", "sxc", "lost"].includes(cat.k) && cat.rows.forEach((x, i) => {
    if (x.mm && ids.has(x.mm.id) && !seen.has(cat.k + x.id)) { seen.add(cat.k + x.id); out.push({ tab, cat, x, i }); }
  })));
  return out.sort((a, b) => a.i - b.i);
}
function renderWeekAwards() {
  const host = $("#weekLines"); if (!host || !WEEK) return; const sec = $("#weekawards"); if (sec) sec.hidden = true;
  const W = selW(), now = W === WEEK;
  // each honour goes to a different player, and never to an MVP, who has the cover
  const used = new Set(W.mvps.map(x => x.id)), pick = (list, ok = () => true) => { const x = list.find(e => !used.has(e.id ?? e.e.id) && ok(e)); if (x) used.add(x.id ?? x.e.id); return x; };
  const rs = pick(W.ranked, e => (!P.get(e.id)?.kAll || P.get(e.id).kAll > 5) && e.pts >= 60);
  const before = id => { const p = P.get(id); if (!p) return null; const l = [...p.log.values()].filter(x => x.mm.date < W.ws); return l.length >= 3 ? l.reduce((a, x) => a + impactOf(x), 0) / l.length : null; };
  const imp = pick(W.ranked.map(e => ({ e, now: e.pts / Math.max(1, e.m.size), was: before(e.id) })).filter(x => x.was !== null && x.now > x.was).sort((a, b) => (b.now - b.was) - (a.now - a.was)));
  const tw = pick([...W.ranked].filter(e => (P.get(e.id)?.matches || 0) >= 5).sort((a, b) => a.pts / Math.max(1, a.m.size) - b.pts / Math.max(1, b.m.size)));
  const recs = recordsThisWeek(W);
  const box = (kick, id, num, sub) => id == null ? "" : `<a class="coverline" href="${purl(id)}"><div><span class="kicker">${kick}</span><div class="cl-h">${esc(pname(id))}</div></div><span class="cl-n">${num}</span><span class="cl-p">${sub}</span></a>`;
  const boxes = [imp && box("Most improved", imp.e.id, `+${Math.round(imp.now - imp.was)}`, `points a match up: ${Math.round(imp.now)} ${now ? "this" : "that"} week against a ${Math.round(imp.was)} average`),
    rs && box("Rising star", rs.id, rs.pts, `points from outside the all-rounder top 5 · ${rs.r} runs, ${rs.w} wkt${rs.w === 1 ? "" : "s"}, ${rs.c} ct`),
    tw && box("Tough week", tw.id, tw.pts, "points. A quiet one: back stronger on Sunday."),
    recs.length ? `<a class="coverline" href="#records"><div><span class="kicker">Records this week</span><div class="cl-h">${recs.length} new</div></div><span class="cl-n">${recs.length}</span><span class="cl-p">${recs.slice(0, 3).map(q => `${esc(q.cat.t)}: ${esc(short(q.x.id))}`).join(" · ")}${recs.length > 3 ? " …" : ""}</span></a>` : ""].filter(Boolean);
  host.querySelector(".wl-g.wl-hon")?.remove();
  if (boxes.length) host.insertAdjacentHTML("beforeend", `<section class="wl-g wl-hon"><h3 class="wl-h">Honours</h3><div class="wl-grid">${boxes.join("")}</div></section>`);
}

/* ---------------- next Sunday ---------------- */
function nextMilestones() {
  const next = [];
  P.forEach(p => { if (!p.matches) return; const tot = { r: p.bat.r, w: p.bowl.w, s: p.bat.s, c: p.fld.c };
    MS.filter(m => m.k !== "m").forEach(m => { const st = m.steps.find(x => x > tot[m.k]); if (st && st - tot[m.k] <= m.near) next.push({ p, m, st, gap: st - tot[m.k], ratio: (st - tot[m.k]) / m.near }); }); });
  return next.sort((a, b) => a.ratio - b.ratio);
}
function nextDeadline() {
  if (PRED?.open?.deadline) return new Date(PRED.open.deadline);
  const now = new Date(), pk = new Date(now.getTime() + 5 * 3600e3), sun = new Date(Date.UTC(pk.getUTCFullYear(), pk.getUTCMonth(), pk.getUTCDate() + ((7 - pk.getUTCDay()) % 7), 22));
  if (sun <= pk) sun.setUTCDate(sun.getUTCDate() + 7); return new Date(sun.getTime() - 5 * 3600e3);
}
let nsTimer = null;
function renderNextSunday() {
  const el = $("#nextSundayBody"); if (!el || !WEEK) return;
  const dl = nextDeadline(), left = () => { const ms = dl - Date.now(); if (ms <= 0) return "Tonight"; const d = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4); return `${d ? d + "d " : ""}${h}h ${m}m`; };
  const ms = nextMilestones().slice(0, 4), hot = formData().filter(x => x.trend === "hot").slice(0, 3);
  el.innerHTML = `<div class="ns-grid">
    <div class="ns-card ns-pred"><p class="kicker">Next match night</p><div class="ns-big" id="nsLeft">${left()}</div><p class="ns-line">until Sunday night at SportsX, G-12</p>
      <p class="ns-line">Season so far: <b>Tigers ${M.filter(m => m.win?.key === "t").length}–${M.filter(m => m.win?.key === "f").length} Falcons</b>.</p>
      <a class="btn solid" href="#picker">Pick the sides</a></div>
    <div class="ns-card"><p class="kicker">Milestone watch</p>${ms.length ? `<ul class="ns-list">${ms.map(x => `<li>${miniThumb(x.p)}<span>${plink(x.p.id)} needs <b>${x.gap.toLocaleString()}</b> more for ${x.st.toLocaleString()} ${x.m.name}</span></li>`).join("")}</ul>` : `<p class="dnb">Nobody is close to a milestone this week.</p>`}</div>
    <div class="ns-card"><p class="kicker">In form, watch out for</p>${hot.length ? `<ul class="ns-list">${hot.map(x => `<li>${miniThumb(x.p)}<span>${plink(x.p.id)} <b>form ${Math.round(x.form)}</b> <small>(season avg ${Math.round(x.avg)})</small></span></li>`).join("")}</ul>` : `<p class="dnb">Nobody is on a hot streak.</p>`}<a class="btn small" href="#picker" style="margin-top:12px">Pick the sides</a></div>
  </div>`;
  clearInterval(nsTimer); nsTimer = setInterval(() => { const n = $("#nsLeft"); if (n) n.textContent = left(); else clearInterval(nsTimer); }, 60e3);
}

/* ---------------- streaks, clutch, over records and the team record book ---------------- */
const CLOSE_RUNS = 15, CLOSE_WKTS = 3;
// a close match: won by fewer than 15 runs or by 3 wickets or fewer
function isClose(mm) {
  const r = String(mm.m.result || ""), byR = r.match(/by (\d+) run/), byW = r.match(/by (\d+) wicket/);
  return byR ? +byR[1] < CLOSE_RUNS : byW ? +byW[1] <= CLOSE_WKTS : false;
}
function clutchOf(p) {
  let n = 0, won = 0, pts = 0, r = 0, w = 0;
  p.log.forEach(l => { if (!isClose(l.mm)) return; n++; if (l.mm.win && l.mm.win.name === l.team) won++;
    const lr = l.bat.reduce((a, x) => a + x.r, 0), lw = l.bowl.reduce((a, x) => a + x.w, 0); r += lr; w += lw; pts += lr + 20 * lw + 10 * l.c; });
  return { n, won, pts, r, w, per: n ? pts / n : 0 };
}
const XR = { built: null };
function buildXR() {
  if (XR.built) return XR.built;
  const up = new Map([...P.values()].map(q => [(q.src || q.name).toUpperCase(), q.id]));
  const top = (a, by, n = 5) => [...a].sort(by).slice(0, n);
  // streaks, in match order (each player's log is oldest first)
  const st = { s30: [], wk: [], noduck: [], sixes: [] };
  P.forEach(p => { if (!p.matches) return;
    const best = { s30: { n: 0 }, wk: { n: 0 }, noduck: { n: 0 } }, cur = { s30: 0, wk: 0, noduck: 0 }, from = {};
    const bump = (k, on, mm) => { if (on) { if (!cur[k]) from[k] = mm; cur[k]++; if (cur[k] > best[k].n) best[k] = { n: cur[k], from: from[k], to: mm }; } else cur[k] = 0; };
    p.log.forEach(l => { l.bat.forEach(x => { bump("s30", x.r >= 30, l.mm); bump("noduck", !(x.r === 0 && !x.no), l.mm); });
      if (l.bowl.length) bump("wk", l.bowl.some(x => x.w > 0), l.mm); });
    ["s30", "wk", "noduck"].forEach(k => { if (best[k].n) st[k].push({ id: p.id, ...best[k], live: cur[k] === best[k].n }); });
  });
  // consecutive sixes, over records, from the commentary (oldest ball first)
  const six = new Map(), sixM = new Map(), overBat = [], overBowl = [];
  M.forEach(mm => mm.s.scorecards.forEach(sc => {
    const balls = (sc.commentary || []).filter(c => c.type === "ball").reverse(), run = new Map(), byOver = new Map();
    balls.forEach(c => { const t = String(c.text).match(/^(.+?) TO (.+?), (.*)$/); if (!t) return; const bt = up.get(t[2]), k = c.badge.kind;
      if (!bt || k === "wide" || /^WIDE/.test(t[3])) return;
      const n = k === "six" ? (run.get(bt) || 0) + 1 : 0; run.set(bt, n);
      if (n > (six.get(bt)?.n || 0)) six.set(bt, { id: bt, n, mm });
      if (n >= 2 && n > (sixM.get(mm.id + "|" + bt)?.n || 0)) sixM.set(mm.id + "|" + bt, { id: bt, n, mm });
      const ov = Math.floor(parseFloat(c.over)), key = ov + "|" + bt, e = byOver.get(key) || { id: bt, ov, r: 0, s: 0, b: 0, mm, lbl: sc.label, bw: up.get(t[1]) };
      const mk = String(c.badge.mark); e.r += k === "six" ? 6 : k === "four" ? 4 : /^\d+$/.test(mk) ? +mk : 0; if (k === "six") e.s++; e.b++; byOver.set(key, e); });
    overBat.push(...byOver.values());
    (sc.commentary || []).filter(c => c.type === "over").forEach(c => { const nm = String(c.bowler).replace(/\s+\d+(\.\d+)?-\d+-\d+$/, ""), id = byName.get(nm); if (!id) return;
      overBowl.push({ id, r: parseInt(c.text) || 0, w: +((String(c.text).match(/(\d+) wicket/) || [])[1] || 0), ov: c.over_no, mm }); });
  }));
  st.sixes = [...six.values()].filter(x => x.n >= 2);
  // team records
  const inns = [];
  M.forEach(mm => mm.s.scorecards.forEach((sc, i) => { const last = i === mm.s.scorecards.length - 1, pps = mm.m.players_per_side || 0;
    inns.push({ mm, team: sc.batting_team, r: sc.runs, w: sc.wickets, ov: sc.overs, b: balls(sc.overs), last,
      done: sc.wickets >= pps || balls(sc.overs) >= (mm.m.overs || 0) * 6, chase: last && mm.win && mm.win.name === sc.batting_team }); }));
  const mg = mm => { const r = String(mm.m.result || ""); return { r: +((r.match(/by (\d+) run/) || [])[1] || 0), w: +((r.match(/by (\d+) wicket/) || [])[1] || 0) }; };
  const won = M.filter(m => m.win);
  XR.built = {
    raw: { overBat, overBowl, sixM: [...sixM.values()] },
    clutch: top([...P.values()].filter(p => p.matches).map(p => ({ p, ...clutchOf(p) })).filter(x => x.n >= 2), (a, b) => b.per - a.per),
    closeN: M.filter(isClose).length,
    streaks: [
      { t: "30+ scores in a row", rows: top(st.s30.filter(x => x.n >= 2), (a, b) => b.n - a.n), u: "innings" },
      { t: "Matches in a row with a wicket", note: "Matches he bowled in.", rows: top(st.wk.filter(x => x.n >= 2), (a, b) => b.n - a.n), u: "matches" },
      { t: "Innings without a duck", rows: top(st.noduck, (a, b) => b.n - a.n), u: "innings" },
      { t: "Sixes in a row", note: "Balls faced back to back, wides skipped.", rows: top(st.sixes, (a, b) => b.n - a.n), u: "sixes" },
    ],
    overs: [
      { t: "Most runs by a batter in an over", rows: top(overBat.filter(x => x.r > 0), (a, b) => b.r - a.r || a.b - b.b), big: x => x.r, u: x => `runs off ${x.b} ball${x.b > 1 ? "s" : ""}${x.bw ? ` from ${esc(short(x.bw))}` : ""}` },
      { t: "Most sixes in an over", rows: top(overBat.filter(x => x.s > 1), (a, b) => b.s - a.s || b.r - a.r), big: x => x.s, u: x => `sixes · ${x.r} runs${x.bw ? ` off ${esc(short(x.bw))}` : ""}` },
      { t: "Wicket maidens", note: "Overs with no runs and at least one wicket.", rows: top(overBowl.filter(x => x.r === 0 && x.w > 0), (a, b) => b.w - a.w), big: x => `${x.w}/0`, u: x => `in over ${x.ov}` },
      { t: "Cheapest overs with 2+ wickets", rows: top(overBowl.filter(x => x.w >= 2), (a, b) => b.w - a.w || a.r - b.r), big: x => `${x.w}/${x.r}`, u: x => `in over ${x.ov}` },
    ],
    teams: [
      { t: "Highest totals", rows: top(inns, (a, b) => b.r - a.r), big: x => `${x.r}/${x.w}`, u: x => `in ${x.ov} overs · ${esc(x.mm.fmt)}` },
      { t: "Lowest completed totals", note: "All out, or the full overs batted.", rows: top(inns.filter(x => x.done && !x.chase), (a, b) => a.r - b.r), big: x => `${x.r}/${x.w}`, u: x => `in ${x.ov} overs · ${esc(x.mm.fmt)}` },
      { t: "Best chases", rows: top(inns.filter(x => x.chase), (a, b) => b.r - a.r), big: x => `${x.r}/${x.w}`, u: x => `in ${x.ov} overs · won by ${esc(x.mm.margin)}` },
      { t: "Biggest wins by runs", rows: top(won.filter(m => mg(m).r), (a, b) => mg(b).r - mg(a).r).map(mm => ({ mm, team: mm.win.name })), big: x => mg(x.mm).r, u: x => `runs · ${esc(x.mm.fmt)}` },
      { t: "Biggest wins by wickets", rows: top(won.filter(m => mg(m).w), (a, b) => mg(b).w - mg(a).w || a.inns.at(-1).b - b.inns.at(-1).b).map(mm => ({ mm, team: mm.win.name })), big: x => mg(x.mm).w, u: x => `wickets · ${esc(x.mm.fmt)}` },
      { t: "Closest finishes", rows: top(won.filter(isClose), (a, b) => (mg(a).r || mg(a).w * 3) - (mg(b).r || mg(b).w * 3)).map(mm => ({ mm, team: mm.win.name })), big: x => esc(x.mm.margin), u: () => "" },
    ],
  };
  return XR.built;
}
function renderXR() {
  const el = $("#streaksBody"); if (!el || !M?.length) return;
  const X = buildXR(), when = mm => `<a href="#match-${mm.id}">#${mm.id} · ${fmtD(mm.date, { day: "numeric", month: "short" })}</a>`;
  const who = id => { const p = P.get(id); return p ? `<a class="xr-who" href="${purl(id)}">${miniThumb(p)}<b>${esc(pname(id))}</b></a>` : ""; };
  const tm = name => `<span class="xr-who"><span class="chip ${team(name).key}"></span><b>${esc(team(name).short || name)}</b></span>`;
  const card = (t, note, rows) => `<article class="xr-card"><h3 class="tbl-title">${t}</h3>${note ? `<p class="rank-note">${note}</p>` : ""}${rows.length ? `<ol class="xr-list">${rows.join("")}</ol>` : `<p class="dnb">Nothing yet.</p>`}</article>`;
  const li = (i, left, big, small) => `<li><span class="xr-n">${i + 1}</span>${left}<b class="xr-big">${big}</b><small class="xr-d">${small}</small></li>`;
  el.innerHTML = `
    <h3 class="xr-h">Clutch players</h3>
    <p class="rank-note">Points per match (runs + 20 per wicket + 10 per catch) in the ${X.closeN} close matches: won by under ${CLOSE_RUNS} runs or by ${CLOSE_WKTS} wickets or fewer. Two close matches or more.</p>
    <div class="xr-grid">${card("Best in close matches", "", X.clutch.map((x, i) => li(i, who(x.p.id), Math.round(x.per), `pts a match · ${x.r} runs, ${x.w} wkts · won ${x.won} of ${x.n}`)))}</div>
    <h3 class="xr-h">Streaks</h3>
    <div class="xr-grid">${X.streaks.map(s => card(s.t, s.note, s.rows.map((x, i) => li(i, who(x.id), x.n, `${s.u}${x.live ? ` · <span class="xr-live">still going</span>` : ""} · ${x.from && x.to ? (x.from === x.to ? when(x.to) : `${when(x.from)} to ${when(x.to)}`) : when(x.mm)}`)))).join("")}</div>
    <h3 class="xr-h">Over by over</h3>
    <div class="xr-grid">${X.overs.map(s => card(s.t, s.note, s.rows.map((x, i) => li(i, who(x.id), s.big(x), `${s.u(x)} · ${when(x.mm)}`)))).join("")}</div>
    <h3 class="xr-h">Team record book</h3>
    <div class="xr-grid">${X.teams.map(s => card(s.t, s.note, s.rows.map((x, i) => li(i, tm(x.team), s.big(x), `${s.u(x)}${s.u(x) ? " · " : ""}${when(x.mm)}`)))).join("")}</div>`;
}

/* ---------------- opportunity, value per chance and the underrated list ---------------- */
// how much of the game a player gets: innings batted and bowled, and his share of his side's balls
function oppOf(p) {
  if (p._opp) return p._opp;
  let tBat = 0, tBowl = 0, tFaced = 0, tBowled = 0, impact = 0, pts = 10 * p.fld.ro;
  p.log.forEach(l => {
    l.mm.s.scorecards.forEach(sc => {
      if (sc.batting_team === l.team) { tBat++; tFaced += sc.batting.reduce((a, x) => a + x.balls, 0); }
      if (sc.bowling_team === l.team) { tBowl++; tBowled += sc.bowling.reduce((a, x) => a + balls(x.overs), 0); }
    });
    const r = l.bat.reduce((a, x) => a + x.r, 0), w = l.bowl.reduce((a, x) => a + x.w, 0);
    if (r >= 10 || w > 0 || l.c > 0) impact++;
    pts += r + 20 * w + 10 * l.c;
  });
  const batCh = tBat ? p.bat.inns / tBat : 0, bowlCh = tBowl ? p.bowl.inns / tBowl : 0;
  const faceSh = tFaced ? p.bat.b / tFaced : 0, bowlSh = tBowled ? p.bowl.b / tBowled : 0, involved = p.bat.b + p.bowl.b;
  return p._opp = { batCh, bowlCh, chance: (batCh + bowlCh) / 2, faceSh, bowlSh, share: (faceSh + bowlSh) / 2,
    impact: p.matches ? impact / p.matches : 0, impactN: impact, pts, involved, value: involved ? pts / involved * 10 : 0 };
}
// underrated: below the club's median share of the game, ranked by value per chance
function underratedList() {
  const ps = [...P.values()].filter(p => p.matches >= 5).map(p => ({ p, o: oppOf(p) })).filter(x => x.o.involved >= 30);
  const mv = ps.reduce((a, x) => a + x.o.value, 0) / (ps.length || 1), sh = ps.map(x => x.o.share).sort((a, b) => a - b), ms = sh.length ? sh[Math.floor((sh.length - 1) / 2)] : 0;
  ps.forEach(x => { x.vs = x.o.value / mv; x.under = x.o.share <= ms; });
  return { ps: ps.sort((a, b) => b.o.value - a.o.value), mv, ms };
}
const pct0 = v => Math.round(v * 100) + "%";
function oppBlock(p) {
  if (!p.matches) return "";
  const o = oppOf(p), { mv } = underratedList(), cell = (l, b, sm) => `<div><span class="label">${l}</span><b>${b}</b><small>${sm}</small></div>`;
  return `<h3 class="tbl-title" style="margin-top:28px">Opportunity &amp; value</h3><div class="statgrid">
    ${cell("Chance to bat", pct0(o.batCh), `${p.bat.inns} of ${p.bat.inns + p.bat.dnb} team innings`)}
    ${cell("Chance to bowl", pct0(o.bowlCh), `${p.bowl.inns} of ${p.bowl.inns + p.bowl.dnb} team innings`)}
    ${cell("Share of balls faced", pct0(o.faceSh), "of his side's balls while he played")}
    ${cell("Share of overs bowled", pct0(o.bowlSh), "of his side's overs while he played")}
    ${cell("Impact rate", pct0(o.impact), `${o.impactN} of ${p.matches} matches with 10+ runs, a wicket or a catch`)}
    ${cell("Value per chance", r1(o.value), `points per 10 balls involved · club ${r1(mv)}`)}
  </div>${(() => { const { ps, ms } = underratedList(), i = ps.findIndex(x => x.p.id === p.id); if (i < 0) return "";
    const x = ps[i], verdict = x.under && x.vs >= 1 ? ["under", "Underrated", `no more than the club median share of the game (${pct0(x.o.share)}, median ${pct0(ms)}) and above-average value. Worth more balls.`]
      : !x.under && x.vs >= 1 ? ["good", "Value for his chances", `plenty of the game (${pct0(x.o.share)}) and above-average value from it.`]
      : x.under ? ["quiet", "Quiet share", `a small share (${pct0(x.o.share)}) and below-average value so far.`] : ["more", "Plenty of chances", `more of the game than most (${pct0(x.o.share)}) for below-average value.`];
    return `<p class="ur-verdict ${verdict[0]}"><b>${verdict[1]}.</b> #${i + 1} of ${ps.length} for value: ${verdict[2]} <a href="#underrated">Underrated list →</a></p>`; })()}`;
}
function renderUnderrated() {
  const el = $("#underratedBody"); if (!el || !M?.length) return;
  // underrated: a small share of the game and above-average value for it
  const { ps, mv, ms } = underratedList(), top3 = ps.filter(x => x.under && x.vs >= 1).slice(0, 3);
  const outs = p => p.bat.inns - p.bat.no;
  // each player's rate stats, and where they rank in the club on each
  const R = { sr: p => p.bat.b >= 30 ? p.bat.sr : NaN, bpo: p => outs(p) >= 2 ? p.bat.b / outs(p) : NaN, bpw: p => p.bowl.b >= 36 && p.bowl.w >= 2 ? p.bowl.b / p.bowl.w : NaN, econ: p => p.bowl.b >= 36 ? p.bowl.econ : NaN };
  const LBL = { sr: ["strike rate", 1, v => Math.round(v)], bpo: ["balls per dismissal", 1, v => r1(v)], bpw: ["balls per wicket", -1, v => r1(v)], econ: ["economy", -1, v => r1(v)] };
  const all = [...P.values()].filter(p => p.matches);
  const rankOn = (k, p) => { const v = R[k](p); if (!isFinite(v)) return null; const vs = all.map(R[k]).filter(isFinite); return 1 + vs.filter(x => LBL[k][1] > 0 ? x > v : x < v).length; };
  const strengths = p => Object.keys(R).map(k => ({ k, r: rankOn(k, p), v: R[k](p) })).filter(x => x.r).sort((a, b) => a.r - b.r).slice(0, 2);
  const ord = n => n + (["th", "st", "nd", "rd"][(n % 100 > 10 && n % 100 < 14) ? 0 : n % 10 < 4 ? n % 10 : 0] || "th");
  const card = (x, i) => { const st = strengths(x.p);
    return `<article class="ur-card ${x.p.tm.key}"><p class="kicker">${["Most underrated", "Underrated", "Underrated"][i]}</p>
      <a class="ur-who" href="${purl(x.p.id)}">${miniThumb(x.p)}<b>${esc(pname(x.p.id))}</b></a>
      <div class="ur-big">${r1(x.o.value)}<small>points per 10 balls · club ${r1(mv)}</small></div>
      <p class="ur-line">Gets ${pct0(x.o.share)} of his side's balls (club median ${pct0(ms)}) and returns ${x.vs >= 1 ? `${r1(x.vs)}× the club's value per ball` : `${pct0(x.vs)} of the club's value per ball`}. Makes an impact in ${pct0(x.o.impact)} of matches.</p>
      ${st.length ? `<ul class="ur-st">${st.map(s => `<li><b>${ord(s.r)}</b> in the club for ${LBL[s.k][0]} <span>(${LBL[s.k][2](s.v)})</span></li>`).join("")}</ul>` : ""}
      <p class="ur-ask">${i === 0 ? "Give him more of the game." : "Worth more balls."}</p></article>`; };
  // the full table, every rate column highlighted best / second / worst
  const cols = [
    { h: "M", v: x => x.p.matches },
    { h: "Bat chance", t: "Share of his side's innings he batted in", v: x => x.o.batCh * 100, f: v => Math.round(v) + "%" },
    { h: "Bowl chance", t: "Share of his side's innings he bowled in", v: x => x.o.bowlCh * 100, f: v => Math.round(v) + "%" },
    { h: "Balls faced", t: "His share of his side's balls faced", v: x => x.o.faceSh * 100, f: v => Math.round(v) + "%" },
    { h: "Overs bowled", t: "His share of his side's overs", v: x => x.o.bowlSh * 100, f: v => Math.round(v) + "%" },
    { h: "Impact", t: "Matches with 10+ runs, a wicket or a catch", v: x => x.o.impact * 100, f: v => Math.round(v) + "%", hl: 1 },
    { h: "Value", t: "Points per 10 balls faced or bowled", v: x => x.o.value, f: v => r1(v), hl: 1, cls: "hi" },
    { h: "v club", t: "Value against the club average", v: x => x.vs, f: v => r1(v) + "×", hl: 1 },
    { h: "SR", t: "Strike rate", v: x => R.sr(x.p), f: v => Math.round(v), hl: 1 },
    { h: "B/out", t: "Balls faced per dismissal", v: x => R.bpo(x.p), f: v => r1(v), hl: 1 },
    { h: "B/wkt", t: "Balls bowled per wicket", v: x => R.bpw(x.p), f: v => r1(v), hl: -1 },
    { h: "Econ", t: "Economy", v: x => R.econ(x.p), f: v => r1(v), hl: -1 }];
  const rnd = (c, v) => isFinite(v) ? Math.round(v * 10) / 10 : NaN;
  const ext = cols.map(c => { if (!c.hl) return null; const u = [...new Set(ps.map(x => rnd(c, c.v(x))).filter(isFinite))].sort((a, b) => c.hl > 0 ? b - a : a - b); return u.length < 2 ? null : { best: u[0], second: u.length > 2 ? u[1] : null, worst: u.at(-1) }; });
  const cell = (c, i, x) => { const raw = c.v(x), v = rnd(c, raw), s = isFinite(raw) ? (c.f ? c.f(raw) : raw) : "–", e = ext[i];
    const m = e && isFinite(v) ? v === e.best ? "rv-best" : v === e.second ? "rv-second" : v === e.worst ? "rv-worst" : "" : ""; return `<td class="${c.cls || ""}">${m ? `<mark class="${m}">${s}</mark>` : s}</td>`; };
  el.innerHTML = `${top3.length ? `<div class="ur-grid">${top3.map(card).join("")}</div>` : ""}
    <div class="ur-how"><b>Who counts as underrated?</b> A player who gets <b>no more than the club's median share of the game</b> (${pct0(ms)} of their side's balls, batting and bowling together) and still returns <b>more than the club average</b> for it. Value is points (runs, 20 a wicket, 10 a catch or run out) for every 10 balls they face or bowl; the club average is ${r1(mv)}. Players with a small share but below-average value are tagged "small share".</div>
    <h3 class="tbl-title" style="margin-top:30px">Everyone: chance and value</h3>
    <div class="tbl-wrap"><table class="data ur-tbl"><thead><tr><th>Player</th>${cols.map(c => `<th${c.t ? ` title="${c.t}"` : ""}>${c.h}</th>`).join("")}</tr></thead><tbody>
    ${ps.map(x => `<tr><td class="nm ${x.p.tm.key}"><span class="chip"></span>${plink(x.p.id, x.p.name)}${x.under ? ` <span class="ur-tag">${top3.includes(x) ? "Underrated" : "Small share"}</span>` : ""}</td>${cols.map((c, i) => cell(c, i, x)).join("")}</tr>`).join("")}
    </tbody></table></div>
    <p class="rank-note" style="margin-top:12px">Chances and shares are of his side's innings, balls and overs in the matches he played. Rate columns need 30 balls faced, 2 dismissals or 6 overs bowled. Five matches and 30 balls involved to be listed. Yellow is best in each column, pale yellow second, red worst.</p>`;
}

/* ---------------- the rivalry: tale of the tape ---------------- */
function renderTape() {
  const host = $("#rival"); if (!host || !M?.length) return;
  let el = $("#tape"); if (!el) { el = document.createElement("div"); el.id = "tape"; host.after(el); }
  const K = ["t", "f"], old = [...M].reverse(), done = M.filter(m => m.win);
  const by = f => Object.fromEntries(K.map(k => [k, f(k)]));
  const wins = by(k => done.filter(m => m.win.key === k));
  const firstBat = m => team(m.s.scorecards[0]?.batting_team || "").key;
  const inns = by(k => M.flatMap(m => m.s.scorecards.filter(sc => team(sc.batting_team).key === k).map(sc => ({ m, sc }))));
  const sum = (a, f) => a.reduce((x, y) => x + f(y), 0);
  const streak = k => { let cur = 0, best = 0; old.forEach(m => { if (!m.win) return; if (m.win.key === k) { cur++; best = Math.max(best, cur); } else cur = 0; }); return { cur, best }; };
  const mg = (m, u) => +((String(m.m.result || "").match(new RegExp(`by (\\d+) ${u}`)) || [])[1] || 0);
  const team_ = k => [...P.values()].filter(p => p.tm.key === k && p.matches);
  const lead = (k, f) => team_(k).sort((a, b) => f(b) - f(a))[0];
  const mvps = by(k => WEEKS.reduce((a, w) => a + w.mvps.filter(x => P.get(x.id)?.tm.key === k).length, 0));
  const toss = by(k => M.filter(m => m.m.toss_winner && team(m.m.toss_winner).key === k));
  const close = by(k => done.filter(m => isClose(m) && m.win.key === k).length);
  const fmts = [...new Set(done.map(m => m.fmt))];
  const ex = by(k => sum(M.flatMap(m => m.s.scorecards.filter(sc => team(sc.bowling_team).key === k)), sc => sc.extras?.total || 0));
  const fld = by(k => team_(k).reduce((a, p) => ({ c: a.c + p.fld.c, d: a.d + p.fld.drop, ro: a.ro + p.fld.ro }), { c: 0, d: 0, ro: 0 }));
  const wk = by(k => sum(inns[k === "t" ? "f" : "t"], x => x.sc.wickets)), conceded = by(k => sum(inns[k === "t" ? "f" : "t"], x => x.sc.runs)), bBalls = by(k => sum(inns[k === "t" ? "f" : "t"], x => balls(x.sc.overs)));
  const pl = (p, v) => p ? `${esc(short(p.id))} <small>${v}</small>` : "–";
  // [label, tigers, falcons, numbers to compare (or null), higher is better]
  const rows = [
    ["Wins", wins.t.length, wins.f.length, [wins.t.length, wins.f.length], 1],
    ...fmts.map(f => [`Wins in ${f}`, wins.t.filter(m => m.fmt === f).length, wins.f.filter(m => m.fmt === f).length, [wins.t.filter(m => m.fmt === f).length, wins.f.filter(m => m.fmt === f).length], 1]),
    ["Wins batting first", ...K.map(k => wins[k].filter(m => firstBat(m) === k).length), K.map(k => wins[k].filter(m => firstBat(m) === k).length), 1],
    ["Wins chasing", ...K.map(k => wins[k].filter(m => firstBat(m) !== k).length), K.map(k => wins[k].filter(m => firstBat(m) !== k).length), 1],
    ["Close matches won", close.t, close.f, [close.t, close.f], 1],
    ["Current winning run", ...K.map(k => streak(k).cur), K.map(k => streak(k).cur), 1],
    ["Longest winning run", ...K.map(k => streak(k).best), K.map(k => streak(k).best), 1],
    ["Biggest win by runs", ...K.map(k => Math.max(0, ...wins[k].map(m => mg(m, "run")))), K.map(k => Math.max(0, ...wins[k].map(m => mg(m, "run")))), 1],
    ["Biggest win by wickets", ...K.map(k => Math.max(0, ...wins[k].map(m => mg(m, "wicket")))), K.map(k => Math.max(0, ...wins[k].map(m => mg(m, "wicket")))), 1],
    ["Tosses won", toss.t.length, toss.f.length, [toss.t.length, toss.f.length], 1],
    ["Won after winning the toss", ...K.map(k => toss[k].filter(m => m.win?.key === k).length), K.map(k => toss[k].filter(m => m.win?.key === k).length), 1],
    ["Runs scored", ...K.map(k => sum(inns[k], x => x.sc.runs).toLocaleString()), K.map(k => sum(inns[k], x => x.sc.runs)), 1],
    ["Run rate", ...K.map(k => r1(sum(inns[k], x => x.sc.runs) / sum(inns[k], x => balls(x.sc.overs)) * 6)), K.map(k => sum(inns[k], x => x.sc.runs) / sum(inns[k], x => balls(x.sc.overs))), 1],
    ["Sixes", ...K.map(k => sum(inns[k], x => sum(x.sc.batting, b => b.sixes))), K.map(k => sum(inns[k], x => sum(x.sc.batting, b => b.sixes))), 1],
    ["Fours", ...K.map(k => sum(inns[k], x => sum(x.sc.batting, b => b.fours))), K.map(k => sum(inns[k], x => sum(x.sc.batting, b => b.fours))), 1],
    ["Highest total", ...K.map(k => { const x = [...inns[k]].sort((a, b) => b.sc.runs - a.sc.runs)[0]; return x ? `${x.sc.runs}/${x.sc.wickets}` : "–"; }), K.map(k => Math.max(0, ...inns[k].map(x => x.sc.runs))), 1],
    ["Average first-innings score", ...K.map(k => { const a = inns[k].filter(x => x.sc.innings_no === 1); return a.length ? Math.round(sum(a, x => x.sc.runs) / a.length) : "–"; }), K.map(k => { const a = inns[k].filter(x => x.sc.innings_no === 1); return a.length ? sum(a, x => x.sc.runs) / a.length : 0; }), 1],
    ["Wickets taken", wk.t, wk.f, [wk.t, wk.f], 1],
    ["Economy", ...K.map(k => r1(conceded[k] / bBalls[k] * 6)), K.map(k => conceded[k] / bBalls[k]), 0],
    ["Extras given away", ex.t, ex.f, [ex.t, ex.f], 0],
    ["Catches", fld.t.c, fld.f.c, [fld.t.c, fld.f.c], 1],
    ["Catch rate", ...K.map(k => pct0(fld[k].c / ((fld[k].c + fld[k].d) || 1))), K.map(k => fld[k].c / ((fld[k].c + fld[k].d) || 1)), 1],
    ["Run outs", fld.t.ro, fld.f.ro, [fld.t.ro, fld.f.ro], 1],
    ["Weekly MVPs", mvps.t, mvps.f, [mvps.t, mvps.f], 1],
    ["Men of the Match", ...K.map(k => done.reduce((a, m) => a + (m.poms || []).filter(x => team(x.tm).key === k).length, 0)), K.map(k => done.reduce((a, m) => a + (m.poms || []).filter(x => team(x.tm).key === k).length, 0)), 1],
    ["Top run scorer", ...K.map(k => { const p = lead(k, p => p.bat.r); return pl(p, p?.bat.r); }), null],
    ["Top wicket taker", ...K.map(k => { const p = lead(k, p => p.bowl.w); return pl(p, p?.bowl.w); }), null],
    ["Six king", ...K.map(k => { const p = lead(k, p => p.bat.s); return pl(p, p?.bat.s); }), null],
    ["Safest hands", ...K.map(k => { const p = lead(k, p => p.fld.c); return pl(p, p?.fld.c); }), null],
  ];
  let wt = 0, wf = 0;
  // the better side yellow, the other red (none on a tie)
  const hl = (s, won, lost) => won ? `<mark class="rv-best">${s}</mark>` : lost ? `<mark class="rv-worst">${s}</mark>` : s;
  const body = rows.map(([l, a, b, n, hi]) => { const aw = n && n[0] !== n[1] && ((n[0] > n[1]) === !!hi), bw = n && n[0] !== n[1] && !aw; if (aw) wt++; if (bw) wf++;
    return `<div class="cmp-row"><span class="cmp-v ca ${aw ? "win" : ""}">${hl(a, aw, bw)}</span><span class="cmp-l">${l}</span><span class="cmp-v cb ${bw ? "win" : ""}">${hl(b, bw, aw)}</span></div>`; }).join("");
  el.innerHTML = `<h3 class="tbl-title tape-t">Tale of the tape</h3>
    <div class="cmp-grp tape-h"><span class="ca">Tigers ${wt}</span><b>Categories</b><span class="cb">${wf} Falcons</span></div>
    <div class="cmp-rows">${body}</div>`;
}

/* ---------------- the week in numbers: team of the week, above his usual, overs, drops, stands, rivalry swing ---------------- */
// "Tigers 2–1 Falcons" for the week, or a drawn week
function weekResult(W) {
  const t = Object.entries(W.tw || {}).map(([n, r]) => ({ n, k: team(n).key, w: r.w, l: r.l })).sort((a, b) => (a.k === "t" ? -1 : 1) - (b.k === "t" ? -1 : 1));
  if (t.length < 2) return "";
  const [a, b] = t, drawn = a.w === b.w, lead = a.w > b.w ? a : b, played = W.WM.length;
  return `<div class="wr ${drawn ? "drawn" : lead.k}">
    <p class="wr-k">The week's result · ${played} match${played === 1 ? "" : "es"}</p>
    <div class="wr-score"><span class="${a.k}">${esc(team(a.n).short)}</span><b>${a.w}–${b.w}</b><span class="${b.k}">${esc(team(b.n).short)}</span></div>
    <p class="wr-say">${drawn ? "Drawn week" : `${esc(team(lead.n).short)} win the week`}</p></div>`;
}
// the week's leaders under the cover: result, best batter and bowler, spells, boundaries, fielding, dots and pace
function renderWeekLines() {
  const el = $("#weekLines"); if (!el || !WEEK) return;
  const W = selW(), t = Object.entries(W.tw || {}).sort((a, b) => (team(a[0]).key === "t" ? -1 : 1) - (team(b[0]).key === "t" ? -1 : 1));
  const res = t.length === 2 ? (t[0][1].w === t[1][1].w ? `Drawn ${t[0][1].w}–${t[1][1].w}` : `${esc(team((t[0][1].w > t[1][1].w ? t[0] : t[1])[0]).short)} win ${Math.max(t[0][1].w, t[1][1].w)}–${Math.min(t[0][1].w, t[1][1].w)}`) : "—";
  // every innings and spell of the week, plus team sixes and the highest total
  const inns = [], spells = [], teamSix = {}; let hi = null;
  W.WM.forEach(mm => mm.s.scorecards.forEach(sc => {
    teamSix[sc.batting_team] = (teamSix[sc.batting_team] || 0) + sc.batting.reduce((a, x) => a + (x.sixes || 0), 0);
    if (!hi || sc.runs > hi.runs) hi = { team: sc.batting_team, runs: sc.runs, wk: sc.wickets, ov: sc.overs };
    sc.batting.forEach(x => inns.push({ id: x.id, r: x.runs, b: x.balls, no: !x.out }));
    sc.bowling.forEach(x => spells.push({ id: x.id, w: x.wickets, r: x.runs, b: balls(x.overs), ov: x.overs, dots: x.dots || 0 })); }));
  const best = (arr, cmp) => [...arr].sort(cmp)[0];
  const nm = id => esc(pname(id)), pl = n => (n === 1 ? "" : "s");
  const E = W.ranked, outs = id => inns.filter(x => x.id === id && !x.no).length;
  const innOf = id => best(inns.filter(x => x.id === id), (p, q) => q.r - p.r || p.b - q.b), spellOf = id => best(spells.filter(x => x.id === id), (p, q) => q.w - p.w || p.r - q.r);
  // batting
  const bat = best(E.filter(x => x.r), (p, q) => q.r - p.r || p.b - q.b);
  const six = best(E.filter(x => x.s), (p, q) => q.s - p.s || q.r - p.r);
  const bsr = best(E.filter(x => x.b >= 15), (p, q) => q.r / q.b - p.r / p.b || q.r - p.r);
  const bav = best(E.filter(x => x.b >= 15 && outs(x.id)).map(x => ({ ...x, o: outs(x.id) })), (p, q) => q.r / q.o - p.r / p.o || q.r - p.r);
  // bowling (2+ overs in the week for the rates)
  const bowl = best(E.filter(x => x.w), (p, q) => q.w - p.w || p.rc - q.rc);
  const econ = best(E.filter(x => x.bb >= 12), (p, q) => p.rc / p.bb - q.rc / q.bb || q.w - p.w);
  const wsr = best(E.filter(x => x.bb >= 12 && x.w), (p, q) => p.bb / p.w - q.bb / q.w || q.w - p.w);
  const wav = best(E.filter(x => x.bb >= 12 && x.w), (p, q) => p.rc / p.w - q.rc / q.w || q.w - p.w);
  // spells and fielding
  const topSpell = best(spells.filter(x => x.w), (p, q) => q.w - p.w || p.r - q.r || p.b - q.b), eco = best(spells.filter(x => x.b >= 12), (p, q) => p.r / p.b - q.r / q.b || q.w - p.w);
  const dot = best(E.filter(x => x.bb >= 12), (p, q) => q.db / q.bb - p.db / p.bb);
  const fld = best(E.filter(x => x.c + x.ro), (p, q) => (q.c + q.ro) - (p.c + p.ro) || q.c - p.c);
  const bnd = best(E.filter(x => x.f + x.s), (p, q) => (q.f + q.s) - (p.f + p.s) || q.s - p.s);
  const wkIds = new Set(W.WM.map(m => m.id)), bestOv = buildXR().raw.overBowl.filter(o => wkIds.has(o.mm.id) && o.w > 0).sort((a, b) => b.w - a.w || a.r - b.r)[0];
  const fours = E.reduce((a, x) => a + x.f, 0), bls = W.WM.reduce((a, m) => a + m.inns.reduce((x, i) => x + i.b, 0), 0);
  const ovs = b => `${Math.floor(b / 6)}${b % 6 ? "." + (b % 6) : ""}`;
  // a player's box gets a button that opens his week's points card
  const ptsBtn = href => { const id = BySlug.get(String(href).slice(1)), x = id != null && E.find(y => y.id === id); return x ? `<button type="button" class="lb-pts" data-pts='${ptsAll(x, "Weekly points · " + pname(x.id))}'>${ptsN(x.pts)} pts this week <i>i</i></button>` : ""; };
  // Scorenama MVP of the week gets the blue tag in every box he leads
  const snTag = href => { const id = BySlug.get(String(href).slice(1)), x = id != null && E.find(y => y.id === id); return x && x.snMvp ? ` <span class="sn-tag" title="Most points on Scorenama this week: ${x.sn}">Scorenama MVP</span>` : ""; };
  const box = (kick, num, head, sub, href = "#weeknumbers") => `<a class="coverline" href="${href}"><div><span class="kicker">${kick}</span><div class="cl-h">${head}${snTag(href)}</div></div><span class="cl-n">${num}</span><span class="cl-p">${sub}</span>${href !== "#weeknumbers" ? ptsBtn(href) : ""}</a>`;
  const who = (x, kick, num, sub) => x ? box(kick, num, nm(x.id), sub, purl(x.id)) : "";
  const group = (title, cls, boxes) => { const b = boxes.filter(Boolean); return b.length ? `<section class="wl-g ${cls}"><h3 class="wl-h">${title}</h3><div class="wl-grid">${b.join("")}</div></section>` : ""; };
  const bi = bat && innOf(bat.id), bs = bowl && spellOf(bowl.id);
  const sixSplit = t.map(([n]) => `${esc(team(n).short)} ${teamSix[n] || 0}`).join(" · ");
  el.innerHTML = [
    group(`The week · issue ${W.issue}`, "team", [
      box("Result", W.WM.length, res, `match${W.WM.length === 1 ? "" : "es"}, ${esc(weekRange(W))}`),
      hi ? box("Highest total", hi.runs, `${esc(team(hi.team).short)}`, `${hi.runs}/${hi.wk} in ${hi.ov} overs`) : "",
      box("Sixes this week", W.sixes, sixSplit || "Both sides", `${fours} fours · ${W.sixes + fours} boundaries in all`),
      box("The pace", bls ? r1(W.runs / bls * 6) : "–", `${W.runs.toLocaleString()} runs, ${W.wkts} wickets`, "runs an over this week")]),
    group("Batting", "bat", [
      bat && box("Best batter", bat.r, nm(bat.id), `runs this week · best innings ${bi.r}${bi.no ? "*" : ""} off ${bi.b} balls`, purl(bat.id)),
      who(six, "Most sixes", six?.s, `sixes he hit this week · ${six?.r} runs off ${six?.b} balls`),
      who(bsr, "Highest strike rate", bsr && Math.round(bsr.r / bsr.b * 100), `runs per 100 balls · ${bsr?.r} runs off ${bsr?.b} balls (15+ balls)`),
      who(bav, "Best average", bav && r1(bav.r / bav.o), `runs per dismissal · ${bav?.r} runs, out ${bav?.o} time${pl(bav?.o)}`)]),
    group("Bowling", "bowl", [
      bowl && box("Best bowler", bowl.w, nm(bowl.id), `wickets this week · best spell ${bs.w} for ${bs.r} in ${bs.ov} overs`, purl(bowl.id)),
      who(econ, "Best economy", econ && r1(econ.rc / econ.bb * 6), `runs an over this week · ${econ?.rc} off ${econ && ovs(econ.bb)} overs (2+ overs)`),
      who(wsr, "Best strike rate", wsr && r1(wsr.bb / wsr.w), `balls per wicket · ${wsr?.w} wicket${pl(wsr?.w)} in ${wsr && ovs(wsr.bb)} overs`),
      who(wav, "Best average", wav && r1(wav.rc / wav.w), `runs per wicket · ${wav?.w} for ${wav?.rc}`)]),
    group("Spells &amp; fielding", "spell", [
      topSpell && box("Best spell", `${topSpell.w}/${topSpell.r}`, nm(topSpell.id), `${topSpell.w} wicket${pl(topSpell.w)} for ${topSpell.r} runs in ${topSpell.ov} overs`, purl(topSpell.id)),
      eco && box("Most economical spell", r1(eco.r / eco.b * 6), nm(eco.id), `runs an over in one spell · ${eco.w} for ${eco.r} in ${eco.ov} overs (2+ overs)`, purl(eco.id)),
      bestOv && box("Best over", `${bestOv.w}/${bestOv.r}`, nm(bestOv.id), `in over ${bestOv.ov} · the week's best bowling over`, purl(bestOv.id)),
      who(dot, "Dot-ball machine", dot && `${Math.round(dot.db / dot.bb * 100)}%`, `of his balls were dots · ${dot?.db} of ${dot?.bb} (2+ overs)`),
      who(fld, "Best fielder", fld && fld.c + fld.ro, `${fld?.c} catch${fld?.c === 1 ? "" : "es"} · ${fld?.ro} run out${pl(fld?.ro)}`)]),
    // the MVP bonus moments: whoever did each most this week (only if someone did)
    group("Boundaries &amp; bonus moments", "bonus", [
      who(bnd, "Most boundaries", bnd && bnd.f + bnd.s, `${bnd?.s} six${bnd?.s === 1 ? "" : "es"} · ${bnd?.f} four${pl(bnd?.f)}`),
      ...[["ss", "Back-to-back sixes", x => `times he hit a six straight after a six${x.stl >= 2 ? ` · longest run ${x.stl} sixes in a row` : ""}`],
        ["sad", "Dots, then a six", x => `time${pl(x.sad)} he hit a six straight after two dot balls`],
        ["was", "Wicket after a six", x => `time${pl(x.was)} he took a wicket the ball after being hit for six`],
        ["md", "Maidens", x => `maiden over${pl(x.md)} bowled`],
        ["dbr", "The pressure builder", x => `time${pl(x.dbr)} he bowled a dot straight after a dot`]].map(([k, kick, sub]) => {
        const x = best(E.filter(y => y[k]), (p, q) => q[k] - p[k] || q.pts - p.pts); return x ? box(kick, x[k], nm(x.id), sub(x), purl(x.id)) : ""; })]),
  ].join("");
}
// the ticker: only the selected week
function renderTicker() {
  const el = $("#ticker"); if (!el || !WEEK) return;
  const W = selW(), t = Object.entries(W.tw || {}).sort((a, b) => (team(a[0]).key === "t" ? -1 : 1) - (team(b[0]).key === "t" ? -1 : 1)), items = [];
  if (t.length === 2) { const [[n1, r1], [n2, r2]] = t; items.push(`<b>Issue ${W.issue}</b> · ${esc(team(n1).short)} ${r1.w}–${r2.w} ${esc(team(n2).short)}${r1.w === r2.w ? ", drawn week" : ""}`); }
  if (W.mvps?.length) items.push(`<b>${W.joint ? "Joint MVPs" : "MVP"}</b> ${W.mvps.map(x => esc(pname(x.id))).join(" & ")}`);
  [...W.WM].sort((x, y) => x.date - y.date || x.id - y.id).forEach(m => items.push(`#${m.id} · ${m.inns.map(i => `${esc(team(i.team).short)} ${i.runs}/${i.wk}`).join(", ")} · <b>${m.win ? esc(m.win.short) : "—"}</b> won by ${esc(m.margin)}`));
  const top = (k, u) => { const x = [...W.ranked].sort((p, q) => q[k] - p[k])[0]; return x && x[k] ? `<b>Top ${u}</b> ${esc(pname(x.id))} ${x[k]}` : null; };
  [top("r", "runs"), top("w", "wickets"), top("s", "sixes")].filter(Boolean).forEach(x => items.push(x));
  const tk = items.map(x => `<span>${x}</span>`).join("");
  el.innerHTML = tk + tk;
}
function renderWeekNumbers() {
  const el = $("#weekNumbersBody"); if (!el || !WEEK) return;
  const W = selW(), now = W === WEEK, ids = new Set(W.WM.map(m => m.id)), inW = mm => ids.has(mm.id), X = buildXR().raw;
  const who = id => { const p = P.get(id); return p ? `<a class="xr-who" href="${purl(id)}">${miniThumb(p)}<b>${esc(pname(id))}</b></a>` : ""; };
  const li = (i, left, big, small) => `<li><span class="xr-n">${i + 1}</span>${left}<b class="xr-big">${big}</b><small class="xr-d">${small}</small></li>`;
  const list = rows => rows.length ? `<ol class="xr-list">${rows.join("")}</ol>` : `<p class="dnb">Nothing ${now ? "this" : "that"} week.</p>`;
  const at = mm => `<a href="#match-${mm.id}">#${mm.id}</a>`;
  // team of the week: the top five on weekly points, with the role they played
  const role = e => e.w * 20 > e.r * 1.5 ? "Bowler" : e.r > e.w * 20 * 1.5 ? "Batter" : "All-rounder";
  const xi = W.ranked.slice(0, 5).map(e => ({ e, p: P.get(e.id) })).filter(x => x.p);
  // above his usual: this week's points a match against his season rate (runs + 20 per wicket + 10 per catch)
  const usual = p => { const l = [...p.log.values()]; return l.length ? l.reduce((a, x) => a + x.bat.reduce((s, b) => s + b.r, 0) + 20 * x.bowl.reduce((s, b) => s + b.w, 0) + 10 * x.c, 0) / l.length : 0; };
  const above = W.ranked.map(e => { const p = P.get(e.id), u = p ? usual(p) : 0, wk = (e.r + 20 * e.w + 10 * e.c) / Math.max(1, e.m.size); return { e, p, u, wk, x: u ? wk / u : 0 }; })
    .filter(x => x.p && x.u > 0 && x.x >= 1.2 && x.wk >= 40).sort((a, b) => b.x - a.x).slice(0, 4);
  // overs
  const ob = X.overBowl.filter(x => inW(x.mm)), obat = X.overBat.filter(x => inW(x.mm)), six = X.sixM.filter(x => inW(x.mm));
  const dear = [...ob].sort((a, b) => b.r - a.r)[0], best = [...ob].filter(x => x.w > 0).sort((a, b) => b.w - a.w || a.r - b.r)[0];
  const bigBat = [...obat].sort((a, b) => b.r - a.r)[0], sixer = [...six].sort((a, b) => b.n - a.n)[0];
  const ovRow = (k, x, big, line) => x ? `<li><span class="wn-k">${k}</span>${who(x.id)}<b class="xr-big">${big}</b><small class="xr-d">${line}</small></li>` : "";
  // drops
  const dr = DROPS.filter(d => inW(d.mm)), cost = dr.reduce((a, d) => a + d.r, 0), dear2 = [...dr].sort((a, b) => b.r - a.r)[0];
  const lives = new Map(); dr.forEach(d => lives.set(d.bt, (lives.get(d.bt) || 0) + 1)); const lucky = [...lives].sort((a, b) => b[1] - a[1])[0];
  // stands
  const stands = buildPartnerships().filter(s => inW(s.mm) && s.ids.length > 1).sort((a, b) => b.runs - a.runs || a.balls - b.balls).slice(0, 3);
  // rivalry swing
  const before = M.filter(m => m.date < W.ws && m.win), upTo = M.filter(m => m.date <= W.we && m.win);
  const sc = list => ({ t: list.filter(m => m.win.key === "t").length, f: list.filter(m => m.win.key === "f").length });
  const b0 = sc(before), b1 = sc(upTo), wk = sc(W.WM.filter(m => m.win));
  const rd = Object.entries(W.tw).map(([n, v]) => ({ k: team(n).key, d: v.for - v.against }));
  const wm = weekMore(W, now);
  const H3 = (n, t) => `<h3 class="iw-h"><span>${String(n).padStart(2, "0")}</span>${t}</h3>`;
  const tile = (cls, t, inner) => `<article class="iw-card ${cls}"><h4 class="iw-ck">${t}</h4>${inner}</article>`;
  el.innerHTML = `<div class="iw">${weekResult(W)}
    ${H3(1, "The matches")}${wm.recaps}
    </div><div class="iw-band"><div class="wrap">${H3(2, "Team of the week")}
      <div class="iw-xi">${xi.map((x, i) => `<a class="iw-pl ${x.p.tm.key}" href="${purl(x.p.id)}"><span class="iw-pn">${i + 1}</span><span class="iw-ph">${x.p.photo ? `<img src="${x.p.photo}" alt="" loading="lazy">` : `<b>${esc((x.p.full_name || x.p.name).split(" ").map(w => w[0]).join("").slice(0, 2))}</b>`}</span>
        <span class="iw-role">${role(x.e)}</span><b class="iw-name">${esc(pname(x.p.id))}</b><small>${x.e.r} runs · ${x.e.w} wkt${x.e.w === 1 ? "" : "s"} · ${x.e.c} ct</small><em>${x.e.pts}<small>pts</small></em></a>`).join("")}</div>
    </div></div><div class="iw">
    ${H3(3, "By the numbers")}
    <div class="iw-grid">
      ${tile("swing", "Rivalry swing", `<p class="wn-big">${b0.t}–${b0.f} <span class="wn-arrow">→</span> ${b1.t}–${b1.f}<small>Tigers–Falcons, before and after the week</small></p>
        <p class="wn-line">${wk.t + wk.f ? `The week went ${wk.t > wk.f ? `Tigers ${wk.t}–${wk.f}` : wk.f > wk.t ? `Falcons ${wk.f}–${wk.t}` : `${wk.t}–${wk.f}, honours even`}` : "No results that week"}${rd.length ? `, with a run difference of ${rd.map(x => `${x.d > 0 ? "+" : ""}${x.d} for the ${x.k === "t" ? "Tigers" : "Falcons"}`).find((_, i) => rd[i].d > 0) || "level"}` : ""}.</p>`)}
      ${tile("drops", "Drops", dr.length ? `<p class="wn-big">${dr.length}<small>catches put down, costing ${cost} runs</small></p>
        ${dear2 ? `<p class="wn-line">Costliest: ${plink(dear2.fl)} dropped ${plink(dear2.bt)}${dear2.bw ? (dear2.bw === dear2.fl ? " off his own bowling" : ` off ${plink(dear2.bw)}`) : ""}, who added ${dear2.r} more. ${at(dear2.mm)}</p>` : ""}
        ${lucky && lucky[1] > 1 ? `<p class="wn-line">Lucky charm of the week: ${plink(lucky[0])}, dropped ${lucky[1]} times.</p>` : ""}` : `<p class="dnb">Every chance taken ${now ? "this" : "that"} week.</p>`)}
      ${tile("above", "Above his usual", list(above.map((x, i) => li(i, who(x.p.id), r1(x.x) + "×", `${Math.round(x.wk)} pts a match against a usual ${Math.round(x.u)}`))))}
      ${tile("stands", "Best stands", list(stands.map((s, i) => li(i, `<span class="xr-who"><b>${s.ids.map(id => esc(short(id))).join(" & ")}</b></span>`, s.runs + (s.unbroken ? "*" : ""), `off ${s.balls} balls · ${s.wkt}${["st", "nd", "rd"][s.wkt - 1] || "th"} wicket · ${at(s.mm)}`))))}
    </div>
    ${wm.more.replace('<h3 class="xr-h">More from the week</h3>', H3(4, "More from the week"))}`;

  $("#weeknumbers .kicker").textContent = now ? "The week in numbers" : `The week in numbers · Issue ${W.issue}`;
}

/* ---------------- rankings: ratings rebuilt after every week, with the trend ---------------- */
const RK = { kind: "rAll" };
try { const k = localStorage.getItem("bdc-rk"); if (["rAll", "rBat", "rBowl"].includes(k)) RK.kind = k; } catch (x) {}
let RHIST = null;
function rankHistory() {
  if (RHIST) return RHIST;
  // weeks oldest first; each snapshot rates every match played up to the end of that week
  const weeks = [...WEEKS].reverse(), seen = [];
  RHIST = weeks.map(W => { seen.push(...W.WM); return { W, ...ratingsFrom([...seen]) }; });
  return RHIST;
}
const RK_LABEL = { rAll: "All-rounder", rBat: "Batting", rBowl: "Bowling", rFld: "Fielding" };
function rankRows(kind) {
  const H = rankHistory(), now = H.at(-1), prev = H.at(-2);
  if (!now) return [];
  return [...now.rk[kind].entries()].sort((a, b) => a[1] - b[1]).map(([id, rank]) => {
    const series = H.map(s => s.val.get(id)?.[kind] || 0), rating = series.at(-1), before = prev?.val.get(id)?.[kind] || 0, prevRank = prev?.rk[kind].get(id);
    const peak = Math.max(...series), peakAt = H[series.lastIndexOf(peak)]?.W, ranks = H.map(s => s.rk[kind].get(id) || null);
    const firstAt = ranks.findIndex(r => r), start = ranks[firstAt];
    return { p: P.get(id), id, rank, rating, delta: before ? rating - before : null, move: prevRank ? prevRank - rank : "new", series, peak, peakAt, ranks, start, startW: H[firstAt]?.W, season: start ? start - rank : 0 };
  }).filter(x => x.p);
}
function sparkline(series, up) {
  const pts = series.map((v, i) => [i, v]).filter(([, v]) => v > 0); if (pts.length < 2) return '<span class="rb-nospark">–</span>';
  const w = 120, h = 30, n = series.length - 1 || 1, max = Math.max(...pts.map(p => p[1])), min = Math.min(...pts.map(p => p[1])), span = max - min || 1;
  const xy = pts.map(([i, v]) => [i / n * w, h - 3 - (v - min) / span * (h - 6)]);
  const last = xy.at(-1);
  return `<svg class="rb-spark ${up}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><polyline points="${xy.map(p => p.map(c => c.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${last[0].toFixed(1)}" cy="${last[1].toFixed(1)}" r="3.2" fill="currentColor"/></svg>`;
}
const moveTag = m => m === "new" ? '<span class="rb-mv new">New</span>' : m > 0 ? `<span class="rb-mv up" title="Up ${m} since last week">▲${m}</span>` : m < 0 ? `<span class="rb-mv down" title="Down ${-m} since last week">▼${-m}</span>` : '<span class="rb-mv same" title="Same place as last week">–</span>';
const deltaTag = d => d === null ? '<span class="rb-d">new</span>' : d > 0 ? `<span class="rb-d up">+${d}</span>` : d < 0 ? `<span class="rb-d down">${d}</span>` : '<span class="rb-d">0</span>';
function renderRankings() {
  const hero = $("#rankHeroBody"), body = $("#rankBoardBody"), tabs = $("#rbTabs"); if (!hero || !body || !WEEKS?.length) return;
  RHIST = null; const H = rankHistory(), W = H.at(-1)?.W;
  // cover: the three number ones
  const ones = rankRows("rAll").slice(0, 3).map(x => ({ k: "rAll", x })), no1 = k => rankRows(k)[0];
  const climbers = ["rAll", "rBat", "rBowl"].flatMap(k => rankRows(k).filter(x => x.delta).map(x => ({ ...x, k }))).sort((a, b) => b.delta - a.delta);
  const up = climbers[0], down = climbers.at(-1), riser = ["rAll", "rBat", "rBowl"].flatMap(k => rankRows(k).map(x => ({ ...x, k }))).sort((a, b) => b.season - a.season)[0];
  hero.innerHTML = `<div class="sh-grid"><div class="sh-copy">
      <p class="sh-kicker">Player ratings · after issue ${W.issue}, ${esc(weekRange(W))}</p>
      <h2 class="sh-head">Who's on top.</h2>
      <p class="sh-dek">Batting, bowling and all-rounder ratings, rebuilt after every week of the season. Arrows show places moved since last Monday; the line shows the whole season.</p>
      <div class="sh-stats">${riser && riser.season > 0 ? `<div><b>▲${riser.season}</b><span>season's biggest climb · ${esc(pname(riser.id))}, #${riser.start} to #${riser.rank} ${RK_LABEL[riser.k].toLowerCase()}</span></div>` : ""}${up && up.delta > 0 ? `<div><b>+${up.delta}</b><span>biggest climb · ${esc(pname(up.id))}, ${RK_LABEL[up.k].toLowerCase()}</span></div>` : ""}${down && down.delta < 0 ? `<div><b>${down.delta}</b><span>biggest drop · ${esc(pname(down.id))}, ${RK_LABEL[down.k].toLowerCase()}</span></div>` : ""}${["rBat", "rBowl"].map(k => no1(k) ? `<div><b>${no1(k).rating}</b><span>No. 1 ${RK_LABEL[k].toLowerCase()} · ${esc(pname(no1(k).id))}</span></div>` : "").join("")}<div><b>${H.length}</b><span>weeks rated</span></div></div></div>
    <div class="sh-stars">${ones.map(({ k, x }) => `<a class="sh-star ${x.p.tm.key}" href="#rankboard" data-rk="${k}"><span class="sh-ph">${x.p.photo ? `<img src="${x.p.photo}" alt="" loading="lazy">` : ""}</span><small>No. ${x.rank} · All-rounder</small><b>${esc(pname(x.id))}</b><em>${x.rating} <i>points ${x.move === "new" ? "" : x.move > 0 ? "▲" + x.move : x.move < 0 ? "▼" + -x.move : ""}</i></em></a>`).join("")}</div></div>`;
  hero.querySelectorAll("[data-rk]").forEach(a => a.addEventListener("click", () => { RK.kind = a.dataset.rk; drawBoard(); }));
  tabs.innerHTML = ["rAll", "rBat", "rBowl", "rFld"].map(k => `<button type="button" role="tab" data-k="${k}">${RK_LABEL[k]}</button>`).join("");
  tabs.onclick = ev => { const b = ev.target.closest("[data-k]"); if (!b) return; RK.kind = b.dataset.k; try { localStorage.setItem("bdc-rk", RK.kind); } catch (x) {} drawBoard(); };
  drawBoard();
}
// how each rating is worked out, with the No. 1's own numbers as a worked example (same formula as rateAll in index.html)
function rankHow(k, top) {
  const rr = typeof SEASON_RR !== "undefined" ? SEASON_RR : 0, p = top?.p, n0 = v => Math.round(v).toLocaleString();
  // recency-weighted totals, exactly as the rating uses them: a match counts half as much for every 12 of his own matches since
  const agg = p => { const a = { inn: 0, no: 0, r: 0, b: 0, bb: 0, br: 0, bw: 0, n: 0, nb: 0 }, L = [...p.log.values()].sort((u, v) => u.mm.date - v.mm.date || u.mm.id - v.mm.id); L.forEach((l, i) => { const w = Math.pow(0.5, (L.length - 1 - i) / HALF); l.bat.forEach(z => { a.inn += w; a.n++; if (z.no) a.no += w; a.r += z.r * w; a.b += z.b * w; }); l.bowl.forEach(z => { a.bb += z.b * w; a.nb += z.b; a.br += z.r * w; a.bw += z.w * w; }); }); return a; };
  const bat = p => { const a = agg(p), outs = a.inn - a.no, a1 = outs > 0 ? a.r / outs : a.r, a2 = a.r / a.inn, avg = (a1 + a2) / 2, sr = a.r / a.b * 100, exp = Math.min(1, a.n / 15);
    return { B: { r: a.r, inns: a.inn, sr }, n: a.n, outs, a1, a2, avg, exp, raw: avg * (sr / 100) * 6 * exp }; };
  const bowl = p => { const a = agg(p), econ = a.br / a.bb * 6, wpo = a.bw / (a.bb / 6), exp = Math.min(1, a.nb / 180), adj = p.bowlAdj || { dotF: 1, exF: 1 };
    return { W: { w: a.bw, b: a.bb, econ }, wpo, exp, adj, raw: wpo * 10 * (rr / econ) * 230 * exp * adj.dotF * adj.exF }; };
  const batHow = `<div class="rk-how-c"><h4>Batting rating</h4>
    <p class="rk-f">(<b>average</b> × <b>strike rate</b> ÷ 100) × 6 × <b>experience</b></p>
    <ul><li><b>Average</b> is the mean of two averages, so not-outs don't flatter it: runs per dismissal, and runs per innings.</li>
      <li><b>Strike rate</b> is runs per 100 balls.</li>
      <li><b>Experience</b> is innings ÷ 15, up to 1. Full weight from 15 innings.</li>
      <li><b>Recent form counts more:</b> each match counts half as much for every 12 of his own matches since, so missing a week costs nothing.</li>
      <li>Needs 3 innings to be rated. Highest possible rating is 999.</li></ul></div>`;
  const bowlHow = `<div class="rk-how-c"><h4>Bowling rating</h4>
    <p class="rk-f"><b>wickets per over</b> × 10 × (<b>league run rate</b> ÷ <b>economy</b>) × 230 × <b>experience</b> × <b>dot-ball factor</b> × <b>extras factor</b></p>
    <ul><li><b>Wickets per over</b> is wickets ÷ overs bowled.</li>
      <li><b>League run rate</b> is runs per over across every innings this season, now <b>${r1(rr)}</b>. Conceding less than that lifts the rating, more lowers it.</li>
      <li><b>Experience</b> is overs ÷ 30, up to 1. Full weight from 30 overs (180 balls).</li>
      <li><b>Dot-ball factor</b> is 1 + his dot-ball share − the league's (${Math.round((typeof bowlBits === "function" ? bowlBits(M).dot : 0) * 100)}% now). 53% dots against a 45% league is ×1.08.</li>
      <li><b>Extras factor</b> takes off 5% for every wide or no-ball an over above the league's (${r1(typeof bowlBits === "function" ? bowlBits(M).ex : 0)} now), and adds 5% for every one below. Both factors stay within ±15%.</li>
      <li><b>Recent form counts more:</b> each match counts half as much for every 12 of his own matches since, so missing a week costs nothing.</li>
      <li>Needs 6 overs to be rated. Highest possible rating is 999.</li></ul></div>`;
  const allHow = `<div class="rk-how-c"><h4>All-rounder rating</h4>
    <p class="rk-f"><b>batting rating</b> × <b>bowling rating</b> ÷ 1,000</p>
    <ul><li>Multiplying means a player needs both: a great batter who doesn't bowl rates 0.</li>
      <li>Needs a batting and a bowling rating.</li></ul></div>`;
  const fldHow = `<div class="rk-how-c"><h4>Fielding rating</h4>
    <p class="rk-f"><b>dismissals per match</b> × <b>catch success</b> × 700 × <b>experience</b></p>
    <ul><li><b>Dismissals per match</b> is catches plus run outs, per match played.</li>
      <li><b>Catch success</b> is catches out of chances (catches + drops). Under 5 chances counts as 75%.</li>
      <li><b>Experience</b> is matches ÷ 10, up to 1.</li>
      <li><b>Recent form counts more:</b> each match counts half as much for every 12 of his own matches since, so missing a week costs nothing.</li>
      <li>Needs 5 matches to be rated. Highest possible rating is 999.</li></ul></div>`;
  let ex = "";
  if (p) {
    if (k === "rFld" && p.fldR) { const f = p.fldR; ex = `${esc(pname(p.id))}, recency-weighted: ${r1(f.c + f.ro)} dismissals in ${r1(f.wm)} matches → <b>${f.dpm.toFixed(2)}</b> a match; held <b>${Math.round(f.suc * 100)}%</b> (${f.nc} of ${f.nc + f.nd} chances); experience ${Math.min(f.m, 10)}/10 matches = <b>${r1(f.exp)}</b>. ${f.dpm.toFixed(2)} × ${f.suc.toFixed(2)} × 700 × ${r1(f.exp)} = <b>${n0(f.r)}</b>.`; }
    if (k === "rBat") { const x = bat(p); ex = `${esc(pname(p.id))}, recency-weighted: ${r1(x.B.r)} runs, ${r1(x.outs)} outs, ${r1(x.B.inns)} innings → average (${r1(x.a1)} + ${r1(x.a2)}) ÷ 2 = <b>${r1(x.avg)}</b>; strike rate <b>${r1(x.B.sr)}</b>; experience ${Math.min(x.n, 15)}/15 innings = <b>${r1(x.exp)}</b>. ${r1(x.avg)} × ${r1(x.B.sr)} ÷ 100 × 6 × ${r1(x.exp)} = <b>${n0(Math.min(999, x.raw))}</b>.`; }
    if (k === "rBowl") { const x = bowl(p); ex = `${esc(pname(p.id))}, recency-weighted: ${r1(x.W.w)} wickets in ${r1(x.W.b / 6)} overs → <b>${x.wpo.toFixed(3)}</b> an over; economy <b>${r1(x.W.econ)}</b> against the league's ${r1(rr)}; experience <b>${r1(x.exp)}</b>; dot-ball factor <b>${x.adj.dotF.toFixed(2)}</b>, extras factor <b>${x.adj.exF.toFixed(2)}</b>. ${x.wpo.toFixed(3)} × 10 × (${r1(rr)} ÷ ${r1(x.W.econ)}) × 230 × ${r1(x.exp)} × ${x.adj.dotF.toFixed(2)} × ${x.adj.exF.toFixed(2)} = <b>${n0(x.raw)}</b>${x.raw > 999 ? ", capped at 999" : ""}.`; }
    if (k === "rAll") ex = `${esc(pname(p.id))}: batting ${p.rBat} × bowling ${p.rBowl} ÷ 1,000 = <b>${p.rAll}</b>.`;
  }
  return `<div class="rk-how"><h3 class="xr-h">How it's calculated</h3>
    <div class="rk-how-g">${k === "rAll" ? allHow + batHow + bowlHow : k === "rBat" ? batHow : k === "rFld" ? fldHow : bowlHow}</div>
    ${ex ? `<p class="rk-ex"><span>Worked example, No. 1</span>${ex}</p>` : ""}
    <ul class="rk-key"><li><b>#</b> rank now · <b>▲▼</b> places moved since last week · <b>This week</b> change in rating points since last week</li>
      <li><b>Position by week</b> place after each of the last six issues (green a climb, red a drop, solid for 2+ places) · <b>Season</b> places moved since first ranked</li>
      <li><b>Rating trend</b> the rating after every issue, from the first week rated · <b>Best</b> highest rating reached, and when</li>
      <li>Every rating is rebuilt from scratch after each week using all matches up to that week, and updated every Monday after Sunday's games.</li></ul></div>`;
}
function drawBoard() {
  const body = $("#rankBoardBody"), k = RK.kind, rows = rankRows(k), H = rankHistory();
  $("#rbTabs").querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-selected", b.dataset.k === k));
  const sub = x => k === "rAll" ? `Bat ${H.at(-1).val.get(x.id).rBat} · Bowl ${H.at(-1).val.get(x.id).rBowl}` : k === "rBat" ? `${x.p.bat.r} runs · avg ${r1(x.p.bat.avg)} · SR ${Math.round(x.p.bat.sr)}` : k === "rFld" ? `${x.p.fld.c} ct · ${x.p.fld.ro} ro · ${x.p.fld.drop} drops` : `${x.p.bowl.w} wkts · econ ${r1(x.p.bowl.econ)}`;
  const weeks = H.map(s => s.W);
  const recent = 6, path = x => `<span class="rb-path">${x.ranks.slice(-recent).map((r, i, a) => { const prev = i ? a[i - 1] : x.ranks[x.ranks.length - recent - 1] ?? null, c = r && prev ? (r < prev ? "up" : r > prev ? "down" : "") : "", big = r && prev && Math.abs(prev - r) >= 2 ? " big" : "";
    return `<i class="${c}${big}" title="${r ? `#${r}` : "not ranked"} after issue ${weeks[weeks.length - a.length + i].issue}">${r || "·"}</i>`; }).join("")}</span>`;
  const seasonCell = x => x.start ? `<span class="rb-season ${x.season > 0 ? "up" : x.season < 0 ? "down" : ""}">${x.season > 0 ? "▲" + x.season : x.season < 0 ? "▼" + -x.season : "="}</span><small>from #${x.start}, issue ${x.startW.issue}</small>` : "–";
  body.innerHTML = rows.length ? `<div class="tbl-wrap"><table class="data rb-tbl"><thead><tr><th>#</th><th></th><th style="text-align:left">Player</th><th>Rating</th><th>This week</th><th style="text-align:left" title="Place after each of the last 6 issues; green is a climb, red a drop">Position by week</th><th title="Places moved since first ranked">Season</th><th style="text-align:left">Rating trend</th><th>Best</th></tr></thead><tbody>
    ${rows.map(x => `<tr class="${x.p.tm.key}${x.rank === 1 ? " top" : ""}"><td class="rk">${x.rank}</td><td>${moveTag(x.move)}</td>
      <td class="nm"><a class="rec-who" href="${purl(x.id)}">${miniThumb(x.p)}<span><b>${esc(pname(x.id))}</b><small>${sub(x)}</small></span></a></td>
      <td class="hi rb-rating">${x.rating}</td><td>${deltaTag(x.delta)}</td>
      <td>${path(x)}</td><td class="rb-sea">${seasonCell(x)}</td>
      <td class="rb-trend">${sparkline(x.series, x.delta > 0 ? "up" : x.delta < 0 ? "down" : "flat")}</td>
      <td class="rb-best">${x.peak}<small>${x.peakAt ? `issue ${x.peakAt.issue}` : ""}</small></td></tr>`).join("")}
    </tbody></table></div>
    ${rankHow(k, rows[0])}`
    : '<p class="dnb">No ratings yet.</p>';
}

/* ---------------- player page: his ratings week by week ---------------- */
function ratingTrend(p) {
  const H = rankHistory(); if (H.length < 2) return "";
  const card = k => {
    const series = H.map(s => s.val.get(p.id)?.[k] || 0), ranks = H.map(s => s.rk[k].get(p.id) || null), now = series.at(-1);
    if (!now) return `<div class="rt-card na"><p class="kicker">${RK_LABEL[k]}</p><p class="rt-none">Not rated yet</p></div>`;
    const prev = series.at(-2), d = prev ? now - prev : null, rk = ranks.at(-1), prk = ranks.at(-2), mv = prk ? prk - rk : null;
    const peak = Math.max(...series), peakW = H[series.lastIndexOf(peak)].W;
    const W = 280, Ht = 70, n = series.length - 1, pts = series.map((v, i) => [i, v]).filter(([, v]) => v > 0), max = Math.max(...pts.map(q => q[1])), min = Math.min(...pts.map(q => q[1])), span = max - min || 1;
    const xy = pts.map(([i, v]) => [8 + i / n * (W - 16), Ht - 8 - (v - min) / span * (Ht - 20)]), cls = d > 0 ? "up" : d < 0 ? "down" : "flat";
    const path = xy.map((q, i) => (i ? "L" : "M") + q[0].toFixed(1) + " " + q[1].toFixed(1)).join(" ");
    return `<div class="rt-card ${cls}"><p class="kicker">${RK_LABEL[k]}</p>
      <div class="rt-top"><b>${now}</b><span>${rk ? `#${rk}` : ""}${mv ? ` <i class="${mv > 0 ? "up" : "down"}">${mv > 0 ? "▲" : "▼"}${Math.abs(mv)}</i>` : ""}</span></div>
      <p class="rt-d">${d === null ? "First week rated" : d > 0 ? `+${d} this week` : d < 0 ? `${d} this week` : "No change this week"} · best ${peak} (issue ${peakW.issue})</p>
      ${xy.length > 1 ? `<svg class="rt-svg" viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${RK_LABEL[k]} rating by week: ${series.join(", ")}"><path d="${path}" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>${xy.map((q, i) => `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${i === xy.length - 1 ? 4 : 2}" fill="currentColor"><title>Issue ${H[pts[i][0]].W.issue}: ${pts[i][1]}</title></circle>`).join("")}</svg>
      <p class="rt-axis"><span>Issue ${H[pts[0][0]].W.issue}</span><span>Issue ${H.at(-1).W.issue}</span></p>` : ""}</div>`;
  };
  return `<h2 class="sec-t">Rating trend</h2><div class="rt-grid">${["rBat", "rBowl", "rAll", "rFld"].map(card).join("")}</div>
    <p class="rank-note" style="margin-top:8px">Ratings rebuilt after every week of the season. ▲▼ are places moved since last week. <a href="#rankings">Full rankings →</a></p>`;
}

/* ---------------- team pages: one side's season ---------------- */
const TM = { k: "t" };
try { const k = localStorage.getItem("bdc-tm"); if (k === "t" || k === "f") TM.k = k; } catch (x) {}
function renderTeams() {
  const sw = $("#tmSwitch"); if (!sw || !M?.length) return;
  const names = {}; M.forEach(m => [m.m.team_a.name, m.m.team_b.name].forEach(n => { const k = team(n).key; if (k) names[k] = n; }));
  sw.innerHTML = ["t", "f"].filter(k => names[k]).map(k => `<button type="button" role="tab" data-k="${k}" class="${k}">${crest(names[k], "tm-crest")}<span>${esc(team(names[k]).short)}</span></button>`).join("");
  sw.onclick = ev => { const b = ev.target.closest("[data-k]"); if (!b) return; TM.k = b.dataset.k; try { localStorage.setItem("bdc-tm", TM.k); } catch (x) {} drawTeam(names); };
  drawTeam(names);
}
function drawTeam(names) {
  const k = TM.k, name = names[k], oth = names[k === "t" ? "f" : "t"]; if (!name) return;
  $("#tmSwitch").querySelectorAll("[data-k]").forEach(b => b.setAttribute("aria-selected", b.dataset.k === k));
  const ms = M.filter(m => [m.m.team_a.name, m.m.team_b.name].includes(name)).sort((a, b) => a.date - b.date || a.id - b.id), done = ms.filter(m => m.win);
  const won = done.filter(m => m.win.name === name), lost = done.filter(m => m.win.name !== name), first = m => m.s.scorecards[0]?.batting_team === name;
  let streak = 0, sk = ""; [...done].reverse().some(m => { const w = m.win.name === name ? "W" : "L"; if (!sk) sk = w; if (w !== sk) return true; streak++; return false; });
  const last5 = done.slice(-5).reverse();
  const inns = ms.flatMap(m => m.s.scorecards.filter(sc => sc.batting_team === name).map(sc => ({ sc, m }))), bowled = ms.flatMap(m => m.s.scorecards.filter(sc => sc.bowling_team === name).map(sc => ({ sc, m })));
  const sum = (a, f) => a.reduce((s, x) => s + f(x), 0), runs = sum(inns, x => x.sc.runs), bl = sum(inns, x => balls(x.sc.overs)), conc = sum(bowled, x => x.sc.runs), bb = sum(bowled, x => balls(x.sc.overs));
  const sixes = sum(inns, x => sum(x.sc.batting, b => b.sixes)), wk = sum(bowled, x => x.sc.wickets), ct = sum(bowled, x => sum(x.sc.fielding?.catches || [], c => c.count)), dr = sum(bowled, x => sum(x.sc.fielding?.drops || [], c => c.count || 1));
  const hi = [...inns].sort((a, b) => b.sc.runs - a.sc.runs)[0], lo = [...inns].filter(x => x.sc.wickets || balls(x.sc.overs) >= (x.m.m.overs || 0) * 6).sort((a, b) => a.sc.runs - b.sc.runs)[0];
  const bfW = done.filter(m => first(m)), chW = done.filter(m => !first(m)), pc = (a, b) => b ? Math.round(a / b * 100) + "%" : "–";
  const cap = [...P.values()].find(p => p.captain && p.tm.key === k);
  // players: their record while playing for this side
  const ps = [...P.values()].map(p => ({ p, s: teamSplit(p)[k] })).filter(x => x.s && x.s.m);
  // the top three in each, so one dominant player doesn't make every card the same
  const lead = (f, ok = () => true) => [...ps].filter(ok).sort((a, b) => f(b) - f(a)).slice(0, 3);
  const L = [["Most runs", lead(x => x.s.r), x => `${x.s.r}`, "runs"], ["Most wickets", lead(x => x.s.w), x => `${x.s.w}`, "wickets"], ["Most sixes", lead(x => x.s.s), x => `${x.s.s}`, "sixes"],
    ["Most catches", lead(x => x.s.c), x => `${x.s.c}`, "catches"], ["Most points a match", lead(x => x.s.per, x => x.s.m >= 3), x => `${Math.round(x.s.per)}`, "points a match"], ["Most matches", lead(x => x.s.m), x => `${x.s.m}`, "matches"]].filter(l => l[1].length);
  const res = m => { const w = m.win?.name === name; return `<a class="tm-res ${m.win ? (w ? "w" : "l") : ""}" href="#match-${m.id}"><b>${m.win ? (w ? "W" : "L") : "–"}</b><span>${fmtD(m.date, { day: "numeric", month: "short" })} · ${esc(m.fmt)}</span><small>${m.win ? `${w ? "won" : "lost"} by ${esc(m.margin)}` : esc(m.m.status_label || "")}</small></a>`; };
  $("#teamHeroBody").innerHTML = `<div class="sh-grid"><div class="sh-copy">
      <p class="sh-kicker">${esc(name)}${cap ? ` · captain ${esc(pname(cap.id))}` : ""}</p>
      <h2 class="sh-head">${won.length} won, ${lost.length} lost.</h2>
      <p class="sh-dek">${done.length ? `${pc(won.length, done.length)} of matches won${streak > 1 ? `, and ${sk === "W" ? "on a run of" : "has lost the last"} ${streak}${sk === "W" ? " wins" : ""}` : ""}.` : "No results yet."} Against the ${esc(team(oth).short)}: ${won.length}–${lost.length}.</p>
      <div class="sh-stats"><div><b>${pc(bfW.filter(m => m.win.name === name).length, bfW.length)}</b><span>won batting first (${bfW.filter(m => m.win.name === name).length}/${bfW.length})</span></div><div><b>${pc(chW.filter(m => m.win.name === name).length, chW.length)}</b><span>won chasing (${chW.filter(m => m.win.name === name).length}/${chW.length})</span></div><div><b>${r1(runs / bl * 6)}</b><span>runs an over</span></div><div><b>${r1(conc / bb * 6)}</b><span>conceded an over</span></div><div><b>${hi ? `${hi.sc.runs}/${hi.sc.wickets}` : "–"}</b><span>highest total</span></div><div><b>${sixes}</b><span>sixes</span></div></div></div>
    <div><p class="sh-kicker">Last five</p><div class="tm-last">${last5.map(res).join("")}</div></div></div>`;
  const avgInn = inns.length ? runs / inns.length : 0, first1 = inns.filter(x => x.sc.innings_no === 1);
  $("#teamBody").innerHTML = `
    <div class="dept-head"><div><p class="kicker">${esc(team(name).short)}</p><h2 class="hd">The ${esc(team(name).short)} in numbers</h2></div><p>Everything below counts only matches played for the ${esc(team(name).short)}; players who have turned out for both sides are counted for this side only.</p></div>
    <div class="tm-nums">
      ${[["Matches", ms.length], ["Won", won.length], ["Lost", lost.length], ["Average innings", Math.round(avgInn)], ["Average first-innings score", first1.length ? Math.round(sum(first1, x => x.sc.runs) / first1.length) : "–"], ["Lowest completed total", lo ? `${lo.sc.runs}/${lo.sc.wickets}` : "–"],
        ["Wickets taken", wk], ["Wickets an innings", bowled.length ? r1(wk / bowled.length) : "–"], ["Catches", ct], ["Catch rate", pc(ct, ct + dr)], ["Biggest win", won.length ? esc([...won].sort((a, b) => (parseInt(b.margin) || 0) - (parseInt(a.margin) || 0))[0].margin) : "–"], ["Closest win", won.filter(m => /wicket/.test(m.margin)).sort((a, b) => parseInt(a.margin) - parseInt(b.margin))[0]?.margin || "–"]]
        .map(([l, v]) => `<div><b>${v}</b><span>${l}</span></div>`).join("")}
    </div>
    <h3 class="xr-h" style="margin-top:34px">Team leaders</h3>
    <div class="tm-lead">${L.map(([l, xs, v, u]) => `<div class="tm-lc ${k}"><a href="${purl(xs[0].p.id)}">${miniThumb(xs[0].p)}<span><small>${l}</small><b>${esc(pname(xs[0].p.id))}</b></span><em>${v(xs[0])}<i>${u}</i></em></a>${xs.length > 1 ? `<p>${xs.slice(1).map((x, i) => `${i + 2}. <a href="${purl(x.p.id)}">${esc(pname(x.p.id))}</a> ${v(x)}`).join(" · ")}</p>` : ""}</div>`).join("")}</div>
    <h3 class="xr-h" style="margin-top:34px">The squad, by all-rounder rating</h3>
    ${(() => { const RK = [["Batting", "kBat"], ["Bowling", "kBowl"], ["All-rounder", "kAll"], ["Fielding", "kFld"], ["Impact", "kImp"]];
      const own = ps.filter(z => z.p.tm.key === k).map(z => z.p), top3 = RK.map(([l, kk]) => [l, own.filter(p => p[kk] && p[kk] <= 3).length]);
      return `<p class="tm-top3"><span class="label">Top-3 places held</span>${top3.map(([l, n]) => `<span><b>${n}</b> ${l.toLowerCase()}</span>`).join("")}</p>`; })()}
    <div class="tbl-wrap"><table class="data tm-sq"><thead><tr><th style="text-align:left">Player</th><th>M</th><th>Won</th><th>Runs</th><th>SR</th><th>Wkts</th><th>Econ</th><th>Ct</th><th>Pts/m</th><th title="Batting rank">Bat</th><th title="Bowling rank">Bowl</th><th title="All-rounder rank">All</th><th title="Fielding rank">Fld</th><th title="Impact rank: MVP points a week">Imp</th></tr></thead><tbody>
      ${ps.sort((a, b) => (b.p.rAll || 0) - (a.p.rAll || 0) || b.s.pts - a.s.pts).map(x => `<tr><td class="nm"><a class="rec-who" href="${purl(x.p.id)}">${miniThumb(x.p)}<span>${esc(pname(x.p.id))}${x.p.tm.key !== k ? ' <small class="label">(guest)</small>' : ""}</span></a></td><td>${x.s.m}</td><td>${x.s.won}</td><td class="hi">${x.s.r}</td><td>${x.s.b ? Math.round(x.s.r / x.s.b * 100) : "–"}</td><td class="hi">${x.s.w}</td><td>${x.s.bb ? r1(x.s.rc / x.s.bb * 6) : "–"}</td><td>${x.s.c}</td><td>${Math.round(x.s.per)}</td>${["kBat", "kBowl", "kAll", "kFld", "kImp"].map(kk => { const v = x.p[kk], vs = [...new Set(ps.map(z => z.p[kk]).filter(Boolean))].sort((a, b) => a - b), m = !v || vs.length < 2 ? "" : v === vs[0] ? "rv-best" : vs.length > 2 && v === vs[1] ? "rv-second" : v === vs.at(-1) ? "rv-worst" : ""; return `<td>${v ? (m ? `<mark class="${m}">#${v}</mark>` : `#${v}`) : "–"}</td>`; }).join("")}</tr>`).join("")}
    </tbody></table></div>
    <p class="rank-note" style="margin-top:8px">Runs, wickets and catches are for this side only. Pts/m: points a match, runs + 20 a wicket + 10 a catch. Bat, Bowl, All, Fld and Imp are each player's place in the club <a href="#rankings">Rankings</a>; green is the side's best, orange second, red lowest.</p>
    <h3 class="xr-h" style="margin-top:34px">Every result</h3>
    <div class="tm-all">${[...done].reverse().map(res).join("")}</div>`;
}

/* ---------------- strategy: a game plan against one player, from the ball-by-ball matchups ---------------- */
const SG = { target: null, side: null };
try { const s = JSON.parse(localStorage.getItem("bdc-sg") || "null"); if (s) Object.assign(SG, s); } catch (x) {}
const saveSG = () => { try { localStorage.setItem("bdc-sg", JSON.stringify(SG)); } catch (x) {} };
function renderStrategy() {
  const sel = $("#sgTarget"); if (!sel || !P?.size) return;
  const ps = [...P.values()].filter(p => p.matches).sort((a, b) => pname(a.id).localeCompare(pname(b.id)));
  if (!P.get(SG.target)?.matches) SG.target = ps.slice().sort((a, b) => b.bat.r - a.bat.r)[0]?.id;
  sel.innerHTML = ps.map(p => `<option value="${p.id}"${p.id === SG.target ? " selected" : ""}>${esc(pname(p.id))} · ${esc(p.tm.short)}</option>`).join("");
  sel.onchange = () => { SG.target = +sel.value; SG.side = null; saveSG(); drawSide(); drawStrategy(); };
  $("#sgAll").onclick = () => { SG.side = ps.filter(p => p.id !== SG.target).map(p => p.id); saveSG(); drawSide(); drawStrategy(); };
  $("#sgNone").onclick = () => { SG.side = []; saveSG(); drawSide(); drawStrategy(); };
  drawSide(); drawStrategy();
}
function sideIds() {
  const t = P.get(SG.target); if (!t) return [];
  // default side: everyone on the other team
  if (!Array.isArray(SG.side)) SG.side = [...P.values()].filter(p => p.matches && p.id !== t.id && p.tm.key !== t.tm.key).map(p => p.id);
  return SG.side.filter(id => id !== t.id && P.get(id));
}
function drawSide() {
  const box = $("#sgSide"), on = new Set(sideIds());
  box.innerHTML = [...P.values()].filter(p => p.matches && p.id !== SG.target).sort((a, b) => a.tm.key.localeCompare(b.tm.key) || pname(a.id).localeCompare(pname(b.id)))
    .map(p => `<button type="button" class="sg-chip ${p.tm.key}" data-id="${p.id}" aria-pressed="${on.has(p.id)}">${esc(pname(p.id))}</button>`).join("");
  box.onclick = ev => { const b = ev.target.closest("[data-id]"); if (!b) return; const id = +b.dataset.id, s = new Set(sideIds());
    s.has(id) ? s.delete(id) : s.add(id); SG.side = [...s]; saveSG(); drawSide(); drawStrategy(); };
}
function drawStrategy() {
  const el = $("#strategyBody"), t = P.get(SG.target); if (!el || !t) return;
  const side = new Set(sideIds()), tn = esc(pname(t.id)), first = n => esc(pname(n).split(" ")[0] === "M." ? pname(n) : pname(n).split(" ")[0]);
  const r1x = v => isFinite(v) ? r1(v) : "–", pc = v => isFinite(v) ? Math.round(v) + "%" : "–";
  // one table of matchups, ranked on several measures at once; best/second/worst highlighted per column
  const board = (rows, cols, who) => {
    if (!rows.length) return '<p class="dnb">No one on your side has enough balls in this matchup yet (12 or more).</p>';
    const ext = cols.map(c => { if (!c.hl) return null; const vs = [...new Set(rows.map(x => c.r(c.v(x))).filter(isFinite))].sort((a, b) => c.hl > 0 ? b - a : a - b);
      return vs.length < 2 ? null : { best: vs[0], second: vs.length > 2 ? vs[1] : null, worst: vs.at(-1) }; });
    return `<div class="tbl-wrap"><table class="data sg-tbl"><thead><tr><th></th><th style="text-align:left">${who}</th>${cols.map(c => `<th${c.t ? ` title="${c.t}"` : ""}>${c.h}</th>`).join("")}</tr></thead><tbody>
      ${rows.map((x, i) => { const p = P.get(x.id); return `<tr><td class="rk">${i + 1}</td><td class="nm"><a class="rec-who" href="${purl(x.id)}">${miniThumb(p)}<span>${esc(pname(x.id))}</span></a></td>${cols.map((c, j) => { const v = c.r(c.v(x)), s = c.s(c.v(x)), e = ext[j];
        const m = e && isFinite(v) ? v === e.best ? "rv-best" : v === e.second ? "rv-second" : v === e.worst ? "rv-worst" : "" : ""; return `<td>${m ? `<mark class="${m}">${s}</mark>` : s}</td>`; }).join("")}</tr>`; }).join("")}
      </tbody></table></div>`; };
  const rd1 = v => isFinite(v) ? Math.round(v * 10) / 10 : NaN, rd0 = v => isFinite(v) ? Math.round(v) : NaN;
  // rank by the sum of places across the measures that matter (lower total is better)
  const rankBy = (list, keys) => { const pl = new Map(list.map(x => [x, 0]));
    keys.forEach(([f, hi]) => { const vals = list.map(x => [x, f(x)]).filter(([, v]) => isFinite(v)).sort((a, b) => hi ? b[1] - a[1] : a[1] - b[1]);
      list.forEach(x => { const i = vals.findIndex(([y]) => y === x); pl.set(x, pl.get(x) + (i < 0 ? list.length : i)); }); });
    return [...list].sort((a, b) => pl.get(a) - pl.get(b)); };

  /* ---- when he bats: your bowlers ---- */
  const vsBowl = [...H.values()].filter(x => x.bat === t.id && side.has(x.bowl) && x.b >= MINB).map(x => ({ id: x.bowl, ...x,
    bpw: x.outs ? x.b / x.outs : Infinity, rpw: x.outs ? x.r / x.outs : Infinity, econ: x.r / x.b * 6, bpb: x.f + x.s ? x.b / (x.f + x.s) : Infinity, dot: x.dots / x.b * 100, sr: x.r / x.b * 100 }));
  const bowlers = rankBy(vsBowl, [[x => x.bpw, 0], [x => x.rpw, 0], [x => x.econ, 0], [x => x.bpb, 1], [x => x.dot, 1]]);
  const few = [...H.values()].filter(x => x.bat === t.id && side.has(x.bowl) && x.b > 0 && x.b < MINB);
  const ss = styleSplit(t), sAvg = k => ss[k].o ? ss[k].r / ss[k].o : NaN, sSR = k => ss[k].b ? ss[k].r / ss[k].b * 100 : NaN;
  const outs = {}; [...t.log.values()].forEach(l => l.mm.s.scorecards.forEach(sc => sc.batting.filter(b => b.id === t.id && b.out).forEach(b => { const k = b.out === "caught" && keeperCatch(b.how) ? "caught behind" : String(b.out).replace("_", " "); outs[k] = (outs[k] || 0) + 1; })));
  const outN = Object.values(outs).reduce((a, b) => a + b, 0), outTop = Object.entries(outs).sort((a, b) => b[1] - a[1]);
  const catchers = [...FX.values()].filter(x => x.bat === t.id && side.has(x.fld) && x.c + x.d > 0).sort((a, b) => b.c - a.c || a.d - b.d);
  const quickest = [...vsBowl].filter(x => x.outs).sort((a, b) => a.bpw - b.bpw)[0], tightest = [...vsBowl].sort((a, b) => a.econ - b.econ)[0], leaky = [...vsBowl].sort((a, b) => a.bpb - b.bpb)[0];
  const batPlan = [];
  if (bowlers[0]) batPlan.push(`<b>Open with ${esc(pname(bowlers[0].id))}.</b> Best all round against him: ${bowlers[0].outs ? `a wicket every ${r1(bowlers[0].bpw)} balls, ` : ""}${r1(bowlers[0].econ)} an over, a boundary every ${isFinite(bowlers[0].bpb) ? r1(bowlers[0].bpb) : "–"} balls.`);
  if (quickest && quickest !== bowlers[0]) batPlan.push(`<b>For a wicket, ${esc(pname(quickest.id))}</b> gets him out quickest: every ${r1(quickest.bpw)} balls (${quickest.outs} times).`);
  if (tightest && tightest !== bowlers[0]) batPlan.push(`<b>To keep him quiet, ${esc(pname(tightest.id))}</b>: ${r1(tightest.econ)} an over and ${Math.round(tightest.dot)}% dots.`);
  if (leaky && vsBowl.length > 2 && isFinite(leaky.bpb)) batPlan.push(`<b>Keep ${esc(pname(leaky.id))} away from him:</b> a boundary every ${r1(leaky.bpb)} balls, ${r1(leaky.econ)} an over.`);
  if (isFinite(sAvg("fast")) && isFinite(sAvg("spin"))) { const k = sAvg("fast") < sAvg("spin") ? "fast" : "spin"; batPlan.push(`<b>Use ${k === "fast" ? "pace" : "spin"}.</b> He averages ${r1(sAvg(k))} against ${k === "fast" ? "pace" : "spin"} (SR ${Math.round(sSR(k))}) and ${r1(sAvg(k === "fast" ? "spin" : "fast"))} against ${k === "fast" ? "spin" : "pace"} (SR ${Math.round(sSR(k === "fast" ? "spin" : "fast"))}).`); }
  if (outTop[0]) { const [k, n] = outTop[0], tip = { caught: "keep your safest catchers where he hits it", "caught behind": "bowl outside off and keep the keeper up", bowled: "bowl straight at the stumps", "run out": "attack the stumps when he's running", "hit wicket": "make him play back" }[k] || "";
    batPlan.push(`<b>He's out ${k} most often</b> (${n} of ${outN})${tip ? `: ${tip}` : ""}.`); }
  if (catchers[0]) batPlan.push(`<b>${esc(pname(catchers[0].fld))} takes his catches:</b> ${catchers[0].c} held, ${catchers[0].d} dropped off him.`);

  /* ---- when he bowls: your batters ---- */
  const vsBat = [...H.values()].filter(x => x.bowl === t.id && side.has(x.bat) && x.b >= MINB).map(x => ({ id: x.bat, ...x,
    sr: x.r / x.b * 100, bpw: x.outs ? x.b / x.outs : Infinity, avg: x.outs ? x.r / x.outs : x.r, bpb: x.f + x.s ? x.b / (x.f + x.s) : Infinity, dot: x.dots / x.b * 100 }));
  const batters = rankBy(vsBat, [[x => x.sr, 1], [x => x.bpw, 1], [x => x.avg, 1], [x => x.bpb, 0], [x => x.dot, 0]]);
  const fewB = [...H.values()].filter(x => x.bowl === t.id && side.has(x.bat) && x.b > 0 && x.b < MINB);
  const style = t.bowl_style, styleName = style === "fast" ? "pace" : style === "spin" ? "spin" : null;
  const styleBest = styleName ? [...side].map(id => P.get(id)).filter(p => p && styleSplit(p)[style].b >= 30 && styleSplit(p)[style].o).map(p => ({ p, avg: styleSplit(p)[style].r / styleSplit(p)[style].o, sr: styleSplit(p)[style].r / styleSplit(p)[style].b * 100 })).sort((a, b) => b.avg - a.avg).slice(0, 3) : [];
  const fastest = [...vsBat].sort((a, b) => b.sr - a.sr)[0], survivor = [...vsBat].sort((a, b) => b.bpw - a.bpw)[0], victim = [...vsBat].filter(x => x.outs).sort((a, b) => a.bpw - b.bpw)[0];
  const W = t.bowl, exEvery = W.wd + W.nb ? (W.b + W.wd) / (W.wd + W.nb) : 0;
  const bowlPlan = [];
  if (!W.b) bowlPlan.push(`${tn} hasn't bowled this season.`);
  else {
    if (batters[0]) bowlPlan.push(`<b>Send in ${esc(pname(batters[0].id))}.</b> Best all round against him: SR ${Math.round(batters[0].sr)}, ${batters[0].outs ? `out every ${r1(batters[0].bpw)} balls` : "never dismissed by him"}, a boundary every ${isFinite(batters[0].bpb) ? r1(batters[0].bpb) : "–"} balls.`);
    if (fastest && fastest !== batters[0]) bowlPlan.push(`<b>To score fast, ${esc(pname(fastest.id))}:</b> SR ${Math.round(fastest.sr)} off him.`);
    if (survivor && survivor !== batters[0] && isFinite(survivor.bpw)) bowlPlan.push(`<b>To see him off, ${esc(pname(survivor.id))}:</b> out only once every ${r1(survivor.bpw)} balls.`); else if (survivor && !survivor.outs && survivor !== batters[0]) bowlPlan.push(`<b>To see him off, ${esc(pname(survivor.id))}:</b> never out to him in ${survivor.b} balls.`);
    if (victim && vsBat.length > 2) bowlPlan.push(`<b>Protect ${esc(pname(victim.id))} from him:</b> out every ${r1(victim.bpw)} balls (${victim.outs} times).`);
    if (styleName) bowlPlan.push(`<b>He bowls ${styleName}.</b> ${styleBest.length ? `Your best against ${styleName}: ${styleBest.map(x => `${esc(pname(x.p.id))} (avg ${r1(x.avg)}, SR ${Math.round(x.sr)})`).join(", ")}.` : ""}`);
    bowlPlan.push(`<b>His figures:</b> ${W.w} wickets at ${r1(W.econ)} an over, ${Math.round(W.dots / W.b * 100)}% dots${exEvery ? `, and an extra every ${r1(exEvery)} balls` : ""}.`);
  }
  const fewNote = (xs, k) => xs.length ? `<p class="rank-note">Too few balls to rank yet: ${xs.map(x => `${esc(pname(x[k]))} (${x.b})`).join(", ")}.</p>` : "";
  const bowlCols = [
    { h: "Balls", v: x => x.b, r: v => v, s: v => v },
    { h: "Out", t: "Times he was out to this bowler", v: x => x.outs, r: v => v, s: v => v, hl: 1 },
    { h: "Wkt every", t: "Balls per wicket", v: x => x.bpw, r: rd1, s: r1x, hl: -1 },
    { h: "Runs a wkt", t: "Runs conceded per wicket", v: x => x.rpw, r: rd1, s: r1x, hl: -1 },
    { h: "Econ", v: x => x.econ, r: rd1, s: r1x, hl: -1 },
    { h: "Ball per bdry", t: "Balls per four or six conceded", v: x => x.bpb, r: rd1, s: r1x, hl: 1 },
    { h: "Dot %", v: x => x.dot, r: rd0, s: pc, hl: 1 },
    { h: "His SR", t: "His strike rate against this bowler", v: x => x.sr, r: rd0, s: v => Math.round(v), hl: -1 },
    { h: "Bowl rank", t: "Bowling ranking right now", v: x => P.get(x.id)?.kBowl || NaN, r: v => v, s: v => isFinite(v) ? "#" + v : "–", hl: -1 }];
  const batCols = [
    { h: "Balls", v: x => x.b, r: v => v, s: v => v },
    { h: "Runs", v: x => x.r, r: v => v, s: v => v, hl: 1 },
    { h: "SR", v: x => x.sr, r: rd0, s: v => Math.round(v), hl: 1 },
    { h: "Out", v: x => x.outs, r: v => v, s: v => v, hl: -1 },
    { h: "Out every", t: "Balls per dismissal", v: x => x.bpw, r: rd1, s: r1x, hl: 1 },
    { h: "Avg", v: x => x.avg, r: rd1, s: r1x, hl: 1 },
    { h: "Ball per bdry", t: "Balls per four or six", v: x => x.bpb, r: rd1, s: r1x, hl: -1 },
    { h: "Dot %", v: x => x.dot, r: rd0, s: pc, hl: -1 },
    { h: "Bat rank", t: "Batting ranking right now", v: x => P.get(x.id)?.kBat || NaN, r: v => v, s: v => isFinite(v) ? "#" + v : "–", hl: -1 }];
  /* ---- not enough head-to-head balls: go on each player's season record against his weak spot ---- */
  const typeName = s => s === "fast" ? "pace" : s === "spin" ? "spin" : "other";
  // the bowling type he struggles with: lower average against it
  const weak = isFinite(sAvg("fast")) && isFinite(sAvg("spin")) ? (sAvg("fast") < sAvg("spin") ? "fast" : "spin") : null, strong = weak === "fast" ? "spin" : weak === "spin" ? "fast" : null;
  const sideBowl = [...side].map(id => P.get(id)).filter(p => p && p.bowl.b >= 36).map(p => ({ id: p.id, p, style: p.bowl_style, bpw: p.bowl.w ? p.bowl.b / p.bowl.w : Infinity, econ: p.bowl.econ, dot: p.bowl.dots / p.bowl.b * 100, ov: p.bowl.b, vs: H.get(t.id + "|" + p.id)?.b || 0 }));
  const byType = rankBy(sideBowl, [[x => x.bpw, 0], [x => x.econ, 0], [x => x.dot, 1]]).sort((a, b) => (b.style === weak) - (a.style === weak));
  if (bowlers.length < 3 && sideBowl.length) {
    const fit = byType.filter(x => x.style === weak), away = byType.filter(x => x.style === strong);
    batPlan.unshift(`<b>Few of your bowlers have bowled to him</b>, so this goes on their season records and his weak spot${weak ? ` (${typeName(weak)})` : ""}.`);
    if (fit[0]) batPlan.push(`<b>Bring on ${esc(pname(fit[0].id))}</b> (${typeName(fit[0].style)}): a wicket every ${r1(fit[0].bpw)} balls, ${r1(fit[0].econ)} an over this season${fit[1] ? `. Next: ${esc(pname(fit[1].id))}` : ""}.`);
    if (away.length && weak) batPlan.push(`<b>Keep ${strong === "spin" ? "spinners" : "pace"} away:</b> ${away.map(x => esc(pname(x.id))).join(", ")}. He averages ${r1(sAvg(strong))} against ${typeName(strong)} at SR ${Math.round(sSR(strong))}.`);
  }
  const sideBat = style ? [...side].map(id => P.get(id)).filter(p => p && styleSplit(p)[style].b >= 30).map(p => { const x = styleSplit(p)[style];
    return { id: p.id, b: x.b, avg: x.o ? x.r / x.o : x.r, sr: x.r / x.b * 100, bpw: x.o ? x.b / x.o : Infinity, bpb: x.f + x.s ? x.b / (x.f + x.s) : Infinity, dot: x.dots / x.b * 100, vs: H.get(p.id + "|" + t.id)?.b || 0 }; }) : [];
  const batByType = rankBy(sideBat, [[x => x.avg, 1], [x => x.sr, 1], [x => x.bpw, 1], [x => x.dot, 0]]);
  if (W.b && batters.length < 3 && batByType.length) {
    bowlPlan.unshift(`<b>Few of your batters have faced him</b>, so this goes on how they bat against ${typeName(style)}, which is what he bowls.`);
    bowlPlan.splice(1, 0, `<b>Send in ${esc(pname(batByType[0].id))}:</b> averages ${r1(batByType[0].avg)} against ${typeName(style)} at SR ${Math.round(batByType[0].sr)}${batByType[1] ? `. Then ${esc(pname(batByType[1].id))} (avg ${r1(batByType[1].avg)}, SR ${Math.round(batByType[1].sr)})` : ""}.`);
    const weakest = batByType.at(-1);
    // the type list would only repeat the lines above
    bowlPlan.forEach((x, i) => { if (x.startsWith("<b>He bowls")) bowlPlan[i] = `<b>He bowls ${typeName(style)}.</b>`; });
    if (batByType.length > 2) bowlPlan.splice(2, 0, `<b>Protect ${esc(pname(weakest.id))} from him:</b> averages ${r1(weakest.avg)} against ${typeName(style)}, out every ${r1(weakest.bpw)} balls.`);
  }
  const typeBowlCols = [
    { h: "Type", v: x => x.style, r: v => NaN, s: v => typeName(v) },
    { h: "Overs", v: x => x.ov, r: v => NaN, s: v => ovs(v) },
    { h: "Wkt every", t: "Balls per wicket this season", v: x => x.bpw, r: rd1, s: r1x, hl: -1 },
    { h: "Econ", t: "Economy this season", v: x => x.econ, r: rd1, s: r1x, hl: -1 },
    { h: "Dot %", t: "Dot balls bowled this season", v: x => x.dot, r: rd0, s: pc, hl: 1 },
    { h: "Balls v him", t: "Balls bowled to him so far", v: x => x.vs, r: v => NaN, s: v => v || "–" },
    { h: "Bowl rank", t: "Bowling ranking right now", v: x => P.get(x.id)?.kBowl || NaN, r: v => v, s: v => isFinite(v) ? "#" + v : "–", hl: -1 }];
  const typeBatCols = [
    { h: "Balls", t: `Balls faced against ${typeName(style)}`, v: x => x.b, r: v => NaN, s: v => v },
    { h: "Avg", t: `Average against ${typeName(style)}`, v: x => x.avg, r: rd1, s: r1x, hl: 1 },
    { h: "SR", t: `Strike rate against ${typeName(style)}`, v: x => x.sr, r: rd0, s: v => Math.round(v), hl: 1 },
    { h: "Out every", t: `Balls per dismissal against ${typeName(style)}`, v: x => x.bpw, r: rd1, s: r1x, hl: 1 },
    { h: "Ball per bdry", t: `Balls per four or six against ${typeName(style)}`, v: x => x.bpb, r: rd1, s: r1x, hl: -1 },
    { h: "Dot %", t: `Dots faced against ${typeName(style)}`, v: x => x.dot, r: rd0, s: pc, hl: -1 },
    { h: "Balls v him", t: "Balls faced from him so far", v: x => x.vs, r: v => NaN, s: v => v || "–" },
    { h: "Bat rank", t: "Batting ranking right now", v: x => P.get(x.id)?.kBat || NaN, r: v => v, s: v => isFinite(v) ? "#" + v : "–", hl: -1 }];
  const bowlFallback = bowlers.length < 3 && byType.length ? `<h4 class="tbl-title">Your bowlers on season form${weak ? `, ${typeName(weak)} first (his weak spot)` : ""}</h4>${board(byType, typeBowlCols, "Bowler")}` : "";
  const batFallback = W.b && batters.length < 3 && batByType.length ? `<h4 class="tbl-title">Your batters against ${typeName(style)}, best first</h4>${board(batByType, typeBatCols, "Batter")}` : "";
  const tRanks = [["Bat", "kBat", "Batting"], ["Bowl", "kBowl", "Bowling"], ["All", "kAll", "All-rounder"], ["Fld", "kFld", "Fielding"], ["Imp", "kImp", "Impact"]].filter(([, k]) => t[k]).map(([l, k, n]) => `<span title="${n} rank"><small>${l}</small>#${t[k]}</span>`).join("");
  el.innerHTML = `<div class="sg-head ${t.tm.key}">${miniThumb(t)}<div><p class="kicker">Game plan against</p><h2>${tn}</h2>${tRanks ? `<div class="cg-ranks sg-ranks">${tRanks}</div>` : ""}<p class="sg-sub">${esc(t.tm.short)} · ${t.bat.r} runs at SR ${Math.round(t.bat.sr)} · ${t.bowl.w} wickets at ${r1(t.bowl.econ)} an over</p></div></div>
    <div class="sg-grid">
      <article class="sg-col"><h3 class="xr-h">When ${first(t.id)} bats</h3><ul class="sg-plan">${batPlan.map(x => `<li>${x}</li>`).join("") || "<li>Not enough balls against your side yet.</li>"}</ul>
        ${bowlers.length ? `<h4 class="tbl-title">Your bowlers against him, best first</h4>${board(bowlers, bowlCols, "Bowler")}` : ""}${fewNote(few, "bowl")}${bowlFallback}${!bowlers.length && !bowlFallback ? '<p class="dnb">None of your side has bowled enough this season to plan with.</p>' : ""}</article>
      <article class="sg-col"><h3 class="xr-h">When ${first(t.id)} bowls</h3><ul class="sg-plan">${bowlPlan.map(x => `<li>${x}</li>`).join("")}</ul>
        ${W.b ? `${batters.length ? `<h4 class="tbl-title">Your batters against him, best first</h4>${board(batters, batCols, "Batter")}` : ""}${fewNote(fewB, "bat")}${batFallback}` : ""}</article>
    </div>
    <p class="rank-note" style="margin-top:14px">Built from the ball-by-ball commentary. A matchup needs 12 balls to be ranked. "Best first" weighs every column together: for bowlers, quick wickets, few runs a wicket, low economy, few boundaries and many dots; for batters, the reverse. Yellow is best in each column, pale yellow second, red worst.</p>`;
}

/* ---------------- players cover: the squad in numbers and four faces worth knowing ---------------- */
function renderPlayersHero() {
  const el = $("#playersHeroBody"); if (!el || !M?.length) return;
  const ps = [...P.values()].filter(p => p.matches), n = k => ps.filter(p => p.tm.key === k).length;
  const used = new Set(), pick = (label, list, v, u) => { const p = list.find(q => !used.has(q.id)); if (!p) return null; used.add(p.id); return { label, p, v: v(p), u }; };
  const by = f => [...ps].sort((a, b) => f(b) - f(a));
  const F = typeof formData === "function" ? formData().filter(x => x.trend !== "new") : [];
  const stars = [
    F.length && pick("Hottest right now", F.map(x => x.p), p => Math.round(F.find(x => x.p === p).form), "form score"),
    pick("Run machine", by(p => p.bat.r), p => p.bat.r.toLocaleString(), "runs"),
    pick("Wicket taker", by(p => p.bowl.w), p => p.bowl.w, "wickets"),
    pick("Six hitter", by(p => p.bat.s), p => p.bat.s, "sixes")].filter(Boolean);
  const card = s => `<a class="sh-star ${s.p.tm.key}" href="${purl(s.p.id)}"><span class="sh-ph">${s.p.photo ? `<img src="${s.p.photo}" alt="" loading="lazy">` : ""}</span><small>${s.label}</small><b>${esc(pname(s.p.id))}</b><em>${s.v} <i>${s.u}</i></em></a>`;
  el.innerHTML = `<div class="sh-grid"><div class="sh-copy">
      <p class="sh-kicker">The dressing room · ${ps.length} players</p>
      <h2 class="sh-head">The faces behind the numbers.</h2>
      <p class="sh-dek">BoDevs on weekdays, SportsX on Sunday nights. Who's in form, who's underrated and who's closest to the next big number.</p>
      <div class="sh-stats"><div><b>${n("t")}</b><span>Tigers</span></div><div><b>${n("f")}</b><span>Falcons</span></div><div><b>${ps.filter(p => p.keeper).length}</b><span>keepers</span></div>
        <div><b>${ps.filter(p => p.bowl_style === "fast").length}</b><span>pace bowlers</span></div><div><b>${ps.filter(p => p.bowl_style === "spin").length}</b><span>spinners</span></div><div><b>${ps.filter(p => p.captain).length}</b><span>captains</span></div></div>
    </div>
    <div class="sh-stars ph-stars">${stars.map(card).join("")}</div></div>`;
}

/* ---------------- debut watch: squad members who haven't played yet ---------------- */
function nextSundayNight() {
  // 10:30 PM PKT this coming Sunday (or tonight, if it's Sunday before then)
  const pk = new Date(Date.now() + 5 * 3600e3), add = (7 - pk.getUTCDay()) % 7;
  let t = Date.UTC(pk.getUTCFullYear(), pk.getUTCMonth(), pk.getUTCDate() + add, 22, 30) - 5 * 3600e3;
  if (t < Date.now()) t += 7 * 864e5; return new Date(t);
}
function debutIcs(p) {
  const st = nextSundayNight(), en = new Date(st.getTime() + 2.5 * 3600e3), f = x => x.toISOString().replace(/[-:]/g, "").replace(/\.\d+/, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BoDevs Cricket//EN", "BEGIN:VEVENT", `UID:debut-${p.id}-${f(st)}@cricket.waqarahmed.net`, `DTSTAMP:${f(new Date())}`,
    `DTSTART:${f(st)}`, `DTEND:${f(en)}`, "SUMMARY:BoDevs Cricket: debut night", "LOCATION:SportsX\\, G-12 Islamabad", `DESCRIPTION:${p.name} plays for ${p.team}. Tilde swing ball. Bring your trainers.`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  return URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
}
function renderDebut() {
  const sec = $("#debut"), el = $("#debutBody"); if (!el) return;
  const ds = [...P.values()].filter(p => !p.matches && p.tm?.key);
  sec.hidden = !ds.length; if (!ds.length) { el.innerHTML = ""; return; }
  const when = nextSundayNight().toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Karachi" });
  const tm = k => M.filter(m => m.win?.key === k).length, style = { fast: "Pace bowler", spin: "Spin bowler" };
  const one = p => {
    const mates = [...P.values()].filter(q => q.tm?.key === p.tm.key && q.matches).sort((a, b) => b.bat.r - a.bat.r).slice(0, 3);
    const msg = `I'm in for Sunday at SportsX. Debut night for ${p.name}!`;
    return `<article class="db-card ${p.tm.key}">
      <a class="db-ph" href="${purl(p.id)}">${p.photo ? `<img src="${p.photo}" alt="${esc(p.name)}" loading="lazy">` : ""}<span>Cap #${[...P.values()].filter(q => q.matches).length + 1 + ds.indexOf(p)}</span></a>
      <div class="db-copy">
        <p class="kicker">Debut watch · ${esc(p.team)}</p>
        <h2 class="db-head">${esc(p.name)}, your cap is waiting.</h2>
        <p class="pbadges">${p.job ? `<span class="pb pjob">${esc(p.job)}</span>` : ""}${p.bowl_style ? `<span class="pb cric">${style[p.bowl_style]}</span>` : ""}${p.keeper ? `<span class="pb role wk">Keeper</span>` : ""}</p>
        <p class="db-dek">Next match night is <b>${when}, 10:30 PM</b> at SportsX, G-12. One match and the whole site lights up: a place in the MVP race, the form guide, the record book and a trophy cabinet to fill.</p>
        <ul class="db-list">
          <li><b>${tm(p.tm.key)}</b><span>wins for the ${esc(p.tm.short)} so far</span></li>
          <li><b>${mates.map(q => esc(q.name.split(" ")[0])).join(", ")}</b><span>teammates to bat with</span></li>
          <li><b>Tilde</b><span>swing ball, provided</span></li>
        </ul>
        <div class="db-cta"><a class="btn solid" id="dbIcs${p.id}" download="bodevs-cricket-debut.ics" href="#">Add Sunday to my calendar</a>
          <a class="btn" href="https://wa.me/923135052165?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">Tell the group I'm in ↗</a></div>
      </div></article>`;
  };
  el.innerHTML = ds.map(one).join("");
  ds.forEach(p => { const a = $("#dbIcs" + p.id); if (a) a.addEventListener("click", ev => { a.href = debutIcs(p); }, { capture: true }); });
}

/* ---------------- compare cover: the season's biggest one-on-one battles ---------------- */
function renderCompareHero() {
  const el = $("#compareHeroBody"); if (!el || typeof H === "undefined" || !H.size) return;
  const duels = [...H.values()].filter(x => x.b >= 24).sort((a, b) => b.b - a.b).slice(0, 4);
  const lsr = (() => { let r = 0, b = 0; H.forEach(x => { r += x.r; b += x.b; }); return b ? r / b * 100 : 0; })();
  const verdict = x => { const sr = x.r / x.b * 100; return x.outs && sr < lsr ? `${esc(pname(x.bowl).split(" ")[0])} on top` : sr >= lsr && x.outs <= 2 ? `${esc(pname(x.bat).split(" ")[0])} on top` : "Even"; };
  el.innerHTML = `<div class="sh-grid"><div class="sh-copy">
      <p class="sh-kicker">Head to head · ${H.size} batter-bowler matchups</p>
      <h2 class="sh-head">Settle it with numbers.</h2>
      <p class="sh-dek">Pick any two players below. Or start with the season's longest-running battles: the batters and bowlers who have faced each other most.</p></div>
    <div class="cmp-duels">${duels.map(x => `<button type="button" class="cmp-duel" data-a="${x.bat}" data-b="${x.bowl}">
      <span class="cd-names"><b>${esc(pname(x.bat))}</b><i>v</i><b>${esc(pname(x.bowl))}</b></span>
      <span class="cd-nums"><em>${x.r}<small>runs</small></em><em>${x.b}<small>balls</small></em><em>${x.outs}<small>outs</small></em><em>${Math.round(x.r / x.b * 100)}<small>SR</small></em></span>
      <span class="cd-v">${verdict(x)} →</span></button>`).join("")}</div></div>`;
  el.querySelectorAll(".cmp-duel").forEach(b => b.addEventListener("click", () => {
    const A = $("#cmpA"), B = $("#cmpB"); if (!A || !B) return;
    A.value = b.dataset.a; B.value = b.dataset.b; A.dispatchEvent(new Event("change", { bubbles: true })); B.dispatchEvent(new Event("change", { bubbles: true }));
    $("#compare").scrollIntoView({ behavior: "smooth" }); }));
}

/* ---------------- club cover ---------------- */
function renderClubHero() {
  const el = $("#clubHeroBody"); if (!el || !M?.length) return;
  const ps = [...P.values()].filter(p => p.tm?.key), inns = M.flatMap(m => m.s.scorecards), sixes = inns.reduce((a, sc) => a + sc.batting.reduce((x, b) => x + b.sixes, 0), 0);
  const nights = new Set(M.map(m => new Date(m.date).toDateString())).size;
  const go = [["#play", "Play us", "Bring a team to SportsX"], ["#getapp", "Get the app", "Scores on your home screen"], ["#kit", "The ball", "Why the Tilde swings"], ["#archive", "Archive", "Every season, kept"]].filter(([h]) => $(h));
  el.innerHTML = `<div class="sh-grid"><div class="sh-copy">
      <p class="sh-kicker">The club · SportsX, G-12 Islamabad</p>
      <h2 class="sh-head">Sunday nights, under the lights.</h2>
      <p class="sh-dek">Two BoDevs sides, one caged astro-turf box and the Tilde swing ball, with every ball scored live by the umpires.</p>
      <div class="sh-stats"><div><b>${ps.length}</b><span>in the squad</span></div><div><b>${nights}</b><span>match nights</span></div><div><b>${M.length}</b><span>matches</span></div>
        <div><b>${sixes.toLocaleString()}</b><span>sixes</span></div><div><b>${(typeof SEASONS !== "undefined" && SEASONS?.length) || 1}</b><span>season${(SEASONS?.length || 1) > 1 ? "s" : ""}</span></div><div><b>10:30</b><span>PM, first ball</span></div></div></div>
    <nav class="club-go">${go.map(([h, t, s]) => `<a href="${h}"><b>${t}</b><span>${s}</span><i>→</i></a>`).join("")}</nav></div>`;
}

/* ---------------- stats cover: the headline records, as big numbers ---------------- */
function renderStatsHero() {
  const el = $("#statsHeroBody"); if (!el || !M?.length || typeof RECS === "undefined" || !RECS) return;
  const X = buildXR().raw, inns = M.flatMap(m => m.s.scorecards), ballsN = inns.reduce((a, sc) => a + (sc.commentary || []).filter(c => c.type === "ball").length, 0);
  const cat = (tab, k) => RECS[tab].find(c => c.k === k), rec = (tab, k, label) => { const c = cat(tab, k), x = c?.rows[0]; return x ? { label, big: c.big(x), unit: c.unit(x), id: x.id, mm: x.mm } : null; };
  const bo = [...X.overBat].sort((a, b) => b.r - a.r)[0], sx = [...X.sixM].sort((a, b) => b.n - a.n)[0];
  const tiles = [rec("bat", "hs", "Highest score"), rec("bat", "f50", "Fastest fifty"), rec("bowl", "bbi", "Best bowling"), rec("bat", "six", "Most sixes in an innings"),
    bo && { label: "Biggest over", big: bo.r, unit: `runs off ${bo.b} balls${bo.bw ? ` from ${esc(short(bo.bw))}` : ""}`, id: bo.id, mm: bo.mm },
    sx && { label: "Sixes in a row", big: sx.n, unit: "back to back", id: sx.id, mm: sx.mm }].filter(Boolean);
  el.innerHTML = `<p class="sh-kicker">The stats desk · ${M.length} matches</p>
    <h2 class="sh-head st-head">Every number, ball by ball.</h2>
    <p class="sh-dek">${ballsN.toLocaleString()} balls in the commentary, turned into records, streaks, matchups and the occasional embarrassment.</p>
    <div class="st-recs">${tiles.map(t => `<a class="st-rec" href="#match-${t.mm.id}"><small>${t.label}</small><b>${t.big}</b><i>${t.unit}</i><span>${esc(pname(t.id))} · #${t.mm.id}</span></a>`).join("")}</div>`;
}

/* ---------------- season cover: the headline, the numbers and the three big award holders ---------------- */
function renderSeasonHero() {
  const el = $("#seasonHeroBody"); if (!el || !M?.length) return;
  if (typeof addUniqueAwards === "function") addUniqueAwards();
  const ms = chrono(), t = M.filter(m => m.win?.key === "t").length, f = M.filter(m => m.win?.key === "f").length;
  const inns = M.flatMap(m => m.s.scorecards), runs = inns.reduce((a, sc) => a + sc.runs, 0), sixes = inns.reduce((a, sc) => a + sc.batting.reduce((x, b) => x + b.sixes, 0), 0), wk = inns.reduce((a, sc) => a + sc.wickets, 0);
  const hi = [...inns].sort((a, b) => b.runs - a.runs)[0], rr = runs / inns.reduce((a, sc) => a + balls(sc.overs), 0) * 6;
  const name = (typeof SEASON !== "undefined" && SEASON === "all") ? "All-time" : ((typeof SEASONS !== "undefined" && SEASONS.find(s => s.id === SEASON)?.name) || "The season");
  const head = t === f ? `All square at ${t}–${f}.` : `${t > f ? "Tigers" : "Falcons"} lead ${Math.max(t, f)}–${Math.min(t, f)}.`;
  // three different faces: go down the headline awards, taking a holder (or joint holder) not already shown
  const used = new Set(), picks = [];
  ["MVP of the season", "Golden Bat", "Golden Ball", "Six King", "Man of the Match", "Safest Hands", "Golden Gloves", "Mr Economy", "Batting Strike Rate King", "Bowling Strike Rate King", "Clutch King", "Partnership King", "Run-out King"].some(k => {
    const a = AWARDS.find(x => x.k === k); if (!a?.list.length) return false; const top = a.n(a.list[0]);
    const p = a.list.find(q => a.n(q) === top && !used.has(q.id)); if (p) { used.add(p.id); picks.push([a, p]); } return picks.length === 3; });
  const starOf = ([a, p]) => p ? `<a class="sh-star ${p.tm.key}" href="${purl(p.id)}"><span class="sh-ph">${p.photo ? `<img src="${p.photo}" alt="" loading="lazy">` : ""}</span><small>${esc(a.k)}${a.list.length > 1 && a.n(a.list[1]) === a.n(a.list[0]) ? " (joint)" : ""}</small><b>${esc(pname(p.id))}</b><em>${a.v(p)} <i>${esc(a.n(p) === 1 && a.u1 ? a.u1 : a.u)}</i></em></a>` : "";
  el.innerHTML = `<div class="sh-grid"><div class="sh-copy">
      <p class="sh-kicker">${esc(name)} · ${fmtD(ms[0].date, { day: "numeric", month: "short" })} – ${fmtD(ms.at(-1).date, { day: "numeric", month: "short", year: "numeric" })}</p>
      <h2 class="sh-head">${head}</h2>
      <p class="sh-dek">${M.length} matches at SportsX, G-12: ${runs.toLocaleString()} runs, ${sixes.toLocaleString()} sixes and ${wk} wickets with the Tilde ball.</p>
      <div class="sh-stats"><div><b>${M.length}</b><span>matches</span></div><div><b>${runs.toLocaleString()}</b><span>runs</span></div><div><b>${sixes}</b><span>sixes</span></div><div><b>${wk}</b><span>wickets</span></div><div><b>${r1(rr)}</b><span>runs an over</span></div><div><b>${hi.runs}/${hi.wickets}</b><span>top total · ${esc(team(hi.batting_team).short)}</span></div></div>
    </div>
    <div class="sh-stars">${picks.map(starOf).join("")}</div></div>`;
}

/* ---------------- season awards: every award with its holder and the race behind ---------------- */
function renderSeasonAwards() {
  const el = $("#seasonAwardsBody"); if (!el || typeof AWARDS === "undefined" || !AWARDS.length) return;
  const fmt = (a, x) => a.dec ? r1(x) : Math.round(x).toLocaleString();
  if (typeof addUniqueAwards === "function") addUniqueAwards();
  const card = a => {
    const h = a.list[0]; if (!h) return "";
    // everyone level with the leader holds it jointly; the race below starts after them
    const n = a.n(h), holders = a.list.filter(x => a.n(x) === n), tied = holders.length > 1, chasers = a.list.slice(holders.length), second = chasers[0];
    const list = [...holders, ...chasers], gap = second ? Math.abs(n - a.n(second)) : 0;
    const lead = tied ? `${holders.length} players level on ${a.v(h)}${second ? `; next is ${plink(second.id)}, ${fmt(a, gap)} ${a.unit} behind` : ""}.` : !second ? "Only qualifier so far." : `Leads ${plink(second.id)} by ${fmt(a, gap)} ${a.unit}.`;
    // a place is shared by everyone on the same number
    const place = p => a.list.filter(x => a.low ? a.n(x) < a.n(p) : a.n(x) > a.n(p)).length + 1;
    // the best two not yet qualified, on the award's own measure
    const chasing = a.ok && a.chase ? [...P.values()].filter(p => p.matches && !a.ok(p) && a.chase.pool(p)).sort((x, y) => a.chase.low ? a.chase.by(x) - a.chase.by(y) : a.chase.by(y) - a.chase.by(x)) : [];
    return `<article class="sa-card" id="award-${slugify(a.k)}">
      <p class="kicker">${esc(a.k)}${a.note ? ` <span class="sa-note">(${esc(a.note)})</span>` : ""}</p>
      ${holders.map(x => `<a class="sa-holder ${x.tm.key}" href="${purl(x.id)}">${miniThumb(x)}<span><small>${tied ? "Joint holder" : "Holder"}</small><b>${esc(pname(x.id))}</b></span><span class="sa-v">${a.v(x)}<small>${esc(n === 1 && a.u1 ? a.u1 : a.u)}</small></span></a>`).join("")}
      <p class="sa-lead">${lead}</p>
      <ol class="sa-race">${list.slice(holders.length).map(p => `<li><span class="xr-n">${a.list.filter(x => a.n(x) === a.n(p)).length > 1 ? "=" : ""}${place(p)}</span>${plink(p.id)}<b>${a.v(p)}</b></li>`).join("")}</ol>
      ${chasing.length ? `<p class="sa-chase-h">Not yet qualified · ${chasing.length}</p><ul class="sa-chase-l">${chasing.map(p => `<li>${plink(p.id)}<span>${esc(a.need(p))}</span><b>${a.chase.show(p)}</b></li>`).join("")}</ul>` : ""}
    </article>`;
  };
  // awards by kind
  const GROUPS = [["Honours", ["MVP of the season", "Man of the Match", "Clutch King", "Most Valuable per Ball", "Iron Man"]],
    ["Batting", ["Golden Bat", "Six King", "Batting Strike Rate King", "Powerplay Punisher", "The Wall", "Mr Consistent", "The Finisher", "Over Destroyer", "Partnership King", "The Survivor"]],
    ["Bowling", ["Golden Ball", "Mr Economy", "Bowling Strike Rate King", "Death-over Specialist", "Dot-ball Machine", "Comeback Kid"]],
    ["Fielding & keeping", ["Safest Hands", "Surest Hands", "Golden Gloves", "Run-out King"]]];
  const used = new Set(), groups = GROUPS.map(([g, names]) => { const list = names.map(n => AWARDS.find(a => a.k === n)).filter(Boolean); list.forEach(a => used.add(a)); return [g, list]; });
  const rest = AWARDS.filter(a => !used.has(a)); if (rest.length) groups.push(["More", rest]);
  // milestones across the club: how many have unlocked each, and who leads
  const ps = [...P.values()].filter(p => p.matches), X = buildXR().raw;
  const inns = p => [...p.log.values()].flatMap(l => l.bat), spells = p => [...p.log.values()].flatMap(l => l.bowl);
  const MS2 = [["Half-century", p => inns(p).filter(b => b.r >= 50).length, "fifties"], ["Century", p => inns(p).filter(b => b.r >= 100).length, "hundreds"],
    ["Six machine", p => inns(p).filter(b => b.s >= 5).length, "innings with 5+ sixes"], ["Over destroyer", p => X.overBat.filter(x => x.id === p.id && x.s >= 5).length, "overs with 5+ sixes"],
    ["Finisher", p => inns(p).filter(b => b.r >= 30 && b.no).length, "unbeaten 30+ scores"], ["Three-wicket haul", p => spells(p).filter(b => b.w >= 3).length, "hauls"],
    ["Wicket maiden", p => X.overBowl.filter(x => x.id === p.id && x.r === 0 && x.w > 0).length, "wicket maidens"], ["Safe pair", p => [...p.log.values()].filter(l => l.c >= 3).length, "matches with 3+ catches"],
    ["MVP of the week", p => p.mvpN, "weeks"], ["Man of the Match", p => p.pomN, "matches"]];
  const ONE = {"fifties":"fifty","hundreds":"hundred","innings with 5+ sixes":"innings with 5+ sixes","overs with 5+ sixes":"over with 5+ sixes","unbeaten 30+ scores":"unbeaten 30+ score","hauls":"haul","wicket maidens":"wicket maiden","matches with 3+ catches":"match with 3+ catches","weeks":"week","matches":"match"};
  const msRows = MS2.map(([k, f, u]) => { const got = ps.map(p => ({ p, n: f(p) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n), top = got[0];
    return `<tr><td class="nm">${k}</td><td class="hi">${got.length}<small class="label"> of ${ps.length}</small></td><td>${top ? `${plink(top.p.id)} <small class="label">${top.n} ${top.n === 1 ? (ONE[u] || u) : u}</small>` : "–"}</td><td class="sa-also">${got.slice(1, 4).map(x => `${esc(short(x.p.id))} ${x.n}`).join(" · ") || "–"}</td></tr>`; }).join("");
  el.innerHTML = `${groups.map(([g, list]) => `<h3 class="sa-gh">${g}<span>${list.length} award${list.length === 1 ? "" : "s"}</span></h3><div class="sa-grid">${list.map(card).join("")}</div>`).join("")}
    <h3 class="sa-gh">Milestones<span>across the club</span></h3>
    <div class="tbl-wrap"><table class="data sa-ms"><thead><tr><th>Milestone</th><th>Unlocked by</th><th>Leader</th><th>Next</th></tr></thead><tbody>${msRows}</tbody></table></div>
    <p class="rank-note" style="margin-top:12px">Re-counted after every Monday sync. Each player's trophy cabinet shows the awards he holds and the milestones he has unlocked.</p>`;
}

/* ---------------- shared helpers for the season book, weekly extras and player extras ---------------- */
const mPts = l => l.bat.reduce((a, x) => a + x.r, 0) + 20 * l.bowl.reduce((a, x) => a + x.w, 0) + 10 * l.c;   // match points, as the MVP race counts them
const dShort = d => fmtD(d, { day: "numeric", month: "short" });
const matchLink = mm => `<a href="#match-${mm.id}">#${mm.id} · ${dShort(mm.date)}</a>`;
// order each batter came in, by his first ball faced in the commentary
function battingOrder(sc) {
  if (sc._order) return sc._order;
  const up = new Map([...P.values()].map(q => [(q.src || q.name).toUpperCase(), q.id])), seen = [];
  (sc.commentary || []).filter(c => c.type === "ball").reverse().forEach(c => { const t = String(c.text).match(/^.+? TO (.+?), /); const id = t && up.get(t[1]); if (id && !seen.includes(id)) seen.push(id); });
  sc.batting.forEach(x => { if (!seen.includes(x.id)) seen.push(x.id); });
  return sc._order = seen;
}

/* ---------------- season book: turning points, months, formats, MVP race, superlatives ---------------- */
function renderSeasonBook() {
  const el = $("#seasonBookBody"); if (!el || !M?.length) return;
  const ms = chrono(), K = { t: "Tigers", f: "Falcons" };
  // 1. turning points
  const tp = []; let t = 0, f = 0, leader = null, run = { k: null, n: 0, from: null }, best = { t: { n: 0 }, f: { n: 0 } };
  ms.forEach(m => { if (!m.win) return; const k = m.win.key; k === "t" ? t++ : f++;
    const now = t > f ? "t" : f > t ? "f" : null;
    if (now && now !== leader) tp.push({ m, txt: leader ? `${K[now]} take the lead, ${Math.max(t, f)}–${Math.min(t, f)}` : `${K[now]} go ahead, ${Math.max(t, f)}–${Math.min(t, f)}` });
    if (!now && leader) tp.push({ m, txt: `All square at ${t}–${f}` });
    leader = now || leader && null;
    if (run.k === k) run.n++; else run = { k, n: 1, from: m }; if (run.n > best[k].n) best[k] = { n: run.n, from: run.from, to: m }; });
  ["t", "f"].forEach(k => { const b = best[k]; if (b.n >= 2) tp.push({ m: b.to, txt: `${K[k]} complete their longest run: ${b.n} wins in a row, from ${matchLink(b.from)}` }); });
  const big = (u) => [...ms].filter(m => m.win && new RegExp(`by \\d+ ${u}`).test(m.m.result || "")).sort((a, b) => +(b.m.result.match(/by (\d+)/)[1]) - +(a.m.result.match(/by (\d+)/)[1]))[0];
  [big("run"), big("wicket")].forEach(m => m && tp.push({ m, txt: `Biggest win: ${m.win.short} by ${esc(m.margin)}` }));
  tp.sort((a, b) => a.m.date - b.m.date || a.m.id - b.m.id);
  // 2. month by month
  const months = new Map(); ms.forEach(m => { const k = m.date.getFullYear() + "-" + String(m.date.getMonth() + 1).padStart(2, "0"); if (!months.has(k)) months.set(k, []); months.get(k).push(m); });
  const monthRows = [...months].map(([k, list]) => { const ids = new Set(list.map(m => m.id)), tot = new Map();
    list.forEach(m => (m.perf || []).forEach(e => { const x = tot.get(e.id) || { id: e.id, r: 0, w: 0 }; x.r += e.r; x.w += e.w; tot.set(e.id, x); }));
    const tr = [...tot.values()].sort((a, b) => b.r - a.r)[0], tw = [...tot.values()].sort((a, b) => b.w - a.w)[0];
    const six = list.reduce((a, m) => a + m.s.scorecards.reduce((x, sc) => x + sc.batting.reduce((y, b) => y + b.sixes, 0), 0), 0);
    const mvps = new Map(); WEEKS.filter(w => w.WM.some(m => ids.has(m.id))).forEach(w => w.mvps.forEach(x => mvps.set(x.id, (mvps.get(x.id) || 0) + 1)));
    const topMvp = [...mvps].sort((a, b) => b[1] - a[1])[0];
    return `<tr><td class="nm">${fmtD(list[0].date, { month: "long" })}</td><td>${list.length}</td><td>${list.filter(m => m.win?.key === "t").length}–${list.filter(m => m.win?.key === "f").length}</td>
      <td>${tr ? `${plink(tr.id, short(tr.id))} ${tr.r}` : "–"}</td><td>${tw && tw.w ? `${plink(tw.id, short(tw.id))} ${tw.w}` : "–"}</td><td>${topMvp ? `${plink(topMvp[0], short(topMvp[0]))} ${topMvp[1]}` : "–"}</td><td>${six}</td></tr>`; });
  // 3. format by format
  const fmts = [...new Set(ms.map(m => m.fmt))].map(fm => { const list = ms.filter(m => m.fmt === fm), inns = list.flatMap(m => m.s.scorecards.map(sc => ({ m, sc })));
    const runs = inns.reduce((a, x) => a + x.sc.runs, 0), balls_ = inns.reduce((a, x) => a + balls(x.sc.overs), 0);
    const bi = inns.flatMap(x => x.sc.batting.map(b => ({ m: x.m, b }))).sort((a, b) => b.b.runs - a.b.runs || a.b.balls - b.b.balls)[0];
    const bs = inns.flatMap(x => x.sc.bowling.map(b => ({ m: x.m, b }))).sort((a, b) => b.b.wickets - a.b.wickets || a.b.runs - b.b.runs)[0];
    const fi = inns.filter(x => x.sc.innings_no === 1);
    return `<tr><td class="nm">${esc(fm)}</td><td>${list.length}</td><td>${list.filter(m => m.win?.key === "t").length}–${list.filter(m => m.win?.key === "f").length}</td><td>${fi.length ? Math.round(fi.reduce((a, x) => a + x.sc.runs, 0) / fi.length) : "–"}</td><td>${r1(runs / balls_ * 6)}</td>
      <td>${bi ? `${plink(bi.b.id, short(bi.b.id))} ${bi.b.runs}${bi.b.out ? "" : "*"} (${bi.b.balls})` : "–"}</td><td>${bs ? `${plink(bs.b.id, short(bs.b.id))} ${bs.b.wickets}/${bs.b.runs}` : "–"}</td></tr>`; });
  // 4. MVP points race, week by week (top 5 by total)
  const wk = [...WEEKS].reverse(), acc = new Map(), series = new Map();
  wk.forEach((w, i) => { w.ranked.forEach(e => acc.set(e.id, (acc.get(e.id) || 0) + e.pts)); acc.forEach((v, id) => { if (!series.has(id)) series.set(id, Array(wk.length).fill(0)); series.get(id)[i] = v; });
    series.forEach((arr, id) => { if (!acc.has(id)) return; arr[i] = acc.get(id); }); });
  series.forEach(arr => { for (let i = 1; i < arr.length; i++) if (!arr[i]) arr[i] = arr[i - 1]; });
  const top5 = [...series].sort((a, b) => b[1].at(-1) - a[1].at(-1)).slice(0, 5), mx = Math.max(1, ...top5.map(x => x[1].at(-1)));
  const CW = 900, CH = 280, L = 44, R = 130, T = 16, B = 34, xs = i => L + (wk.length > 1 ? i / (wk.length - 1) : 0) * (CW - L - R), ys = v => T + (CH - T - B) * (1 - v / mx);
  const pal = ["var(--red)", "var(--ink)", "var(--falcon)", "var(--tiger)", "#1f8a4c"];
  const race = `<svg class="ch" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Cumulative MVP points, top five">
    ${[0, .25, .5, .75, 1].map(g => `<line class="ch-grid" x1="${L}" x2="${CW - R}" y1="${ys(mx * g)}" y2="${ys(mx * g)}"/><text class="ch-ax" x="${L - 6}" y="${ys(mx * g) + 4}" text-anchor="end">${Math.round(mx * g)}</text>`).join("")}
    ${wk.map((w, i) => `<text class="ch-ax" x="${xs(i)}" y="${CH - 10}" text-anchor="middle">${w.issue}</text>`).join("")}
    ${top5.map(([id, arr], j) => `<polyline fill="none" stroke="${pal[j]}" stroke-width="3" points="${arr.map((v, i) => `${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(" ")}"/><text class="ch-end" x="${CW - R + 8}" y="${ys(arr.at(-1)) + 5}" fill="${pal[j]}">${esc(short(id))} ${arr.at(-1)}</text>`).join("")}
  </svg><p class="rank-note">Weekly MVP points (1 a run, +20 for the chase finisher (on strike for the winning ball of a chase, not out), a runs bonus of runs × strike rate ÷ 1000 and a speed bonus of strike rate ÷ 10 (10+ balls faced), a six-hitting factor of sixes × sixes per 100 balls ÷ 10 (20 sixes in 100 balls +40, in 50 balls +80), plus a shot bonus equal to its runs (a 2 +2, a four +4, a six +6; a six straight after a six +9), +3 more for a six straight after two dots, a streak bonus for sixes in a row (+3 for 3, +9 for 4, +15 for 5, +30 for 6), −1 a dot ball faced, −1 more for each dot straight after a dot; 30 a wicket (+5 more straight after being hit for six), +20 for defending the last over (bowled the final over of a chase his side won), a big-wicket bonus of +10 for dismissing a batter on 20+ and +10 more if he had 40+, a wicket-taking factor of wickets × wickets per 100 balls (5 in 60 balls +42, 5 in 30 balls +83), +10 a maiden, sixes conceded back to back cost more each time (2nd in a row −2, 3rd −4, 4th −6, 5th −8, 6th −10), the week's economy minus his own, for every over he bowled (week 12, he goes 14 over 5 overs: −2 × 5 = −10), 30 minus the week's average (runs a wicket: 21 is +9), never below 0, +1 a dot ball bowled, +1 more for each dot straight after a dot, −1 a wide or no-ball, +10 for each 2nd, 3rd and 4th wicket in a spell; 10 a catch (+5 more if the batter had 20+, +5 more again if 40+, +5 for the keeper, +5 for caught and bowled, +5 for each catch after the first in a match), +5 for safe hands (2+ catches in the week, no drops), 10 a run out, −5 a dropped catch (−5 more if it went for six)), added up issue by issue.</p>`;
  // 5. superlatives
  const ps = [...P.values()].filter(p => p.matches);
  const cv = p => { const s = [...p.log.values()].flatMap(l => l.bat.map(b => b.r)); if (s.length < 10) return null; const mean = s.reduce((a, b) => a + b, 0) / s.length; if (mean < 15) return null;
    const sd = Math.sqrt(s.reduce((a, b) => a + (b - mean) ** 2, 0) / s.length); return { p, v: sd / mean, mean, n: s.length }; };
  const steady = ps.map(cv).filter(Boolean).sort((a, b) => a.v - b.v)[0];
  const imp = ps.filter(p => p.matches >= 8).map(p => { const l = [...p.log.values()], h = Math.floor(l.length / 2), a = l.slice(0, h), b = l.slice(h);
    return { p, a: a.reduce((s, x) => s + mPts(x), 0) / a.length, b: b.reduce((s, x) => s + mPts(x), 0) / b.length }; }).sort((x, y) => (y.b - y.a) - (x.b - x.a))[0];
  const deb = ps.map(p => { const l = [...p.log.values()][0]; return l && { p, l, v: mPts(l) }; }).filter(Boolean).sort((a, b) => b.v - a.v)[0];
  const hot = formData().sort((a, b) => b.form - a.form)[0];
  const sup = [
    steady && ["Most consistent batter", steady.p, `${Math.round(steady.mean)} a knock, the steadiest spread of scores over ${steady.n} innings`],
    imp && imp.b > imp.a && ["Most improved", imp.p, `${Math.round(imp.a)} → ${Math.round(imp.b)} points a match, first half of his matches to the second`],
    deb && ["Best debut", deb.p, `${deb.v} points in his first match, ${matchLink(deb.l.mm)}`],
    hot && ["Hottest form now", hot.p, `form ${Math.round(hot.form)} over his last five matches, against a season ${Math.round(hot.avg)}`],
  ].filter(Boolean);
  el.innerHTML = `
    <h3 class="xr-h">Turning points</h3>
    <ol class="tp-list">${tp.map(x => `<li><span class="tp-d">${dShort(x.m.date)}</span><span>${x.txt}</span><a href="#match-${x.m.id}">#${x.m.id}</a></li>`).join("")}</ol>
    <h3 class="xr-h">Month by month</h3>
    <div class="tbl-wrap"><table class="data"><thead><tr><th>Month</th><th>M</th><th>Tigers–Falcons</th><th>Top scorer</th><th>Top wickets</th><th>Weekly MVPs</th><th>6s</th></tr></thead><tbody>${monthRows.join("")}</tbody></table></div>
    <h3 class="xr-h">Format by format</h3>
    <div class="tbl-wrap"><table class="data"><thead><tr><th>Format</th><th>M</th><th>Tigers–Falcons</th><th>Avg 1st inns</th><th>Run rate</th><th>Best innings</th><th>Best spell</th></tr></thead><tbody>${fmts.join("")}</tbody></table></div>
    <h3 class="xr-h">Player of the season race</h3>${race}
    <h3 class="xr-h">Season superlatives</h3>
    <div class="ur-grid">${sup.map(([k, p, line]) => `<article class="ur-card ${p.tm.key}"><p class="kicker">${k}</p><a class="ur-who" href="${purl(p.id)}">${miniThumb(p)}<b>${esc(pname(p.id))}</b></a><p class="ur-line">${line}.</p></article>`).join("")}</div>`;
}

/* ---------------- weekly extras: movers, milestones, recaps, week v last week ---------------- */
function weekMore(W, now) {
  const idx = WEEKS.indexOf(W), prev = WEEKS[idx + 1], ids = new Set(W.WM.map(m => m.id)), X = buildXR().raw;
  // rankings movers (measured against today's rankings, so for the current week)
  let movers = "";
  if (now) { computeMoves(); const L = { kBat: "Batting", kBowl: "Bowling", kAll: "All-rounder", kFld: "Fielding", kImp: "Impact" }, list = [];
    MOVES.forEach((d, key) => { const [id, k] = key.split("|"); if (typeof d === "number" && d !== 0) list.push({ id: +id, k, d, now: P.get(+id)?.[k] }); });
    const up = list.filter(x => x.d > 0).sort((a, b) => b.d - a.d).slice(0, 5), down = list.filter(x => x.d < 0).sort((a, b) => a.d - b.d).slice(0, 5);
    const row = x => `<li><span class="mv ${x.d > 0 ? "up" : "down"}">${x.d > 0 ? "▲" : "▼"} ${Math.abs(x.d)}</span>${plink(x.id)} <small>${L[x.k]} #${x.now}</small></li>`;
    movers = `<div class="xr-card"><h3 class="tbl-title">Rankings movers</h3><div class="mvr"><ul>${up.map(row).join("") || "<li class=\"dnb\">No climbers.</li>"}</ul><ul>${down.map(row).join("") || "<li class=\"dnb\">No fallers.</li>"}</ul></div></div>`; }
  // milestones as cards
  const ms = milestonesIn(W).map(s => { const [name, what] = s.split(": "); const p = [...P.values()].find(q => (q.full_name || q.name) === name); return p && { p, what }; }).filter(Boolean);
  const msHtml = `<div class="xr-card"><h3 class="tbl-title">Milestones reached</h3>${ms.length ? `<div class="ms-cards">${ms.map(x => `<a class="ms-card ${x.p.tm.key}" href="${purl(x.p.id)}">${miniThumb(x.p)}<span><b>${esc(x.what)}</b><small>${esc(pname(x.p.id))}</small></span></a>`).join("")}</div>` : `<p class="dnb">None ${now ? "this" : "that"} week.</p>`}</div>`;
  // turning points of a match: big overs, costly drops, big wickets, double-wicket overs and the finish; the three biggest
  const byNick = nm => { const k = String(nm || "").trim().toLowerCase(); return [...P.values()].find(p => String(p.src || p.name).toLowerCase() === k || String(p.name).toLowerCase() === k); };
  const turns = mm => { const tp = [], nm = id => esc(short(id));
    X.overBat.filter(x => x.mm === mm && x.r >= 18).forEach(x => tp.push({ w: x.r, t: `${nm(x.id)} took ${x.r} off over ${x.ov}${x.bw ? ` from ${nm(x.bw)}` : ""}.` }));
    DROPS.filter(d => d.mm === mm && d.r >= 15).forEach(d => tp.push({ w: d.r, t: `${d.fl ? nm(d.fl) : "A fielder"} dropped ${nm(d.bt)} in over ${String(d.over).split(".")[0]}; it cost ${d.r} more runs.` }));
    mm.s.scorecards.forEach(sc => {
      sc.batting.filter(x => x.out && x.runs >= 25).forEach(x => { const h = String(x.how || ""), b = (h.match(/(?:^|\s)b (.+?)(?: ·|$)/) || [])[1], bp = !/run out/i.test(h) && b && byNick(b);
        tp.push({ w: x.runs, t: bp ? `${nm(bp.id)} removed ${nm(x.id)} for ${x.runs}.` : `${nm(x.id)} was run out for ${x.runs}.` }); });
      sc.bowling.forEach(x => (x.spell || []).forEach(o => { const bl = o.balls || [], k = bl.filter(b => b.kind === "wicket").length; if (k >= 2) tp.push({ w: 15 * k, t: `${nm(x.id)} took ${k} wickets in over ${o.over}.` });
        if (bl.length >= 6 && bl.every(b => b.kind === "dot" || b.kind === "wicket" || (b.kind === "drop" && b.mark === "•"))) tp.push({ w: 20, t: `${nm(x.id)} bowled a maiden in over ${o.over}.` }); }));
      // fifties, and sixes in a row, from each batter's ball by ball
      sc.batting.forEach(x => { let c = 0, run = 0, best = 0; (x.timeline || []).forEach((t, i) => { const v = t.kind === "six" ? 6 : t.kind === "four" ? 4 : (parseInt(t.mark, 10) || 0); const p = c; c += t.kind === "wide" || t.kind === "noball" ? 0 : v;
          if (p < 50 && c >= 50) tp.push({ w: 26, t: `${nm(x.id)} reached 50 off ${i + 1} balls.` }); if (t.kind === "six") { run++; best = Math.max(best, run); } else run = 0; });
        if (best >= 3) tp.push({ k: "sixes", w: 7 * best, t: `${nm(x.id)} hit ${best} sixes in a row.` }); });
      // stands and collapses, from the fall of wickets
      const fow = sc.fow || []; let prev = 0;
      fow.forEach((f, i) => { const stand = f.score - prev; if (stand >= 30) tp.push({ k: "stand", w: Math.round(stand / 2), t: `A ${stand}-run stand for the ${["1st", "2nd", "3rd", "4th", "5th"][i] || (i + 1) + "th"} wicket ended when ${esc(f.player)} fell in over ${String(f.over).split(".")[0] * 1 + 1}.` }); prev = f.score;
        if (i >= 2) { const base = i >= 3 ? fow[i - 3].score : 0, lost = f.score - base; if (lost < 15) tp.push({ w: 24, t: `${esc(team(sc.batting_team).short)} lost 3 wickets for ${lost} runs.` }); } });
      const last = sc.runs - prev; if (last >= 30 && sc.wickets < (sc.batting.length || 99)) tp.push({ k: "stand", w: Math.round(last / 2.5), t: `An unbroken ${last}-run stand to finish the ${esc(sc.label)} innings.` });
    });
    const ch = [...mm.s.scorecards].reverse().find(s => s.target), last = ch && (ch.commentary || []).find(b => b.type === "ball"), m = last && String(last.text).match(/^(.+?) TO (.+?),/);
    if (m && mm.win) { if (mm.win.name === ch.batting_team) { const p = byNick(m[2]); if (p) tp.push({ w: 22, t: `${nm(p.id)} hit the winning runs to finish the chase.` }); }
      else { const p = byNick(m[1]); if (p) tp.push({ w: 22, t: `${nm(p.id)} defended the last over; won by ${ch.target - 1 - ch.runs} run${ch.target - 1 - ch.runs === 1 ? "" : "s"}.` }); } }
    // the biggest five, no more than two of any one kind
    const seen = new Set(), per = new Map(); return tp.sort((a, b) => b.w - a.w).filter(t => { if (seen.has(t.t)) return false; seen.add(t.t); const k = t.k || t.t.split(" ").slice(1, 3).join(" "), n = per.get(k) || 0; if (t.k && n >= 2) return false; per.set(k, n + 1); return true; }).slice(0, 5); };
  // match recaps
  const recap = mm => { const perf = mm.perf || [], bat = [...perf].sort((a, b) => b.r - a.r)[0], bowl = [...perf].filter(e => e.w).sort((a, b) => b.w - a.w || a.rc - b.rc)[0];
    const ob = X.overBat.filter(x => x.mm === mm).sort((a, b) => b.r - a.r)[0], k = mm.win?.key || "";
    const sides = [mm.m.team_a.name, mm.m.team_b.name].map(n => `<div class="iw-side ${team(n).key} ${mm.win?.name === n ? "won" : ""}"><b>${esc(team(n).short)}</b><span>${mm.inns.filter(i => i.team === n).map(i => `${i.runs}/${i.wk}`).join(" &amp; ")}</span></div>`).join("");
    return `<article class="iw-match ${k}"><a class="iw-mh" href="#match-${mm.id}"><span class="iw-mk">Match #${mm.id} · ${esc(mm.fmt)} · ${fmtD(mm.date, { weekday: "short", day: "numeric", month: "short" })}</span>
      <h4>${mm.win ? `${esc(mm.win.short)} won by ${esc(mm.margin)}` : esc(mm.m.status_label)}</h4></a>
      <div class="iw-score">${sides}</div>
      <p class="iw-dek">${bat ? `<b>${esc(short(bat.id))}</b> top-scored with ${bat.r}${bat.b ? ` off ${bat.b}` : ""}` : ""}${bowl ? `; <b>${esc(short(bowl.id))}</b> took ${bowl.w}/${bowl.rc}.` : "."}</p>
      ${(t => t.length ? `<blockquote class="iw-pull">${t[0].t}${t.length > 1 ? `<ol class="iw-tps">${t.slice(1).map(x => `<li>${x.t}</li>`).join("")}</ol>` : ""}<cite>Turning point${t.length > 1 ? "s" : ""}</cite></blockquote>` : "")(turns(mm))}
      ${(mm.poms || []).length ? `<span class="moms">${mm.poms.map(x => `<span class="mom-b ${P.get(x.id)?.tm.key || ""}">★ ${mm.poms.length > 1 ? "Joint MOM" : "MOM"} · ${esc(short(x.id))}${x.snPom ? ` <span class="sn-tag">Scorenama POM</span>` : ""}</span>`).join("")}</span>` : ""}</article>`; };
  const recaps = `<div class="iw-matches n${W.WM.length}">${[...W.WM].reverse().map(recap).join("")}</div>`;
  // week v last week
  const stat = Wk => { const i = new Set(Wk.WM.map(m => m.id)); return { runs: Wk.runs, sixes: Wk.sixes, wkts: Wk.wkts, extras: Wk.extras, drops: DROPS.filter(d => i.has(d.mm.id)).length, m: Wk.WM.length,
    avg: Math.round(Wk.WM.flatMap(m => m.s.scorecards).reduce((a, sc) => a + sc.runs, 0) / Math.max(1, Wk.WM.flatMap(m => m.s.scorecards).length)) }; };
  let vs = "";
  if (prev) { const a = stat(W), b = stat(prev), rows = [["Matches", "m"], ["Runs", "runs"], ["Average innings", "avg"], ["Sixes", "sixes"], ["Wickets", "wkts"], ["Extras", "extras"], ["Drops", "drops"]];
    vs = `<div class="xr-card"><h3 class="tbl-title">${now ? "This week" : `Issue ${W.issue}`} v issue ${prev.issue}</h3><ul class="wvw">${rows.map(([l, k]) => { const d = a[k] - b[k];
      return `<li><span>${l}</span><b>${a[k]}</b><small class="${d > 0 ? "up" : d < 0 ? "down" : ""}">${d > 0 ? "▲" : d < 0 ? "▼" : "="} ${Math.abs(d) || ""}</small><i>${b[k]}</i></li>`; }).join("")}</ul></div>`; }
  const angles = weekAngles(W, now);
  return { recaps, more: `<h3 class="xr-h">More from the week</h3><div class="xr-grid">${angles}${movers}${msHtml}${vs}${weekQuiz(W, now)}${onThisDay(W)}</div>` };
}

/* ---------------- player notables: batting, bowling and fielding ---------------- */
function notables(p) {
  const log = [...p.log.values()], X = buildXR().raw, out = { bat: [], bowl: [], fld: [] };
  const tile = (k, big, sub, mm) => `<div class="nt"><span class="label">${k}</span><b>${big}</b><small>${sub}${mm ? ` · ${matchLink(mm)}` : ""}</small></div>`;
  const asBat = [...H.values()].filter(x => x.bat === p.id && P.has(x.bowl)), asBowl = [...H.values()].filter(x => x.bowl === p.id && P.has(x.bat));
  const sr = x => x.b ? x.r / x.b * 100 : 0, ec = x => x.b ? x.r / x.b * 6 : 0;
  // batting: from his scorecard innings (with ball-by-ball timelines)
  const inns = []; log.forEach(l => l.mm.s.scorecards.forEach(sc => { const b = sc.batting.find(x => x.id === p.id); if (!b) return;
    let c = 0, f30 = null, f50 = null; (b.timeline || []).forEach((t, i) => { const r = t.kind === "six" ? 6 : t.kind === "four" ? 4 : /^\d+$/.test(String(t.mark)) ? +t.mark : 0, pr = c; c += r; if (pr < 30 && c >= 30) f30 = i + 1; if (pr < 50 && c >= 50) f50 = i + 1; });
    inns.push({ mm: l.mm, r: b.runs, b: b.balls, no: !b.out, s: b.sixes, f: b.fours, f30, f50 }); }));
  const by = (a, f) => [...a].sort(f)[0], st = x => `${x.r}${x.no ? "*" : ""} (${x.b})`;
  const hs = by(inns, (a, b) => b.r - a.r || a.b - b.b); if (hs) out.bat.push(tile("Highest score", `${hs.r}${hs.no ? "*" : ""}`, `off ${hs.b} balls, ${hs.s} sixes`, hs.mm));
  const fifty = by(inns.filter(x => x.f50), (a, b) => a.f50 - b.f50); if (fifty) out.bat.push(tile("Fastest fifty", `${fifty.f50} balls`, `went on to ${st(fifty)}`, fifty.mm));
  else { const thirty = by(inns.filter(x => x.f30), (a, b) => a.f30 - b.f30); if (thirty) out.bat.push(tile("Fastest thirty", `${thirty.f30} balls`, `went on to ${st(thirty)}`, thirty.mm)); }
  const quick = by(inns.filter(x => x.b >= 10), (a, b) => b.r / b.b - a.r / a.b); if (quick) out.bat.push(tile("Fastest innings", `SR ${Math.round(quick.r / quick.b * 100)}`, `${st(quick)}, 10 balls or more`, quick.mm));
  const sx = by(inns.filter(x => x.s), (a, b) => b.s - a.s || b.r - a.r); if (sx) out.bat.push(tile("Most sixes in an innings", sx.s, st(sx), sx.mm));
  const bo = X.overBat.filter(x => x.id === p.id).sort((a, b) => b.r - a.r)[0]; if (bo) out.bat.push(tile("Biggest over", `${bo.r} runs`, `over ${bo.ov}${bo.bw ? ` off ${esc(short(bo.bw))}` : ""}`, bo.mm));
  const mr = by(log.filter(l => l.bat.length), (a, b) => b.bat.reduce((s, x) => s + x.r, 0) - a.bat.reduce((s, x) => s + x.r, 0));
  if (mr && mr.bat.length > 1) out.bat.push(tile("Most runs in a match", mr.bat.reduce((s, x) => s + x.r, 0), mr.bat.map(x => `${x.r}${x.no ? "*" : ""}`).join(" & "), mr.mm));
  const fav = by(asBat.filter(x => x.b >= MINB), (a, b) => sr(b) - sr(a)); if (fav) out.bat.push(tile("Favourite bowler", esc(short(fav.bowl)), `${fav.r} off ${fav.b}, SR ${Math.round(sr(fav))}`));
  const most = by(asBat, (a, b) => b.r - a.r); if (most && most !== fav) out.bat.push(tile("Most runs against", esc(short(most.bowl)), `${most.r} off ${most.b}`));
  const nem = by(asBat.filter(x => x.outs), (a, b) => b.outs - a.outs || a.r - b.r); if (nem) out.bat.push(tile("Nemesis", esc(short(nem.bowl)), `out ${nem.outs} time${nem.outs > 1 ? "s" : ""} for ${nem.r}`));
  const ducks = inns.filter(x => x.r === 0 && !x.no).length; out.bat.push(tile("Ducks", ducks, ducks ? `${inns.filter(x => x.r === 0 && !x.no && x.b <= 1).length} golden` : "never out for nought"));
  // bowling
  const spells = []; log.forEach(l => l.mm.s.scorecards.forEach(sc => { const b = sc.bowling.find(x => x.id === p.id); if (b) spells.push({ mm: l.mm, w: b.wickets, r: b.runs, b: balls(b.overs), ov: b.overs, d: b.dots, s: b.sixes }); }));
  if (spells.length) {
    const bb = by(spells, (a, b) => b.w - a.w || a.r - b.r); out.bowl.push(tile("Best bowling", `${bb.w}/${bb.r}`, `in ${bb.ov} overs`, bb.mm));
    const bm = by(log.filter(l => l.bowl.length), (a, b) => b.bowl.reduce((s, x) => s + x.w, 0) - a.bowl.reduce((s, x) => s + x.w, 0) || a.bowl.reduce((s, x) => s + x.r, 0) - b.bowl.reduce((s, x) => s + x.r, 0));
    if (bm && bm.bowl.length > 1) out.bowl.push(tile("Best match figures", `${bm.bowl.reduce((s, x) => s + x.w, 0)}/${bm.bowl.reduce((s, x) => s + x.r, 0)}`, bm.bowl.map(x => `${x.w}/${x.r}`).join(" & "), bm.mm));
    const eco = by(spells.filter(x => x.b >= 12), (a, b) => a.r / a.b - b.r / b.b); if (eco) out.bowl.push(tile("Tightest spell", `${r1(eco.r / eco.b * 6)} an over`, `${eco.w}/${eco.r} in ${eco.ov} overs`, eco.mm));
    const dots = by(spells, (a, b) => b.d - a.d); if (dots?.d) out.bowl.push(tile("Most dots in a spell", dots.d, `of ${dots.b} balls, ${dots.w}/${dots.r}`, dots.mm));
    const bo2 = X.overBowl.filter(x => x.id === p.id && x.w).sort((a, b) => b.w - a.w || a.r - b.r)[0]; if (bo2) out.bowl.push(tile("Best over", `${bo2.w}/${bo2.r}`, `over ${bo2.ov}`, bo2.mm));
    const wo = X.overBowl.filter(x => x.id === p.id).sort((a, b) => b.r - a.r)[0]; if (wo) out.bowl.push(tile("Most expensive over", `${wo.r} runs`, `over ${wo.ov}`, wo.mm));
    const bun = by(asBowl.filter(x => x.outs), (a, b) => b.outs - a.outs || a.r - b.r); if (bun) out.bowl.push(tile("Bunny", esc(short(bun.bat)), `${bun.outs} wickets for ${bun.r}`));
    const tight = by(asBowl.filter(x => x.b >= MINB), (a, b) => ec(a) - ec(b)); if (tight) out.bowl.push(tile("Hardest to score off for", esc(short(tight.bat)), `${r1(ec(tight))} an over, ${tight.r} off ${tight.b}`));
    const haul = spells.filter(x => x.w >= 3).length; out.bowl.push(tile("3-wicket hauls", haul, haul ? "spells of three or more" : "best is " + `${bb.w}/${bb.r}`));
  }
  // fielding
  const fx = [...FX.values()].filter(x => x.fld === p.id), cm = by(log, (a, b) => b.c - a.c);
  out.fld.push(tile(p.keeper ? "Catches behind the stumps" : "Catches", p.fld.c, `${r1(p.fld.c / p.matches)} a match`));
  if (cm?.c) out.fld.push(tile("Most catches in a match", cm.c, "", cm.mm));
  out.fld.push(tile("Run outs", p.fld.ro, p.fld.ro ? `${r1(p.fld.ro / p.matches)} a match` : "none yet"));
  const fav2 = by(fx.filter(x => x.c), (a, b) => b.c - a.c); if (fav2) out.fld.push(tile("Catches most often", esc(short(fav2.bat)), `${fav2.c} catch${fav2.c > 1 ? "es" : ""}`));
  const tot = p.fld.c + p.fld.drop; if (tot) out.fld.push(tile("Catch rate", `${Math.round(p.fld.c / tot * 100)}%`, `${p.fld.c} taken, ${p.fld.drop} dropped`));
  if (p.drp?.made) out.fld.push(tile("Drops cost", `${p.drp.madeR} runs`, `from ${p.drp.made} dropped catch${p.drp.made > 1 ? "es" : ""}`));
  const grid = a => `<div class="nt-grid">${a.join("")}</div>`;
  return { batting: out.bat.length ? `<h2 class="sec-t">Batting notables</h2>${grid(out.bat)}` : "",
    bowling: `${out.bowl.length ? `<h2 class="sec-t">Bowling notables</h2>${grid(out.bowl)}` : ""}<h2 class="sec-t">Fielding notables</h2>${grid(out.fld)}` };
}

/* ---------------- career tables, by format (batting and bowling) ---------------- */
function careerTables(p) {
  const log = [...p.log.values()]; if (!log.length) return "";
  const fmts = [...new Set(log.map(l => l.mm.fmt))], rows = [...fmts.map(f => [f, log.filter(l => l.mm.fmt === f)]), ["Career", log]];
  const bat = ls => { const e = { m: ls.length, i: 0, no: 0, r: 0, b: 0, hs: null, h: 0, f: 0, t: 0, x4: 0, x6: 0, d0: 0, dnb: 0 };
    ls.forEach(l => l.mm.s.scorecards.forEach(sc => { if (sc.batting_team !== l.team) return; const x = sc.batting.find(y => y.id === p.id); if (!x) { e.dnb++; return; }
      e.i++; if (!x.out) e.no++; e.r += x.runs; e.b += x.balls; e.x4 += x.fours; e.x6 += x.sixes; if (x.runs === 0 && x.out) e.d0++;
      if (x.runs >= 100) e.h++; else if (x.runs >= 50) e.f++; else if (x.runs >= 30) e.t++;
      if (!e.hs || x.runs > e.hs.r || (x.runs === e.hs.r && x.balls < e.hs.b)) e.hs = { r: x.runs, b: x.balls, no: !x.out }; })); return e; };
  const bowl = ls => { const e = { m: ls.length, i: 0, b: 0, r: 0, w: 0, md: 0, d: 0, wd: 0, nb: 0, h3: 0, bnd: 0, bbi: null, bbm: null };
    ls.forEach(l => { let mw = 0, mr = 0, any = false; l.mm.s.scorecards.forEach(sc => { const x = sc.bowling.find(y => y.id === p.id); if (!x) return; any = true;
      e.i++; e.b += balls(x.overs); e.r += x.runs; e.w += x.wickets; e.md += x.maidens; e.d += x.dots; e.wd += x.wides; e.nb += x.noballs; e.bnd += (x.fours || 0) + (x.sixes || 0); if (x.wickets >= 3) e.h3++; mw += x.wickets; mr += x.runs;
      if (!e.bbi || x.wickets > e.bbi.w || (x.wickets === e.bbi.w && x.runs < e.bbi.r)) e.bbi = { w: x.wickets, r: x.runs }; });
      if (any && (!e.bbm || mw > e.bbm.w || (mw === e.bbm.w && mr < e.bbm.r))) e.bbm = { w: mw, r: mr }; }); return e; };
  const d = (a, b, k = 1) => b ? r1(a / b * k) : "–";
  const bt = rows.map(([f, ls]) => { const e = bat(ls); return `<tr class="${f === "Career" ? "tot" : ""}"><td class="nm">${esc(f)}</td><td>${e.m}</td><td>${e.i}</td><td>${e.no}</td><td class="hi">${e.r.toLocaleString()}</td><td>${e.hs ? `${e.hs.r}${e.hs.no ? "*" : ""}` : "–"}</td><td>${d(e.r, e.i - e.no)}</td><td>${d(e.b, e.i - e.no)}</td><td>${e.b}</td><td>${d(e.r, e.b, 100)}</td><td>${e.h}</td><td>${e.f}</td><td>${e.t}</td><td>${e.x4}</td><td>${e.x6}</td><td>${d(e.b, e.x4 + e.x6)}</td><td>${e.d0}</td><td>${e.i ? Math.round(e.d0 / e.i * 100) + "%" : "–"}</td><td>${e.dnb}</td></tr>`; });
  const bw = rows.map(([f, ls]) => { const e = bowl(ls); return `<tr class="${f === "Career" ? "tot" : ""}"><td class="nm">${esc(f)}</td><td>${e.m}</td><td>${e.i}</td><td>${ovs(e.b)}</td><td>${e.r}</td><td class="hi">${e.w}</td><td>${e.m ? (e.w / e.m).toFixed(2) : "–"}</td><td>${e.bbi ? `${e.bbi.w}/${e.bbi.r}` : "–"}</td><td>${e.bbm ? `${e.bbm.w}/${e.bbm.r}` : "–"}</td><td>${d(e.r, e.w)}</td><td>${d(e.r, e.b, 6)}</td><td>${d(e.b, e.w)}</td><td>${e.h3}</td><td>${e.md}</td><td>${e.b ? Math.round(e.d / e.b * 100) + "%" : "–"}</td><td>${d(e.b, e.bnd)}</td><td>${e.wd}/${e.nb}</td></tr>`; });
  const fl = rows.map(([f, ls]) => { const c = ls.reduce((a, l) => a + l.c, 0), ro = ls.reduce((a, l) => a + l.mm.s.scorecards.reduce((s, sc) => s + (sc.bowling_team === l.team ? (sc.fielding?.runouts || []).filter(x => x.id === p.id).reduce((t, x) => t + (x.count || 1), 0) : 0), 0), 0);
    const dr = ls.reduce((a, l) => a + l.mm.s.scorecards.reduce((s, sc) => s + (sc.bowling_team === l.team ? (sc.fielding?.drops || []).filter(x => x.id === p.id).reduce((t, x) => t + (x.count || 1), 0) : 0), 0), 0);
    return `<tr class="${f === "Career" ? "tot" : ""}"><td class="nm">${esc(f)}</td><td>${ls.length}</td><td class="hi">${c}</td><td>${ro}</td><td>${c + ro}</td><td>${dr}</td><td>${c + dr ? Math.round(c / (c + dr) * 100) + "%" : "–"}</td><td>${r1(c / ls.length)}</td></tr>`; });
  const tbl = (cols, body) => `<div class="tbl-wrap"><table class="data career"><thead><tr>${cols.map(c => `<th>${c}</th>`).join("")}</tr></thead><tbody>${body.join("")}</tbody></table></div>`;
  return `<h2 class="sec-t">Career statistics</h2>
    <h3 class="tbl-title">Batting</h3>${tbl(["Format", "M", "Inns", "NO", "Runs", "HS", "Avg", "B/out", "BF", "SR", "100", "50", "30", "4s", "6s", "B/bdry", "0", "Duck %", "DNB"], bt)}
    <h3 class="tbl-title" style="margin-top:22px">Bowling</h3>${tbl(["Format", "M", "Inns", "Overs", "Runs", "Wkts", "Wkts/m", "BBI", "BBM", "Avg", "Econ", "SR", "3w", "Mdns", "Dots", "B/bdry", "Wd/Nb"], bw)}
    <h3 class="tbl-title" style="margin-top:22px">Fielding</h3>${tbl(["Format", "M", p.keeper ? "Ct (wk)" : "Ct", "RO", "Ct+RO", "Drops", "Catch %", "Ct/match"], fl)}
    <p class="rank-note" style="margin-top:8px">30 counts scores of 30 to 49. B/out: balls faced per dismissal. B/bdry: balls per four or six (batting) or per boundary conceded (bowling). BBI: best figures in an innings; BBM: best in a match. SR (bowling): balls per wicket.</p>`;
}

/* ---------------- milestones for the trophy cabinet: unlocked with when, or how close ---------------- */
function milestoneCards(p) {
  const log = [...p.log.values()]; if (!log.length) return { html: "", got: 0, total: 0 };
  const X = buildXR().raw, when = mm => `${fmtD(mm.date, { day: "numeric", month: "short" })}, <a href="#match-${mm.id}">match #${mm.id}</a>`;
  const inns = log.flatMap(l => l.bat.map(b => ({ l, b }))), spells = log.flatMap(l => l.bowl.map(b => ({ l, b })));
  const firstOf = (list, ok) => list.find(ok), bestOf = (list, f) => list.reduce((m, x) => Math.max(m, f(x)), 0);
  const cards = [];
  // a card: unlocked shows the moment it happened, locked shows the best so far and the gap
  const add = (k, hit, big, unit, line, best, need, bestUnit) => cards.push(hit
    ? { on: 1, html: `<article class="pa-card ms on"><p class="kicker">${k}</p><span class="pa-status">★ Unlocked</span><div class="pa-big">${big}</div><div class="aw-unit">${unit}</div><p class="pa-line">${line}</p></article>` }
    : { on: 0, html: `<article class="pa-card ms na"><p class="kicker">${k}</p><span class="pa-status">Not yet</span><div class="pa-big">${best}</div><div class="aw-unit">${bestUnit}</div><p class="pa-line">${need}</p></article>` });
  // batting: the big number is the best (or how many), the line says when it first happened
  const sc = x => `${x.b.r}${x.b.no ? "*" : ""} (${x.b.b})`, n = (c, one, many) => `${c} ${c === 1 ? one : many}`;
  const fifties = inns.filter(x => x.b.r >= 50), hs = inns.reduce((m, x) => !m || x.b.r > m.b.r ? x : m, null), hsr = hs ? hs.b.r : 0;
  add("Half-century", fifties.length, fifties.length, fifties.length === 1 ? "fifty" : "fifties", fifties.length ? `First: ${sc(fifties[0])} on ${when(fifties[0].l.mm)}. Best: ${sc(hs)}.` : "", hsr, `${50 - hsr} short of a first fifty.`, "best score so far");
  const tons = inns.filter(x => x.b.r >= 100);
  // the century card only once a fifty is in the bag, so each locked card points at the next target
  if (fifties.length) add("Century", tons.length, tons.length, tons.length === 1 ? "hundred" : "hundreds", tons.length ? `First: ${sc(tons[0])} on ${when(tons[0].l.mm)}.` : "", hsr, `${100 - hsr} short of a hundred.`, "best score so far");
  const big6 = inns.filter(x => x.b.s >= 5), b6 = inns.reduce((m, x) => !m || x.b.s > m.b.s ? x : m, null), bs = b6 ? b6.b.s : 0;
  add("Six machine", big6.length, bs, "sixes in an innings, his best", big6.length ? `Best in ${sc(b6)} on ${when(b6.l.mm)}. ${n(big6.length, "innings", "innings")} with 5+ sixes.` : "", bs, `${5 - bs} more sixes in one innings for 5.`, "most sixes in an innings");
  const ov = X.overBat.filter(x => x.id === p.id), o5 = ov.filter(x => x.s >= 5), bo = ov.reduce((m, x) => !m || x.s > m.s || (x.s === m.s && x.r > m.r) ? x : m, null), bos = bo ? bo.s : 0;
  add("Over destroyer", o5.length, bos, "sixes in one over, his best", o5.length ? `${bo.r} off the over${bo.bw ? ` from ${esc(short(bo.bw))}` : ""} on ${when(bo.mm)}. ${n(o5.length, "over", "overs")} with 5+ sixes.` : "", bos, `${5 - bos} more sixes in one over for 5.`, "most sixes in an over");
  const fin = inns.filter(x => x.b.r >= 30 && x.b.no), bno = inns.filter(x => x.b.no).reduce((m, x) => !m || x.b.r > m.b.r ? x : m, null);
  add("Finisher", fin.length, fin.length, fin.length === 1 ? "unbeaten 30+" : "unbeaten 30+ scores", fin.length ? `Best: ${sc(bno)} on ${when(bno.l.mm)}. First: ${sc(fin[0])}.` : "", bno ? bno.b.r : 0, "An unbeaten 30 unlocks this.", "best not-out score");
  // bowling
  const hauls = spells.filter(x => x.b.w >= 3), bb = spells.reduce((m, x) => !m || x.b.w > m.b.w || (x.b.w === m.b.w && x.b.r < m.b.r) ? x : m, null);
  if (spells.length) add("Three-wicket haul", hauls.length, bb ? `${bb.b.w}/${bb.b.r}` : "", "best figures", hauls.length ? `${n(hauls.length, "haul", "hauls")}. Best on ${when(bb.l.mm)}.` : "", bb ? `${bb.b.w}/${bb.b.r}` : "–", `${3 - (bb ? bb.b.w : 0)} more wicket${3 - (bb ? bb.b.w : 0) === 1 ? "" : "s"} in a spell for a haul.`, "best figures so far");
  const wms = X.overBowl.filter(x => x.id === p.id && x.r === 0 && x.w > 0).sort((a, b) => a.mm.date - b.mm.date);
  if (spells.length) add("Wicket maiden", wms.length, wms.length, wms.length === 1 ? "wicket maiden" : "wicket maidens", wms.length ? `First: ${wms[0].w}/0 in over ${wms[0].ov} on ${when(wms[0].mm)}.` : "", 0, "A wicket in an over with no runs off it.", "so far");
  // fielding
  const c3 = log.filter(l => l.c >= 3), bc = log.reduce((m, l) => !m || l.c > m.c ? l : m, null), bcc = bc ? bc.c : 0;
  add(p.keeper ? "Safe gloves" : "Safe pair", c3.length, bcc, "catches in a match, his best", c3.length ? `Best on ${when(bc.mm)}. ${n(c3.length, "match", "matches")} with 3+ catches.` : "", bcc, `${3 - bcc} more catch${3 - bcc === 1 ? "" : "es"} in one match for 3.`, "most catches in a match");
  // honours
  const mv = WEEKS.slice().reverse().filter(w => w.isMvp(p.id));
  add("MVP of the week", mv.length, mv.length, mv.length === 1 ? "week" : "weeks", mv.length ? `First: issue ${mv[0].issue}, ${weekRange(mv[0])}.${mv.length > 1 ? ` Latest: issue ${mv.at(-1).issue}.` : ""}` : "", 0, "Top the weekly points to unlock.", "MVPs so far");
  const mom = log.filter(l => (l.mm.poms || []).some(x => x.id === p.id));
  add("Man of the Match", mom.length, mom.length, mom.length === 1 ? "match" : "matches", mom.length ? `First on ${when(mom[0].mm)}. Latest on ${when(mom.at(-1).mm)}.` : "", 0, "The best performance in a match unlocks it.", "so far");
  const on = cards.filter(c => c.on);
  return { html: [...on, ...cards.filter(c => !c.on)].map(c => c.html).join(""), got: on.length, total: cards.length };
}

/* ---------------- player extras: timeline, best and worst, partners, position, teammates, achievements ---------------- */
function playerExtras(p) {
  if (!p.matches) return {};
  const log = [...p.log.values()], X = buildXR().raw, out = {};
  // career timeline by issue
  const wk = [...WEEKS].reverse().map(w => { const ls = log.filter(l => w.WM.some(m => m.id === l.mm.id)); return { w, r: ls.reduce((a, l) => a + l.bat.reduce((s, b) => s + b.r, 0), 0), wk: ls.reduce((a, l) => a + l.bowl.reduce((s, b) => s + b.w, 0), 0), n: ls.length }; });
  const mxr = Math.max(30, ...wk.map(x => x.r)), mxw = Math.max(3, ...wk.map(x => x.wk)), CW = 640, CH = 170, bw = (CW - 40) / wk.length;
  const ms = []; [...WEEKS].reverse().forEach(w => milestonesIn(w).forEach(s => { const [name, what] = s.split(": "); if (name === (p.full_name || p.name)) ms.push({ w, what }); }));
  const tl = `<h2 class="sec-t">Career timeline</h2><div class="fc-wrap"><svg class="fc" viewBox="0 0 ${CW} ${CH}" role="img" aria-label="Runs and wickets each issue">
    ${wk.map((x, i) => { const cx = 20 + i * bw + bw / 2, h = x.r / mxr * 90, hw = x.wk / mxw * 40;
      return `<g><title>Issue ${x.w.issue}: ${x.n ? `${x.r} runs, ${x.wk} wickets` : "did not play"}</title>
      <rect x="${(cx - bw * 0.32).toFixed(1)}" y="${(110 - h).toFixed(1)}" width="${(bw * 0.3).toFixed(1)}" height="${h.toFixed(1)}" class="fc-bar ${p.tm.key}"/>
      <rect x="${(cx + 0.02 * bw).toFixed(1)}" y="${(110 - hw).toFixed(1)}" width="${(bw * 0.3).toFixed(1)}" height="${hw.toFixed(1)}" class="fc-w"/>
      <text x="${cx.toFixed(1)}" y="128" class="fc-m">${x.w.issue}</text>${x.n ? "" : `<text x="${cx.toFixed(1)}" y="104" class="fc-m">–</text>`}</g>`; }).join("")}
    <line x1="20" x2="${CW - 20}" y1="110" y2="110" class="fc-base"/></svg>
    <p class="fc-key"><span><i class="fc-k-bar ${p.tm.key}"></i>Runs</span><span><i class="fc-k-w" style="border-radius:0"></i>Wickets</span><span>by issue</span></p></div>
    ${ms.length ? `<ul class="tl-ms">${ms.map(x => `<li><b>${esc(x.what)}</b> <span>Issue ${x.w.issue}</span></li>`).join("")}</ul>` : ""}`;
  out.overview = dnaRadar(p) + ratingTrend(p) + tl;
  out.points = playerRace(p);
  out.overviewEnd = careerTables(p);
  // best and worst
  const inns = log.flatMap(l => l.bat.map(b => ({ l, b }))), spells = log.flatMap(l => l.bowl.map(b => ({ l, b })));
  const topI = [...inns].sort((a, b) => b.b.r - a.b.r || a.b.b - b.b.b).slice(0, 5), topS = [...spells].filter(x => x.b.w).sort((a, b) => b.b.w - a.b.w || a.b.r - b.b.r).slice(0, 5);
  const worst = [...log].filter(l => l.bat.length || l.bowl.length).sort((a, b) => mPts(a) - mPts(b) || b.bowl.reduce((s, x) => s + x.r, 0) - a.bowl.reduce((s, x) => s + x.r, 0)).slice(0, 3);
  const lst = (rows) => `<ol class="xr-list">${rows.join("")}</ol>`, li2 = (i, big, small) => `<li><span class="xr-n">${i + 1}</span><b class="xr-big" style="text-align:left">${big}</b><span></span><small class="xr-d">${small}</small></li>`;
  out.matches = `<h2 class="sec-t">Best &amp; worst</h2><div class="xr-grid">
    <div class="xr-card"><h3 class="tbl-title">Top innings</h3>${lst(topI.map((x, i) => li2(i, `${x.b.r}${x.b.no ? "*" : ""} <small>(${x.b.b})</small>`, `${x.b.s} sixes · ${matchLink(x.l.mm)}`)))}</div>
    <div class="xr-card"><h3 class="tbl-title">Top spells</h3>${topS.length ? lst(topS.map((x, i) => li2(i, `${x.b.w}/${x.b.r}`, `${ovs(x.b.b)} overs · ${matchLink(x.l.mm)}`))) : `<p class="dnb">No wickets yet.</p>`}</div>
    <div class="xr-card"><h3 class="tbl-title">Quietest games</h3>${lst(worst.map((l, i) => li2(i, `${mPts(l)} pts`, `${l.bat.map(b => `${b.r}${b.no ? "*" : ""}`).join(" & ") || "dnb"} · ${l.bowl.map(b => `${b.w}/${b.r}`).join(" & ") || "dnb"} · ${matchLink(l.mm)}`)))}</div></div>`;
  // partnership partners
  const st = buildPartnerships().filter(s => s.ids.length > 1 && s.ids.includes(p.id)), pm = new Map();
  st.forEach(s => s.ids.filter(id => id !== p.id).forEach(o => { const e = pm.get(o) || { o, n: 0, r: 0, b: 0, best: 0 }; e.n++; e.r += s.runs; e.b += s.balls; e.best = Math.max(e.best, s.runs); pm.set(o, e); }));
  const partners = [...pm.values()].sort((a, b) => b.r - a.r);
  // batting position
  const pos = new Map(); log.forEach(l => l.mm.s.scorecards.forEach(sc => { if (sc.batting_team !== l.team) return; const i = battingOrder(sc).indexOf(p.id); const b = sc.batting.find(x => x.id === p.id); if (i < 0 || !b) return;
    const e = pos.get(i + 1) || { n: 0, r: 0, b: 0, o: 0 }; e.n++; e.r += b.runs; e.b += b.balls; if (b.out) e.o++; pos.set(i + 1, e); }));
  const nt = notables(p);
  out.bowling = nt.bowling;
  // against pace and against spin
  const ss = styleSplit(p), row = (k, x) => x.b ? `<tr><td class="nm">${STYLE[k]}</td><td>${x.b}</td><td class="hi">${x.r}</td><td>${r1(x.r / x.b * 100)}</td><td>${x.o}</td><td>${x.o ? r1(x.r / x.o) : "–"}</td><td>${x.o ? r1(x.b / x.o) : "–"}</td><td>${x.s}</td><td>${Math.round(x.dots / x.b * 100)}%</td></tr>` : "";
  const avgTxt = ss.fast.o && ss.spin.o ? ` Averages ${r1(ss.spin.r / ss.spin.o)} against spin and ${r1(ss.fast.r / ss.fast.o)} against pace.` : "";
  const ps = ss.fast.b && ss.spin.b ? (() => { const f = ss.fast.r / ss.fast.b * 100, sp = ss.spin.r / ss.spin.b * 100; return (Math.abs(f - sp) < 10 ? "Scores as freely against pace as spin." : `Prefers ${f > sp ? "pace" : "spin"}: strike rate ${r1(Math.max(f, sp))} against ${r1(Math.min(f, sp))}.`) + avgTxt; })() : "";
  const paceSpin = ss.fast.b + ss.spin.b ? `<h2 class="sec-t">Against pace and spin</h2>${ps ? `<p class="ts-verdict">${ps}</p>` : ""}<div class="tbl-wrap"><table class="data"><thead><tr><th>Bowling</th><th>Balls</th><th>Runs</th><th>SR</th><th>Out</th><th>Avg</th><th>Balls/out</th><th>6s</th><th>Dots</th></tr></thead><tbody>${row("fast", ss.fast)}${row("spin", ss.spin)}</tbody></table></div><p class="rank-note" style="margin-top:8px">Fast bowlers: ${[...P.values()].filter(q => q.bowl_style === "fast").map(q => esc(short(q.id))).join(", ")}. Spinners: ${[...P.values()].filter(q => q.bowl_style === "spin").map(q => esc(short(q.id))).join(", ")}.</p>` : "";
  out.batting = `${nt.batting}${paceSpin}<h2 class="sec-t">Batting partners</h2>${partners.length ? `<div class="tbl-wrap"><table class="data"><thead><tr><th>With</th><th>Stands</th><th>Runs</th><th>Avg stand</th><th>Run rate</th><th>Best</th></tr></thead><tbody>${partners.map(e => `<tr><td class="nm ${P.get(e.o)?.tm.key || ""}"><span class="chip"></span>${plink(e.o)}</td><td>${e.n}</td><td class="hi">${e.r}</td><td>${r1(e.r / e.n)}</td><td>${e.b ? r1(e.r / e.b * 6) : "–"}</td><td>${e.best}</td></tr>`).join("")}</tbody></table></div>` : `<p class="dnb">No partnerships yet.</p>`}
    <h2 class="sec-t">By batting position</h2><div class="tbl-wrap"><table class="data"><thead><tr><th>Position</th><th>Inns</th><th>Runs</th><th>Avg</th><th>SR</th></tr></thead><tbody>${[...pos].sort((a, b) => a[0] - b[0]).map(([k, e]) => `<tr><td class="nm">${k === 1 || k === 2 ? `Opener (${k})` : `No. ${k}`}</td><td>${e.n}</td><td class="hi">${e.r}</td><td>${e.o ? r1(e.r / e.o) : "–"}</td><td>${e.b ? r1(e.r / e.b * 100) : "–"}</td></tr>`).join("")}</tbody></table></div>
    <p class="rank-note" style="margin-top:8px">Position is the order he faced his first ball in each innings.</p>`;
  // teammates: win rate with each player on his side
  const tm = new Map(); log.forEach(l => { const won = !!(l.mm.win && l.mm.win.name === l.team); P.forEach(q => { if (q.id === p.id) return; const ql = q.log.get(l.mm.id); if (!ql || ql.team !== l.team) return;
    const e = tm.get(q.id) || { n: 0, w: 0 }; e.n++; if (won) e.w++; tm.set(q.id, e); }); });
  const mates = [...tm].filter(([, e]) => e.n >= 3).sort((a, b) => b[1].w / b[1].n - a[1].w / a[1].n || b[1].n - a[1].n);
  // for each team he has played for, and which suits him
  const ts = teamSplit(p), tk = Object.values(ts).sort((a, b) => b.m - a.m), tn = k => k === "t" ? "Tigers" : "Falcons";
  let verdict = "";
  if (tk.length > 1 && tk.every(x => x.m >= 2)) { const [a, b] = [...tk].sort((x, y) => y.per - x.per), gap = a.per - b.per;
    verdict = gap < 10 ? `Just as good for either side: ${Math.round(a.per)} and ${Math.round(b.per)} points a match.` : `Plays better for the ${tn(a.k)}: ${Math.round(a.per)} points a match against ${Math.round(b.per)} for the ${tn(b.k)}.`; }
  else if (tk.length > 1) { const few = tk.find(x => x.m < 2); verdict = `Only ${few.m} match for the ${tn(few.k)} so far (${Math.round(few.per)} points), against ${Math.round(tk.find(x => x !== few).per)} a match for the ${tn(tk.find(x => x !== few).k)}.`; }
  else if (tk.length === 1) verdict = `Has only played for the ${tn(tk[0].k)} so far. If he switches, this table will compare the two.`;
  const teamTbl = `<h2 class="sec-t">For each team</h2><p class="ts-verdict">${verdict}</p><div class="tbl-wrap"><table class="data"><thead><tr><th>Team</th><th>M</th><th>Won</th><th>Runs</th><th>Avg</th><th>SR</th><th>6s</th><th>Wkts</th><th>Econ</th><th>Ct</th><th>Pts/match</th></tr></thead><tbody>${tk.map(x => `<tr><td class="nm ${x.k}"><span class="chip"></span>${tn(x.k)}</td><td>${x.m}</td><td>${x.won} <small class="label">${Math.round(x.won / x.m * 100)}%</small></td><td>${x.r}</td><td>${x.o ? r1(x.r / x.o) : "–"}</td><td>${x.b ? r1(x.r / x.b * 100) : "–"}</td><td>${x.s}</td><td>${x.w}</td><td>${x.bb ? r1(x.rc / x.bb * 6) : "–"}</td><td>${x.c}</td><td class="hi">${Math.round(x.per)}</td></tr>`).join("")}</tbody></table></div>`;
  out.splits = teamTbl + `<h2 class="sec-t">Best combinations</h2>${mates.length ? `<div class="tbl-wrap"><table class="data"><thead><tr><th>Alongside</th><th>Matches</th><th>Won</th><th>Win %</th></tr></thead><tbody>${mates.map(([id, e]) => `<tr><td class="nm ${P.get(id)?.tm.key || ""}"><span class="chip"></span>${plink(id)}</td><td>${e.n}</td><td>${e.w}</td><td class="hi">${Math.round(e.w / e.n * 100)}%</td></tr>`).join("")}</tbody></table></div><p class="rank-note" style="margin-top:8px">Matches on the same side, three or more together.</p>` : `<p class="dnb">Not enough matches together yet.</p>`}`;
  return out;
}

/* ---------------- unique awards for the trophy cabinet ---------------- */
function addUniqueAwards() {
  if (typeof AWARDS === "undefined" || !AWARDS.length || AWARDS.some(a => a.unique)) return;
  const ps = [...P.values()].filter(p => p.matches), X = buildXR().raw;
  const rank = (score, ok = () => true) => ps.filter(ok).sort((a, b) => score(b) - score(a));
  const stand = new Map(); buildPartnerships().filter(s => s.ids.length > 1).forEach(s => s.ids.forEach(id => stand.set(id, (stand.get(id) || 0) + s.runs)));
  const bigOver = new Map(); X.overBat.forEach(x => bigOver.set(x.id, Math.max(bigOver.get(x.id) || 0, x.r)));
  const finish = p => [...p.log.values()].filter(l => { const sc = l.mm.s.scorecards.at(-1); return l.mm.win && l.mm.win.name === l.team && sc.batting_team === l.team && sc.batting.some(x => x.id === p.id && !x.out); }).length;
  const s30 = p => p.bat.inns ? [...p.log.values()].reduce((a, l) => a + l.bat.filter(b => b.r >= 30).length, 0) / p.bat.inns * 100 : 0;
  const pp = p => scoutData(p).bat.ph[0], death = p => scoutData(p).bowl.ph[2];
  const n = (k, o) => ({ unique: true, k, ...o });
  AWARDS.push(
    ...(ps.some(p => p.keeper) ? [n("Golden Gloves", { note: "wicket-keepers", only: p => p.keeper, list: rank(p => p.fld.c + p.fld.ro, p => p.keeper), n: p => p.fld.c + p.fld.ro, v: p => p.fld.c + p.fld.ro, u: "dismissals behind the stumps", unit: "dismissals" })] : []),
    n("Clutch King", { note: "2+ close matches", need: p => `${clutchOf(p).n} of 2 close matches played`, ok: p => clutchOf(p).n >= 2, list: rank(p => clutchOf(p).per, p => clutchOf(p).n >= 2), n: p => clutchOf(p).per, v: p => Math.round(clutchOf(p).per), u: "points a close match", unit: "points" }),
    n("The Finisher", { list: rank(p => finish(p) * 1000 + p.bat.no, p => finish(p) > 0), n: finish, v: finish, u: "not out in winning chases", u1: "not out in a winning chase", unit: "finishes" }),
    n("Powerplay Punisher", { note: "30+ balls in overs 1–2", need: p => `${pp(p).b} of 30 balls faced in overs 1–2`, ok: p => pp(p).b >= 30, list: rank(p => pp(p).r / pp(p).b, p => pp(p).b >= 30), n: p => pp(p).r / pp(p).b * 100, dec: 1, v: p => Math.round(pp(p).r / pp(p).b * 100), u: "strike rate in overs 1–2", unit: "points" }),
    n("Death-over Specialist", { note: "4+ overs from over 6", need: p => `${ovs(death(p).b)} of 4 overs bowled from over 6`, ok: p => death(p).b >= 24, list: rank(p => -death(p).r / death(p).b, p => death(p).b >= 24), n: p => death(p).r / death(p).b * 6, low: 1, dec: 1, v: p => r1(death(p).r / death(p).b * 6), u: "runs an over from over 6", unit: "runs an over" }),
    n("The Wall", { note: "8+ innings", need: p => `${p.bat.inns} of 8 innings`, ok: p => p.bat.inns >= 8, list: rank(p => p.bat.b / Math.max(1, p.bat.inns - p.bat.no), p => p.bat.inns >= 8), n: p => p.bat.b / Math.max(1, p.bat.inns - p.bat.no), dec: 1, v: p => r1(p.bat.b / Math.max(1, p.bat.inns - p.bat.no)), u: "balls faced per dismissal", unit: "balls" }),
    n("Mr Consistent", { note: "8+ innings", need: p => `${p.bat.inns} of 8 innings`, ok: p => p.bat.inns >= 8, list: rank(s30, p => p.bat.inns >= 8), n: s30, dec: 1, v: p => Math.round(s30(p)) + "%", u: "of innings 30 or more", unit: "points" }),
    n("Dot-ball Machine", { note: "10+ overs", need: p => `${ovs(p.bowl.b)} of 10 overs`, ok: p => p.bowl.b >= 60, list: rank(p => p.bowl.dots / p.bowl.b, p => p.bowl.b >= 60), n: p => p.bowl.dots / p.bowl.b * 100, dec: 1, v: p => Math.round(p.bowl.dots / p.bowl.b * 100) + "%", u: "dot balls bowled", unit: "points" }),
    n("Comeback Kid", { list: rank(p => scoutData(p).bowl.after4 * 100 + p.bowl.w, p => scoutData(p).bowl.after4 > 0), n: p => scoutData(p).bowl.after4, v: p => scoutData(p).bowl.after4, u: "wickets the ball after a boundary", u1: "wicket the ball after a boundary", unit: "wickets" }),
    n("Partnership King", { list: rank(p => stand.get(p.id) || 0, p => stand.get(p.id) > 0), n: p => stand.get(p.id) || 0, v: p => (stand.get(p.id) || 0).toLocaleString(), u: "runs in partnerships", unit: "runs" }),
    n("Over Destroyer", { list: rank(p => bigOver.get(p.id) || 0, p => bigOver.get(p.id) > 0), n: p => bigOver.get(p.id) || 0, v: p => bigOver.get(p.id) || 0, u: "runs in a single over", unit: "runs" }),
    n("Most Valuable per Ball", { note: "60+ balls", need: p => `${oppOf(p).involved} of 60 balls faced or bowled`, ok: p => oppOf(p).involved >= 60, list: rank(p => oppOf(p).value, p => oppOf(p).involved >= 60), n: p => oppOf(p).value, dec: 1, v: p => r1(oppOf(p).value), u: "points per 10 balls", unit: "points" }),
    n("Run-out King", { list: rank(p => p.fld.ro * 100 + p.fld.c, p => p.fld.ro > 0), n: p => p.fld.ro, v: p => p.fld.ro, u: "run outs", u1: "run out", unit: "run outs" }),
    n("Iron Man", { list: rank(p => p.matches * 10000 + p.bat.b + p.bowl.b), n: p => p.matches, v: p => p.matches, u: "matches played", unit: "matches" }),
    n("The Survivor", { list: rank(p => p.drp.lives * 1000 + p.drp.livesR, p => p.drp.lives > 0), n: p => p.drp.lives, v: p => p.drp.lives, u: "lives when dropped", u1: "life when dropped", unit: "lives" }),
  );
}

/* ---------------- scorecard extras: match report, run worm, chase odds ---------------- */
let CHASE = null;
function chaseRows() {
  if (CHASE) return CHASE;
  CHASE = [];
  M.forEach(mm => { if (!mm.win) return; const sc = mm.s.scorecards.at(-1); if (!sc?.target) return; const maxB = (mm.m.overs || 0) * 6, won = mm.win.name === sc.batting_team;
    (sc.commentary || []).filter(c => c.type === "over").forEach(c => { const m = String(c.score).match(/(\d+)\/(\d+)\s*$/); if (!m) return;
      const need = sc.target - +m[1], left = maxB - c.over_no * 6; if (need <= 0 || left <= 0) return; CHASE.push({ need, left, rr: need / left * 6, wk: +m[2], maxB, won, mm }); }); });
  return CHASE;
}
const RRB = [[0, 10, "under 10"], [10, 14, "10–14"], [14, 18, "14–18"], [18, 24, "18–24"], [24, 1e9, "24+"]], LB = [[25, 1e9, "25+ balls left"], [13, 24, "13–24 left"], [1, 12, "1–12 left"]];
function oddsAt(need, left) {
  const rr = need / left * 6, a = RRB.find(b => rr >= b[0] && rr < b[1]), b = LB.find(x => left >= x[0] && left <= x[1]);
  const set = chaseRows().filter(x => x.rr >= a[0] && x.rr < a[1] && x.left >= b[0] && x.left <= b[1]);
  return { n: set.length, w: set.filter(x => x.won).length };
}
/* ---------------- win probability: a chase model fitted to this season, and par scores for earlier innings ---------------- */
let WPM = null;
function wpModel() {
  if (WPM) return WPM;
  const runs = M.reduce((a, m) => a + m.inns.reduce((x, i) => x + i.runs, 0), 0), bls = M.reduce((a, m) => a + m.inns.reduce((x, i) => x + i.b, 0), 0), LRR = bls ? runs / bls * 6 : 12;
  // features: how far the asking rate is above the league rate, share of the innings left, wickets lost
  const fx = (need, left, wk, maxB) => { const rr = need / Math.max(1, left) * 6; return [1, Math.max(-1, Math.min(3, (rr - LRR) / LRR)), left / Math.max(6, maxB), Math.min(1, wk / 4)]; };
  const rows = chaseRows().map(x => ({ f: fx(x.need, x.left, x.wk || 0, x.maxB || 60), y: x.won ? 1 : 0 }));
  let w = [0, -2, 0.5, -1]; const sig = z => 1 / (1 + Math.exp(-z));
  // logistic regression by gradient descent, lightly regularised so a small season doesn't overfit
  for (let it = 0; it < 3000 && rows.length > 10; it++) { const g = [0, 0, 0, 0];
    rows.forEach(r => { const p = sig(r.f.reduce((a, v, i) => a + v * w[i], 0)); r.f.forEach((v, i) => g[i] += (p - r.y) * v); });
    w = w.map((v, i) => v - 0.05 * (g[i] / rows.length + (i ? 0.02 * v : 0))); }
  // par: average completed score by format and innings number
  const par = {}; M.forEach(m => m.s.scorecards.forEach(sc => { const k = m.fmt + "|" + sc.innings_no; (par[k] = par[k] || []).push(sc.runs); }));
  Object.keys(par).forEach(k => par[k] = par[k].reduce((a, b) => a + b, 0) / par[k].length);
  WPM = { LRR, chase: (need, left, wk, maxB) => need <= 0 ? 1 : left <= 0 ? 0 : sig(fx(need, left, wk, maxB).reduce((a, v, i) => a + v * w[i], 0)), par, w };
  return WPM;
}
// P(the side batting first wins) at the end of every over of every innings
function winProb(mm) {
  const W = wpModel(), maxB = (mm.m.overs || 1) * 6, scs = mm.s.scorecards; if (!scs.length) return [];
  const first = scs[0].batting_team, nInn = mm.fmt === "Test" ? 4 : 2, lastTeam = nInn === 4 ? scs[1]?.batting_team || (first === mm.m.team_a.name ? mm.m.team_b.name : mm.m.team_a.name) : (first === mm.m.team_a.name ? mm.m.team_b.name : mm.m.team_a.name);
  const parOf = n => W.par[mm.fmt + "|" + n] || W.LRR * maxB / 6;
  const pts = [];
  // state: runs so far in each innings; unplayed innings at par, the current one projected
  const est = (i, runs, ballsUsed, wk) => { // trust the current run rate more as the innings goes on
    const left = maxB - ballsUsed, f = Math.min(1, ballsUsed / maxB), rate = ballsUsed ? (runs / ballsUsed * 6) * f + W.LRR * (1 - f) : W.LRR; return runs + Math.max(0, left) * rate / 6 * Math.max(0.4, 1 - 0.1 * wk); };
  const probAt = (i, runs, ballsUsed, wk) => {
    const tot = { [first]: 0, [lastTeam]: 0 };
    for (let j = 0; j < nInn; j++) { const sc = scs[j], who = sc ? sc.batting_team : (j % 2 === 0 ? first : lastTeam);
      tot[who] = (tot[who] || 0) + (j < i ? sc.runs : j === i ? (j === nInn - 1 ? runs : est(j, runs, ballsUsed, wk)) : parOf(j + 1)); }
    if (i === nInn - 1) { // the final chase: the fitted model
      const target = tot[first] - (tot[lastTeam] - runs) + 1, pc = W.chase(target - runs, maxB - ballsUsed, wk, maxB);
      return lastTeam === first ? pc : 1 - pc; }
    // earlier innings: the target the last side will face (its own final innings counted at par), chased from ball one
    const pc = W.chase(Math.max(1, Math.round(tot[first] - tot[lastTeam] + parOf(nInn) + 1)), maxB, 0, maxB);
    return 1 - pc;
  };
  pts.push({ i: 0, o: 0, p: probAt(0, 0, 0, 0), label: "Start" });
  scs.forEach((sc, i) => { (sc.commentary || []).filter(c => c.type === "over").sort((a, b) => a.over_no - b.over_no).forEach(c => {
      const m = String(c.score).match(/(\d+)\/(\d+)\s*$/); if (!m) return; pts.push({ i, o: c.over_no, p: probAt(i, +m[1], c.over_no * 6, +m[2]), label: `${team(sc.batting_team).short} ${m[1]}/${m[2]} after ${c.over_no}`, sc }); });
    if (i < scs.length - 1 || !mm.win) pts.push({ i, o: Math.ceil(balls(sc.overs) / 6), p: probAt(Math.min(i + 1, nInn - 1), i + 1 <= nInn - 1 ? 0 : sc.runs, 0, 0), label: `End of ${team(sc.batting_team).short} innings, ${sc.runs}/${sc.wickets}`, end: 1, sc }); });
  if (mm.win) pts.push({ i: scs.length - 1, o: Math.ceil(balls(scs.at(-1).overs) / 6), p: mm.win.name === first ? 1 : 0, label: `${mm.win.short} won`, end: 1 });
  return pts.map(x => ({ ...x, p: Math.max(0.01, Math.min(0.99, x.p)) })).map((x, k, a) => k === a.length - 1 && mm.win ? { ...x, p: mm.win.name === first ? 1 : 0 } : x);
}
function wpChart(mm) {
  const pts = winProb(mm); if (pts.length < 3) return "";
  const first = mm.s.scorecards[0].batting_team, other = first === mm.m.team_a.name ? mm.m.team_b.name : mm.m.team_a.name, kf = team(first).key, ko = team(other).key;
  const W = 640, H = 220, L = 40, R = 14, T = 14, B = 30, n = pts.length - 1, xs = k => L + k / n * (W - L - R), ys = p => T + (1 - p) * (H - T - B);
  const line = pts.map((q, k) => `${k ? "L" : "M"}${xs(k).toFixed(1)} ${ys(q.p).toFixed(1)}`).join(" ");
  const area = `${line} L${xs(n)} ${ys(0.5)} L${xs(0)} ${ys(0.5)} Z`;
  // innings breaks and the three biggest swings
  const breaks = pts.map((q, k) => q.end && k < n ? k : null).filter(k => k !== null);
  const swings = pts.slice(1).map((q, k) => ({ k: k + 1, d: q.p - pts[k].p, q })).filter(s => !s.q.end && Math.abs(s.d) >= 0.12).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 3);
  const pct = p => Math.round(p * 100) + "%";
  return `<div class="fc-wrap wp-wrap"><svg class="fc wp" viewBox="0 0 ${W} ${H}" role="img" aria-label="Win probability after every over">
    <defs><clipPath id="wpTop${mm.id}"><rect x="0" y="0" width="${W}" height="${ys(0.5)}"/></clipPath><clipPath id="wpBot${mm.id}"><rect x="0" y="${ys(0.5)}" width="${W}" height="${H}"/></clipPath></defs>
    ${[1, .75, .5, .25, 0].map(g => `<line class="ch-grid" x1="${L}" x2="${W - R}" y1="${ys(g)}" y2="${ys(g)}"/><text class="ch-ax" x="${L - 6}" y="${ys(g) + 4}" text-anchor="end">${Math.round((g >= .5 ? g : 1 - g) * 100)}%</text>`).join("")}
    <path d="${area}" class="wp-a ${kf}" clip-path="url(#wpTop${mm.id})"/><path d="${area}" class="wp-a ${ko}" clip-path="url(#wpBot${mm.id})"/>
    ${breaks.map(k => `<line class="wp-brk" x1="${xs(k)}" x2="${xs(k)}" y1="${T}" y2="${H - B}"/>`).join("")}
    <path d="${line}" class="wp-l"/>
    ${pts.map((q, k) => `<circle class="wp-pt" cx="${xs(k).toFixed(1)}" cy="${ys(q.p).toFixed(1)}" r="3.5"><title>${esc(q.label)}: ${esc(team(first).short)} ${pct(q.p)}, ${esc(team(other).short)} ${pct(1 - q.p)}</title></circle>`).join("")}
    ${swings.map(s => `<g class="wp-sw"><circle cx="${xs(s.k).toFixed(1)}" cy="${ys(s.q.p).toFixed(1)}" r="7"/><text x="${xs(s.k).toFixed(1)}" y="${(ys(s.q.p) + (s.q.p > .5 ? 20 : -12)).toFixed(1)}" text-anchor="middle">${s.d > 0 ? "+" : "−"}${Math.round(Math.abs(s.d) * 100)}</text></g>`).join("")}
    <text class="wp-t ${kf}" x="${L + 6}" y="${T + 14}">${esc(team(first).short)} winning ↑</text><text class="wp-t ${ko}" x="${L + 6}" y="${H - B - 6}">${esc(team(other).short)} winning ↓</text>
  </svg>
  ${swings.length ? `<ul class="wp-swings">${swings.map(s => `<li><b>${s.d > 0 ? "+" : "−"}${Math.round(Math.abs(s.d) * 100)}%</b> ${esc(s.q.label)}: ${esc((s.d > 0 ? team(first) : team(other)).short)} up to ${pct(s.d > 0 ? s.q.p : 1 - s.q.p)}</li>`).join("")}</ul>` : ""}
  <p class="rank-note">Chance of winning after every over. In the final innings it comes from every chase this season: runs needed against the league rate (${r1(wpModel().LRR)} an over), balls left and wickets lost. Before that, each side's score is projected and unplayed innings count at the average score for that innings in a ${esc(mm.fmt)}. Numbers on the line are the biggest swings, in percentage points; dashed lines mark innings breaks. Hover any point for the score.</p></div>`;
}
/* ---------------- Manhattan: runs in every over, wickets on top ---------------- */
function manhattan(mm) {
  const inns = mm.s.scorecards.map(sc => ({ sc, k: team(sc.batting_team).key, ov: (sc.commentary || []).filter(c => c.type === "over").sort((a, b) => a.over_no - b.over_no).map(c => ({ o: c.over_no, r: parseInt(c.text) || 0, w: +((String(c.text).match(/(\d+) wicket/) || [])[1] || 0), bw: String(c.bowler).replace(/\s+\d+(\.\d+)?-\d+-\d+$/, "") })) })).filter(i => i.ov.length);
  if (!inns.length) return "";
  const mo = Math.max(mm.m.overs || 1, ...inns.map(i => i.ov.length)), mr = Math.max(12, ...inns.flatMap(i => i.ov.map(o => o.r)));
  const W = 300, H = 150, L = 26, R = 6, T = 16, B = 22, bw = (W - L - R) / mo, ys = r => T + (H - T - B) * (1 - r / mr);
  return `<div class="mh-grid">${inns.map(i => `<figure class="mh"><figcaption><b class="${i.k}">${esc(team(i.sc.batting_team).short)}</b> ${esc(i.sc.label)} · ${i.sc.runs}/${i.sc.wickets} (${esc(i.sc.overs)})</figcaption>
    <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Runs per over">
      ${[0, .5, 1].map(g => `<line class="ch-grid" x1="${L}" x2="${W - R}" y1="${ys(mr * g)}" y2="${ys(mr * g)}"/><text class="ch-ax" x="${L - 4}" y="${ys(mr * g) + 3}" text-anchor="end">${Math.round(mr * g)}</text>`).join("")}
      ${i.ov.map(o => { const x = L + (o.o - 1) * bw + bw * 0.12, y = ys(o.r); return `<g><title>Over ${o.o}: ${o.r} runs${o.w ? `, ${o.w} wicket${o.w > 1 ? "s" : ""}` : ""} · ${esc(o.bw)}</title><rect class="mh-b ${i.k}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw * 0.76).toFixed(1)}" height="${(H - B - y).toFixed(1)}"/>${Array.from({ length: o.w }, (_, j) => `<circle class="mh-w" cx="${(x + bw * 0.38).toFixed(1)}" cy="${(y - 6 - j * 9).toFixed(1)}" r="3.6"/>`).join("")}<text class="ch-ax" x="${(x + bw * 0.38).toFixed(1)}" y="${H - 8}" text-anchor="middle">${o.o}</text></g>`; }).join("")}
    </svg></figure>`).join("")}</div><p class="fc-key"><span>Runs in each over · <i class="mh-key"></i> a wicket · hover a bar for the bowler</span></p>`;
}
function worm(mm) {
  const inns = mm.s.scorecards.map(sc => ({ sc, k: team(sc.batting_team).key, pts: [[0, 0], ...(sc.commentary || []).filter(c => c.type === "over").map(c => { const m = String(c.score).match(/(\d+)\/(\d+)\s*$/); return m ? [c.over_no, +m[1]] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0])] }));
  if (!inns.some(i => i.pts.length > 1)) return "";
  const mo = Math.max(mm.m.overs || 1, ...inns.map(i => i.pts.at(-1)[0])), mr = Math.max(20, ...inns.map(i => Math.max(i.sc.runs, i.pts.at(-1)[1])));
  const W = 640, H = 220, L = 36, R = 16, T = 12, B = 28, xs = o => L + o / mo * (W - L - R), ys = r => T + (H - T - B) * (1 - r / mr);
  const seen = {};
  return `<div class="fc-wrap"><svg class="fc" viewBox="0 0 ${W} ${H}" role="img" aria-label="Runs over by over in each innings">
    ${[0, .5, 1].map(g => `<line class="ch-grid" x1="${L}" x2="${W - R}" y1="${ys(mr * g)}" y2="${ys(mr * g)}"/><text class="ch-ax" x="${L - 6}" y="${ys(mr * g) + 4}" text-anchor="end">${Math.round(mr * g)}</text>`).join("")}
    ${Array.from({ length: mo + 1 }, (_, o) => `<text class="ch-ax" x="${xs(o)}" y="${H - 8}" text-anchor="middle">${o}</text>`).join("")}
    ${inns.map(i => { const second = seen[i.k]; seen[i.k] = 1; return `<polyline fill="none" stroke="var(--${i.k === "t" ? "tiger" : "falcon"})" stroke-width="3"${second ? ` stroke-dasharray="7 5"` : ""} points="${i.pts.map(([o, r]) => `${xs(o).toFixed(1)},${ys(r).toFixed(1)}`).join(" ")}"/>`; }).join("")}
  </svg><p class="fc-key">${inns.map((i, j) => `<span><i style="background:var(--${i.k === "t" ? "tiger" : "falcon"})${j >= 2 ? ";opacity:.6" : ""}"></i>${esc(team(i.sc.batting_team).short)} ${esc(i.sc.label)} · ${i.sc.runs}/${i.sc.wickets}</span>`).join("")}<span>Runs by over</span></p></div>`;
}
function matchExtras(mm) {
  const perf = mm.perf || [], X = buildXR().raw, nm = id => esc(short(id));
  const side = n => perf.filter(e => e.tm === n), topBat = l => [...l].sort((a, b) => b.r - a.r)[0], topBowl = l => [...l].filter(e => e.w).sort((a, b) => b.w - a.w || a.rc - b.rc)[0];
  const lines = [];
  [mm.m.team_a.name, mm.m.team_b.name].forEach(n => { const b = topBat(side(n)), w = topBowl(side(n));
    if (b || w) lines.push(`For the ${esc(team(n).short)}, ${b ? `${nm(b.id)} made ${b.r}${b.b ? ` off ${b.b}` : ""}` : ""}${b && w ? " and " : ""}${w ? `${b && b.id === w.id ? "" : nm(w.id) + " "}took ${w.w}/${w.rc}` : ""}.`); });
  const ob = X.overBat.filter(x => x.mm === mm).sort((a, b) => b.r - a.r)[0];
  if (ob && ob.r >= 18) lines.push(`The over of the match: ${nm(ob.id)} took ${ob.r} off over ${ob.ov}${ob.bw ? ` from ${nm(ob.bw)}` : ""}.`);
  const dr = DROPS.filter(d => d.mm === mm); if (dr.length) { const c = [...dr].sort((a, b) => b.r - a.r)[0]; lines.push(`${dr.length} catch${dr.length > 1 ? "es" : ""} went down${c.r >= 10 ? `; the costliest let ${nm(c.bt)} add ${c.r} more` : ""}.`); }
  const last = mm.s.scorecards.at(-1);
  if (last?.target && mm.win) { const won = mm.win.name === last.batting_team, maxB = (mm.m.overs || 0) * 6, used = balls(last.overs);
    lines.push(won ? `Chasing ${last.target}, the ${esc(team(last.batting_team).short)} got there with ${Math.max(0, maxB - used)} ball${maxB - used === 1 ? "" : "s"} to spare.` : `Chasing ${last.target}, the ${esc(team(last.batting_team).short)} fell ${last.target - 1 - last.runs} short.`); }
  if (mm.poms?.length) lines.push(`${mm.poms.length > 1 ? "Joint players" : "Player"} of the match: ${mm.poms.map(x => nm(x.id)).join(" and ")}.`);
  // chase odds after each over
  let odds = "";
  if (last?.target) { const maxB = (mm.m.overs || 0) * 6;
    const rows = (last.commentary || []).filter(c => c.type === "over").map(c => { const m = String(c.score).match(/(\d+)\/(\d+)\s*$/); if (!m) return null; const need = last.target - +m[1], left = maxB - c.over_no * 6; if (need <= 0 || left <= 0) return null; return { o: c.over_no, need, left, ...oddsAt(need, left) }; }).filter(Boolean).sort((a, b) => a.o - b.o);
    if (rows.length) odds = `<h3 class="tbl-title" style="margin-top:22px">Chase odds</h3><div class="tbl-wrap"><table class="data"><thead><tr><th>After over</th><th>Needed</th><th>Req. rate</th><th>Teams in this spot won</th></tr></thead><tbody>${rows.map(r => `<tr><td>${r.o}</td><td>${r.need} off ${r.left}</td><td>${r1(r.need / r.left * 6)}</td><td class="hi">${r.n ? `${Math.round(r.w / r.n * 100)}% <small class="label">(${r.w} of ${r.n})</small>` : "–"}</td></tr>`).join("")}</tbody></table></div>`; }
  // the scorers' awards from Scorenama (players named as on the scoresheet; the page shows full names)
  const aw = mm.m.awards || [], icon = { "Player of the match": "★", "Best batter": "🏏", "Best bowler": "●", "Best fielder": "✋" };
  const awards = aw.length ? `<div class="sn-aw">${aw.map(a => { const id = byName.get(a.player); return `<div class="sn-a"><span class="sn-i">${icon[a.title] || "★"}</span><small>${esc(a.title)}</small><b>${id ? plink(id) : esc(a.player)}</b><em>${esc(a.reason)}</em></div>`; }).join("")}</div><p class="rank-note">Awards as picked by Scorenama for this match. The site's own Man of the Match uses its points system, so the two can differ.</p>` : "";
  return `<section class="mx"><h2 class="sec-t">Match report</h2>${awards}<div class="mx-grid"><div class="mx-rep">${lines.map(l => `<p>${l}</p>`).join("")}</div><div>${worm(mm)}</div></div>
    <h2 class="sec-t">Win probability</h2>${wpChart(mm)}
    <h2 class="sec-t">Runs per over</h2>${manhattan(mm)}${odds}</section>`;
}

/* ---------------- Stats page: matchup heatmap, pressure, chase odds ---------------- */
function pressureData() {
  const up = new Map([...P.values()].map(q => [(q.src || q.name).toUpperCase(), q.id])), bat = new Map(), bowl = new Map();
  const e = (m, id) => { if (!m.has(id)) m.set(id, { id, n: 0, r: 0, o: 0 }); return m.get(id); };
  M.forEach(mm => mm.s.scorecards.forEach(sc => { const dots = new Map(), hit = new Map();
    (sc.commentary || []).filter(c => c.type === "ball").reverse().forEach(c => { const t = String(c.text).match(/^(.+?) TO (.+?), (.*)$/); if (!t) return;
      const bw = up.get(t[1]), bt = up.get(t[2]), k = c.badge.kind, mk = String(c.badge.mark); if (k === "wide" || /^WIDE/.test(t[3])) return;
      const r = k === "six" ? 6 : k === "four" ? 4 : /^\d+$/.test(mk) ? +mk : 0, out = k === "wicket" && !/RUN OUT/.test(t[3]);
      if (bt && (dots.get(bt) || 0) >= 2) { const x = e(bat, bt); x.n++; x.r += r; if (out) x.o++; }
      if (bw && hit.get(bw)) { const x = e(bowl, bw); x.n++; x.r += r; if (out) x.o++; }
      if (bt) dots.set(bt, r === 0 && !out ? (dots.get(bt) || 0) + 1 : 0);
      if (bw) hit.set(bw, k === "six" || k === "four"); }); }));
  return { bat: [...bat.values()].filter(x => x.n >= 10), bowl: [...bowl.values()].filter(x => x.n >= 10) };
}
function renderMatchups() {
  const el = $("#matchupsBody"); if (!el || !M?.length) return;
  const bats = [...P.values()].filter(p => p.bat.b >= 30).sort((a, b) => b.bat.r - a.bat.r), bowls = [...P.values()].filter(p => p.bowl.b >= 36).sort((a, b) => b.bowl.w - a.bowl.w);
  const tot = [...P.values()].reduce((a, p) => ({ r: a.r + p.bat.r, b: a.b + p.bat.b }), { r: 0, b: 0 }), lsr = tot.r / tot.b * 100;
  const cell = (bt, bw) => { if (bt.id === bw.id) return `<td class="hm-x"></td>`; const x = H.get(bt.id + "|" + bw.id);
    if (!x || x.b < 6) return `<td class="hm-n" title="${esc(short(bt.id))} v ${esc(short(bw.id))}: ${x ? x.b : 0} balls">${x ? x.b + "b" : ""}</td>`;
    const sr = x.r / x.b * 100, t = Math.max(-1, Math.min(1, (sr / lsr - 1) / 0.6)), bg = t >= 0 ? `rgba(31,138,76,${(t * .6).toFixed(2)})` : `rgba(212,42,31,${(-t * .6).toFixed(2)})`;
    return `<td style="background:${bg}" title="${esc(short(bt.id))} v ${esc(short(bw.id))}: ${x.r} off ${x.b}, out ${x.outs}"><b>${Math.round(sr)}</b>${x.outs ? `<small>${"•".repeat(Math.min(x.outs, 5))}${x.outs > 5 ? "+" : ""}</small>` : ""}</td>`; };
  const pr = pressureData(), psr = x => x.n ? x.r / x.n * 100 : 0;
  const cr = chaseRows();
  // pace v spin across the club
  const sty = { fast: { b: 0, r: 0, w: 0, dots: 0, s: 0 }, spin: { b: 0, r: 0, w: 0, dots: 0, s: 0 } };
  P.forEach(q => { const t = sty[q.bowl_style]; if (!t) return; t.b += q.bowl.b; t.r += q.bowl.r; t.w += q.bowl.w; t.dots += q.bowl.dots; });
  H.forEach(x => { const t = sty[P.get(x.bowl)?.bowl_style]; if (t) t.s += x.s; });
  const bestV = k => [...P.values()].map(q => ({ q, x: styleSplit(q)[k] })).filter(o => o.x.b >= 30).sort((a, b) => b.x.r / b.x.b - a.x.r / a.x.b)[0];
  const pv = `<h3 class="xr-h">Pace v spin</h3><div class="tbl-wrap"><table class="data"><thead><tr><th>Bowling</th><th>Overs</th><th>Wkts</th><th>Econ</th><th>Avg</th><th>Balls/wkt</th><th>Dots</th><th>6s hit off</th><th>Best batter against</th></tr></thead><tbody>${["fast", "spin"].map(k => { const t = sty[k], bv = bestV(k); return `<tr><td class="nm">${STYLE[k]}</td><td>${ovs(t.b)}</td><td>${t.w}</td><td class="hi">${r1(t.r / t.b * 6)}</td><td>${t.w ? r1(t.r / t.w) : "–"}</td><td>${t.w ? r1(t.b / t.w) : "–"}</td><td>${Math.round(t.dots / t.b * 100)}%</td><td>${t.s}</td><td>${bv ? `${plink(bv.q.id, short(bv.q.id))} <small class="label">SR ${Math.round(bv.x.r / bv.x.b * 100)}</small>` : "–"}</td></tr>`; }).join("")}</tbody></table></div>`;
  const bestAvg = k => [...P.values()].map(q => ({ q, x: styleSplit(q)[k] })).filter(o => o.x.b >= 30 && o.x.o >= 2).sort((a, b) => b.x.r / b.x.o - a.x.r / a.x.o).slice(0, 5);
  const avgList = (k, t) => `<div class="xr-card"><h3 class="tbl-title">${t}</h3><ol class="xr-list">${bestAvg(k).map((o, i) => `<li><span class="xr-n">${i + 1}</span><a class="xr-who" href="${purl(o.q.id)}">${miniThumb(o.q)}<b>${esc(pname(o.q.id))}</b></a><b class="xr-big">${r1(o.x.r / o.x.o)}</b><small class="xr-d">${o.x.r} runs, out ${o.x.o} times · SR ${Math.round(o.x.r / o.x.b * 100)}</small></li>`).join("")}</ol></div>`;
  const avgs = `<div class="xr-grid" style="margin-top:22px">${avgList("fast", "Best average against pace")}${avgList("spin", "Best average against spin")}</div><p class="rank-note">Batting average against each bowling style: 30 balls and 2 dismissals or more.</p>`;
  el.innerHTML = `${pv}${avgs}
    <h3 class="xr-h">Every matchup</h3>
    <p class="rank-note">Batters across, bowlers down. The number is the batter's strike rate against that bowler; green means the batter wins the matchup, red the bowler (against a league ${Math.round(lsr)}). Dots are dismissals. Six balls or more.</p>
    <div class="tbl-wrap hm-wrap"><table class="hm"><thead><tr><th></th>${bats.map(p => `<th><a href="${purl(p.id)}">${esc(short(p.id))}</a></th>`).join("")}</tr></thead>
    <tbody>${bowls.map(bw => `<tr><th><a href="${purl(bw.id)}">${esc(short(bw.id))}</a></th>${bats.map(bt => cell(bt, bw)).join("")}</tr>`).join("")}</tbody></table></div>
    <h3 class="xr-h">Under pressure</h3>
    <div class="xr-grid">
      <div class="xr-card"><h3 class="tbl-title">After two dots in a row</h3><p class="rank-note">How batters respond on the next ball. Ten balls or more.</p>
        <div class="tbl-wrap"><table class="data"><thead><tr><th>Batter</th><th>Balls</th><th>SR</th><th>Usual SR</th><th>Out</th></tr></thead><tbody>${pr.bat.sort((a, b) => psr(b) - psr(a)).map(x => `<tr><td class="nm">${plink(x.id, short(x.id))}</td><td>${x.n}</td><td class="hi">${Math.round(psr(x))}</td><td>${Math.round(P.get(x.id).bat.sr)}</td><td>${x.o}</td></tr>`).join("")}</tbody></table></div></div>
      <div class="xr-card"><h3 class="tbl-title">After being hit for four or six</h3><p class="rank-note">How bowlers respond on the next ball. Ten balls or more.</p>
        <div class="tbl-wrap"><table class="data"><thead><tr><th>Bowler</th><th>Balls</th><th>Wkts</th><th>Wkt %</th><th>Runs/ball</th></tr></thead><tbody>${pr.bowl.sort((a, b) => b.o / b.n - a.o / a.n || a.r / a.n - b.r / b.n).map(x => `<tr><td class="nm">${plink(x.id, short(x.id))}</td><td>${x.n}</td><td>${x.o}</td><td class="hi">${Math.round(x.o / x.n * 100)}%</td><td>${r1(x.r / x.n)}</td></tr>`).join("")}</tbody></table></div></div>
    </div>
    <h3 class="xr-h">Chase odds</h3>
    <p class="rank-note">How often the chasing side won from each spot, taken at the end of every over of every finished chase (${cr.length} spots in ${new Set(cr.map(x => x.mm.id)).size} chases). Scorecards show the odds over by over.</p>
    <div class="tbl-wrap"><table class="data"><thead><tr><th>Required rate</th>${LB.map(b => `<th>${b[2]}</th>`).join("")}</tr></thead><tbody>${RRB.map(a => `<tr><td class="nm">${a[2]} an over</td>${LB.map(b => { const s = cr.filter(x => x.rr >= a[0] && x.rr < a[1] && x.left >= b[0] && x.left <= b[1]); return `<td>${s.length ? `<b>${Math.round(s.filter(x => x.won).length / s.length * 100)}%</b> <small class="label">${s.filter(x => x.won).length}/${s.length}</small>` : "–"}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}

/* ---------------- player DNA radar, form tags, comparison share card ---------------- */
function dnaRadar(p) {
  const ps = [...P.values()].filter(q => q.matches >= 5), s30 = q => q.bat.inns ? [...q.log.values()].reduce((a, l) => a + l.bat.filter(b => b.r >= 30).length, 0) / q.bat.inns : 0;
  const axes = [["Power", q => q.bat.b >= 30 ? q.bat.sr : null], ["Six hitting", q => q.bat.b >= 30 ? q.bat.s / q.bat.b : null], ["Consistency", q => q.bat.inns >= 6 ? s30(q) : null],
    ["Control", q => q.bowl.b >= 36 ? -q.bowl.econ : null], ["Wicket taking", q => q.bowl.b >= 36 && q.bowl.w ? -q.bowl.sr : null], ["Fielding", q => (q.fld.c + q.fld.ro) / q.matches], ["Impact", q => oppOf(q).value]];
  const pct = (f) => { const v = f(p); if (v === null) return null; const all = ps.map(f).filter(x => x !== null); if (all.length < 2) return 50; return Math.round(all.filter(x => x < v).length / (all.length - 1) * 100); };
  const vals = axes.map(([l, f]) => ({ l, v: pct(f) })), N = vals.length, C = 150, Rr = 110;
  const pt = (i, r) => { const a = -Math.PI / 2 + i / N * Math.PI * 2; return [C + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const poly = f => vals.map((x, i) => pt(i, Rr * f(x) / 100).map(n => n.toFixed(1)).join(",")).join(" ");
  return `<h2 class="sec-t">Player DNA</h2><div class="dna"><svg class="dna-svg" viewBox="0 0 300 300" role="img" aria-label="Percentile against the club on seven skills">
    ${[25, 50, 75, 100].map(g => `<polygon class="dna-g" points="${vals.map((_, i) => pt(i, Rr * g / 100).map(n => n.toFixed(1)).join(",")).join(" ")}"/>`).join("")}
    ${vals.map((_, i) => { const [x, y] = pt(i, Rr); return `<line class="dna-g" x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}"/>`; }).join("")}
    <polygon class="dna-club" points="${poly(() => 50)}"/><polygon class="dna-me ${p.tm.key}" points="${poly(x => x.v || 0)}"/>
    ${vals.map((x, i) => { const [lx, ly] = pt(i, Rr + 24); return `<text class="dna-l" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle">${x.l}</text>`; }).join("")}
  </svg><ul class="dna-list">${vals.map(x => `<li><span>${x.l}</span><b>${x.v === null ? "–" : x.v}</b><i style="width:${x.v || 0}%"></i></li>`).join("")}</ul></div>
  <p class="rank-note">Percentile against everyone with five matches or more: 100 is the best in the club, 50 (the dashed shape) is the middle. A dash means not enough balls yet.</p>`;
}
function formTag(p) {
  if (!p.matches) return "";
  const f = formData().find(x => x.p.id === p.id), tags = [];
  if (WEEK?.isMvp(p.id)) tags.push(["mvp", "Reigning MVP"]);
  if (f) tags.push(f.trend === "hot" ? ["hot", "On fire"] : f.trend === "cold" ? ["cold", "Searching for form"] : f.trend === "new" ? ["new", "New face"] : ["steady", "Steady form"]);
  return tags.map(([c, t]) => `<span class="pb ftag ${c}">${t}</span>`).join("");
}
async function compareShare(A, B) {
  const host = $("#cmpBody"); if (!host) return; host.querySelector(".cmp-share")?.remove(); if (!A || !B || A.id === B.id) return;
  const sc = [...host.querySelectorAll(".cmp-score b")].map(b => b.textContent), rows = [["Runs", p => p.bat.r], ["Average", p => r1(p.bat.avg)], ["Strike rate", p => Math.round(p.bat.sr)], ["Sixes", p => p.bat.s], ["Wickets", p => p.bowl.w], ["Economy", p => r1(p.bowl.econ)], ["Catches", p => p.fld.c], ["MVP awards", p => p.mvpN]];
  host.insertAdjacentHTML("beforeend", `<div class="cmp-share"><h3 class="tbl-title" style="margin-top:30px">Share this comparison</h3><div class="pick-actions"><button type="button" class="btn solid" id="hhCopy">Copy image</button><a class="btn" id="hhWa" target="_blank" rel="noopener">Send on WhatsApp ↗</a><button type="button" class="btn" id="hhDl" hidden>Download</button></div><p class="label" id="hhMsg"></p><img class="card-img" id="hhImg" alt="Head to head card"></div>`);
  const { c, x } = await canvasBase("Head to head");
  await drawPhoto(x, A, 60, 200, 300); await drawPhoto(x, B, 720, 200, 300);
  x.textAlign = "center"; x.fillStyle = CC.ink; x.font = `900 120px ${DISP}`; x.fillText(`${sc[0] || 0}–${sc[1] || 0}`, 540, 360); x.font = `600 22px ${MONO}`; x.fillStyle = CC.muted; x.fillText("CATEGORIES WON", 540, 400);
  x.font = `800 44px ${DISP}`; x.fillStyle = A.tm.key === "f" ? CC.f : CC.t; x.fillText((A.full_name || A.name).toUpperCase().slice(0, 18), 210, 560); x.fillStyle = B.tm.key === "f" ? CC.f : CC.t; x.fillText((B.full_name || B.name).toUpperCase().slice(0, 18), 870, 560);
  rows.forEach(([l, f], i) => { const y = 640 + i * 68, a = f(A), b = f(B), na = parseFloat(a), nb = parseFloat(b), low = l === "Economy", aw = na !== nb && ((na > nb) !== low), bw = na !== nb && !aw;
    x.fillStyle = i % 2 ? CC.paper : "#ecebe4"; x.fillRect(60, y - 46, 960, 64);
    x.font = `900 46px ${DISP}`; x.fillStyle = aw ? CC.red : CC.ink; x.fillText(String(a), 210, y); x.fillStyle = bw ? CC.red : CC.ink; x.fillText(String(b), 870, y);
    x.font = `600 24px ${MONO}`; x.fillStyle = CC.muted; x.fillText(l.toUpperCase(), 540, y - 6); });
  x.textAlign = "left";
  $("#hhImg").src = c.toDataURL("image/png");
  shareUI("hh", c, `bodevs-${A.slug}-v-${B.slug}.png`, `${pname(A.id)} v ${pname(B.id)}: ${sc[0]}–${sc[1]} across the categories.\n${SITE_BASE}/#compare`, "hhMsg");
}

/* ---------------- weekly: quiz, on this day, MVP poster ---------------- */
function weekQuiz(W, now) {
  const X = buildXR().raw, ids = new Set(W.WM.map(m => m.id)), q = [];
  const six = [...W.ranked].sort((a, b) => b.s - a.s)[0]; if (six?.s) q.push([`Who hit the most sixes ${now ? "this" : "that"} week?`, `${pname(six.id)}, with ${six.s}.`]);
  if (W.spell) q.push([`Who had the best bowling figures in a single spell?`, `${pname(W.spell.id)}: ${W.spell.w}/${W.spell.r} in ${W.spell.ov} overs.`]);
  const ob = X.overBat.filter(x => ids.has(x.mm.id)).sort((a, b) => b.r - a.r)[0]; if (ob) q.push([`What was the most runs one batter took off a single over?`, `${ob.r}, by ${pname(ob.id)} in over ${ob.ov} of match #${ob.mm.id}.`]);
  if (W.knock) q.push([`What was the top score, and how many balls did it take?`, `${W.knock.r}${W.knock.no ? "*" : ""} off ${W.knock.b} by ${pname(W.knock.id)}.`]);
  const qs = q.slice(0, 3), txt = `BoDevs Cricket quiz, issue ${W.issue}\n` + qs.map((x, i) => `${i + 1}. ${x[0]}`).join("\n") + `\nAnswers: ${SITE_BASE}/#weeknumbers`;
  return qs.length ? `<div class="xr-card"><h3 class="tbl-title">Quiz of the week</h3><ol class="qz">${qs.map(x => `<li><p>${esc(x[0])}</p><details><summary>Show answer</summary>${esc(x[1])}</details></li>`).join("")}</ol></div>` : "";
}
function onThisDay(W) {
  const i = WEEKS.indexOf(W), back = [[1, "One week ago"], [4, "Four weeks ago"], [8, "Eight weeks ago"]].map(([n, l]) => [l, WEEKS[i + n]]).filter(x => x[1]);
  if (!back.length) return "";
  return `<div class="xr-card"><h3 class="tbl-title">On this day</h3><ul class="otd">${back.map(([l, w]) => { const tw = Object.entries(w.tw);
    return `<li><span class="tp-d">${l} · issue ${w.issue}</span><p>${w.mvps.map(x => plink(x.id)).join(" & ")} ${w.joint ? "shared" : "was"} MVP${tw.length === 2 ? `; the week went ${esc(team(tw[0][0]).short)} ${tw[0][1].w}–${tw[1][1].w} ${esc(team(tw[1][0]).short)}` : ""}${w.knock ? `; top score ${w.knock.r}${w.knock.no ? "*" : ""} by ${plink(w.knock.id)}` : ""}.</p></li>`; }).join("")}</ul></div>`;
}
// photo cropped to fill a rectangle (portraits sit high in the frame)
async function drawFill(x, p, X, Y, Wd, Ht) {
  const ph = p?.photo ? await loadImg(p.photo) : null;
  x.fillStyle = p?.tm.key === "f" ? "#1d3f86" : "#8a3a10"; x.fillRect(X, Y, Wd, Ht);
  if (ph) { const s = Math.max(Wd / ph.width, Ht / ph.height) * 1.08, w = ph.width * s, h = ph.height * s; x.save(); x.beginPath(); x.rect(X, Y, Wd, Ht); x.clip(); x.drawImage(ph, X + (Wd - w) / 2, Y - h * 0.04, w, h); x.restore(); }
  else { x.fillStyle = "rgba(255,255,255,.85)"; x.font = `900 ${Math.round(Math.min(Wd, Ht) * .35)}px ${DISP}`; x.textAlign = "center"; x.fillText((p?.full_name || p?.name || "?").split(" ").map(w => w[0]).join("").slice(0, 2), X + Wd / 2, Y + Ht / 2 + Math.min(Wd, Ht) * .12); x.textAlign = "left"; }
}
async function drawRound(x, p, cx, cy, r) {
  const ph = p?.photo ? await loadImg(p.photo) : null; x.save(); x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.clip();
  x.fillStyle = p?.tm.key === "f" ? CC.f : CC.t; x.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (ph) { const cw = ph.width * 0.8; x.drawImage(ph, ph.width * 0.1, ph.height * 0.04, cw, cw, cx - r, cy - r, r * 2, r * 2); }
  x.restore(); x.lineWidth = 6; x.strokeStyle = p?.tm.key === "f" ? CC.f : CC.t; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.stroke();
}
const fitText = (x, t, maxW, size, weight, fam) => { let s = size; x.font = `${weight} ${s}px ${fam}`; while (x.measureText(t).width > maxW && s > 18) { s -= 4; x.font = `${weight} ${s}px ${fam}`; } return s; };
async function drawPoster(W) {
  await Promise.all(['900 160px "Big Shoulders Display"', '800 60px "Big Shoulders Display"', '600 28px "IBM Plex Mono"', '500 28px "IBM Plex Mono"'].map(f => document.fonts.load(f).catch(() => {})));
  const CWd = 1080, CHt = 1920, c = document.createElement("canvas"); c.width = CWd; c.height = CHt; const x = c.getContext("2d");
  const mv = W.mvps.map(z => ({ z, p: P.get(z.id) })).filter(o => o.p), rest = W.podium.filter(z => z.n > 1).slice(0, 2), tw = Object.entries(W.tw);
  x.fillStyle = "#0d0d0c"; x.fillRect(0, 0, CWd, CHt);
  // header: logo, issue
  const logo = await loadImg("assets/logo.png"); if (logo) x.drawImage(logo, 60, 56, logo.width * 60 / logo.height, 60);
  x.textAlign = "right"; x.fillStyle = CC.gold; x.font = `900 64px ${DISP}`; x.fillText(`ISSUE ${W.issue}`, CWd - 60, 108); x.textAlign = "left";
  {
    x.fillStyle = CC.gold; x.font = `900 120px ${DISP}`; x.fillText(W.joint ? "JOINT MVPS" : "MVP OF THE WEEK", 60, 270);
    x.fillStyle = "#bdb7aa"; x.font = `500 28px ${MONO}`; x.fillText(`${weekRange(W).toUpperCase()} · SPORTSX, G-12`, 60, 318);
    // photos
    const PY = 360, PH = 860, gap = 12, pw = (CWd - 120 - gap * (mv.length - 1)) / mv.length;
    for (let i = 0; i < mv.length; i++) { const X = 60 + i * (pw + gap); await drawFill(x, mv[i].p, X, PY, pw, PH);
      const g = x.createLinearGradient(0, PY + PH * .55, 0, PY + PH); g.addColorStop(0, "rgba(13,13,12,0)"); g.addColorStop(1, "rgba(13,13,12,.92)"); x.fillStyle = g; x.fillRect(X, PY + PH * .55, pw, PH * .45);
      x.fillStyle = mv[i].p.tm.key === "f" ? CC.f : CC.t; x.fillRect(X, PY + PH - 12, pw, 12);
      const nm = (mv[i].p.full_name || mv[i].p.name).toUpperCase(), parts = mv.length > 1 ? nm.split(" ") : [nm];
      x.fillStyle = "#fff"; let y = PY + PH - 60 - (parts.length - 1) * 70;
      parts.slice(0, 3).forEach(t => { fitText(x, t, pw - 40, mv.length > 1 ? 76 : 110, 900, DISP); x.fillText(t, X + 24, y); y += 70; });
      x.fillStyle = CC.gold; fitText(x, (mv[i].p.title || "").toUpperCase(), pw - 40, 26, 600, MONO); x.fillText((mv[i].p.title || "").toUpperCase(), X + 24, PY + PH - 60 - (parts.length - 1) * 70 - (mv.length > 1 ? 82 : 116));
    }
    // stats, one strip per MVP
    let SY = PY + PH + 60;
    mv.forEach(({ z, p }) => { const cells = [[z.r, "RUNS"], [z.w, "WKTS"], [z.c + (z.ro || 0), "CT+RO"], [z.pts, "PTS"]];
      if (mv.length > 1) { x.fillStyle = p.tm.key === "f" ? "#7fa6ff" : "#ff9b5e"; x.font = `800 30px ${DISP}`; x.fillText(short(p.id).toUpperCase(), 60, SY - 8); }
      cells.forEach(([v, l], i) => { const X = 60 + i * 245; x.fillStyle = i === 3 ? CC.gold : "#fff"; x.font = `900 ${mv.length > 1 ? 84 : 120}px ${DISP}`; x.fillText(String(v), X, SY + (mv.length > 1 ? 78 : 110));
        x.fillStyle = "#8f8a7f"; x.font = `600 22px ${MONO}`; x.fillText(l, X, SY + (mv.length > 1 ? 108 : 146)); });
      SY += mv.length > 1 ? 150 : 200; });
    // podium
    SY += 10; x.fillStyle = "#2a2926"; x.fillRect(60, SY, CWd - 120, 2); SY += 50;
    for (let i = 0; i < rest.length; i++) { const z = rest[i], p = P.get(z.id); if (!p) continue; const X = 60 + i * 490;
      await drawRound(x, p, X + 56, SY + 56, 56);
      x.fillStyle = CC.red; x.font = `600 22px ${MONO}`; x.fillText(z.role.toUpperCase(), X + 132, SY + 34);
      x.fillStyle = "#fff"; fitText(x, short(p.id).toUpperCase(), 330, 52, 800, DISP); x.fillText(short(p.id).toUpperCase(), X + 132, SY + 84);
      x.fillStyle = "#bdb7aa"; x.font = `500 22px ${MONO}`; x.fillText(`${z.pts} PTS`, X + 132, SY + 114); }
  }
  // result line and footer
  const res = tw.length === 2 ? `${team(tw[0][0]).short} ${tw[0][1].w}–${tw[1][1].w} ${team(tw[1][0]).short}`.toUpperCase() : "";
  x.fillStyle = "#bdb7aa"; x.font = `600 24px ${MONO}`; x.fillText([res, `${W.sixes} SIXES`, `${W.runs} RUNS`].filter(Boolean).join(" · "), 60, CHt - 120);
  x.fillStyle = CC.red; x.fillRect(0, CHt - 84, CWd, 84); x.fillStyle = "#fff"; x.font = `800 40px ${DISP}`; x.fillText("CRICKET.WAQARAHMED.NET", 60, CHt - 30);
  x.textAlign = "right"; x.font = `600 22px ${MONO}`; x.fillText("BODEVS CRICKET", CWd - 60, CHt - 36); x.textAlign = "left";
  return c;
}
let posterTok = 0;
async function renderPoster() {
  const host = $("#digestBody"); if (!host || !WEEK) return;
  let el = $("#posterBox"); if (!el) { el = document.createElement("div"); el.id = "posterBox"; host.after(el); }
  const W = selW(), tok = ++posterTok;
  el.innerHTML = `<div class="pst"><div class="pst-copy"><p class="kicker">MVP poster · Issue ${W.issue}</p><h3 class="pst-h">${W.joint ? "Joint MVPs" : "MVP of the week"}, ready to post</h3>
      <p class="pst-dek">${W.mvps.map(z => `<b>${esc(pname(z.id))}</b>`).join(" & ")}${W.joint ? " share" : " takes"} the week with ${W.pow.pts} points. Sized 9:16 for WhatsApp status and stories.</p>
      <div class="pick-actions"><button type="button" class="btn solid" id="mvppCopy">Copy image</button><a class="btn" id="mvppWa" target="_blank" rel="noopener">Send on WhatsApp ↗</a><button type="button" class="btn" id="mvppDl" hidden>Download</button></div>
      <p class="label" id="mvppMsg"></p></div>
    <div class="pst-frame story"><img id="mvppImg" alt="MVP poster for issue ${W.issue}"><span class="pst-load">Drawing the poster…</span></div></div>`;
  await new Promise(res => { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); res(); } }, { rootMargin: "300px" }); io.observe(el); });
  const c = await drawPoster(W); if (tok !== posterTok || !$("#mvppImg")) return;
  $("#mvppImg").src = c.toDataURL("image/png"); el.querySelector(".pst-load")?.remove();
  shareUI("mvpp", c, `bodevs-mvp-issue-${W.issue}.png`, `${W.joint ? "Joint MVPs" : "MVP"} of the week, issue ${W.issue}: ${W.mvps.map(z => `${pname(z.id)} (${z.pts} pts)`).join(" & ")}.\n${SITE_BASE}`, "mvppMsg");
}

/* ---------------- search: players, matches and sections ("/" opens it) ---------------- */
function initSearch() {
  if ($("#srch")) return;
  const menu = document.querySelector(".mast .navmenu"); if (!menu) return;
  menu.insertAdjacentHTML("beforebegin", `<button type="button" class="srch-btn" id="srchBtn" aria-label="Search players and matches"><span class="srch-i" aria-hidden="true">⌕</span><span class="srch-t">Search</span></button>`);
  document.body.insertAdjacentHTML("beforeend", `<div class="srch" id="srch" hidden role="dialog" aria-label="Search"><div class="srch-box"><input id="srchIn" type="search" placeholder="Player, match #, team or section" autocomplete="off" aria-label="Search"><ul id="srchList"></ul><p class="rank-note">Press / to search from anywhere, Enter to open the first result.</p></div></div>`);
  let all = null; const box = $("#srch"), inp = $("#srchIn"), list = $("#srchList");
  const items = () => [
    ...[...P.values()].filter(p => p.matches).sort((a, b) => b.matches - a.matches).map(p => ({ t: pname(p.id), s: `${p.title || ""} · ${p.tm.short}${p.keeper ? " · keeper" : ""}`, h: purl(p.id), k: `${p.name} ${p.full_name || ""} ${p.title || ""} ${p.tm.short}`.toLowerCase() })),
    ...M.map(m => ({ t: `Match #${m.id}`, s: `${dShort(m.date)} · ${m.win ? `${m.win.short} won by ${m.margin}` : m.m.status_label} · ${m.fmt}`, h: `#match-${m.id}`, k: `#${m.id} match ${m.id} ${m.fmt} ${dShort(m.date)} ${m.m.team_a.name} ${m.m.team_b.name}`.toLowerCase() })),
    ...[...document.querySelectorAll(".navmenu .nm-panel a")].map(a => ({ t: a.textContent, s: "Section", h: a.getAttribute("href"), k: a.textContent.toLowerCase() })),
  ];
  const show = () => { all = all || items(); const q = inp.value.trim().toLowerCase();
    const r = (q ? all.filter(x => q.split(/\s+/).every(w => x.k.includes(w))) : all.slice(0, 8)).slice(0, 12);
    list.innerHTML = r.map(x => `<li><a href="${x.h}"><b>${esc(x.t)}</b><small>${esc(x.s)}</small></a></li>`).join("") || `<li class="dnb">Nothing matches “${esc(inp.value)}”.</li>`; };
  const open = () => { box.hidden = false; inp.value = ""; show(); inp.focus(); }, close = () => { box.hidden = true; };
  $("#srchBtn").onclick = open; inp.oninput = show;
  box.addEventListener("click", e => { if (e.target === box || e.target.closest("a")) close(); });
  inp.addEventListener("keydown", e => { if (e.key === "Enter") { const a = list.querySelector("a"); if (a) { location.hash = a.getAttribute("href"); close(); } } if (e.key === "Escape") close(); });
  document.addEventListener("keydown", e => { if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement?.tagName || "") && box.hidden) { e.preventDefault(); open(); } });
}

/* ---------------- season archive and switcher ---------------- */
function renderArchive() {
  const el = $("#archiveBody"); if (!el) return;
  const list = typeof SEASONS !== "undefined" ? SEASONS : [], cur = typeof SEASON !== "undefined" ? SEASON : null;
  const link = id => `${location.pathname}?season=${id}${location.hash}`;
  if (list.length > 1 && !$("#seasonSel")) {
    document.querySelector(".mast .navmenu")?.insertAdjacentHTML("beforebegin", `<select id="seasonSel" class="season-sel" aria-label="Season">${list.slice().reverse().map(s => `<option value="${s.id}"${s.id === cur ? " selected" : ""}>${esc(s.name)}</option>`).join("")}<option value="all"${cur === "all" ? " selected" : ""}>All-time</option></select>`);
    $("#seasonSel").onchange = e => { try { localStorage.setItem("bdc-season", e.target.value); } catch {} location.href = link(e.target.value); };
  }
  const name = cur === "all" ? "All-time" : list.find(s => s.id === cur)?.name;
  if (name && WEEK && $("#issueNo") && !$("#issueNo").dataset.season) { $("#issueNo").dataset.season = 1; $("#issueNo").textContent = `${name} · ${$("#issueNo").textContent}`; }
  el.innerHTML = list.length ? `<div class="ar-grid">${list.slice().reverse().map((s, i) => `<article class="ar-card ${s.id === cur ? "on" : ""}"><p class="kicker">${s.id === cur ? "Showing now" : i ? "Archive" : "Current season"}</p><h3>${esc(s.name)}</h3><p>${esc(s.note || `From match #${s.from}${s.started ? `, ${s.started}` : ""}`)}</p>${s.id === cur ? "" : `<a class="btn small" href="${link(s.id)}">Open ${esc(s.name)}</a>`}</article>`).join("")}
    <article class="ar-card ${cur === "all" ? "on" : ""}"><p class="kicker">Every season</p><h3>All-time</h3><p>Records, rankings and players across every season together.</p>${cur === "all" ? "" : `<a class="btn small" href="${link("all")}">Open all-time</a>`}</article></div>
    <p class="rank-note" style="margin-top:12px">Each season keeps its own MVPs, awards, records and player pages. A new season starts from the first match of the new year's fixtures.</p>` : `<p class="dnb">Season archive will appear here.</p>`;
}

/* ---------------- live centre (#live) ---------------- */
function renderLiveCentre(j) {
  const el = $("#liveBody"); if (!el) return;
  const live = (j?.matches || []).filter(m => m.state), tab = $("#liveTab"); if (tab) tab.hidden = !live.length;
  if (!live.length) { const last = M[0];
    el.innerHTML = `<div class="lc-off"><p class="kicker">No match on right now</p><p class="lc-big">Match night is Sunday at SportsX, G-12.</p>${last ? `<p class="lc-line">Last result: ${matchLink(last)}: ${last.win ? `${esc(last.win.short)} won by ${esc(last.margin)}` : esc(last.m.status_label)}.</p>` : ""}
      <p class="rank-note">During a match this page shows the score, the batters, the bowler, the last balls and the run worm, refreshed every 30 seconds. A Live tab appears in the menu when a match starts.</p></div>`; return; }
  el.innerHTML = live.map(m => { const sc = m.state.scorecards || [], cur = sc.at(-1); if (!cur) return "";
    const lastFow = (cur.fow || []).at(-1), ps = cur.runs - (lastFow ? lastFow.score : 0), bw = (cur.bowling || []).find(b => b.current);
    const recent = (cur.commentary || []).filter(c => c.type === "ball").slice(0, 12).reverse();
    const fake = { s: { scorecards: sc }, m: { overs: m.state.overs || m.overs || 10 } };
    return `<article class="lc"><p class="kicker"><span class="dot"></span> Live · Match #${m.id}${m.label ? ` · ${esc(m.label)}` : ""}</p>
      <div class="lc-score ${team(cur.batting_team).key}"><b>${esc(team(cur.batting_team).short)} ${cur.runs}/${cur.wickets}</b><span>${esc(cur.overs)} overs · RR ${esc(cur.crr || "")}</span></div>
      ${cur.target ? `<p class="lc-need">Need <b>${cur.need}</b> off <b>${cur.balls_left}</b> balls${cur.balls_left ? ` · required rate ${r1(cur.need / cur.balls_left * 6)}` : ""}${cur.balls_left ? (() => { const o = oddsAt(cur.need, cur.balls_left); return o.n ? ` · teams in this spot won ${Math.round(o.w / o.n * 100)}%` : ""; })() : ""}</p>` : ""}
      <div class="lc-grid"><div><h3 class="tbl-title">At the crease</h3><ul class="lc-list">${(cur.batting || []).filter(b => b.at_crease).map(b => `<li><b>${esc(b.name)}${b.on_strike ? " *" : ""}</b><span>${b.runs} (${b.balls}) · ${b.fours || 0}×4 ${b.sixes || 0}×6</span></li>`).join("")}</ul><p class="lc-line">Partnership: <b>${ps}</b></p></div>
        <div><h3 class="tbl-title">Bowling</h3>${bw ? `<ul class="lc-list"><li><b>${esc(bw.name)}</b><span>${esc(bw.overs)}-${bw.runs}-${bw.wickets} · econ ${esc(bw.econ || "")}</span></li></ul>` : `<p class="dnb">Between overs.</p>`}
        <h3 class="tbl-title" style="margin-top:14px">Last balls</h3><div class="balls lc-balls">${recent.map(c => `<span class="b ${c.badge.kind}" title="${esc(c.text)}">${esc(c.badge.mark)}</span>`).join("")}</div></div></div>
      ${worm(fake)}<p class="lc-line"><a href="https://scorenama.com/g/7142662p6r2u/m/${m.id}" target="_blank" rel="noopener">Full ball by ball on Scorenama ↗</a></p></article>`; }).join("");
}

/* ---------------- install as an app ---------------- */
let INSTALL = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); INSTALL = e; renderGetApp(); installBanner(); });
addEventListener("appinstalled", () => { trackEvent?.("installed"); INSTALL = null; $("#installBar")?.remove(); renderGetApp(); });
/* a small banner on phones: Install on Android/Chrome, "Add to Home Screen" steps on iPhone. Closing it hides it for two weeks. */
function installBanner() {
  const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent), phone = matchMedia("(max-width: 900px)").matches;
  let snoozed = 0; try { snoozed = +localStorage.getItem("bdc-install-snooze") || 0; } catch (x) {}
  if (installed || !phone || Date.now() < snoozed || $("#installBar") || (!INSTALL && !ios)) return;
  setTimeout(() => {
    if ($("#installBar") || (!INSTALL && !ios)) return;
    document.body.insertAdjacentHTML("beforeend", `<div class="install-bar" id="installBar" role="dialog" aria-label="Install the app">
      <img src="assets/icons/icon-192.png" alt="" width="44" height="44">
      <div><b>Get BoDevs Cricket on your phone</b><span>${INSTALL ? "Full screen, one tap away, scores readable offline." : "Tap <i class=\"ib-share\" aria-label=\"Share\">⇧</i> Share, then <b>Add to Home Screen</b>."}</span></div>
      ${INSTALL ? `<button type="button" class="btn solid small" id="ibGo">Install</button>` : ""}
      <button type="button" class="ib-x" id="ibX" aria-label="Not now">×</button></div>`);
    setTimeout(() => $("#installBar")?.classList.add("on"), 30); window.trackEvent?.("install_shown");
    const close = snooze => { if (snooze) try { localStorage.setItem("bdc-install-snooze", Date.now() + 14 * 864e5); } catch (x) {} const b = $("#installBar"); if (b) { b.classList.remove("on"); setTimeout(() => b.remove(), 300); } };
    $("#ibX").onclick = () => close(true);
    const go = $("#ibGo"); if (go) go.onclick = async () => { window.trackEvent?.("install_click"); const p = INSTALL; if (!p) return close(false); p.prompt(); const r = await p.userChoice.catch(() => ({})); INSTALL = null; close(r.outcome !== "accepted"); renderGetApp(); };
  }, 6000);
}
installBanner();

/* ---------------- running late: Monday's sync hasn't landed by 9 AM Pakistan time ---------------- */
function lateNotice() {
  if (typeof D === "undefined" || !D?.synced_at || $("#lateBar")) return;
  const pk = new Date(Date.now() + 5 * 3600e3), back = (pk.getUTCDay() + 6) % 7;
  // this week's sync slot: Monday 2 AM PKT; give it until 9 AM before saying anything
  const slot = Date.UTC(pk.getUTCFullYear(), pk.getUTCMonth(), pk.getUTCDate() - back, 2) - 5 * 3600e3;
  if (Date.now() < slot + 7 * 3600e3 || Date.parse(D.synced_at) >= slot) return;
  const when = new Date(D.synced_at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "short", timeZone: "Asia/Karachi" });
  document.querySelector("main")?.insertAdjacentHTML("afterbegin", `<div class="late-bar" id="lateBar" role="status"><div class="wrap">Sunday's scores are running late. You're seeing results up to ${when}; they'll appear here as soon as they arrive.</div></div>`);
}

/* ---------------- visitor counts: which page was opened, nothing about who (see /visits) ---------------- */
const hit = (body) => { try { const b = JSON.stringify(body); if (!(navigator.sendBeacon && navigator.sendBeacon("/api/hit", new Blob([b], { type: "application/json" })))) fetch("/api/hit", { method: "POST", body: b, keepalive: true }).catch(() => {}); } catch (x) {} };
window.trackEvent = e => { if (location.protocol.startsWith("http") && !/claude|anthropic/.test(location.hostname)) hit({ e }); };
let lastHit = "";
function trackView() {
  if (!location.protocol.startsWith("http") || /claude|anthropic/.test(location.hostname)) return;
  const id = location.hash.slice(1);
  const kind = /^match-\d/.test(id) ? "match" : (typeof BySlug !== "undefined" && BySlug?.has(id.replace(/^player-/, ""))) || /^player-\d/.test(id) ? "player" : (typeof CUR_PAGE !== "undefined" && CUR_PAGE) || "home";
  const key = kind + "|" + (kind === "player" || kind === "match" ? id : "");
  if (key === lastHit) return; lastHit = key; hit({ p: kind });
}
addEventListener("hashchange", () => setTimeout(trackView, 400));
setTimeout(() => { trackView(); if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) trackEvent("app_open"); }, 1500);
function renderGetApp() {
  const el = $("#getappBody"); if (!el) return;
  const installed = matchMedia("(display-mode: standalone)").matches, ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
  el.innerHTML = `<div class="ga-grid"><div><p class="ga-big">${installed ? "You're using the app." : "One tap from your home screen."}</p>
    <p>Opens full screen like an app, and the last synced scores stay readable without a connection.</p>
    ${INSTALL && !installed ? `<button type="button" class="btn solid" id="installBtn">Install BoDevs Cricket</button>` : ""}</div>
    <div class="ga-steps"><h3 class="tbl-title">${ios ? "On iPhone" : "On Android"}</h3><ol>${ios ? "<li>Open this site in Safari.</li><li>Tap the Share button.</li><li>Choose <b>Add to Home Screen</b>.</li>" : "<li>Open this site in Chrome.</li><li>Tap the menu (⋮).</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>.</li>"}</ol></div></div>`;
  const b = $("#installBtn"); if (b) b.onclick = async () => { window.trackEvent?.("install_click"); INSTALL.prompt(); await INSTALL.userChoice.catch(() => {}); INSTALL = null; renderGetApp(); };
}

/* ---------------- invite: a richer Play us section ---------------- */
function renderInvite() {
  const box = document.querySelector("#play .wa"); if (!box || $("#invForm")) return;
  const inns = M.flatMap(m => m.s.scorecards), sixes = inns.reduce((a, sc) => a + sc.batting.reduce((x, b) => x + b.sixes, 0), 0);
  const fmts = [...new Set(M.map(m => `${m.fmt} · ${m.m.overs} overs`))].slice(0, 4);
  document.querySelector("#play .back-grid > div").insertAdjacentHTML("beforeend", `<div class="inv-stats">
    <div><b>${M.length}</b><span>matches this season</span></div><div><b>${Math.round(inns.reduce((a, sc) => a + sc.runs, 0) / Math.max(1, inns.length))}</b><span>average innings</span></div>
    <div><b>${sixes.toLocaleString()}</b><span>sixes hit</span></div><div><b>3–5</b><span>players a side</span></div></div>
    <p class="inv-f">Formats we play: ${fmts.map(esc).join(", ")}. Tilde swing balls provided. Sunday nights at SportsX, G-12.</p>`);
  box.querySelector("pre").insertAdjacentHTML("beforebegin", `<form id="invForm" class="inv-form" onsubmit="return false">
    <label><span class="label">Team name</span><input id="invTeam" placeholder="Your team"></label>
    <label><span class="label">Players</span><select id="invN"><option>3</option><option>4</option><option selected>5</option></select></label>
    <label><span class="label">Preferred Sunday</span><input id="invDate" type="date"></label>
    <label><span class="label">Format</span><select id="invFmt"><option>Short, 5 overs</option><option>Test, two innings of 10 overs</option><option>Whatever suits</option></select></label></form>`);
  const upd = () => { const d = $("#invDate").value ? new Date($("#invDate").value + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }) : "";
    const msg = `Hi BoDevs Cricket! We'd like a challenge match at SportsX, G-12.\nTeam name: ${$("#invTeam").value || ""}\nPlayers: ${$("#invN").value}\nPreferred Sunday: ${d}\nFormat: ${$("#invFmt").value}`;
    $("#waMsg").textContent = msg; $("#challengeBtn").href = "https://wa.me/923135052165?text=" + encodeURIComponent(msg); };
  $("#invForm").addEventListener("input", upd); upd();
}

/* ---------------- home: sticky week bar that follows the slider ---------------- */
function initWeekBar() {
  if ($("#weekBar") || !$("#top")) return;
  // sits right under the cover, so it sticks once the cover has scrolled away
  (document.querySelector(".ticker") || $("#since")).insertAdjacentHTML("afterend", `<div class="weekbar" id="weekBar" data-page="home"><div class="wrap"><button type="button" class="mvp-btn" id="wbPrev">← Newer</button><span id="wbLabel" class="label"></span><button type="button" class="mvp-btn" id="wbNext">Older →</button></div></div>`);
  $("#wbPrev").onclick = () => $("#mvpPrev")?.click(); $("#wbNext").onclick = () => $("#mvpNext")?.click();
  updateWeekBar();
}
function updateWeekBar() {
  const W = selW(), l = $("#wbLabel"); if (!l || !W) return; const i = WEEKS.indexOf(W);
  l.innerHTML = `<b>Issue ${W.issue}</b> · ${esc(weekRange(W))}${W === WEEK ? " · this week" : ""}`;
  $("#wbPrev").disabled = i <= 0; $("#wbNext").disabled = i >= WEEKS.length - 1;
}

/* ---------------- the week picked in the MVP slider drives the weekly home sections ---------------- */
let SELW = null;
const selW = () => SELW || WEEK;
window.setWeek = i => { const W = WEEKS[i]; if (!W || W === selW()) return; SELW = W; renderTicker(); renderWeekLines(); renderSince(); renderWeekAwards(); renderWeekNumbers(); renderDigest(); renderPoster(); updateWeekBar(); };

/* ---------------- run everything after the main render ---------------- */
window.renderExtras = function () {
  addUniqueAwards(); initSearch(); initWeekBar();
  renderTicker(); renderWeekLines(); renderSince(); renderWeekAwards(); renderWeekNumbers(); renderNextSunday(); renderStory(); renderXR(); renderUnderrated(); renderTape(); lateNotice(); renderStatsHero(); renderPlayersHero(); renderRankings(); renderStrategy(); renderTeams(); renderDebut(); renderCompareHero(); renderClubHero(); renderSeasonHero(); renderSeasonAwards(); renderSeasonRanks(); renderSeasonBook(); renderMatchups(); renderArchive(); renderLiveCentre(null); renderGetApp(); renderInvite(); renderPoster();
  if (typeof CMP !== "undefined") compareShare(P.get(CMP.a), P.get(CMP.b)); renderPartnerships(); renderTactics(); renderPhases();
  renderDigest(); renderFixtures(); renderGallery(); renderScorenama(); renderAwardsNight(); checkLive();
};
// show the right page straight away, before the data has loaded
tagPages();
if (!/^#(match-\d|player-\d)/.test(location.hash)) window.pageRoute(location.hash);
if (typeof D !== "undefined" && D && M) window.renderExtras();

// the comparison redraws through drawCompare; add the share card each time
if (typeof drawCompare === "function" && !window._cmpWrapped) { window._cmpWrapped = 1; const _dc = drawCompare; drawCompare = function () { _dc(); compareShare(P.get(CMP.a), P.get(CMP.b)); }; }

/* ---------------- full names everywhere: the scoring app's nicknames ("Butt Sb", "Qari sb") are swapped for full names in anything rendered ---------------- */
function nameSwapper() {
  if (typeof P === "undefined" || !P?.size) return null;
  const rx = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pairs = [...P.values()].filter(p => p.src && p.name && p.src !== p.name).sort((a, b) => b.src.length - a.src.length).map(p => {
    const i = p.name.toLowerCase().indexOf(p.src.toLowerCase());
    // don't touch a nickname that's already part of the full name ("Waqar Ahmed", "M. Asad")
    const pre = i > 0 ? `(?<!${rx(p.name.slice(0, i))})` : "", post = i >= 0 ? `(?!${rx(p.name.slice(i + p.src.length))})` : "";
    // nor one that's part of a team name ("Farhan Falcons", "Tassadduq Tigers")
    const teamWords = [...new Set([...P.values()].map(q => q.team).filter(t => t && t.toLowerCase().startsWith(p.src.toLowerCase() + " ")).map(t => rx(t.slice(p.src.length))))];
    const notTeam = teamWords.length ? `(?!${teamWords.join("|")})` : "";
    // and not inside a link or slug ("/p/tassadduq-hussain")
    return { re: new RegExp(`(?<![-/.])${pre}\\b${rx(p.src)}\\b(?![-/])${i >= 0 && i + p.src.length < p.name.length ? post : ""}${notTeam}`, "gi"), full: p.name };
  });
  return node => {
    const w = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, { acceptNode: t => /^(SCRIPT|STYLE|TEXTAREA)$/.test(t.parentNode?.nodeName) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    for (let t; (t = w.nextNode());) {
      let v = t.data; pairs.forEach(({ re, full }) => { v = v.replace(re, m => m === m.toUpperCase() && m !== m.toLowerCase() ? full.toUpperCase() : full); });
      if (v !== t.data) t.data = v;
    }
  };
}
/* ---------------- tooltips on every best / second / worst highlight, naming what it's best at ---------------- */
function highlightTips(root) {
  const marks = root.querySelectorAll ? root.querySelectorAll("mark.rv-best:not([title]),mark.rv-second:not([title]),mark.rv-worst:not([title])") : [];
  marks.forEach(m => {
    const kind = m.classList.contains("rv-best") ? "best" : m.classList.contains("rv-second") ? "second" : "worst";
    const label = kind === "best" ? "Best" : kind === "second" ? "Second best" : "Worst";
    const td = m.closest("td"), row = m.closest(".cmp-row"), card = m.closest(".rv");
    if (row) { // two players (or the two sides) next to each other
      const what = row.querySelector(".cmp-l")?.textContent.trim().toLowerCase() || "this";
      m.title = `${kind === "best" ? "Ahead" : "Behind"} on ${what}`; return; }
    if (td) { const th = td.closest("table")?.querySelectorAll("thead th")[td.cellIndex], col = (th?.title || th?.textContent || "").trim();
      m.title = `${label}: ${col}\n(among players with enough balls or chances to count)`; return; }
    if (card) { m.title = `${label} in ${card.querySelector(".rv-h span")?.textContent.trim() || "this list"}: ${m.textContent.trim()}`; return; }
    m.title = label;
  });
}
(function watchNames() {
  let swap = null;
  const run = n => { swap = swap || nameSwapper(); if (swap) swap(n); highlightTips(n); };
  const mo = new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) run(n); else if (n.nodeType === 3 && n.parentNode) run(n.parentNode); })));
  mo.observe(document.body, { childList: true, subtree: true });
  if (typeof P !== "undefined" && P?.size) run(document.body);
})();

/* ---------------- the Scorenama page: follow live, get it on your phone, every match, its points ---------------- */
function renderScorenama() {
  const el = $("#scorenamaBody"); if (!el || !M?.length) return;
  const G = "https://scorenama.com/g/7142662p6r2u", mURL = m => m.m?.scorenama_url || `${G}/m/${m.id}`;
  const W = selW(), wk = [...W.ranked].sort((a, b) => b.sn - a.sn).filter(x => x.sn > 0).slice(0, 5);
  const season = new Map(); WEEKS.forEach(w => w.ranked.forEach(e => season.set(e.id, (season.get(e.id) || 0) + e.sn)));
  const ss = [...season].sort((a, b) => b[1] - a[1]).slice(0, 5), snN = id => P.get(id)?.snN || 0;
  const board = (rows, val) => `<ol class="sn-board">${rows.map((e, i) => { const id = e.id ?? e[0], p = P.get(id); return p ? `<li><span class="sn-n">${i + 1}</span><a class="sn-who ${p.tm.key}" href="${purl(id)}">${miniThumb(p)}<b>${esc(pname(id))}</b></a><span class="sn-v">${val(e)}<small>pts</small></span></li>` : ""; }).join("")}</ol>`;
  const live = M.find(m => m.status === "live" || m.m?.status === "live");
  const ms = [...M].sort((a, b) => b.date - a.date || b.id - a.id);
  el.innerHTML = `
    <div class="sn-cover">
      <div class="sn-copy">
        <p class="kicker">The scoring app</p>
        <h2 class="sn-head">Every ball, live, on Scorenama.</h2>
        <p class="sn-dek">We score every match on Scorenama, ball by ball, on match night at SportsX. Open our group to follow a game as it happens, check any scorecard, or go back through every match we have played. This site reads Scorenama's numbers every Monday at 2 AM.</p>
        <div class="sn-cta"><a class="sn-btn" href="${G}" target="_blank" rel="noopener">Open our group on Scorenama ↗</a><a class="sn-btn ghost" href="https://scorenama.com/" target="_blank" rel="noopener">scorenama.com ↗</a></div>
        ${live ? `<p class="sn-live"><span class="dot"></span>A match is on now: <a href="${mURL(live)}" target="_blank" rel="noopener">follow match #${live.id} live ↗</a></p>` : ""}
      </div>
      <div class="sn-facts"><div><b>${M.length}</b><span>matches on Scorenama</span></div><div><b>${M.reduce((a, m) => a + m.s.scorecards.reduce((s, sc) => s + (sc.commentary || []).filter(c => c.type === "ball").length, 0), 0).toLocaleString()}</b><span>balls scored</span></div><div><b>${WEEKS.length}</b><span>weeks of Scorenama MVPs</span></div></div>
    </div>

    <div class="sn-grid">
      <article class="sn-card"><h3 class="sn-h">Follow a match live</h3><ol class="sn-steps">
        <li>On match night, open <a href="${G}" target="_blank" rel="noopener">our group</a>.</li>
        <li>Tap the match at the top: it is marked live while it is on.</li>
        <li>Leave it open. The score, the over and the ball-by-ball update as each ball is scored.</li>
        <li>Or watch the <a href="#live">Live tab</a> on this site, which shows the same match with our worm and win chance.</li></ol></article>
      <article class="sn-card"><h3 class="sn-h">Put it on your home screen</h3>
        <p class="sn-p"><b>iPhone (Safari):</b> open our group, tap <b>Share</b>, then <b>Add to Home Screen</b>.</p>
        <p class="sn-p"><b>Android (Chrome):</b> open our group, tap <b>⋮</b>, then <b>Add to Home screen</b>.</p>
        <p class="sn-p">One tap from then on, straight to our matches. You can do the same for this site from <a href="#getapp">Get the app</a>.</p></article>
      <article class="sn-card"><h3 class="sn-h">What you will find there</h3><ul class="sn-list">
        <li>Live score, overs and the ball-by-ball of every match</li><li>Full scorecards: batting, bowling, fall of wickets</li>
        <li>Player of the match, best batter, best bowler and best fielder</li><li>Every player's figures, match by match</li></ul></article>
    </div>

    <div class="sn-grid two">
      <article class="sn-card"><h3 class="sn-h">Scorenama points · issue ${W.issue}</h3>${board(wk, e => e.sn)}
        <p class="sn-note">Most points on Scorenama this week is the <span class="sn-tag">Scorenama MVP</span>, and is always one of our MVPs too.</p></article>
      <article class="sn-card"><h3 class="sn-h">Scorenama points · the season</h3>${board(ss, e => e[1].toLocaleString())}
        <p class="sn-note">Scorenama MVPs so far: ${[...P.values()].filter(p => p.snN).sort((a, b) => b.snN - a.snN).map(p => `${esc(pname(p.id))} ${p.snN}`).join(" · ") || "none yet"}.</p></article>
    </div>

    <article class="sn-card sn-rules"><h3 class="sn-h">How Scorenama counts points</h3>
      <div class="sn-rule-grid">
        <div><b>1</b><span>a run</span></div><div><b>+2</b><span>a four, on top of its runs</span></div><div><b>+3</b><span>a six, on top of its runs</span></div>
        <div><b>20</b><span>a wicket</span></div><div><b>10</b><span>a catch or run out</span></div><div><b>−5</b><span>a dropped catch</span></div>
      </div>
      <p class="sn-note">That is all of it, and it is how Scorenama picks the player of the match. Our weekly MVP starts from the same game but adds strike rate, sixes and wickets per ball, economy against the week, dot balls and moments like a chase finish; see <a href="#home">the points key on This week</a>.</p></article>

    <div class="sn-card"><h3 class="sn-h">Every match on Scorenama</h3>
      <ul class="sn-matches">${ms.map(m => `<li><a href="${mURL(m)}" target="_blank" rel="noopener"><span class="sn-mn">#${m.id}</span><span class="sn-md">${fmtD(m.date, { day: "numeric", month: "short" })}</span><span class="sn-mr ${m.win?.key || ""}">${m.win ? `${esc(m.win.short)} won by ${esc(m.margin)}` : esc(m.m?.status_label || "")}</span><span class="sn-go">↗</span></a></li>`).join("")}</ul></div>`;
}

/* ---------------- match page: leader boxes for the match, on the same points as the weekly MVP ---------------- */
function matchLeaders(mm) {
  if (!mm || typeof weekStats !== "function") return "";
  const S = weekStats([mm], 0), E = S.ranked, best = (arr, cmp) => [...arr].sort(cmp)[0], nm = id => esc(pname(id)), pl = n => (n === 1 ? "" : "s");
  const X = buildXR().raw, ovB = X.overBowl.filter(o => o.mm === mm), ovR = X.overBat.filter(o => o.mm === mm);
  const inns = [], spells = []; mm.s.scorecards.forEach(sc => { sc.batting.forEach(b => inns.push({ id: b.id, r: b.runs, b: b.balls, no: !b.out })); sc.bowling.forEach(b => spells.push({ id: b.id, w: b.wickets, r: b.runs, b: balls(b.overs), ov: b.overs })); });
  const ptsBtn = id => { const e = E.find(y => y.id === id); return e ? `<button type="button" class="lb-pts" data-pts='${ptsAll(e, "Match points · " + pname(id))}'>${ptsN(e.pts)} pts this match <i>i</i></button>` : ""; };
  const tag = id => (mm.poms || []).some(p => p.id === id && p.snPom) ? ` <span class="sn-tag">Scorenama POM</span>` : "";
  const box = (kick, num, id, sub) => id == null ? "" : `<a class="coverline" href="${purl(id)}"><div><span class="kicker">${kick}</span><div class="cl-h">${nm(id)}${tag(id)}</div></div><span class="cl-n">${num}</span><span class="cl-p">${sub}</span>${ptsBtn(id)}</a>`;
  const group = (title, boxes) => { const b = boxes.filter(Boolean); return b.length ? `<section class="wl-g"><h3 class="wl-h">${title}</h3><div class="wl-grid">${b.join("")}</div></section>` : ""; };
  const bat = best(E.filter(e => e.r), (p, q) => q.r - p.r || p.b - q.b), six = best(E.filter(e => e.s), (p, q) => q.s - p.s || q.r - p.r);
  const sr = best(E.filter(e => e.b >= 10), (p, q) => q.r / q.b - p.r / p.b), bnd = best(E.filter(e => e.f + e.s), (p, q) => (q.f + q.s) - (p.f + p.s));
  const bowl = best(E.filter(e => e.w), (p, q) => q.w - p.w || p.rc - q.rc), eco = best(E.filter(e => e.bb >= 6), (p, q) => p.rc / p.bb - q.rc / q.bb || q.w - p.w);
  const dot = best(E.filter(e => e.bb >= 6), (p, q) => q.db / q.bb - p.db / p.bb), fld = best(E.filter(e => e.c + e.ro), (p, q) => (q.c + q.ro) - (p.c + p.ro));
  const bo = best(ovB.filter(o => o.w > 0), (p, q) => q.w - p.w || p.r - q.r), big = best(ovR, (p, q) => q.r - p.r);
  const top = E[0], ss = best(E.filter(e => e.ss), (p, q) => q.ss - p.ss), fin = E.find(e => e.cf), def = E.find(e => e.dl);
  const hi = best(inns, (p, q) => q.r - p.r || p.b - q.b);
  // everyone who played, ranked on the same points as the weekly MVP race
  const moms = new Map((mm.poms || []).map(p => [p.id, p])), barMax = Math.max(1, ...E.map(e => Math.max(0, e.parts.bat) + Math.max(0, e.parts.bowl) + Math.max(0, e.parts.fld))), pc = v => (Math.max(0, v) / barMax * 100).toFixed(2) + "%";
  const race = `<ol class="race-list ml-race">${E.map((e, j) => { const q = P.get(e.id); if (!q) return ""; const mo = moms.get(e.id);
    return `<li class="${q.tm.key}${mo ? " win" : ""}"><span class="race-n">${j + 1}</span>
      <a class="race-who" href="${purl(q.id)}">${miniThumb(q)}<span><small>${mo ? (moms.size > 1 ? "Joint man of the match" : "Man of the match") : esc(team(q.team).short || "")}${mo?.snPom ? ` <span class="sn-tag">Scorenama POM</span>` : ""}</small><b>${nm(e.id)}</b></span></a>
      <div class="race-bar"><div class="race-fill" role="img" aria-label="batting ${e.parts.bat}, bowling ${e.parts.bowl}, fielding ${e.parts.fld}"><i class="rk-r" style="width:${pc(e.parts.bat)}"></i><i class="rk-w" style="width:${pc(e.parts.bowl)}"></i><i class="rk-c" style="width:${pc(e.parts.fld)}"></i></div>
        <p class="race-sum">${raceSum(e)}<button type="button" class="rs all" data-pts='${ptsAll(e, "Match points · " + pname(e.id))}'>Full card <b>= ${ptsN(e.pts)}</b></button></p></div>
      <span class="race-pts"><b>${ptsN(e.pts)}</b> pts</span></li>`; }).join("")}</ol>`;
  return `<h3 class="tbl-title">Everyone's points this match</h3>${race}<p class="rank-note">Same points as the weekly MVP, for this match alone. Within 20 of the top shares man of the match, and Scorenama's Player of the match always does.</p>
  <h3 class="tbl-title" style="margin-top:26px">Leaders</h3><div class="coverlines ml-lines">
    ${group("Points", [top && box((mm.poms || []).length > 1 ? "Joint man of the match" : "Man of the match", ptsN(top.pts), top.id, `points on our MVP system, for this match`)].concat((mm.poms || []).filter(p => p.id !== top?.id).map(p => box("Joint man of the match", ptsN(E.find(e => e.id === p.id)?.pts || 0), p.id, p.line))))}
    ${group("Batting", [bat && box("Best batter", bat.r, bat.id, `runs off ${bat.b} balls${hi && hi.id === bat.id && hi.no ? ", not out" : ""}`), six && box("Most sixes", six.s, six.id, `sixes · ${six.r} off ${six.b}`),
      sr && box("Highest strike rate", Math.round(sr.r / sr.b * 100), sr.id, `runs per 100 balls · ${sr.r} off ${sr.b} (10+ balls)`), bnd && box("Most boundaries", bnd.f + bnd.s, bnd.id, `${bnd.s} six${bnd.s === 1 ? "" : "es"} · ${bnd.f} four${pl(bnd.f)}`)])}
    ${group("Bowling &amp; fielding", [bowl && box("Best bowler", `${bowl.w}/${bowl.rc}`, bowl.id, `in ${Math.floor(bowl.bb / 6)}${bowl.bb % 6 ? "." + bowl.bb % 6 : ""} overs`),
      eco && box("Best economy", r1(eco.rc / eco.bb * 6), eco.id, `runs an over · ${eco.rc} off ${Math.floor(eco.bb / 6)}${eco.bb % 6 ? "." + eco.bb % 6 : ""} (1+ over)`),
      dot && box("Dot-ball machine", `${Math.round(dot.db / dot.bb * 100)}%`, dot.id, `of his balls were dots · ${dot.db} of ${dot.bb}`),
      fld && box("Best fielder", fld.c + fld.ro, fld.id, `${fld.c} catch${fld.c === 1 ? "" : "es"} · ${fld.ro} run out${pl(fld.ro)}`)])}
    ${group("Moments", [big && big.r >= 15 && box("Biggest over", big.r, big.id, `runs off over ${big.ov}${big.bw ? ` from ${esc(short(big.bw))}` : ""}`), bo && box("Best over", `${bo.w}/${bo.r}`, bo.id, `in over ${bo.ov}`),
      ss && box("Back-to-back sixes", ss.ss, ss.id, `times he hit a six straight after a six${ss.stl >= 2 ? ` · longest run ${ss.stl}` : ""}`),
      fin && box("Chase finisher", (fin.cfl || [])[0] || "✓", fin.id, "on strike for the winning ball, not out"), def && box("Defended the last over", "✓", def.id, (def.dll || [])[0] || "")])}
  </div>`;
}

/* ---------------- the week from more angles: Scorenama points, best of each side, the duel, the closest finish, the toss, powerplay v death, the season after ---------------- */
function weekAngles(W, now) {
  const nm = id => esc(pname(id)), card = (t, body) => `<div class="xr-card wa2"><h3 class="tbl-title">${t}</h3>${body}</div>`, wk = now ? "this week" : "that week";
  const up = new Map(); P.forEach(p => { up.set(String(p.src || p.name).toUpperCase(), p.id); up.set(String(p.name).toUpperCase(), p.id); });
  const scs = W.WM.flatMap(mm => mm.s.scorecards.map(sc => ({ mm, sc })));
  // 1. Scorenama points
  const sn = [...W.ranked].filter(e => e.sn > 0).sort((a, b) => b.sn - a.sn).slice(0, 5);
  const c1 = card("Scorenama points", `<ol class="sn-board">${sn.map((e, i) => `<li><span class="sn-n">${i + 1}</span><a class="sn-who ${P.get(e.id)?.tm.key || ""}" href="${purl(e.id)}">${miniThumb(P.get(e.id))}<b>${nm(e.id)}</b></a><span class="sn-v">${e.sn}<small>pts</small></span></li>`).join("")}</ol><p class="sn-note">Runs, +2 a four, +3 a six, 20 a wicket, 10 a catch or run out, −5 a drop. <a href="#scorenama">More on Scorenama</a>.</p>`);
  // 2. best of each side (on our points)
  const side = k => W.ranked.find(e => P.get(e.id)?.tm.key === k);
  const bt = side("t"), bf = side("f"), sideRow = (e, lab) => e ? `<a class="wa2-side ${P.get(e.id).tm.key}" href="${purl(e.id)}">${miniThumb(P.get(e.id))}<span><small>${lab}</small><b>${nm(e.id)}</b><i>${e.r} runs · ${e.w} wkt${e.w === 1 ? "" : "s"} · ${e.c} ct</i></span><em>${ptsN(e.pts)}<small>pts</small></em></a>` : "";
  const c2 = card("Best Tiger, best Falcon", sideRow(bt, "Tigers") + sideRow(bf, "Falcons"));
  // ball by ball: who bowled to whom, and how many runs each ball was worth
  const ballRuns = b => { const k = b.badge?.kind, m = String(b.badge?.mark || ""); if (k === "six") return 6; if (k === "four") return 4; const d = parseInt(m, 10); return isNaN(d) ? (k === "wide" || k === "noball" ? 1 : 0) : d + (k === "wide" || k === "noball" ? 1 : 0); };
  const duels = new Map(), phase = {};
  scs.forEach(({ sc }) => { const balls = (sc.commentary || []).filter(c => c.type === "ball").reverse(), lastOv = Math.max(0, ...balls.map(b => parseInt(String(b.over), 10) || 0));
    balls.forEach(b => { const t = String(b.text).match(/^(.+?) TO (.+?),/); const ov = parseInt(String(b.over), 10) || 0, r = ballRuns(b);
      const tk = team(sc.batting_team).key; phase[tk] = phase[tk] || { pp: 0, ppb: 0, de: 0, deb: 0 };
      if (ov < 2) { phase[tk].pp += r; phase[tk].ppb++; } else if (ov >= lastOv - 1) { phase[tk].de += r; phase[tk].deb++; }
      if (!t) return; const bw = up.get(t[1].trim()), ba = up.get(t[2].trim()); if (bw == null || ba == null) return;
      const k = ba + "|" + bw, d = duels.get(k) || { ba, bw, b: 0, r: 0, out: 0 }; if (b.badge?.kind !== "wide") d.b++; d.r += b.badge?.kind === "wide" ? 0 : r; if (b.badge?.kind === "wicket") d.out++; duels.set(k, d); }); });
  // 3. duel of the week: the batter v bowler pairing with the most balls
  const du = [...duels.values()].sort((a, b) => b.b - a.b || b.r - a.r)[0];
  const c3 = du ? card("Duel of the week", `<p class="wa2-duel"><a href="${purl(du.ba)}">${nm(du.ba)}</a> <span>v</span> <a href="${purl(du.bw)}">${nm(du.bw)}</a></p>
    <p class="wa2-big">${du.r}<small> runs off ${du.b} balls${du.out ? `, out ${du.out} time${du.out === 1 ? "" : "s"}` : ", never out"}</small></p>
    <p class="sn-note">${du.out ? "Round to the bowler." : du.r / Math.max(1, du.b) * 100 >= 150 ? "Round to the batter." : "Honours even."} The most balls any batter faced from one bowler ${wk}.</p>`) : "";
  // 4. closest finish: the smallest runs margin, or the chase won with fewest balls left
  const fin = W.WM.map(mm => { const ch = [...mm.s.scorecards].reverse().find(s => s.target); if (!ch || !mm.win) return null;
    return mm.win.name === ch.batting_team ? { mm, k: (ch.balls_left ?? 99) / 6 * 10, t: `${esc(mm.win.short)} chased it down with ${ch.balls_left ?? "?"} ball${ch.balls_left === 1 ? "" : "s"} to spare` } : { mm, k: ch.target - 1 - ch.runs, t: `${esc(mm.win.short)} held on by ${ch.target - 1 - ch.runs} run${ch.target - 1 - ch.runs === 1 ? "" : "s"}` }; }).filter(Boolean).sort((a, b) => a.k - b.k)[0];
  const c4 = fin ? card("Closest finish", `<p class="wa2-big"><a href="#match-${fin.mm.id}">#${fin.mm.id}</a></p><p class="wa2-line">${fin.t}.</p>`) : "";
  // 5. toss check
  const tossed = W.WM.filter(mm => mm.m.toss_winner && mm.win), tw = tossed.filter(mm => mm.m.toss_winner === mm.win.name).length;
  const c5 = tossed.length ? card("Toss check", `<p class="wa2-big">${tw}<small> of ${tossed.length}</small></p><p class="wa2-line">matches ${wk} went to the side that won the toss.${tossed.length ? " " + (tw * 2 > tossed.length ? "Call it right and you're halfway there." : tw * 2 < tossed.length ? "Winning the toss didn't help much." : "Even split.") : ""}</p>`) : "";
  // 6. powerplay v death: runs an over in the first two overs and the last two of each innings
  const rr = (r, b) => b ? r1(r / b * 6) : "–", ph = Object.entries(phase);
  const c6 = ph.length ? card("Powerplay v death", `<ul class="wvw">${ph.map(([k, v]) => `<li><span>${k === "t" ? "Tigers" : "Falcons"}</span><b>${rr(v.pp, v.ppb)}</b><small>first 2 overs</small><i>${rr(v.de, v.deb)} last 2</i></li>`).join("")}</ul><p class="sn-note">Runs an over ${wk}, from the ball by ball.</p>`) : "";
  // 7. the season after this week
  const upto = WEEKS.filter(w => w.issue <= W.issue), ms = upto.flatMap(w => w.WM), t = ms.filter(m => m.win?.key === "t").length, f = ms.filter(m => m.win?.key === "f").length;
  const mvc = new Map(); upto.forEach(w => w.mvps.forEach(z => mvc.set(z.id, (mvc.get(z.id) || 0) + 1))); const lead = [...mvc].sort((a, b) => b[1] - a[1]).slice(0, 3);
  const c7 = card("The season after the week", `<p class="wa2-big">${t}–${f}<small> Tigers v Falcons after issue ${W.issue}</small></p><p class="wa2-line">MVP race: ${lead.map(([id, n]) => `<a href="${purl(id)}">${nm(id)}</a> ${n}`).join(" · ")}</p>`);
  return c1 + c2 + c3 + c4 + c5 + c6 + c7;
}

/* ---------------- player page: his points race, week by week and match by match ---------------- */
const PRACE = new Map();
function playerRace(p) {
  const weeks = WEEKS.map(W => { const j = W.ranked.findIndex(e => e.id === p.id); return j < 0 ? null : { W, e: W.ranked[j], pos: j + 1, of: W.ranked.length, role: W.podium.find(z => z.id === p.id)?.role }; }).filter(Boolean);
  if (!weeks.length) return "";
  const mx = Math.max(1, ...weeks.map(w => Math.max(0, w.e.parts.bat) + Math.max(0, w.e.parts.bowl) + Math.max(0, w.e.parts.fld)));
  const bar = (e, m) => { const pc = v => (Math.max(0, v) / m * 100).toFixed(2) + "%"; return `<div class="race-fill" role="img" aria-label="batting ${e.parts.bat}, bowling ${e.parts.bowl}, fielding ${e.parts.fld}"><i class="rk-r" style="width:${pc(e.parts.bat)}"></i><i class="rk-w" style="width:${pc(e.parts.bowl)}"></i><i class="rk-c" style="width:${pc(e.parts.fld)}"></i></div>`; };
  const row = (cls, n, lab, sub, e, m, title) => `<li class="${p.tm.key}${cls}"><span class="race-n">${n}</span><span class="race-who pr-who"><span><small>${lab}</small><b>${sub}</b></span></span>
    <div class="race-bar">${bar(e, m)}<p class="race-sum">${raceSum(e)}<button type="button" class="rs all" data-pts='${ptsAll(e, title)}'>Full card <b>= ${ptsN(e.pts)}</b></button></p></div>
    <span class="race-pts"><b>${ptsN(e.pts)}</b> pts</span></li>`;
  const wk = weeks.map(w => row(w.role && /MVP/.test(w.role) ? " win" : "", w.pos, `${w.role || "In the running"}${w.e.snMvp ? ' <span class="sn-tag">Scorenama MVP</span>' : ""}`,
    `Issue ${w.W.issue} · ${esc(weekRange(w.W))} · #${w.pos} of ${w.of}`, w.e, mx, `Issue ${w.W.issue} · ${pname(p.id)}`)).join("");
  // match by match, on the same points (worked out once per match and kept)
  const mt = [...M].filter(mm => mm.s.scorecards.some(sc => sc.batting.some(b => b.id === p.id) || sc.bowling.some(b => b.id === p.id))).sort((a, b) => b.date - a.date || b.id - a.id).map(mm => {
    if (!PRACE.has(mm.id)) PRACE.set(mm.id, weekStats([mm], 0).ranked); const R = PRACE.get(mm.id), j = R.findIndex(e => e.id === p.id); return j < 0 ? null : { mm, e: R[j], pos: j + 1, of: R.length, mom: (mm.poms || []).find(z => z.id === p.id) }; }).filter(Boolean);
  const mxm = Math.max(1, ...mt.map(w => Math.max(0, w.e.parts.bat) + Math.max(0, w.e.parts.bowl) + Math.max(0, w.e.parts.fld)));
  const mr = mt.map(w => row(w.mom ? " win" : "", w.pos, `${w.mom ? ((w.mm.poms || []).length > 1 ? "Joint man of the match" : "Man of the match") : (w.mm.win ? (w.mm.win.key === p.tm.key ? "Won" : "Lost") : "")}${w.mom?.snPom ? ' <span class="sn-tag">Scorenama POM</span>' : ""}`,
    `<a href="#match-${w.mm.id}">Match #${w.mm.id}</a> · ${fmtD(w.mm.date, { day: "numeric", month: "short" })} · #${w.pos} of ${w.of}`, w.e, mxm, `Match #${w.mm.id} · ${pname(p.id)}`)).join("");
  const best = [...weeks].sort((a, b) => b.e.pts - a.e.pts)[0], avg = Math.round(weeks.reduce((s, w) => s + w.e.pts, 0) / weeks.length);
  return `<h2 class="sec-t">Points race</h2>
    <div class="pr-facts"><div><b>${weeks.filter(w => /MVP/.test(w.role || "")).length}</b><span>MVP weeks</span></div><div><b>${avg}</b><span>points a week</span></div><div><b>${best.e.pts}</b><span>best week, issue ${best.W.issue}</span></div><div><b>${mt.filter(w => w.mom).length}</b><span>man of the match</span></div></div>
    <h3 class="tbl-title">Week by week</h3><ol class="race-list pr-race">${wk}</ol>
    <h3 class="tbl-title" style="margin-top:26px">Match by match</h3><ol class="race-list pr-race">${mr}</ol>
    <p class="rank-note">The same points as the weekly MVP race; match points are worked out for each match alone. Tap Bat, Bowl, Field or Full card for the breakdown.</p>`;
}

/* ---------------- season page: the top five in each ranking, and their climb since first ranked ---------------- */
function renderSeasonRanks() {
  const el = $("#seasonRanksBody"); if (!el || !WEEKS?.length) return;
  const kinds = [["rBat", "Batting", ""], ["rBowl", "Bowling", ""], ["rAll", "All-rounder", ""], ["rFld", "Fielding", ""]];
  const climbs = [];
  const card = (title, rows, unit) => `<article class="sr-card"><h3 class="tbl-title">${title}</h3><ol class="sr-list">${rows.map(x => `<li class="${x.p.tm.key}"><span class="sr-n">${x.rank}</span><a class="rec-who" href="${purl(x.id)}">${miniThumb(x.p)}<span>${esc(pname(x.id))}</span></a><b>${x.rating}${unit}</b>${x.season === undefined ? "" : `<small class="${x.season > 0 ? "up" : x.season < 0 ? "down" : ""}">${x.season > 0 ? "▲" + x.season : x.season < 0 ? "▼" + -x.season : "="}</small>`}</li>`).join("")}</ol></article>`;
  const cards = kinds.map(([k, t, u]) => { const rows = rankRows(k); rows.forEach(x => { if (x.season > 0) climbs.push({ x, t }); }); return card(t, rows.slice(0, 5), u); });
  // impact: average weekly MVP points (no weekly history, so no climb)
  const imp = [...P.values()].filter(p => p.kImp).sort((a, b) => a.kImp - b.kImp).slice(0, 5).map(p => ({ p, id: p.id, rank: p.kImp, rating: p.rImp }));
  cards.push(card("Impact", imp, " pts/wk"));
  const top = climbs.sort((a, b) => b.x.season - a.x.season).slice(0, 3);
  el.innerHTML = `${top.length ? `<p class="sr-climb"><span class="label">Biggest climbs this season</span>${top.map(c => `<span><b>▲${c.x.season}</b> ${esc(pname(c.x.id))} <small>${c.t.toLowerCase()}, #${c.x.start} → #${c.x.rank}</small></span>`).join("")}</p>` : ""}
    <div class="sr-grid">${cards.join("")}</div>
    <p class="rank-note">▲▼ is places moved since he was first ranked this season. Ratings weight each player's recent matches more. Impact is MVP points a week.</p>`;
}

/* ---------------- season over: the homepage becomes awards night ----------------
   Set SEASON_OVER to false when the next season starts: the weekly homepage comes back as it was. */
const SEASON_OVER = true;
function renderAwardsNight() {
  const sec = $("#awardsnight"), el = $("#awardsNightBody"); if (!sec || !el || !M?.length) return;
  sec.hidden = !SEASON_OVER; ["#nextsunday"].forEach(s => { const n = $(s); if (n && SEASON_OVER) n.dataset.off = "1"; });
  if (!SEASON_OVER) return;
  if (typeof addUniqueAwards === "function") addUniqueAwards();
  const ms = chrono(), t = M.filter(m => m.win?.key === "t").length, f = M.filter(m => m.win?.key === "f").length;
  const inns = M.flatMap(m => m.s.scorecards), runs = inns.reduce((a, sc) => a + sc.runs, 0), sixes = inns.reduce((a, sc) => a + sc.batting.reduce((s, b) => s + b.sixes, 0), 0), wk = inns.reduce((a, sc) => a + sc.wickets, 0);
  const champ = t === f ? null : t > f ? "Tigers" : "Falcons", range = `${fmtD(ms[0].date, { day: "numeric", month: "short" })} – ${fmtD(ms.at(-1).date, { day: "numeric", month: "short", year: "numeric" })}`;
  const fmt = (a, x) => a.dec ? r1(x) : Math.round(x).toLocaleString();
  const card = a => { const h0 = a.list[0]; if (!h0) return ""; const n = a.n(h0), holders = a.list.filter(p => a.n(p) === n), runner = a.list.find(p => a.n(p) !== n);
    return `<article class="an-card">${holders.map(p => `<a class="an-who ${p.tm.key}" href="${purl(p.id)}">${miniThumb(p)}<span><b>${esc(pname(p.id))}</b><small>${esc(p.tm.short)}</small></span></a>`).join("")}
      <p class="kicker">${esc(a.k)}${holders.length > 1 ? " · shared" : ""}</p><p class="an-v"><b>${a.v(h0)}</b> ${esc(n === 1 && a.u1 ? a.u1 : a.u)}</p>
      ${runner ? `<p class="an-next">Runner-up: ${esc(pname(runner.id))}, ${a.v(runner)}</p>` : ""}</article>`; };
  const GROUPS = [["The big three", ["MVP of the season", "Golden Bat", "Golden Ball"]],
    ["Honours", ["Man of the Match", "Six King", "Clutch King", "Most Valuable per Ball", "Iron Man"]],
    ["Batting", ["Batting Strike Rate King", "The Wall", "Mr Consistent", "The Finisher", "Over Destroyer", "Partnership King", "Powerplay Punisher", "The Survivor"]],
    ["Bowling", ["Mr Economy", "Bowling Strike Rate King", "Death-over Specialist", "Dot-ball Machine", "Comeback Kid"]],
    ["Fielding & keeping", ["Safest Hands", "Surest Hands", "Golden Gloves", "Run-out King"]]];
  const byK = new Map(AWARDS.map(a => [a.k, a]));
  const groups = GROUPS.map(([g, ks]) => { const cards = ks.map(k => byK.get(k)).filter(Boolean).map(card).filter(Boolean); return cards.length ? `<section class="an-g${g === "The big three" ? " big" : ""}"><h3 class="wl-h">${g}</h3><div class="an-grid">${cards.join("")}</div></section>` : ""; }).join("");
  // who took home the most silverware
  const cnt = new Map(); AWARDS.forEach(a => { const h0 = a.list[0]; if (!h0) return; const n = a.n(h0); a.list.filter(p => a.n(p) === n).forEach(p => cnt.set(p.id, (cnt.get(p.id) || 0) + 1)); });
  const haul = [...cnt].sort((a, b) => b[1] - a[1]).slice(0, 3);
  el.innerHTML = `<div class="an-hero">
      <figure class="an-art"><picture><source media="(max-width:700px)" srcset="assets/season/last-three-standing-sm.jpg"><img src="assets/season/last-three-standing.jpg" alt="Waqar, Saad and Tassadduq celebrating with every trophy while the rest of the squad scrolls their phones" width="1000" height="1250"></picture>
        <figcaption>The last three standing. Illustration made with ChatGPT.</figcaption></figure>
      <div class="an-copy">
        <p class="kicker">Season 1 · ${esc(range)} · Final whistle</p>
        <h2 class="an-head">Season over.${champ ? ` ${champ} win it <span class="nw">${Math.max(t, f)}–${Math.min(t, f)}.</span>` : ` All square at ${t}–${f}.`}</h2>
        <p class="an-dek">${M.length} matches, ${runs.toLocaleString()} runs, ${sixes.toLocaleString()} sixes and ${wk} wickets. The finale turned into a party of three: Waqar, Saad and Tassadduq turned up, split the silverware, and everyone else caught the highlights on their phones.</p>
        <div class="an-haul"><span class="label">Most silverware</span>${haul.map(([id, n]) => `<a href="${purl(id)}">${miniThumb(P.get(id))}<b>${n}</b><span>${esc(pname(id))}</span></a>`).join("")}</div>
        <p class="an-links"><a class="sn-btn" href="#seasonawards">Every award, every race →</a><a class="sn-btn ghost" href="#season">The season in review</a></p>
      </div></div>
    ${groups}
    <p class="rank-note">The awards are the season's final standings, the same ones in the trophy race on the Season page. The weekly issues are still below.</p>
    ${seasonReviewHTML()}`;
}

/* ---------------- season over: the whole season, chapter by chapter (under the awards) ----------------
   Each chapter has an illustration in assets/season/; if one isn't there yet the chapter shows without it. */
function seasonReviewHTML() {
  const ms = chrono(), all = [...P.values()].filter(p => p.matches);
  const nm = id => esc(pname(id)), who = id => { const p = P.get(id); return p ? `<a class="sr2-who ${p.tm.key}" href="${purl(id)}">${miniThumb(p)}<b>${nm(id)}</b></a>` : ""; };
  const top = (arr, f, n = 5) => arr.filter(p => f(p) > 0).sort((a, b) => f(b) - f(a)).slice(0, n);
  const list = (rows, val, sub) => `<ol class="sr2-list">${rows.map((p, i) => `<li><span class="sr2-n">${i + 1}</span>${who(p.id)}<b class="sr2-big">${val(p)}</b>${sub ? `<small>${sub(p)}</small>` : ""}</li>`).join("")}</ol>`;
  const box = (title, body) => `<div class="sr2-box"><h4 class="tbl-title">${title}</h4>${body}</div>`;
  const chapter = (n, id, img, alt, kicker, head, dek, body) => `<section class="sr2-ch${n % 2 ? "" : " flip"}" id="ch-${id}">
      <div class="sr2-top"><figure class="sr2-art"><img src="assets/season/${img}" alt="${esc(alt)}" loading="lazy" onerror="this.closest('figure').remove()"></figure>
      <div class="sr2-copy"><p class="kicker">Chapter ${n} · ${kicker}</p><h3 class="sr2-head">${head}</h3><p class="sr2-dek">${dek}</p></div></div>
      <div class="sr2-body">${body}</div></section>`;
  const out = [];

  /* 1 · the title race */
  const t = ms.filter(m => m.win?.key === "t").length, f = ms.filter(m => m.win?.key === "f").length;
  let run = 0, best = { n: 0 }, cur = null;
  ms.forEach((m, i) => { const k = m.win?.key; if (k && k === cur) run++; else { cur = k; run = 1; } if (k && run > best.n) best = { n: run, k, end: m }; });
  const runsWins = ms.filter(m => /run/.test(m.margin || "")).sort((a, b) => parseInt(b.margin) - parseInt(a.margin));
  const close = [...ms.filter(m => /run/.test(m.margin || "")).sort((a, b) => parseInt(a.margin) - parseInt(b.margin))][0];
  const strip = `<div class="sr2-strip">${ms.map(m => `<a class="${m.win?.key || "x"}" href="#match-${m.id}" title="${esc(fmtD(m.date, { day: "numeric", month: "short" }))}: ${esc(m.win?.short || "no result")}${m.margin ? " by " + esc(m.margin) : ""}">${m.win?.key === "t" ? "T" : m.win?.key === "f" ? "F" : "–"}</a>`).join("")}</div>`;
  const weeks = [...WEEKS].sort((a, b) => a.issue - b.issue);
  const wkWins = weeks.map(w => { const tw = w.tw || {}, T = tw["Tassadduq Tigers"] || { w: 0 }, F = tw["Farhan Falcons"] || { w: 0 }; return { w, T: T.w, F: F.w }; });
  out.push(chapter(1, "title", "champions.jpg", "Vintage poster: Season 1 champions, Tigers 22, Falcons 9", "The title race",
    `${t > f ? "Tigers" : "Falcons"} ${Math.max(t, f)}, ${t > f ? "Falcons" : "Tigers"} ${Math.min(t, f)}`,
    `${ms.length} matches over ${weeks.length} Sundays. The longest winning run was ${best.n} in a row by the ${best.k === "t" ? "Tigers" : "Falcons"}. ${runsWins[0] ? `The biggest win was by ${esc(runsWins[0].margin)} on ${fmtD(runsWins[0].date, { day: "numeric", month: "short" })}` : ""}${close ? `, the closest by ${esc(close.margin)} on ${fmtD(close.date, { day: "numeric", month: "short" })}.` : "."}`,
    `${box("Every result, in order", strip + `<p class="rank-note">T is a Tigers win, F a Falcons win. Tap one for the scorecard.</p>`)}
     ${box("Sunday by Sunday", `<div class="sr2-weeks">${wkWins.map(x => `<span title="Issue ${x.w.issue}"><i style="--t:${x.T};--f:${x.F}"></i><small>${fmtD(x.w.we || x.w.ws, { day: "numeric", month: "short" })}</small><b>${x.T}–${x.F}</b></span>`).join("")}</div>`)}`));

  /* 2 · the rivalry: the two players who got each other out most */
  let pair = null;
  H.forEach(x => { const y = H.get(x.bowl + "|" + x.bat); if (!y || x.bat > x.bowl) return; const s = x.outs + y.outs; if (!pair || s > pair.s) pair = { a: x.bat, b: x.bowl, ab: x, ba: y, s }; });
  if (pair) {
    const A = P.get(pair.a), B = P.get(pair.b), sr = x => Math.round(x.r / x.b * 100);
    const side = (p, x) => `<div class="sr2-vs-side ${p.tm.key}">${who(p.id)}<p><b>${x.r}</b> runs off ${x.b} balls against him</p><p><b>${x.outs}</b> times out to him · SR ${sr(x)} · ${x.s} sixes</p>
      <p class="sr2-vs-season">Season: ${p.bat.r} runs, ${p.bowl.w} wickets, ${p.mvpN || 0} MVPs, ${p.pomN || 0} player-of-the-match awards</p></div>`;
    out.push(chapter(2, "rivalry", "rivalry.jpg", `Fight poster: ${pname(pair.a)} v ${pname(pair.b)}`, "The rivalry",
      `${nm(pair.a)} v ${nm(pair.b)}`,
      `No two players met more often with bat against ball. ${nm(pair.b)} got ${nm(pair.a)} out ${pair.ab.outs} times; ${nm(pair.a)} got ${nm(pair.b)} ${pair.ba.outs} times. ${pair.ab.r + pair.ba.r} runs were scored between them in ${pair.ab.b + pair.ba.b} balls.`,
      `<div class="sr2-vs">${side(A, pair.ab)}<div class="sr2-vs-mid">v</div>${side(B, pair.ba)}</div>`));
  }

  /* 3 · nemeses and bunnies */
  const hh = [...H.values()].filter(x => x.b >= 12);
  const nem = hh.filter(x => x.outs >= 3).sort((a, b) => b.outs - a.outs || a.r / a.b - b.r / b.b).slice(0, 8);
  const own = hh.filter(x => x.b >= 18).sort((a, b) => b.r / b.b - a.r / a.b).slice(0, 8);
  const inPair = x => pair && [x.bat, x.bowl].sort().join() === [pair.a, pair.b].sort().join(), lead = nem.find(x => !inPair(x)) || nem[0];
  const hrow = (x, main, sub) => `<li>${who(x.bowl)}<span class="sr2-arrow">→</span>${who(x.bat)}<b class="sr2-big">${main}</b><small>${sub}</small></li>`;
  if (nem[0]) out.push(chapter(3, "nemesis", "nemesis.jpg", "Wanted posters of the season's most feared bowlers", "Nemeses",
    `${nm(lead.bowl)} had ${nm(lead.bat)}'s number`,
    `${nm(lead.bowl)} dismissed ${nm(lead.bat)} ${lead.outs} times in ${lead.b} balls. ${own[0] ? `At the other end, ${nm(own[0].bat)} took ${own[0].r} off ${own[0].b} balls from ${nm(own[0].bowl)}${own[0].outs ? `, out only ${own[0].outs === 1 ? "once" : own[0].outs + " times"}` : " without once getting out"}.` : ""}`,
    `<div class="sr2-two">${box("The bowler who owned him", `<ol class="sr2-list sr2-h">${nem.map(x => hrow(x, `${x.outs}×`, `${x.r} off ${x.b}`)).join("")}</ol>`)}
      ${box("The batter who owned him", `<ol class="sr2-list sr2-h">${own.map(x => hrow(x, Math.round(x.r / x.b * 100), `SR · ${x.r} off ${x.b}, ${x.s} sixes, out ${x.outs}`)).join("")}</ol>`)}</div>
      <p class="rank-note">Bowler → batter. 12 balls or more between them for nemeses, 18 for the batters' side. The full grid is in <a href="#matchups">Matchups</a>.</p>`));

  /* 4 · partnerships */
  const stands = buildPartnerships().filter(s => s.ids.length === 2), pairs = new Map();
  stands.forEach(s => { const k = [...s.ids].sort().join("|"), o = pairs.get(k) || { ids: s.ids, r: 0, b: 0, n: 0, best: 0 }; o.r += s.runs; o.b += s.balls; o.n++; o.best = Math.max(o.best, s.runs); pairs.set(k, o); });
  const bigStands = [...stands].sort((a, b) => b.runs - a.runs).slice(0, 5), bestPairs = [...pairs.values()].sort((a, b) => b.r - a.r).slice(0, 5);
  const duo = ids => ids.map(who).join(`<span class="sr2-amp">&</span>`);
  if (bigStands[0]) out.push(chapter(4, "partners", "partners.jpg", "Two batters touching gloves under the floodlights", "Partnerships",
    `${bigStands[0].ids.map(nm).join(" & ")}: ${bigStands[0].runs} together`,
    `The biggest stand of the season came off ${bigStands[0].balls} balls. Over the whole season, ${bestPairs[0].ids.map(nm).join(" and ")} added ${bestPairs[0].r} runs together in ${bestPairs[0].n} stands.`,
    `<div class="sr2-two">${box("Biggest stands", `<ol class="sr2-list sr2-h">${bigStands.map(s => `<li>${duo(s.ids)}<b class="sr2-big">${s.runs}${s.unbroken ? "*" : ""}</b><small>off ${s.balls} · <a href="#match-${s.mm.id}">${fmtD(s.mm.date, { day: "numeric", month: "short" })}</a></small></li>`).join("")}</ol>`)}
      ${box("Best pairs, all season", `<ol class="sr2-list sr2-h">${bestPairs.map(o => `<li>${duo(o.ids)}<b class="sr2-big">${o.r}</b><small>${o.n} stands · best ${o.best} · ${Math.round(o.r / Math.max(o.b, 1) * 100)} SR</small></li>`).join("")}</ol>`)}</div>`));

  /* 5 · six-hitting */
  const inns = ms.flatMap(m => m.s.scorecards.flatMap(sc => sc.batting.map(b => ({ ...b, mm: m }))));
  const sixes = inns.reduce((a, b) => a + (b.sixes || 0), 0), most6 = [...inns].sort((a, b) => b.sixes - a.sixes || b.runs - a.runs).slice(0, 5);
  const s6 = top(all, p => p.bat.s), rate = top(all.filter(p => p.bat.s >= 20), p => p.bat.s / p.bat.b * 100);
  const sixC = new Map(); H.forEach(x => sixC.set(x.bowl, (sixC.get(x.bowl) || 0) + x.s));
  out.push(chapter(5, "sixes", "sixes.jpg", "A yellow ball smashing through the floodlit roof of the cage", "Six-hitting",
    `${sixes.toLocaleString()} sixes`,
    `That is ${r1(sixes / ms.length)} a match. ${s6[0] ? `${nm(s6[0].id)} hit the most, ${s6[0].bat.s}.` : ""} ${most6[0] ? `The most in one innings was ${most6[0].sixes}, by ${nm(P.get(most6[0].id) ? most6[0].id : 0)}.` : ""}`,
    `<div class="sr2-three">${box("Most sixes", list(s6, p => p.bat.s, p => `${p.bat.r} runs`))}
      ${box("Sixes in one innings", `<ol class="sr2-list">${most6.filter(b => P.get(b.id)).map((b, i) => `<li><span class="sr2-n">${i + 1}</span>${who(b.id)}<b class="sr2-big">${b.sixes}</b><small>${b.runs} off ${b.balls} · <a href="#match-${b.mm.id}">${fmtD(b.mm.date, { day: "numeric", month: "short" })}</a></small></li>`).join("")}</ol>`)}
      ${box("A six every …", list(rate.sort((a, b) => a.bat.b / a.bat.s - b.bat.b / b.bat.s), p => r1(p.bat.b / p.bat.s), p => `balls · ${p.bat.s} sixes`))}</div>`));

  /* 6 · bowling */
  const wk = top(all, p => p.bowl.w), eco = all.filter(p => p.bowl.b >= 60).sort((a, b) => a.bowl.econ - b.bowl.econ).slice(0, 5), bsr = all.filter(p => p.bowl.w >= 8).sort((a, b) => a.bowl.sr - b.bowl.sr).slice(0, 5);
  const spells = weeks.map(w => w.spell).filter(Boolean).sort((a, b) => b.w - a.w || a.r - b.r);
  out.push(chapter(6, "bowling", "bowling.jpg", "A golden cricket ball spinning through the stumps", "Bowling",
    `${wk[0] ? `${nm(wk[0].id)}: ${wk[0].bowl.w} wickets` : "The bowlers"}`,
    `${ms.reduce((a, m) => a + m.s.scorecards.reduce((s, sc) => s + sc.wickets, 0), 0)} wickets fell all season. ${eco[0] ? `${nm(eco[0].id)} was the hardest to score off, ${r1(eco[0].bowl.econ)} an over.` : ""} ${spells[0] ? `The spell of the season was ${spells[0].w}/${spells[0].r} by ${nm(spells[0].id)}.` : ""}`,
    `<div class="sr2-three">${box("Most wickets", list(wk, p => p.bowl.w, p => `econ ${r1(p.bowl.econ)}`))}
      ${box("Best economy", list(eco, p => r1(p.bowl.econ), p => `an over · ${p.bowl.w} wkts`))}
      ${box("A wicket every …", list(bsr, p => r1(p.bowl.sr), p => `balls · ${p.bowl.w} wkts`))}</div>
      ${box("Best spell each Sunday", `<div class="sr2-spells">${weeks.filter(w => w.spell).map(w => `<span>${who(w.spell.id)}<b>${w.spell.w}/${w.spell.r}</b><small>${fmtD(w.we || w.ws, { day: "numeric", month: "short" })}</small></span>`).join("")}</div>`)}`));

  /* 7 · fielding */
  const ct = top(all, p => p.fld.c), ro = top(all, p => p.fld.ro), safe = all.filter(p => p.fld.c + p.fld.drop >= 8).sort((a, b) => b.fld.c / (b.fld.c + b.fld.drop) - a.fld.c / (a.fld.c + a.fld.drop)).slice(0, 5);
  out.push(chapter(7, "fielding", "fielding.jpg", "A fielder diving full length to take a catch in the cage", "Fielding",
    `${ct[0] ? `${nm(ct[0].id)}: ${ct[0].fld.c} catches` : "In the field"}`,
    `${all.reduce((a, p) => a + p.fld.c, 0)} catches and ${all.reduce((a, p) => a + p.fld.ro, 0)} run-outs all season. ${safe[0] ? `${nm(safe[0].id)} had the safest hands, holding ${Math.round(safe[0].fld.c / (safe[0].fld.c + safe[0].fld.drop) * 100)}% of his chances.` : ""}`,
    `<div class="sr2-three">${box("Most catches", list(ct, p => p.fld.c))}${box("Most run-outs", list(ro, p => p.fld.ro))}${box("Safest hands", list(safe, p => Math.round(p.fld.c / (p.fld.c + p.fld.drop) * 100) + "%", p => `${p.fld.c} held, ${p.fld.drop} dropped`))}</div>`));

  /* 8 · hall of shame, all in good fun */
  const ducks = top(all, p => p.bat.ducks), drops = top(all, p => p.fld.drop), wides = top(all, p => p.bowl.wd + p.bowl.nb), hit = all.filter(p => sixC.get(p.id)).sort((a, b) => sixC.get(b.id) - sixC.get(a.id)).slice(0, 5);
  out.push(chapter(8, "shame", "shame.jpg", "A cartoon duck in a cricket cap holding a dropped ball", "Hall of shame",
    "The ones we'd rather forget",
    `All in good fun. ${drops[0] ? `${nm(drops[0].id)} put down ${drops[0].fld.drop} chances.` : ""} ${hit[0] ? `${nm(hit[0].id)} was hit for ${sixC.get(hit[0].id)} sixes.` : ""} ${ducks[0] ? `${nm(ducks[0].id)} made ${ducks[0].bat.ducks} ducks.` : ""}`,
    `<div class="sr2-four">${box("Most ducks", list(ducks, p => p.bat.ducks))}${box("Most drops", list(drops, p => p.fld.drop))}${box("Most wides & no-balls", list(wides, p => p.bowl.wd + p.bowl.nb))}${box("Most sixes conceded", list(hit, p => sixC.get(p.id)))}</div>
      <p class="rank-note">More in the <a href="#shame">Hall of shame</a>.</p>`));

  /* 9 · week by week */
  out.push(chapter(9, "weeks", "weeks.jpg", "A vintage wall calendar of fourteen Sundays, each marked with a cricket ball", "Week by week",
    `${weeks.length} Sundays, ${weeks.length} issues`,
    `Who was MVP each week, the best knock, the best spell and how many sixes flew. The full issue for every week is in the <a href="#archive">Season archive</a>.`,
    `<div class="tbl-wrap"><table class="data sr2-wt"><thead><tr><th>Issue</th><th style="text-align:left">Sunday</th><th>Result</th><th style="text-align:left">MVP</th><th style="text-align:left">Top knock</th><th style="text-align:left">Best spell</th><th>Runs</th><th>Sixes</th></tr></thead><tbody>${weeks.map(w => { const tw = w.tw || {}, T = tw["Tassadduq Tigers"] || { w: 0 }, F = tw["Farhan Falcons"] || { w: 0 };
      return `<tr><td>${w.issue}</td><td class="nm">${fmtD(w.we || w.ws, { day: "numeric", month: "short" })}</td><td>${T.w}–${F.w}</td><td class="nm">${(w.mvps || []).map(x => plink(x.id, short(x.id))).join(", ")}</td><td class="nm">${w.knock ? `${plink(w.knock.id, short(w.knock.id))} ${w.knock.r}${w.knock.no ? "*" : ""} (${w.knock.b})` : "–"}</td><td class="nm">${w.spell ? `${plink(w.spell.id, short(w.spell.id))} ${w.spell.w}/${w.spell.r}` : "–"}</td><td>${w.runs}</td><td>${w.sixes}</td></tr>`; }).join("")}</tbody></table></div>`));

  /* 10 · every player's season */
  const cnt = new Map(); AWARDS.forEach(a => { const h0 = a.list[0]; if (!h0) return; const n = a.n(h0); a.list.filter(p => a.n(p) === n).forEach(p => cnt.set(p.id, (cnt.get(p.id) || 0) + 1)); });
  const roster = [...all].sort((a, b) => b.matches - a.matches || b.bat.r - a.bat.r);
  out.push(chapter(10, "squad", "farewell.jpg", "An empty floodlit box-cricket cage at night after the last match", "The whole squad",
    `${roster.length} players, one season`,
    `Everyone who played, with their season in one card: most matches first.`,
    `<div class="sr2-roster">${roster.map(p => `<a class="sr2-pc ${p.tm.key}" href="${purl(p.id)}">${miniThumb(p)}<span class="sr2-pn"><b>${nm(p.id)}</b><small>${esc(p.tm.short)} · ${p.matches} matches${cnt.get(p.id) ? ` · ${cnt.get(p.id)} award${cnt.get(p.id) > 1 ? "s" : ""}` : ""}</small></span>
      <span class="sr2-ps"><span><b>${p.bat.r}</b>runs</span><span><b>${Math.round(p.bat.sr || 0)}</b>SR</span><span><b>${p.bat.s}</b>6s</span><span><b>${p.bowl.w}</b>wkts</span><span><b>${p.bowl.b ? r1(p.bowl.econ) : "–"}</b>econ</span><span><b>${p.fld.c}</b>ct</span><span><b>${p.mvpN || 0}</b>MVP</span><span><b>${p.kAll ? "#" + p.kAll : "–"}</b>rank</span></span></a>`).join("")}</div>`));

  const pc = playerChaptersHTML(out.length + 1);
  return `<div class="sr2"><div class="sr2-intro"><p class="kicker">The season review</p><h2 class="hd">Season 1, chapter by chapter</h2><p>${out.length} chapters: the title race, the rivalry, nemeses, partnerships, the sixes, the bowling, the fielding, the hall of shame, every Sunday and every player, then a chapter for each player.</p>
    <nav class="sr2-toc">${["title", "rivalry", "nemesis", "partners", "sixes", "bowling", "fielding", "shame", "weeks", "squad"].map((k, i) => `<a href="#ch-${k}" data-ch="${k}">${i + 1}. ${["The title race", "The rivalry", "Nemeses", "Partnerships", "Six-hitting", "Bowling", "Fielding", "Hall of shame", "Week by week", "The whole squad"][i]}</a>`).join("")}</nav>
    <nav class="sr2-toc sr2-toc-p"><span class="label">The players</span>${pc.toc.map(([s, n]) => `<a href="#ch-${s}" data-ch="${s}">${esc(n)}</a>`).join("")}</nav></div>${out.join("")}${pc.html}<p class="sr2-end">See you in Season 2.</p></div>`;
}
document.addEventListener("click", e => { const a = e.target.closest?.(".sr2-toc a"); if (!a) return; e.preventDefault(); document.getElementById("ch-" + a.dataset.ch)?.scrollIntoView({ behavior: "smooth", block: "start" }); });

/* ---------------- season over: one chapter per player, each with his own illustration ----------------
   Image: assets/season/players/<slug>.jpg (the chapter shows without it until it's there). */
function playerChaptersHTML(start) {
  const nm = id => esc(pname(id)), all = [...P.values()].filter(p => p.matches);
  const regulars = all.filter(p => p.matches >= 3).sort((a, b) => b.matches - a.matches || b.bat.r - a.bat.r), guests = all.filter(p => p.matches < 3);
  const wonBy = new Map(); AWARDS.forEach(a => { const h0 = a.list[0]; if (!h0) return; const n = a.n(h0); a.list.filter(p => a.n(p) === n).forEach(p => { if (!wonBy.has(p.id)) wonBy.set(p.id, []); wonBy.get(p.id).push(a.k); }); });
  const stands = buildPartnerships().filter(s => s.ids.length === 2);
  const inns = M.flatMap(m => m.s.scorecards.flatMap(sc => sc.batting.map(b => ({ ...b, mm: m }))));
  const who = id => { const p = P.get(id); return p ? `<a class="sr2-who ${p.tm.key}" href="${purl(id)}">${miniThumb(p)}<b>${nm(id)}</b></a>` : ""; };
  const stat = (v, l) => `<span><b>${v}</b>${l}</span>`;
  const RK = [["kBat", "batting"], ["kBowl", "bowling"], ["kAll", "all-rounder"], ["kFld", "fielding"], ["kImp", "impact"]];
  const one = (p, n) => {
    const hv = [...H.values()], faced = hv.filter(x => x.bat === p.id), bowled = hv.filter(x => x.bowl === p.id);
    const nemesis = faced.filter(x => x.outs).sort((a, b) => b.outs - a.outs || a.r / a.b - b.r / b.b)[0];
    const bunny = bowled.filter(x => x.outs).sort((a, b) => b.outs - a.outs || a.r / a.b - b.r / b.b)[0];
    const fav = faced.filter(x => x.b >= 12).sort((a, b) => b.r / b.b - a.r / a.b)[0];
    const pairs = new Map(); stands.filter(s => s.ids.includes(p.id)).forEach(s => { const o = s.ids.find(i => i !== p.id), q = pairs.get(o) || { id: o, r: 0, n: 0, best: 0 }; q.r += s.runs; q.n++; q.best = Math.max(q.best, s.runs); pairs.set(o, q); });
    const partner = [...pairs.values()].sort((a, b) => b.r - a.r)[0];
    const hi = inns.filter(b => b.id === p.id).sort((a, b) => b.runs - a.runs || a.balls - b.balls)[0];
    const sixInn = inns.filter(b => b.id === p.id).sort((a, b) => b.sixes - a.sixes)[0];
    const won = wonBy.get(p.id) || [], ranks = RK.filter(([k]) => p[k]).map(([k, l]) => ({ k, l, v: p[k] })).sort((a, b) => a.v - b.v);
    const bb = p.bowl.best;
    // the story, in plain sentences, from his numbers
    const lines = [];
    lines.push(`${p.matches} matches for the ${esc(p.tm.short)}: ${p.bat.r.toLocaleString()} runs at a strike rate of ${Math.round(p.bat.sr || 0)}${p.bat.s ? ` with ${p.bat.s} sixes` : ""}${p.bowl.w ? `, ${p.bowl.w} wickets at ${r1(p.bowl.econ)} an over` : ""}${p.fld.c ? ` and ${p.fld.c} catches` : ""}.`);
    if (p.mvpN || p.pomN) lines.push(`${p.mvpN ? `MVP of the week ${p.mvpN === 1 ? "once" : p.mvpN + " times"}` : ""}${p.mvpN && p.pomN ? ", " : ""}${p.pomN ? `player of the match ${p.pomN === 1 ? "once" : p.pomN + " times"}` : ""}.`.replace(/^./, c => c.toUpperCase()));
    if (ranks[0]) lines.push(`Finished the season ranked #${ranks[0].v} for ${ranks[0].l}${ranks[1] ? ` and #${ranks[1].v} for ${ranks[1].l}` : ""}.`);
    if (won.length) lines.push(`Took home ${won.length === 1 ? "one award" : won.length + " awards"}: ${won.slice(0, 6).map(esc).join(", ")}${won.length > 6 ? ` and ${won.length - 6} more` : ""}.`);
    const facts = [
      hi && ["Best innings", `${hi.runs}${hi.out === "not out" || !hi.out ? "*" : ""}`, `off ${hi.balls} · <a href="#match-${hi.mm.id}">${fmtD(hi.mm.date, { day: "numeric", month: "short" })}</a>`],
      bb && bb.w && ["Best spell", `${bb.w}/${bb.r}`, `in ${bb.b} balls`],
      sixInn && sixInn.sixes && ["Most sixes in an innings", sixInn.sixes, `${sixInn.runs} off ${sixInn.balls}`],
      nemesis && ["His nemesis", who(nemesis.bowl), `got him out ${nemesis.outs}× · ${nemesis.r} off ${nemesis.b}`],
      bunny && ["His bunny", who(bunny.bat), `got him out ${bunny.outs}× · ${bunny.r} off ${bunny.b}`],
      fav && ["Loved facing", who(fav.bowl), `${fav.r} off ${fav.b} · SR ${Math.round(fav.r / fav.b * 100)}`],
      partner && ["Best partner", who(partner.id), `${partner.r} runs in ${partner.n} stands · best ${partner.best}`],
    ].filter(Boolean);
    return `<section class="sr2-ch sr2-pl${n % 2 ? "" : " flip"} ${p.tm.key}" id="ch-${p.slug}">
      <div class="sr2-top"><figure class="sr2-art"><img src="assets/season/players/${p.slug}.jpg" alt="Illustration of ${esc(pname(p.id))}" loading="lazy" onerror="this.closest('figure').remove()"></figure>
      <div class="sr2-copy"><p class="kicker">Chapter ${n} · ${esc(p.tm.short)}${p.job ? ` · ${esc(p.job)}` : ""}</p><h3 class="sr2-head"><a href="${purl(p.id)}">${nm(p.id)}</a></h3>${p.title ? `<p class="sr2-pt">${esc(p.title)}</p>` : ""}
        <p class="sr2-dek">${lines.join(" ")}</p>
        <div class="sr2-ps sr2-pbig">${stat(p.bat.r.toLocaleString(), "runs")}${stat(Math.round(p.bat.sr || 0), "SR")}${stat(p.bat.s, "sixes")}${stat(p.bowl.w, "wkts")}${stat(p.bowl.b ? r1(p.bowl.econ) : "–", "econ")}${stat(p.fld.c, "catches")}${stat(p.mvpN || 0, "MVPs")}${stat(won.length, "awards")}</div></div></div>
      <div class="sr2-body"><div class="sr2-facts">${facts.map(([l, v, s]) => `<div class="sr2-fact"><span class="label">${l}</span><div class="sr2-fv">${v}</div><small>${s}</small></div>`).join("")}</div>
      ${ranks.length ? `<p class="sr2-ranks">${ranks.map(r => `<span>#${r.v} <small>${r.l}</small></span>`).join("")}</p>` : ""}</div></section>`;
  };
  const html = regulars.map((p, i) => one(p, start + i)).join("");
  const g = guests.length ? `<section class="sr2-ch" id="ch-guests"><div class="sr2-copy"><p class="kicker">Chapter ${start + regulars.length} · Guest stars</p><h3 class="sr2-head">Guest stars</h3><p class="sr2-dek">They dropped in for a match or two and left their mark.</p></div>
      <div class="sr2-body sr2-roster">${guests.map(p => `<a class="sr2-pc ${p.tm.key}" href="${purl(p.id)}">${miniThumb(p)}<span class="sr2-pn"><b>${nm(p.id)}</b><small>${esc(p.tm.short)} · ${p.matches} match${p.matches > 1 ? "es" : ""}</small></span><span class="sr2-ps"><span><b>${p.bat.r}</b>runs</span><span><b>${p.bat.s}</b>6s</span><span><b>${p.bowl.w}</b>wkts</span><span><b>${p.fld.c}</b>ct</span></span></a>`).join("")}</div></section>` : "";
  return { html: html + g, toc: regulars.map(p => [p.slug, pname(p.id)]) };
}
