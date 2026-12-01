(function(){
var $=function(s){return document.querySelector(s)};
var mb=$('#menuBtn');if(mb)mb.onclick=function(){$('#nav').classList.toggle('open')};
var codes={0:'தெளிவான வானம்',1:'தெளிவு',2:'லேசான மேகமூட்டம்',3:'மேகமூட்டம்',45:'பனிமூட்டம்',51:'தூறல்',61:'மழை',63:'மிதமான மழை',65:'கனமழை',80:'மழைச் சாரல்',95:'இடி மின்னல்'};
var w=document.querySelectorAll('[data-weather]');
if(w.length){
 var lat=w[0].dataset.lat,lon=w[0].dataset.lon,full=w[0].dataset.weather==='full';
 var u='https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FKolkata&forecast_days=5';
 fetch(u).then(function(r){return r.json()}).then(function(d){
  var c=d.current,h='<h3>🌤 வானிலை - சின்னசேலம்</h3><p><b style="font-size:2rem">'+Math.round(c.temperature_2m)+'°C</b> '+(codes[c.weather_code]||'')+'<br>ஈரப்பதம்: '+c.relative_humidity_2m+'% | காற்று: '+c.wind_speed_10m+' km/h</p>';
  if(full){h+='<table><tr><th>நாள்</th><th>அதிகபட்சம்</th><th>குறைந்தபட்சம்</th><th>மழை வாய்ப்பு</th></tr>';
   d.daily.time.forEach(function(t,i){h+='<tr><td>'+new Date(t).toLocaleDateString('ta-IN',{weekday:'long',day:'numeric',month:'short'})+'</td><td>'+Math.round(d.daily.temperature_2m_max[i])+'°C</td><td>'+Math.round(d.daily.temperature_2m_min[i])+'°C</td><td>'+d.daily.precipitation_probability_max[i]+'%</td></tr>'});h+='</table>'}
  w.forEach(function(e){e.innerHTML=h});
 }).catch(function(){w.forEach(function(e){e.innerHTML='வானிலை தகவல் தற்போது கிடைக்கவில்லை.'})});
}
var si=$('#q'),res=$('#results'),idx=null;
if(si)si.oninput=function(){
 var q=si.value.trim().toLowerCase();if(!q){res.innerHTML='';return}
 (idx?Promise.resolve(idx):fetch('/search-index.json').then(function(r){return r.json()})).then(function(d){
  idx=d;res.innerHTML=d.filter(function(n){return (n.t+' '+n.k).toLowerCase().indexOf(q)>-1}).slice(0,8).map(function(n){return '<a href="'+n.u+'">'+n.t+'</a>'}).join('')||'<a>எதுவும் கிடைக்கவில்லை</a>'});
};
})();
