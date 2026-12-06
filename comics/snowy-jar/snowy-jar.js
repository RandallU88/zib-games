/* The Snowy Thankful Jar: animated reader + private family narration recorder.
   No audio is loaded or created until a person taps play on their own recording. */
(function () {
  "use strict";
  var S = window.JAR_STORY;
  var NP = S.pages.length;
  var $ = function (id) { return document.getElementById(id); };
  var reduceMQ = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduce = !!(reduceMQ && reduceMQ.matches);
  document.body.classList.toggle("reduce-motion", reduce);
  var ext = (function () { try { return document.createElement("canvas").toDataURL("image/webp").indexOf("data:image/webp") === 0 ? "webp" : "jpg"; } catch (e) { return "jpg"; } })();
  var NARRATORS = ["Randall", "Logan", "Savannah", "Katie", "Family"];
  window.__jar = { audioCreated: 0, errors: [] };

  function fmt(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); }
  function fmt1(s) { var w = Math.floor(s); return Math.floor(w / 60) + ":" + String(w % 60).padStart(2, "0"); }
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function pageImg(n) { return S.art + "page-" + String(n).padStart(2, "0") + "." + ext; }

  /* ---------------- Timeline + page rendering ---------------- */
  var tl = { idx: 0, t: 0, playing: true, speed: 1, hold: false, auto: false, cur: null, endedAt: 0 };
  var turning = false;
  var flakeSets = [];
  var scaler = $("scaler"), flipper = $("flipper"), stage = $("stage");

  function fit() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h) return;
    var s = Math.min(w / S.w, h / S.h) * 0.985;
    scaler.style.transform = "scale(" + s.toFixed(4) + ")";
  }
  window.addEventListener("resize", fit);
  window.addEventListener("orientationchange", function () { setTimeout(fit, 120); });
  if (window.ResizeObserver) new ResizeObserver(fit).observe(stage);

  function buildPage(i) {
    var page = S.pages[i];
    var sheet = el("div", "sheetpage");
    sheet.dataset.page = page.n;
    var shade = el("div", "flipshade");
    var obj = { page: page, el: sheet, shade: shade, panels: [], beats: [], bi: 0 };
    page.panels.forEach(function (pn, k) {
      var b = pn.box;
      /* Ken Burns moves the whole framed panel (wrapper), never the art inside it, so lettering at the panel edges is never cropped. */
      var pw = el("div", "pw m-" + (page.n === 1 ? "none" : pn.motion[0]));
      pw.style.left = b[0] + "px"; pw.style.top = b[1] + "px"; pw.style.width = b[2] + "px"; pw.style.height = b[3] + "px";
      pw.style.transformOrigin = pn.motion[1];
      pw.style.setProperty("--md", Math.max(8, page.dur - pn.at + 4) + "s");
      var p = el("div", "panel");
      p.style.width = b[2] + "px"; p.style.height = b[3] + "px";
      pw.appendChild(p);
      if (page.n === 1) { p.style.borderRadius = "0"; p.classList.add("cover"); }
      p.dataset.panel = pn.i;
      var art = el("img", "art" + (page.n === 1 ? " m-soft" : ""));
      art.alt = ""; art.draggable = false; art.src = pageImg(page.n);
      art.style.left = (-b[0]) + "px"; art.style.top = (-b[1]) + "px";
      if (page.n === 1) { var fx = pn.motion[1].split(" "); art.style.transformOrigin = (b[0] + parseFloat(fx[0]) / 100 * b[2]) + "px " + (b[1] + parseFloat(fx[1]) / 100 * b[3]) + "px"; art.style.setProperty("--md", Math.max(8, page.dur - pn.at + 4) + "s"); }
      p.appendChild(art);
      var po = { pn: pn, el: p, pw: pw, art: art, shown: false, flakes: null };
      (pn.fx || []).forEach(function (f) { addFx(po, f, b); });
      obj.panels.push(po);
      sheet.appendChild(pw);
      (pn.beats || []).forEach(function (bt) { obj.beats.push({ t: bt.t, type: bt.type, po: po, done: false }); });
    });
    obj.beats.sort(function (a, b) { return a.t - b.t; });
    sheet.appendChild(shade);
    if (page.n === 1) sheet.querySelector(".panel").classList.add("nobox");
    return obj;
  }
  function addFx(po, f, b) {
    if (reduce) { if (f.t === "glow" || f.t === "lamp") staticGlow(po, f); return; }
    var p = po.el;
    if (f.t === "snow") {
      var r = f.rect || [0, 0, b[2], b[3]];
      var cv = el("canvas", "fxcv");
      cv.width = r[2]; cv.height = r[3];
      cv.style.left = r[0] + "px"; cv.style.top = r[1] + "px"; cv.style.width = r[2] + "px"; cv.style.height = r[3] + "px";
      var n = Math.min(70, Math.round(r[2] * r[3] / 3200));
      var fl = [];
      for (var i = 0; i < n; i++) fl.push({ x: Math.random() * r[2], y: Math.random() * r[3], r: 1 + Math.random() * 2.6, v: 14 + Math.random() * 26, d: Math.random() * 6.28, a: 6 + Math.random() * 14 });
      p.appendChild(cv);
      (po.flakes = po.flakes || []).push({ cv: cv, ctx: cv.getContext("2d"), fl: fl, w: r[2], h: r[3] });
    } else if (f.t === "glow" || f.t === "lamp") {
      var g = el("div", "fxglow fx-" + f.t);
      var rad = f.r || 60, col = f.c || "255,200,100";
      g.style.left = (f.x - rad) + "px"; g.style.top = (f.y - rad) + "px"; g.style.width = (rad * 2) + "px"; g.style.height = (rad * 2) + "px";
      g.style.background = "radial-gradient(circle,rgba(" + col + ",.75),rgba(" + col + ",.25) 50%,transparent 72%)";
      g.style.animation = (f.t === "lamp" ? "fx-lamp 3.1s" : "fx-glow 2.6s") + " ease-in-out infinite";
      p.appendChild(g);
      po.glow = po.glow || { x: f.x, y: f.y };
    } else if (f.t === "fire") {
      var fi = el("div", "fxfire");
      fi.style.left = (f.x - 80) + "px"; fi.style.top = (f.y - 80) + "px"; fi.style.width = "160px"; fi.style.height = "160px";
      fi.style.animation = "fx-fire 1.3s ease-in-out infinite";
      p.appendChild(fi);
      po.glow = po.glow || { x: f.x, y: f.y };
    }
  }
  function staticGlow(po, f) {
    var g = el("div", "fxglow");
    var rad = f.r || 60, col = f.c || "255,200,100";
    g.style.left = (f.x - rad) + "px"; g.style.top = (f.y - rad) + "px"; g.style.width = rad * 2 + "px"; g.style.height = rad * 2 + "px";
    g.style.background = "radial-gradient(circle,rgba(" + col + ",.6),transparent 70%)"; g.style.opacity = ".5";
    po.el.appendChild(g);
  }
  (function injectKeyframes() {
    var s = document.createElement("style");
    s.textContent = "@keyframes fx-glow{0%,100%{opacity:.25;transform:scale(.9)}50%{opacity:.8;transform:scale(1.1)}}" +
      "@keyframes fx-lamp{0%,100%{opacity:.35}30%{opacity:.6}55%{opacity:.4}80%{opacity:.7}}" +
      "@keyframes fx-fire{0%,100%{opacity:.5;transform:scale(.92)}20%{opacity:.85;transform:scale(1.08)}45%{opacity:.6;transform:scale(.97)}70%{opacity:.9;transform:scale(1.12)}}" +
      "body.paused *{animation-play-state:paused !important}";
    document.head.appendChild(s);
  })();

  function revealPanel(po, animate) {
    if (po.shown) return;
    po.shown = true;
    po.el.classList.add("in"); po.pw.classList.add("on");
    if (animate && !reduce && po.el.animate) {
      po.el.animate([{ opacity: 0, transform: "translateY(26px) scale(.93)" }, { opacity: 1, transform: "none" }], { duration: 520, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }
  function hidePanel(po) { po.shown = false; po.el.classList.remove("in"); po.pw.classList.remove("on"); }

  function fireBeat(b) {
    if (reduce || !b.po.el.animate) return;
    var e = b.po.el;
    if (b.type === "shake") e.animate([{ transform: "translateX(0)" }, { transform: "translateX(-7px) rotate(-.4deg)" }, { transform: "translateX(6px) rotate(.4deg)" }, { transform: "translateX(-4px)" }, { transform: "translateX(0)" }], { duration: 380, easing: "ease-out" });
    else if (b.type === "pop") e.animate([{ transform: "scale(1)" }, { transform: "scale(1.035)" }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
    else if (b.type === "hop") e.animate([{ transform: "translateY(0)" }, { transform: "translateY(-16px)" }, { transform: "translateY(0)" }, { transform: "translateY(-6px)" }, { transform: "translateY(0)" }], { duration: 560, easing: "ease-out" });
    else if (b.type === "glint") {
      var sp = el("div", "spark", "\u2726");
      var g = b.po.glow || { x: b.po.pn.box[2] / 2, y: b.po.pn.box[3] / 3 };
      sp.style.cssText = "position:absolute;z-index:6;pointer-events:none;font-size:64px;line-height:1;color:#fff;text-shadow:0 0 14px #ffe08a,0 0 30px #ffd15a;left:" + (g.x - 32) + "px;top:" + (g.y - 36) + "px";
      e.appendChild(sp);
      var a = sp.animate([{ opacity: 0, transform: "scale(.2) rotate(0deg)" }, { opacity: 1, transform: "scale(1.15) rotate(45deg)", offset: .45 }, { opacity: 0, transform: "scale(.3) rotate(90deg)" }], { duration: 1100, easing: "ease-in-out" });
      a.onfinish = function () { if (sp.parentNode) sp.parentNode.removeChild(sp); };
    }
  }

  /* Seek the timeline. animate=true reveals panels with their entrance; false snaps. */
  function seek(t, animate) {
    var c = tl.cur; if (!c) return;
    tl.t = t;
    c.panels.forEach(function (po) {
      if (po.pn.at <= t) revealPanel(po, animate); else if (po.shown) hidePanel(po);
    });
    c.bi = 0;
    c.beats.forEach(function (b, i) { b.done = b.t <= t; if (b.done) c.bi = i + 1; });
    activeLine(true);
  }

  function setPage(i, obj) {
    tl.idx = i; tl.cur = obj; tl.t = 0; tl.endedAt = 0; tl.speed = 1;
    $("counter").textContent = "Page " + (i + 1) + " of " + NP;
    $("btn-prev").disabled = i === 0;
    $("btn-next").disabled = i === NP - 1;
    var dots = $("dots").children;
    for (var d = 0; d < dots.length; d++) dots[d].className = d === i ? "on" : "";
    try { history.replaceState(null, "", "#" + (i + 1)); } catch (e) {}
    rec.onPageChange();
  }

  function showFirst(i) {
    var obj = buildPage(i);
    flipper.appendChild(obj.el);
    setPage(i, obj);
    seek(0, false);
  }

  function turn(to, opts) {
    opts = opts || {};
    if (turning || to < 0 || to >= NP || to === tl.idx) return Promise.resolve();
    var dir = to > tl.idx ? 1 : -1;
    var old = tl.cur;
    var obj = buildPage(to);
    turning = true;
    var done;
    var pr = new Promise(function (r) { done = r; });
    function finish() {
      if (old.el.parentNode) old.el.parentNode.removeChild(old.el);
      obj.el.style.zIndex = ""; obj.el.style.transform = ""; obj.el.style.opacity = "";
      turning = false; done();
    }
    if (reduce || !obj.el.animate) {
      flipper.appendChild(obj.el);
      setPage(to, obj); seek(0, false); finish(); return pr;
    }
    var dur = 720;
    if (dir > 0) {
      obj.el.style.zIndex = 1; old.el.style.zIndex = 2;
      flipper.insertBefore(obj.el, old.el);
      setPage(to, obj); seek(0, false);
      old.shade.style.opacity = 1;
      old.shade.animate([{ opacity: 0 }, { opacity: 1, offset: .4 }, { opacity: 0 }], { duration: dur });
      var a = old.el.animate([{ transform: "rotateY(0deg)", opacity: 1 }, { transform: "rotateY(-100deg)", opacity: 1, offset: .85 }, { transform: "rotateY(-105deg)", opacity: 0 }], { duration: dur, easing: "cubic-bezier(.45,.05,.3,1)", fill: "forwards" });
      a.onfinish = finish;
    } else {
      obj.el.style.zIndex = 2; old.el.style.zIndex = 1;
      flipper.appendChild(obj.el);
      setPage(to, obj); seek(0, false);
      var b = obj.el.animate([{ transform: "rotateY(-105deg)", opacity: 0 }, { transform: "rotateY(-100deg)", opacity: 1, offset: .15 }, { transform: "rotateY(0deg)", opacity: 1 }], { duration: dur, easing: "cubic-bezier(.3,.05,.2,1)" });
      b.onfinish = finish;
    }
    return pr;
  }

  function goPage(i) { if (rec.recording) rec.stop(); return turn(i); }
  function next() { return goPage(tl.idx + 1); }
  function prev() { return goPage(tl.idx - 1); }

  var last = 0;
  function frame(now) {
    var dt = Math.min(0.1, (now - last) / 1000); last = now;
    var c = tl.cur;
    if (c && !document.hidden) {
      if (tl.playing && !tl.hold) {
        tl.t += dt * tl.speed;
        c.panels.forEach(function (po) { if (!po.shown && tl.t >= po.pn.at) revealPanel(po, true); });
        while (c.bi < c.beats.length && c.beats[c.bi].t <= tl.t) { if (!c.beats[c.bi].done) fireBeat(c.beats[c.bi]); c.beats[c.bi].done = true; c.bi++; }
        if (tl.t >= c.page.dur + 1.5 && tl.auto && !turning && !story.active && tl.idx < NP - 1) next();
        activeLine(false);
      }
      if (!reduce && !tl.paused) {
        c.panels.forEach(function (po) {
          if (!po.shown || !po.flakes) return;
          po.flakes.forEach(function (fs) {
            var ctx = fs.ctx; ctx.clearRect(0, 0, fs.w, fs.h); ctx.fillStyle = "rgba(255,255,255,.88)";
            fs.fl.forEach(function (f) {
              f.y += f.v * dt; f.d += dt * .9; f.x += Math.sin(f.d) * f.a * dt + 3 * dt;
              if (f.y > fs.h + 4) { f.y = -4; f.x = Math.random() * fs.w; }
              if (f.x > fs.w + 4) f.x = -4;
              ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill();
            });
          });
        });
      }
    }
    requestAnimationFrame(frame);
  }

  function setPaused(p) {
    tl.playing = !p; tl.paused = p;
    document.body.classList.toggle("paused", p);
    var b = $("btn-pause");
    b.textContent = p ? "Play animation" : "Pause";
    b.classList.toggle("is-paused", !!p);
    b.setAttribute("aria-label", p ? "Play the animation" : "Pause the animation");
  }
  function replay() { if (rec.recording) return; seek(0, false); setTimeout(function () { setPaused(false); tl.speed = 1; }, 0); }

  /* ---------------- Gestures ---------------- */
  (function gestures() {
    var sx = 0, sy = 0, st = 0, id = null, moved = false;
    stage.addEventListener("pointerdown", function (e) {
      if (id !== null) return;
      id = e.pointerId; sx = e.clientX; sy = e.clientY; st = Date.now(); moved = false;
    });
    stage.addEventListener("pointermove", function (e) {
      if (e.pointerId !== id) return;
      if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) moved = true;
    });
    function up(e) {
      if (e.pointerId !== id) return;
      id = null;
      var dx = e.clientX - sx, dy = e.clientY - sy;
      if (e.type === "pointercancel") return;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { if (dx < 0) next(); else prev(); return; }
      if (!moved && Date.now() - st < 500 && !story.active) skipAhead();
    }
    stage.addEventListener("pointerup", up);
    stage.addEventListener("pointercancel", up);
    document.addEventListener("gesturestart", function (e) { e.preventDefault(); });
    document.addEventListener("gesturechange", function (e) { e.preventDefault(); });
    document.addEventListener("touchmove", function (e) {
      if (e.touches && e.touches.length > 1) e.preventDefault();
    }, { passive: false });
    document.addEventListener("dblclick", function (e) { e.preventDefault(); }, { passive: false });
    document.addEventListener("keydown", function (e) {
      if (/INPUT|TEXTAREA/.test((e.target || {}).tagName || "")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === " " && e.target === document.body) { e.preventDefault(); setPaused(!tl.paused); }
    });
  })();
  function skipAhead() {
    var c = tl.cur; if (!c || rec.recording) return;
    var nx = c.panels.filter(function (po) { return !po.shown; })[0];
    if (nx) seek(nx.pn.at + 0.01, true);
  }

  /* ---------------- Read-along prompt ---------------- */
  var promptItems = [];
  var promptSig = "";
  function target() {
    var page = S.pages[tl.idx];
    if (rec.scope === "panel") { var pn = page.panels[Math.min(rec.panel, page.panels.length) - 1] || page.panels[0]; return { page: page, panel: pn, key: "p" + page.n + "." + pn.i, label: "page " + page.n + ", panel " + pn.i }; }
    return { page: page, panel: null, key: "p" + page.n, label: "page " + page.n };
  }
  function renderPrompt() {
    var tg = target();
    var ol = $("prompt"); ol.innerHTML = ""; promptItems = [];
    var base = tg.panel ? tg.panel.at : 0;
    var panels = tg.panel ? [tg.panel] : tg.page.panels;
    panels.forEach(function (pn) {
      pn.lines.forEach(function (l) {
        var li = el("li");
        var tt = el("span", "pt", fmt1(Math.max(0, l.t - base)));
        var body = el("span");
        var who = el("span", "pw", (tg.page.panels.length > 1 && !tg.panel ? "Panel " + pn.i + " · " : "") + l.who);
        body.appendChild(who); body.appendChild(document.createTextNode(l.say));
        if (l.note) body.appendChild(el("span", "pn", "(" + l.note + ")"));
        li.appendChild(tt); li.appendChild(body); ol.appendChild(li);
        promptItems.push({ t: l.t, li: li });
      });
    });
    promptSig = tg.key; lastActive = -2;
  }
  var lastActive = -2;
  function activeLine(force) {
    if ($("sheet").hidden || !promptItems.length) return;
    var a = -1;
    for (var i = 0; i < promptItems.length; i++) if (promptItems[i].t <= tl.t) a = i;
    if (a === lastActive && !force) return;
    lastActive = a;
    promptItems.forEach(function (p, i) { p.li.classList.toggle("on", i === a); });
    if (a >= 0) { var li = promptItems[a].li, box = $("prompt"); if (li.offsetTop < box.scrollTop || li.offsetTop + li.offsetHeight > box.scrollTop + box.clientHeight) box.scrollTop = li.offsetTop - 30; }
  }

  /* ---------------- IndexedDB (device only) ---------------- */
  var DB = { db: null, ok: true, takes: [], loaded: false };
  function dbOpen() {
    return new Promise(function (res) {
      if (DB.db) return res(true);
      if (!window.indexedDB) { DB.ok = false; return res(false); }
      var rq;
      try { rq = indexedDB.open("urwin-jar-narration", 1); } catch (e) { DB.ok = false; return res(false); }
      rq.onupgradeneeded = function () { rq.result.createObjectStore("takes", { keyPath: "id" }); };
      rq.onsuccess = function () { DB.db = rq.result; res(true); };
      rq.onerror = function () { DB.ok = false; res(false); };
      rq.onblocked = function () { DB.ok = false; res(false); };
    });
  }
  function dbTx(mode, fn) {
    return new Promise(function (res, rej) {
      var tx = DB.db.transaction("takes", mode), st = tx.objectStore("takes"), out = fn(st);
      tx.oncomplete = function () { res(out && out.result); };
      tx.onerror = tx.onabort = function () { rej(tx.error); };
    });
  }
  function dbLoad() {
    return dbOpen().then(function (ok) {
      if (!ok) return;
      return dbTx("readonly", function (st) { return st.getAll(); }).then(function (all) { DB.takes = all || []; DB.loaded = true; });
    }).catch(function () { DB.ok = false; });
  }
  function dbPut(t) { return DB.ok && DB.db ? dbTx("readwrite", function (st) { return st.put(t); }) : Promise.resolve(); }
  function dbDel(id) { return DB.ok && DB.db ? dbTx("readwrite", function (st) { return st.delete(id); }) : Promise.resolve(); }
  function takesFor(narr, key) { return DB.takes.filter(function (t) { return t.narrator === narr && t.key === key; }).sort(function (a, b) { return a.created - b.created; }); }
  function selTake(narr, key) { var l = takesFor(narr, key); var s = l.filter(function (t) { return t.sel; })[0]; return s || l[l.length - 1] || null; }

  /* ---------------- Audio (created only on a tap on a user take) ---------------- */
  var audio = null, audioUrl = null, audioTake = null, onEnd = null;
  function getAudio() {
    if (!audio) {
      audio = new Audio(); audio.preload = "none"; window.__jar.audioCreated++;
      audio.addEventListener("timeupdate", playerUi);
      audio.addEventListener("play", playerUi); audio.addEventListener("pause", playerUi);
      audio.addEventListener("ended", function () { playerUi(); if (onEnd) { var f = onEnd; onEnd = null; f(true); } });
      audio.addEventListener("error", function () { if (onEnd) { var f = onEnd; onEnd = null; f(false); } rec.say("That recording could not be played on this device.", true); });
    }
    return audio;
  }
  function loadBlob(take) {
    var a = getAudio();
    if (audioTake !== take) {
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      audioUrl = URL.createObjectURL(take.blob); audioTake = take; a.src = audioUrl;
    }
    return a;
  }
  function stopAudio() { if (audio) { audio.pause(); } onEnd = null; }
  function playerUi() {
    var a = audio, tk = audioTake, playing = a && !a.paused && !a.ended;
    var rp = $("btn-review-play");
    var inReview = rec.pending && tk === rec.pending;
    $("btn-play").textContent = playing && !inReview ? "Pause" : "Play";
    rp.textContent = playing && inReview ? "Pause" : "Play";
    if (tk && a && !inReview) {
      var d = tk.dur || a.duration || 1;
      $("bar-fill").style.width = Math.min(100, (a.currentTime / d) * 100) + "%";
      $("ptime").textContent = fmt(a.currentTime) + " / " + fmt(d);
    }
  }
  function playTake(take) { var a = loadBlob(take); if (a.paused || a.ended) { var p = a.play(); if (p && p.catch) p.catch(function () { rec.say("Tap Play again to start the recording.", true); }); } else a.pause(); }

  /* ---------------- Recorder ---------------- */
  var rec = {
    narrator: lsGet("jar.narrator", "Family"), customs: [], scope: "page", panel: 1,
    recording: false, pending: null, mr: null, stream: null, startedAt: 0, timer: null, confirmDel: null,
    say: function (msg, err) { var s = $("rec-status"); s.textContent = msg || ""; s.className = "status" + (err ? " err" : ""); },
    onPageChange: function () { if (this.scope === "panel" && this.panel > S.pages[tl.idx].panels.length) this.panel = 1; if (!$("sheet").hidden) this.render(); stopAudio(); }
  };
  try { rec.customs = JSON.parse(lsGet("jar.customs", "[]")).filter(function (x) { return typeof x === "string"; }).slice(0, 6); } catch (e) { rec.customs = []; }
  var MIMES = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg;codecs=opus", "audio/aac"];
  function pickMime() {
    if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return "";
    for (var i = 0; i < MIMES.length; i++) { try { if (MediaRecorder.isTypeSupported(MIMES[i])) return MIMES[i]; } catch (e) {} }
    return "";
  }
  function micSupported() { return !!(window.MediaRecorder && navigator.mediaDevices && navigator.mediaDevices.getUserMedia); }

  rec.render = function () {
    var self = this;
    // narrators
    var nc = $("narrators"); nc.innerHTML = "";
    NARRATORS.concat(this.customs).forEach(function (n) {
      var b = el("button", "chip", n); b.type = "button"; b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", n === self.narrator ? "true" : "false");
      b.onclick = function () { if (self.recording) return; self.narrator = n; lsSet("jar.narrator", n); stopAudio(); self.render(); };
      nc.appendChild(b);
    });
    // scope
    Array.prototype.forEach.call($("scope").children, function (b) { b.setAttribute("aria-checked", b.dataset.scope === self.scope ? "true" : "false"); });
    var pc = $("panel-chips"); pc.hidden = this.scope !== "panel"; pc.innerHTML = "";
    if (this.scope === "panel") {
      S.pages[tl.idx].panels.forEach(function (pn) {
        var b = el("button", "chip", String(pn.i)); b.type = "button"; b.setAttribute("role", "radio");
        b.setAttribute("aria-label", "Panel " + pn.i); b.setAttribute("aria-checked", pn.i === self.panel ? "true" : "false");
        b.onclick = function () { if (self.recording) return; self.panel = pn.i; stopAudio(); setPaused(true); seek(pn.at + 0.01, false); self.render(); };
        pc.appendChild(b);
      });
    }
    this.highlight();
    renderPrompt(); activeLine(true);
    // record button
    var rb = $("btn-rec");
    rb.classList.toggle("recording", this.recording);
    $("rec-text").textContent = this.recording ? "Stop" : "Record";
    rb.setAttribute("aria-label", this.recording ? "Stop recording" : "Start recording " + this.narrator + " for " + target().label);
    rb.disabled = false;
    // review
    var rv = $("review"); rv.hidden = !this.pending;
    $("recbox").classList.toggle("pending", !!this.pending);
    if (this.pending) {
      $("btn-replace").hidden = !selTake(this.pending.narrator, this.pending.key);
    }
    this.renderTakes();
    this.renderCoverage();
  };
  rec.showReview = function () {
    var rv = $("review");
    var go = function () { if (rv && !rv.hidden && rv.scrollIntoView) { try { rv.scrollIntoView({ block: "nearest" }); } catch (e) { rv.scrollIntoView(false); } } };
    go(); requestAnimationFrame(go); setTimeout(go, 120);
  };
  rec.highlight = function () {
    var c = tl.cur; if (!c) return;
    var open = !$("sheet").hidden && this.scope === "panel";
    c.panels.forEach(function (po) { po.el.classList.toggle("hl", open && po.pn.i === rec.panel); });
  };
  rec.renderTakes = function () {
    var self = this, tg = target();
    var ul = $("takes"); ul.innerHTML = "";
    var list = takesFor(this.narrator, tg.key), sel = selTake(this.narrator, tg.key);
    $("takes-label").textContent = this.narrator + "'s saved takes for " + tg.label;
    if (!list.length) { ul.appendChild(el("li", "none", DB.ok ? "No takes saved yet. Tap Record to make one." : "Saving is not available in this browser.")); }
    list.forEach(function (t, i) {
      var li = el("li", "take" + (sel && sel.id === t.id ? " sel" : ""));
      var pick = el("button", "pick"); pick.type = "button";
      pick.appendChild(document.createTextNode("Take " + (i + 1) + (sel && sel.id === t.id ? " (chosen)" : "")));
      var d = new Date(t.created);
      pick.appendChild(el("small", "", fmt(t.dur) + " long, " + d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) + " " + d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })));
      pick.onclick = function () { self.choose(t); };
      li.appendChild(pick);
      if (self.confirmDel === t.id) {
        var cf = el("div", "confirm");
        var y = el("button", "btn", "Delete"); y.type = "button"; y.onclick = function () { self.remove(t); };
        var n = el("button", "btn", "Keep"); n.type = "button"; n.onclick = function () { self.confirmDel = null; self.renderTakes(); };
        cf.appendChild(y); cf.appendChild(n); li.appendChild(cf);
      } else {
        var del = el("button", "del", "Delete"); del.type = "button"; del.setAttribute("aria-label", "Delete take " + (i + 1));
        del.onclick = function () { self.confirmDel = t.id; self.renderTakes(); };
        li.appendChild(del);
      }
      ul.appendChild(li);
    });
    $("player").hidden = !sel;
    if (sel && audioTake !== sel) { $("bar-fill").style.width = "0"; $("ptime").textContent = "0:00 / " + fmt(sel.dur); }
  };
  rec.renderCoverage = function () {
    var n = 0, self = this;
    S.pages.forEach(function (p) {
      if (selTake(self.narrator, "p" + p.n) || p.panels.some(function (pn) { return selTake(self.narrator, "p" + p.n + "." + pn.i); })) n++;
    });
    $("coverage").textContent = n ? this.narrator + " has narration on " + n + " of " + NP + " pages." : "Record a page or a panel first. Pages without a recording play silently.";
    $("btn-story").textContent = "Play whole story with " + this.narrator + "'s narration";
  };
  rec.choose = function (t) {
    var list = takesFor(t.narrator, t.key); var puts = [];
    list.forEach(function (x) { var s = x.id === t.id; if (!!x.sel !== s) { x.sel = s; puts.push(dbPut(x)); } });
    stopAudio(); audioTake = null;
    Promise.all(puts).then(function () { rec.renderTakes(); loadSelPreview(); });
  };
  function loadSelPreview() { /* no audio is created until Play is tapped */ }
  rec.remove = function (t) {
    var self = this;
    stopAudio(); if (audioTake === t) { audioTake = null; }
    DB.takes = DB.takes.filter(function (x) { return x.id !== t.id; });
    self.confirmDel = null;
    dbDel(t.id).then(function () {
      var rest = takesFor(t.narrator, t.key);
      if (rest.length && !rest.some(function (x) { return x.sel; })) { rest[rest.length - 1].sel = true; return dbPut(rest[rest.length - 1]); }
    }).then(function () { self.say("Take deleted."); self.renderTakes(); self.renderCoverage(); });
  };
  rec.saveTake = function (replace) {
    var self = this, p = this.pending; if (!p) return;
    if (!DB.ok) { this.say("This browser cannot save recordings, so this take cannot be kept. You can still play it until you leave.", true); return; }
    stopAudio();
    var puts = [];
    if (replace) {
      var old = selTake(p.narrator, p.key);
      if (old) { DB.takes = DB.takes.filter(function (x) { return x.id !== old.id; }); puts.push(dbDel(old.id)); }
    }
    takesFor(p.narrator, p.key).forEach(function (x) { if (x.sel) { x.sel = false; puts.push(dbPut(x)); } });
    var t = { id: "t" + Date.now() + Math.random().toString(36).slice(2, 6), narrator: p.narrator, key: p.key, blob: p.blob, mime: p.mime, dur: p.dur, created: Date.now(), sel: true };
    DB.takes.push(t); puts.push(dbPut(t));
    if (navigator.storage && navigator.storage.persist) { try { navigator.storage.persist(); } catch (e) {} }
    Promise.all(puts).then(function () {
      self.pending = null; audioTake = null; self.say("Saved on this device.");
      self.render();
    }).catch(function () { self.say("Saving failed. Your device may be out of space.", true); });
  };
  rec.discard = function () { stopAudio(); audioTake = null; this.pending = null; this.say("Take discarded."); this.render(); };

  rec.start = function () {
    var self = this;
    if (!micSupported()) { this.say("This browser cannot record audio. Try Safari or Chrome on an up to date device. You can still read the comic.", true); return; }
    if (this.recording) return;
    if (this.pending) { this.say("Save or discard your new take first.", true); this.showReview(); return; }
    stopAudio();
    var dropped = false;
    audioTake = null;
    var tg = target(), narr = this.narrator;
    this.say("Asking your device for the microphone...");
    navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }).then(function (stream) {
      var mime = pickMime(), mr;
      try { mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream); }
      catch (e) { stream.getTracks().forEach(function (t) { t.stop(); }); self.say("This browser could not start recording. Try Safari or Chrome.", true); return; }
      var chunks = [];
      self.stream = stream; self.mr = mr;
      mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
      mr.onerror = function () { self.say("Recording hit a problem. Please try again.", true); };
      mr.onstop = function () {
        var dur = (Date.now() - self.startedAt) / 1000;
        stream.getTracks().forEach(function (t) { t.stop(); });
        clearInterval(self.timer); self.timer = null; self.recording = false; self.mr = null; self.stream = null;
        var type = mr.mimeType || mime || "audio/webm";
        var blob = new Blob(chunks, { type: type });
        if (!blob.size || dur < 0.4) { self.say("That take was too short. Tap Record and try again.", true); self.render(); return; }
        self.pending = { blob: blob, mime: type, dur: dur, narrator: narr, key: tg.key, label: tg.label };
        setPaused(true);
        self.say("Listen back, then save it, replace your chosen take, or discard it. (" + narr + ", " + tg.label + ")");
        self.render();
        self.showReview();
      };
      self.startedAt = Date.now(); self.recording = true;
      mr.start(250);
      self.timer = setInterval(function () {
        var s = (Date.now() - self.startedAt) / 1000; $("rec-timer").textContent = fmt(s);
        if (s >= 300) self.stop();
      }, 200);
      $("rec-timer").textContent = "0:00";
      self.say("Recording " + narr + " for " + tg.label + ". Read along, then tap Stop." + (dropped ? " Your earlier unsaved take was dropped." : ""));
      // run the timeline from the start of this page or panel so the read along matches
      setPaused(false); tl.speed = 1;
      seek(tg.panel ? Math.max(0, tg.panel.at - 0.5) : 0, false);
      self.render();
    }).catch(function (err) {
      var n = err && err.name;
      if (n === "NotAllowedError" || n === "SecurityError" || n === "PermissionDeniedError") self.say("The microphone is blocked. On iPad or iPhone, tap the aA icon in Safari, choose Website Settings, and set Microphone to Allow. Then tap Record again.", true);
      else if (n === "NotFoundError" || n === "OverconstrainedError") self.say("No microphone was found on this device.", true);
      else self.say("The microphone could not start. Please try again.", true);
    });
  };
  rec.stop = function () { if (this.mr && this.mr.state !== "inactive") { try { this.mr.stop(); } catch (e) {} } };
  $("btn-rec").addEventListener("click", function () { if (rec.recording) rec.stop(); else rec.start(); });
  $("btn-save-new").addEventListener("click", function () { rec.saveTake(false); });
  $("btn-replace").addEventListener("click", function () { rec.saveTake(true); });
  $("btn-discard").addEventListener("click", function () { rec.discard(); });
  $("btn-review-play").addEventListener("click", function () { if (rec.pending) playTake(rec.pending); });
  $("btn-play").addEventListener("click", function () { var s = selTake(rec.narrator, target().key); if (s) playTake(s); });
  $("btn-rewind").addEventListener("click", function () { var s = selTake(rec.narrator, target().key); if (!s) return; var a = loadBlob(s); a.currentTime = 0; playerUi(); });
  $("btn-custom-add").addEventListener("click", function () {
    var v = $("custom-name").value.replace(/[^\w\s\-'.]/g, "").trim().slice(0, 16);
    if (!v) return;
    if (NARRATORS.concat(rec.customs).indexOf(v) < 0) { rec.customs.push(v); rec.customs = rec.customs.slice(-6); lsSet("jar.customs", JSON.stringify(rec.customs)); }
    rec.narrator = v; lsSet("jar.narrator", v); $("custom-name").value = ""; rec.render();
  });
  Array.prototype.forEach.call($("scope").children, function (b) {
    b.addEventListener("click", function () { if (rec.recording) return; rec.scope = b.dataset.scope; stopAudio(); rec.render(); });
  });
  $("btn-erase").addEventListener("click", function () {
    if (!window.confirm("Erase every recording saved on this device for this comic?")) return;
    stopAudio(); audioTake = null; var ids = DB.takes.map(function (t) { return t.id; }); DB.takes = [];
    Promise.all(ids.map(dbDel)).then(function () { rec.say("All recordings erased from this device."); rec.render(); });
  });
  function openSheet(open) {
    var sh = $("sheet");
    sh.hidden = !open;
    $("btn-rec-toggle").setAttribute("aria-expanded", open ? "true" : "false");
    $("btn-rec-toggle").textContent = open ? "Hide" : "Narrate";
    if (open) {
      if (!micSupported()) rec.say("This browser cannot record audio. You can still read the animated comic.", true);
      dbLoad().then(function () { rec.render(); });
      rec.render();
    } else { rec.highlight(); }
    requestAnimationFrame(fit); setTimeout(fit, 60);
  }
  $("btn-rec-toggle").addEventListener("click", function () { if (rec.recording) return; openSheet($("sheet").hidden); });
  $("btn-sheet-close").addEventListener("click", function () { if (rec.recording) rec.stop(); openSheet(false); });

  /* ---------------- Play the whole story with narration ---------------- */
  var story = { active: false, token: 0, paused: false, cancel: null };
  function sleep(ms, tok) {
    return new Promise(function (res) {
      var t0 = 0, iv = setInterval(function () {
        if (story.token !== tok) { clearInterval(iv); return res(false); }
        if (!story.paused) t0 += 100;
        if (t0 >= ms) { clearInterval(iv); res(true); }
      }, 100);
    });
  }
  function playWait(take, tok) {
    return new Promise(function (res) {
      var a = loadBlob(take); a.currentTime = 0;
      onEnd = function (ok) { res(story.token === tok && ok); };
      story.cancel = function () { res(false); };
      var p = a.play(); if (p && p.catch) p.catch(function () { onEnd = null; res(false); });
    });
  }
  function storyText(s) { $("storybar-text").textContent = s; }
  function playStory() {
    if (story.active || rec.recording) return;
    if (rec.pending) { rec.say("Save or discard your new take first.", true); return; }
    var narr = rec.narrator, tok = ++story.token;
    story.active = true; story.paused = false;
    $("storybar").hidden = false;
    openSheet(false);
    stopAudio();
    (async function () {
      var i = 0;
      try {
        for (i = 0; i < NP; i++) {
          if (story.token !== tok) break;
          if (i !== tl.idx) { await turn(i); if (story.token !== tok) break; }
          var page = S.pages[i];
          setPaused(false);
          var pt = selTake(narr, "p" + page.n);
          var panelTakes = page.panels.map(function (pn) { return selTake(narr, "p" + page.n + "." + pn.i); });
          var anyPanel = panelTakes.some(Boolean);
          storyText("Page " + page.n + " of " + NP + (pt || anyPanel ? " \u00b7 " + narr + "'s voice" : " \u00b7 no recording for this page yet"));
          if (anyPanel) {
            tl.hold = true; seek(0, false);
            for (var k = 0; k < page.panels.length; k++) {
              if (story.token !== tok) break;
              var pn = page.panels[k];
              seek(pn.at + 0.01, true);
              if (panelTakes[k]) { if (!(await playWait(panelTakes[k], tok))) { if (story.token !== tok) break; } await sleep(450, tok); }
              else await sleep(Math.min(4000, Math.max(1500, (pn.end - pn.at) * 350)), tok);
            }
            tl.hold = false;
          } else if (pt) {
            tl.hold = false; tl.speed = Math.max(0.5, Math.min(2, page.dur / (pt.dur + 0.4)));
            seek(0, false); await playWait(pt, tok); tl.speed = 1;
            await sleep(600, tok);
          } else {
            tl.hold = false; tl.speed = 1.6; seek(0, false);
            await sleep((page.dur / 1.6) * 1000, tok); tl.speed = 1;
          }
        }
      } finally {
        tl.hold = false; tl.speed = 1;
        if (story.token === tok) { endStory(); rec.say(i >= NP ? "The story is finished." : ""); }
      }
    })();
  }
  function endStory() {
    story.active = false; story.paused = false; story.token++;
    $("storybar").hidden = true; tl.hold = false; tl.speed = 1; stopAudio();
    if (story.cancel) { var c = story.cancel; story.cancel = null; c(); }
  }
  $("btn-story").addEventListener("click", playStory);
  $("btn-story-stop").addEventListener("click", function () { endStory(); });
  function toggleStoryPause() {
    story.paused = !story.paused;
    setPaused(story.paused);
    if (audio) { if (story.paused) audio.pause(); else if (audioTake && !audio.ended && audio.src) { var p = audio.play(); if (p && p.catch) p.catch(function () {}); } }
  }

  /* ---------------- Wire up ---------------- */
  $("btn-prev").addEventListener("click", prev);
  $("btn-next").addEventListener("click", next);
  $("btn-pause").addEventListener("click", function () { if (story.active) toggleStoryPause(); else setPaused(!tl.paused); });
  $("btn-replay").addEventListener("click", replay);
  $("btn-auto").addEventListener("click", function () { tl.auto = !tl.auto; this.setAttribute("aria-pressed", tl.auto ? "true" : "false"); });
  function onReduceChange() {
    var now = !!(reduceMQ && reduceMQ.matches);
    if (now === reduce) return;
    reduce = now;
    document.body.classList.toggle("reduce-motion", reduce);
    if (turning) { setTimeout(onReduceChange, 800); reduce = !now; return; }
    var c = tl.cur; if (!c) return;
    var t = tl.t, old = c;
    var obj = buildPage(tl.idx);
    flipper.insertBefore(obj.el, old.el);
    flipper.removeChild(old.el);
    tl.cur = obj;
    seek(t, false);
  }
  if (reduceMQ) { if (reduceMQ.addEventListener) reduceMQ.addEventListener("change", onReduceChange); else if (reduceMQ.addListener) reduceMQ.addListener(onReduceChange); }
  document.addEventListener("visibilitychange", function () { last = performance.now(); });
  window.addEventListener("error", function (e) { window.__jar.errors.push(String(e.message)); });

  (function init() {
    var dots = $("dots"); for (var i = 0; i < NP; i++) dots.appendChild(document.createElement("i"));
    var start = parseInt((location.hash || "").replace("#", ""), 10);
    if (!(start >= 1 && start <= NP)) start = 1;
    fit();
    showFirst(start - 1);
    window.__jar.api = { turn: function (i) { return turn(i); }, state: function () { return { idx: tl.idx, t: tl.t, paused: !!tl.paused, shown: tl.cur.panels.filter(function (p) { return p.shown; }).length, panels: tl.cur.panels.length }; } };
    requestAnimationFrame(function (n) { last = n; requestAnimationFrame(frame); });
  })();
})();
