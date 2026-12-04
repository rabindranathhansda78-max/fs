(function () {
var Q = "query($page:Int){Page(page:$page,perPage:20){media(type:ANIME,sort:POPULARITY_DESC,isAdult:false){id title{english romaji} coverImage{extraLarge} bannerImage description(asHtml:false) startDate{year} averageScore genres episodes status}}}";
var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (x) { return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[x]; }); };

function toMeta(a) {
  var name = (a.title && (a.title.english || a.title.romaji)) || "Untitled";
  var m = {
    id: "anilist:" + a.id,
    name: name,
    poster: (a.coverImage && a.coverImage.extraLarge) || "",
    background: a.bannerImage || (a.coverImage && a.coverImage.extraLarge) || "",
    releaseInfo: a.startDate && a.startDate.year ? String(a.startDate.year) : "",
    imdbRating: a.averageScore ? (a.averageScore / 10).toFixed(1) : "",
    genres: a.genres || [],
    description: (a.description || "").replace(/<[^>]+>/g, "").trim(),
    type: "anime",
    episodes: a.episodes || null,
    status: a.status || ""
  };
  return m;
}

function loadAnime() {
  return fetch("https://graphql.anilist.co", {
    method: "POST",
    headers: {"Content-Type": "application/json", "Accept": "application/json"},
    body: JSON.stringify({query: Q, variables: {page: 1}})
  }).then(function (r) {
    if (!r.ok) throw new Error("HTTP " + r.status);
    return r.json();
  }).then(function (d) {
    return ((d.data && d.data.Page && d.data.Page.media) || []).filter(function (a) { return a.coverImage && a.coverImage.extraLarge; }).map(toMeta);
  });
}

window.loadAnime = loadAnime;
window.animeCache = null;
})();
