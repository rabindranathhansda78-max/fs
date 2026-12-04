(function(){
var api="https://www.wikidata.org/w/api.php?origin=*&format=json&";
function get(u){return fetch(u).then(function(r){return r.json();});}
window.wdSearch=function(q){
return get(api+"action=wbsearchentities&search="+encodeURIComponent(q)+"&language=en&type=item&limit=8").then(function(d){
var ids=(d.search||[]).map(function(x){return x.id;});
if(!ids.length)return[];
return get(api+"action=wbgetentities&props=labels|descriptions|claims&languages=en&ids="+ids.join("|")).then(function(e){
var out=[];
Object.keys(e.entities||{}).forEach(function(id){
var en=e.entities[id],c=en.claims||{};
var desc=(en.descriptions&&en.descriptions.en&&en.descriptions.en.value)||"";
if(!c.P18||!/film|series|television|anime/i.test(desc))return;
var file=c.P18[0].mainsnak.datavalue.value;
var t=c.P577&&c.P577[0].mainsnak.datavalue;
var yr=t&&t.value&&t.value.time?t.value.time.slice(1,5):"";
var m={id:"wd:"+id,name:(en.labels&&en.labels.en&&en.labels.en.value)||id,poster:"https://commons.wikimedia.org/wiki/Special:FilePath/"+encodeURIComponent(file)+"?width=400",background:"",releaseInfo:yr,imdbRating:"",genres:[],description:desc,type:/series|television|anime/i.test(desc)?"series":"movie"};
store[m.id]=m;out.push(m);
});
return out;});
});};
})();
