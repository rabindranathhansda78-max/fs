(function () {
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (x) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]; }); };
var UA = {headers: {"User-Agent": "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/120 Mobile Safari/537.36"}};
var cache = {};

function isSeries(m) { return m && (m.type === "series" || m.type === "tv"); }

function loadSeries(id) {
  if (cache[id]) return Promise.resolve(cache[id]);
  return fetch("https://v3-cinemeta.strem.io/meta/series/" + encodeURIComponent(id) + ".json")
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) { cache[id] = d.meta || {}; return cache[id]; });
}

function seasonsOf(meta) {
  var map = {};
  (meta.videos || []).forEach(function (v) {
    var s = v.season;
    if (s == null || s === 0) return;
    (map[s] = map[s] || []).push(v);
  });
  return Object.keys(map).map(Number).sort(function (a, b) { return a - b; }).map(function (n) {
    return { num: n, eps: map[n].sort(function (a, b) { return (a.episode || 0) - (b.episode || 0); }) };
  });
}

function fmtDate(s) {
  if (!s) return "";
  var d = new Date(s);
  return isNaN(d) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function renderEpisodes(seasons, idx) {
  var season = seasons[idx];
  var box = $("sxList");
  if (!season) { box.innerHTML = '<p class="msg">No episodes listed yet.</p>'; return; }
  box.innerHTML = season.eps.map(function (e) {
    var img = e.thumbnail && /^https?:\/\//.test(e.thumbnail) ? e.thumbnail : "";
    var desc = e.overview || e.description || "";
    var when = fmtDate(e.released || e.firstAired);
    return '<div class="sx-ep">' +
      '<div class="sx-thumb">' + (img ? '<img src="' + esc(img) + '" alt="" loading="lazy" onerror="this.remove()">' : "") + '<span>&#9654;</span></div>' +
      '<div class="sx-info">' +
        '<div class="sx-no">Episode ' + esc(e.episode || e.number || "") + (when ? " · " + esc(when) : "") + '</div>' +
        '<h3>' + esc(e.name || e.title || "Episode " + (e.episode || "")) + '</h3>' +
        (desc ? '<p>' + esc(desc) + '</p>' : "") +
      '</div></div>';
  }).join("");
}

function renderSeasons(seasons, idx) {
  $("sxSeasons").innerHTML = seasons.map(function (s, i) {
    return '<button class="sx-season' + (i === idx ? " on" : "") + '" data-si="' + i + '">Season ' + s.num + '<em>' + s.eps.length + ' ep</em></button>';
  }).join("");
}

function mountSeries(m) {
  var host = document.querySelector("#panel .dv-body");
  if (!host || $("sxRoot")) return;
  var root = document.createElement("section");
  root.id = "sxRoot";
  root.className = "sx-eps";
  root.innerHTML = '<div class="sec-h"><h2>Episodes</h2></div><div id="sxSeasons" class="sx-seasons"></div><div id="sxList" class="sx-list"><div class="sx-loading"></div></div>';
  host.insertBefore(root, $("dvRecs") || null);
  loadSeries(m.id).then(function (meta) {
    var seasons = seasonsOf(meta);
    if (!seasons.length) {
      $("sxSeasons").remove();
      $("sxList").innerHTML = '<p class="msg">No episode list is available for this series yet.</p>';
      return;
    }
    var idx = 0;
    renderSeasons(seasons, idx);
    renderEpisodes(seasons, idx);
    root.addEventListener("click", function (e) {
      var b = e.target.closest("[data-si]");
      if (!b) return;
      idx = +b.dataset.si;
      renderSeasons(seasons, idx);
      renderEpisodes(seasons, idx);
    });
  }).catch(function () {
    $("sxList").innerHTML = '<p class="msg">Couldn\'t load episodes. Check your connection and try again.</p>';
  });
}

var origOpen = window.openSheet;
window.openSheet = function (id) {
  var m = window.store && window.store[id];
  origOpen.apply(this, arguments);
  if (!isSeries(m)) return;
  var panel = $("panel");
  var meta = [];
  if (m.releaseInfo || m.year) meta.push(m.releaseInfo || m.year);
  if (m.imdbRating) meta.push("★ " + m.imdbRating);
  var kick = panel.querySelector(".dv-kick");
  if (kick) kick.textContent = "Series";
  var rt = panel.querySelector(".dv-meta");
  if (rt) rt.innerHTML = '<span>' + esc(m.releaseInfo || m.year || "") + '</span>' + (m.imdbRating ? '<span class="dv-star">★ ' + esc(m.imdbRating) + '</span>' : "");
  mountSeries(m);
};
})();
