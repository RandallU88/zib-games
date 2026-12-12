/* Urwin Homeschool Fitness: plays the newest workout and shows a running "All Workouts" list. Data: videos.json */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var v = $('v'), msg = $('msg');
  var MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  var DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  var vids = [], cur = null;

  function fmtDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s || '');
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return DAYS[d.getDay()] + ', ' + MONTHS[d.getMonth()] + ' ' + d.getDate();
  }
  function fmtTime(t) {
    if (!isFinite(t) || t < 0) t = 0;
    var m = Math.floor(t / 60), s = Math.floor(t % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function sub(x) {
    var bits = [fmtDate(x.date)];
    if (x.minutes) bits.push(x.minutes + ' min');
    return bits.filter(Boolean).join(' \u00b7 ');
  }
  function show(el, on) { el.hidden = !on; }

  function fail(text) {
    msg.textContent = text; show(msg, true);
    ['screen','meta','seekbar','ctl'].forEach(function (i) { show($(i), false); });
  }

  function setPlayUi() {
    var playing = !v.paused && !v.ended;
    $('playlabel').textContent = playing ? 'Pause' : (v.ended ? 'Replay' : 'Play');
    $('playicon').innerHTML = playing ? '<path d="M6 4.5h4.2v15H6zM13.8 4.5H18v15h-4.2z"/>' : '<path d="M7 4.5v15l13-7.5z"/>';
  }

  function load(x, autoplay) {
    cur = x;
    v.pause();
    v.poster = x.poster || '';
    v.src = x.file;
    v.load();
    $('kick').textContent = (x === vids[0] ? 'Newest workout' : 'Workout') + (sub(x) ? ' \u00b7 ' + sub(x) : '');
    $('title').textContent = x.title || 'Workout';
    $('note').textContent = x.note || sub(x);
    $('cur').textContent = '0:00'; $('dur').textContent = '0:00'; $('seek').value = 0;
    show(msg, false);
    ['screen','meta','seekbar','ctl'].forEach(function (i) { show($(i), true); });
    setPlayUi();
    renderList();
    if (autoplay) { var p = v.play(); if (p && p.catch) p.catch(function () { setPlayUi(); }); }
  }

  function bringPlayerIntoView() {
    // On stacked layouts (portrait, phones) scroll so the player is visible after picking a workout.
    var side = window.matchMedia('(orientation: landscape) and (min-width: 700px)');
    if (side.matches) return;
    var top = document.querySelector('.top');
    var y = top ? top.getBoundingClientRect().top + window.pageYOffset : 0;
    try { window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); } catch (e) { window.scrollTo(0, Math.max(0, y)); }
  }

  function renderList() {
    var ul = $('list'); ul.innerHTML = '';
    show($('side'), vids.length > 0);
    vids.forEach(function (x, i) {
      var active = x === cur;
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.className = 'item' + (active ? ' active' : '');
      b.setAttribute('data-id', x.id || x.date || '');
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (active) b.setAttribute('aria-current', 'true');
      if (x.poster) { var im = document.createElement('img'); im.alt = ''; im.src = x.poster; im.loading = 'lazy'; b.appendChild(im); }
      var w = document.createElement('span'); w.className = 'txt';
      var t = document.createElement('span'); t.className = 't'; t.textContent = x.title || 'Workout';
      var s = document.createElement('span'); s.className = 's'; s.textContent = sub(x);
      w.appendChild(t); w.appendChild(s);
      var tags = document.createElement('span'); tags.className = 'tags';
      if (i === 0) { var n = document.createElement('span'); n.className = 'tag newest'; n.textContent = 'Newest'; tags.appendChild(n); }
      if (active) { var p = document.createElement('span'); p.className = 'tag playing'; p.textContent = 'Playing'; p.setAttribute('data-state', ''); tags.appendChild(p); }
      if (tags.childNodes.length) w.appendChild(tags);
      b.appendChild(w);
      b.setAttribute('aria-label', (x.title || 'Workout') + ', ' + sub(x) + (i === 0 ? ', newest' : '') + (active ? ', selected' : ''));
      b.addEventListener('click', function () {
        if (x !== cur) load(x, true);
        else if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () { setPlayUi(); }); }
        bringPlayerIntoView();
      });
      li.appendChild(b); ul.appendChild(li);
    });
  }

  function updateBadge() {
    var el = $('list').querySelector('.tag.playing');
    if (el) el.textContent = 'Playing';
  }

  $('play').addEventListener('click', function () {
    if (v.ended) v.currentTime = 0;
    if (v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () { setPlayUi(); }); } else v.pause();
  });
  $('full').addEventListener('click', function () {
    if (v.webkitEnterFullscreen && !v.requestFullscreen) { v.webkitEnterFullscreen(); }
    else if (v.requestFullscreen) { v.requestFullscreen().catch(function () { if (v.webkitEnterFullscreen) v.webkitEnterFullscreen(); }); }
    else if (v.webkitRequestFullscreen) v.webkitRequestFullscreen();
  });
  $('back').addEventListener('click', function () { v.currentTime = Math.max(0, v.currentTime - 15); });
  $('fwd').addEventListener('click', function () { v.currentTime = Math.min(v.duration || 1e9, v.currentTime + 15); });
  var seeking = false, sk = $('seek');
  sk.addEventListener('input', function () { seeking = true; if (v.duration) { v.currentTime = v.duration * sk.value / 1000; $('cur').textContent = fmtTime(v.currentTime); } });
  sk.addEventListener('change', function () { seeking = false; });
  v.addEventListener('timeupdate', function () {
    if (seeking || !v.duration) return;
    sk.value = Math.round(v.currentTime / v.duration * 1000); $('cur').textContent = fmtTime(v.currentTime);
  });
  v.addEventListener('loadedmetadata', function () { $('dur').textContent = fmtTime(v.duration); });
  ['play','pause','ended'].forEach(function (e) { v.addEventListener(e, function () { setPlayUi(); }); });
  v.addEventListener('error', function () { if (cur) fail('This workout video could not load. Check your connection and reload the page.'); });

  var req = new XMLHttpRequest();
  req.open('GET', 'videos.json?v=2&t=' + Date.now());
  req.onload = function () {
    var data;
    try { data = JSON.parse(req.responseText); } catch (e) { return fail('The workout list could not be read.'); }
    vids = (data.videos || []).filter(function (x) { return x && x.file; });
    // newest first: by date, then by position in the file (later entries win ties)
    vids = vids.map(function (x, i) { return { x: x, i: i }; }).sort(function (a, b) {
      var da = a.x.date || '', db = b.x.date || '';
      return da < db ? 1 : da > db ? -1 : b.i - a.i;
    }).map(function (o) { return o.x; });
    if (!vids.length) return fail('No workout yet. Check back soon.');
    load(vids[0], false);
  };
  req.onerror = function () { fail('The workout list could not load.'); };
  req.send();
})();
