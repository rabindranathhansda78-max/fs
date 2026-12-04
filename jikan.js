(function(){
var cache=null,p=null;
window.loadJikan=function(){
if(cache)return Promise.resolve(cache);
if(p)return p;
p=fetch("https://api.jikan.moe/v4/top/anime?limit=20&sfw=true").then(function(r){if(!r.ok)throw new Error(r.status);return r.json();}).then(function(d){cache=(d.data||[]).filter(function(a){return a.images&&a.images.jpg;}).map(function(a){var img=a.images.jpg.large_image_url||a.images.jpg.image_url;return{id:"mal:"+a.mal_id,name:a.title_english||a.title,poster:img,background:img,releaseInfo:a.year?String(a.year):"",imdbRating:a.score?Number(a.score).toFixed(1):"",genres:(a.genres||[]).map(function(g){return g.name;}),description:a.synopsis||"",type:"anime"};});return cache;}).catch(function(){p=null;return[];});
return p;};
})();
