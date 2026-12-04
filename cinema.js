(function () {
var $ = function (id) { return document.getElementById(id); };
var SP = [0.5, 1, 1.25, 1.5, 2];
var c = null, tick = null, hide = null, drag = false;
var httpUrl = function (u) { return /^https?:\/\//i.test(u || "") ? u : ""; };
var ytId = function (v) { v = String(v || ""); if (/^[\w-]{11}$/.test(v)) return v; var m = v.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{11})/); return m ? m[1] : ""; };
var fmt = function (t) { t = t > 0 ? Math.floor(t) : 0; var h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), s = t % 60; var p = function (n) { return String(n).padStart(2, "0"); }; return h ? h + ":" + p(m) + ":" + p(s) : m + ":" + p(s); };
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (x) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]; }); };

function listOf(m) {
  var out = [], seen = {};
  function add(t) { if (!seen[t.key]) { seen[t.key] = 1; out.push(t); } }
  (m.trailerStreams || []).forEach(function (t) { var id = ytId(t && t.ytId); if (id) add({ kind: "yt", key: id, id: id, title: t.title || "Trailer " + (out.length + 1) }); });
  (m.trailers || []).forEach(function (t) {
    var src = t && t.source, id = ytId(src), u = httpUrl(src);
    if (id) add({ kind: "yt", key: id, id: id, title: t.title || "Trailer " + (out.length + 1) });
    else if (u && /\.(mp4|webm)(\?|#|$)/i.test(u)) add({ kind: "file", key: u, src: u, title: t.title || "Trailer " + (out.length + 1) });
  });
  return out;
}

function loadYT() {
  return new Promise(function (res, rej) {
    if (window.YT && YT.Player) return res();
    var prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () { if (prev) prev(); res(); };
    if (!$("ytApi")) { var s = document.createElement("script"); s.id = "ytApi"; s.src = "https://www.youtube.com/iframe_api"; s.onerror = function () { rej(new Error("yt")); }; document.head.appendChild(s); }
    setTimeout(function () { if (!(window.YT && YT.Player)) rej(new Error("timeout")); }, 15000);
  });
}

function build() {
  if ($("cn")) return;
  var d = document.createElement("div");
  d.id = "cn"; d.className = "cn";
  d.innerHTML =
    '<div class="cn-bg" id="cnBg"></div>' +
    '<header class="cn-top"><button class="cn-ib" id="cnBack" aria-label="Back">&#8249;</button><div class="cn-brand">CineVault Cinema</div><button class="cn-ib" id="cnClose" aria-label="Close">&times;</button></header>' +
    '<div class="cn-scroll">' +
      '<div class="cn-screen" id="cnScreen">' +
        '<div class="cn-media" id="cnMedia"></div>' +
        '<div class="cn-cover" id="cnCover"><button class="cn-play" id="cnPlay" aria-label="Play trailer">&#9654;</button><span>Play trailer</span></div>' +
        '<div class="cn-tap" id="cnTap" hidden></div>' +
        '<div class="cn-load" id="cnLoad" hidden><i></i></div>' +
        '<div class="cn-err" id="cnErr" hidden><b id="cnErrT"></b><span id="cnErrS"></span><button class="cn-retry" id="cnRetry">Retry</button></div>' +
        '<div class="cn-ctl" id="cnCtl" hidden>' +
          '<input type="range" class="cn-seek" id="cnSeek" min="0" max="1000" value="0" aria-label="Seek">' +
          '<div class="cn-row">' +
            '<button class="cn-b" id="cnTogg" aria-label="Play or pause">&#9654;</button>' +
            '<button class="cn-b" id="cnMute" aria-label="Mute">&#128266;</button>' +
            '<input type="range" class="cn-vol" id="cnVol" min="0" max="100" value="100" aria-label="Volume">' +
            '<span class="cn-time" id="cnTime">0:00 / 0:00</span>' +
            '<select class="cn-sp" id="cnSp" aria-label="Speed">' + SP.map(function (v) { return '<option value="' + v + '"' + (v === 1 ? " selected" : "") + ">" + v + "x</option>"; }).join("") + "</select>" +
            '<button class="cn-b" id="cnFs" aria-label="Fullscreen">&#x26F6;</button>' +
          "</div>" +
        "</div>" +
      "</div>" +
      '<div class="cn-info"><div class="cn-meta" id="cnMeta"></div><h2 id="cnTitle"></h2><div class="cn-gen" id="cnGen"></div><p id="cnDesc"></p>' +
        '<div class="cn-more" id="cnMore" hidden><h4>More videos</h4><div class="cn-chips" id="cnChips"></div></div></div>' +
    "</div>";
  document.body.appendChild(d);
  $("cnBack").onclick = $("cnClose").onclick = function () { window.closePlayer(); };
  $("cnPlay").onclick = play;
  $("cnRetry").onclick = play;
  $("cnTap").onclick = function () { if ($("cnCtl").classList.contains("hide")) wake(); else toggle(); };
  $("cnTogg").onclick = toggle;
  $("cnMute").onclick = mute;
  $("cnVol").oninput = function (e) { setVol(+e.target.value); };
  $("cnSp").onchange = function (e) { rate(+e.target.value); };
  $("cnFs").onclick = fs;
  var sk = $("cnSeek");
  sk.oninput = function () { drag = true; $("cnTime").textContent = fmt(sk.value / 1000 * dur()) + " / " + fmt(dur()); };
  sk.onchange = function () { drag = false; seekTo(sk.value / 1000 * dur()); };
  $("cnChips").onclick = function (e) { var b = e.target.closest("[data-i]"); if (b) choose(+b.dataset.i); };
}

function dur() { try { if (c && c.yt) return c.yt.getDuration() || 0; if (c && c.v && isFinite(c.v.duration)) return c.v.duration; } catch (e) {} return 0; }

function teardown() {
  if (!c) return;
  if (c.yt) { try { c.yt.destroy(); } catch (e) {} c.yt = null; }
  if (c.v) { var v = c.v; c.v = null; v.onerror = null; try { v.pause(); v.removeAttribute("src"); v.load(); } catch (e) {} }
  $("cnMedia").innerHTML = "";
}

function update() {
  if (!c) return;
  var t = 0, d = 0, p = true, mu = false;
  try {
    if (c.yt) { var s = c.yt.getPlayerState(); t = c.yt.getCurrentTime() || 0; d = c.yt.getDuration() || 0; p = !(s === 1 || s === 3); mu = c.yt.isMuted(); }
    else if (c.v) { t = c.v.currentTime || 0; d = isFinite(c.v.duration) ? c.v.duration : 0; p = c.v.paused; mu = c.v.muted; }
  } catch (e) {}
  c.playing = !!(c.yt || c.v) && !p;
  $("cn").classList.toggle("playing", c.playing);
  $("cnTime").textContent = fmt(t) + " / " + fmt(d);
  if (!drag && d > 0) $("cnSeek").value = Math.round(t / d * 1000);
  $("cnTogg").innerHTML = p ? "&#9654;" : "&#10074;&#10074;";
  $("cnMute").innerHTML = mu ? "&#128263;" : "&#128266;";
}

function wake() {
  var k = $("cnCtl");
  k.classList.remove("hide");
  clearTimeout(hide);
  hide = setTimeout(function () { if (c && c.playing) k.classList.add("hide"); }, 3000);
}

function fail(msg, tok) {
  if (!c || c.tok !== tok) return;
  teardown();
  $("cnLoad").hidden = true; $("cnCtl").hidden = true; $("cnTap").hidden = true;
  $("cnErrT").textContent = "Playback failed";
  $("cnErrS").textContent = msg;
  $("cnErr").hidden = false;
  update();
}

function startYT(id, tok) {
  loadYT().then(function () {
    if (!c || c.tok !== tok) return;
    var h = document.createElement("div");
    $("cnMedia").appendChild(h);
    c.yt = new YT.Player(h, {
      videoId: id, width: "100%", height: "100%",
      playerVars: { autoplay: 1, controls: 0, rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3 },
      events: {
        onReady: function (e) { e.target.setPlaybackRate(+$("cnSp").value); e.target.setVolume(+$("cnVol").value); e.target.playVideo(); },
        onStateChange: function (e) { if (c && c.tok === tok) { $("cnLoad").hidden = !(e.data === 3 || e.data === -1); update(); } },
        onError: function (e) { fail(e.data === 150 || e.data === 101 ? "The owner doesn't allow this trailer to play here." : e.data === 100 ? "This trailer was removed or made private." : "This trailer can't be played here.", tok); }
      }
    });
  }, function () { fail("The player couldn't load. Check your connection and try again.", tok); });
}

function startFile(src, tok) {
  var v = document.createElement("video");
  v.playsInline = true; v.preload = "auto"; v.src = src;
  v.volume = $("cnVol").value / 100;
  v.playbackRate = +$("cnSp").value;
  v.onwaiting = function () { $("cnLoad").hidden = false; };
  v.oncanplay = v.onplaying = function () { $("cnLoad").hidden = true; update(); };
  v.onplay = v.onpause = update;
  v.onerror = function () { fail("This video file couldn't be played. Its format may not be supported.", tok); };
  $("cnMedia").appendChild(v);
  c.v = v;
  v.play().catch(function () { update(); });
}

function play() {
  if (!c || !c.list.length) return;
  teardown();
  var t = c.list[c.i], tok = c.tok = {};
  $("cnCover").hidden = true; $("cnErr").hidden = true;
  $("cnLoad").hidden = false; $("cnTap").hidden = false; $("cnCtl").hidden = false;
  wake();
  if (t.kind === "yt") startYT(t.id, tok); else startFile(t.src, tok);
}

function toggle() {
  if (!c) return;
  if (!c.yt && !c.v) return play();
  try {
    if (c.yt) { var s = c.yt.getPlayerState(); (s === 1 || s === 3) ? c.yt.pauseVideo() : c.yt.playVideo(); }
    else { c.v.paused ? c.v.play().catch(function () {}) : c.v.pause(); }
  } catch (e) {}
  wake();
}

function seekTo(t) { if (!c) return; try { if (c.yt) c.yt.seekTo(t, true); else if (c.v) c.v.currentTime = t; } catch (e) {} wake(); }

function mute() { if (!c) return; try { if (c.yt) (c.yt.isMuted() ? c.yt.unMute() : c.yt.mute()); else if (c.v) c.v.muted = !c.v.muted; } catch (e) {} update(); }

function setVol(v) {
  if (!c) return;
  try { if (c.yt) { c.yt.setVolume(v); v > 0 ? c.yt.unMute() : c.yt.mute(); } if (c.v) { c.v.volume = v / 100; c.v.muted = v === 0; } } catch (e) {}
  update();
}

function rate(r) { if (!c) return; try { if (c.yt) c.yt.setPlaybackRate(r); else if (c.v) c.v.playbackRate = r; } catch (e) {} }

function fs() {
  var f = $("cnScreen");
  var on = document.fullscreenElement || document.webkitFullscreenElement;
  try {
    if (!on) { var req = f.requestFullscreen || f.webkitRequestFullscreen; if (req) req.call(f).then ? req.call(f).then(lock) : (req.call(f), lock()); }
    else { try { screen.orientation.unlock(); } catch (e) {} (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
  } catch (e) {}
}
function lock() { try { screen.orientation.lock("landscape").catch(function () {}); } catch (e) {} }

function info() {
  var m = c.m, yr = m.releaseInfo || m.year || "";
  var meta = [yr, m.runtime, m.imdbRating ? "★ " + m.imdbRating : ""].filter(Boolean);
  $("cnMeta").textContent = meta.join("  ·  ");
  $("cnTitle").textContent = m.name || "";
  $("cnGen").innerHTML = (m.genres || []).slice(0, 4).map(function (g) { return "<span>" + esc(g) + "</span>"; }).join("");
  $("cnDesc").textContent = m.description || "";
  $("cnMore").hidden = c.list.length < 2;
  if (c.list.length < 2) return;
  var poster = httpUrl(m.poster) || httpUrl(m.background);
  $("cnChips").innerHTML = c.list.map(function (t, i) {
    var img = t.kind === "yt" ? "https://i.ytimg.com/vi/" + t.id + "/hqdefault.jpg" : poster;
    return '<button class="cn-th' + (i === c.i ? " on" : "") + '" data-i="' + i + '"><img src="' + esc(img) + '" alt="" loading="lazy"><span>' + esc(t.title) + "</span></button>";
  }).join("");
}

function choose(i) {
  if (!c || !c.list[i]) return;
  teardown();
  c.i = i;
  info();
  play();
}

window.playTrailer = function (m) {
  if (!m) return;
  build();
  var p = httpUrl(m.poster) || httpUrl(m.background);
  var bg = p ? 'url("' + p.replace(/"/g, "%22") + '")' : "none";
  $("cnBg").style.backgroundImage = bg;
  $("cnCover").style.backgroundImage = bg;
  c = { m: m, list: listOf(m), i: 0, yt: null, v: null, tok: {}, playing: false };
  $("cn").classList.add("open");
  document.body.style.overflow = "hidden";
  info();
  $("cnCover").hidden = false; $("cnErr").hidden = true;
  $("cnLoad").hidden = true; $("cnTap").hidden = true; $("cnCtl").hidden = true;
  if (!c.list.length) {
    $("cnCover").hidden = true;
    $("cnErrT").textContent = "Trailer is not available yet.";
    $("cnErrS").textContent = "No trailer has been added for this title.";
    $("cnRetry").hidden = true;
    $("cnErr").hidden = false;
  }
  clearInterval(tick);
  tick = setInterval(update, 250);
  update();
  if (!history.state || !history.state.cn) history.pushState({ cn: 1 }, "");
};

window.closePlayer = function (fromPop) {
  if (!c) return;
  teardown();
  c = null;
  clearInterval(tick); clearTimeout(hide);
  $("cn").classList.remove("open");
  document.body.style.overflow = "";
  if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
  try { screen.orientation.unlock(); } catch (e) {}
  if (fromPop !== true && history.state && history.state.cn) history.back();
};

window.addEventListener("popstate", function () { if (c) window.closePlayer(true); });
document.addEventListener("keydown", function (e) {
  if (!c) return;
  if (e.key === "Escape") window.closePlayer();
  else if (e.key === " " && e.target.tagName !== "INPUT") { e.preventDefault(); toggle(); }
});
})();
