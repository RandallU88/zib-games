/* Urwin Homeschool: "Submitted" badges on the lesson list (Logan and Savannah index pages).
   Generic on purpose: it reads the lesson cards on the page (a.lcard href="lesson-NN.html"), makes sure each has a
   badge, asks the server which lessons are turned in, and paints them. A new lesson card needs no id list and no script edit.
   Needs hs-submit.js (HSSubmit) to be loaded first. No answers or secrets here: lesson ids and a time only. */
(function(){
if(!window.HSSubmit)return;
var m=/\/lessons\/(logan|savannah)(\/|$)/.exec(location.pathname),kid=m&&m[1];
if(!kid){var h=document.querySelector('h1,.sub');var t=h?h.textContent.toLowerCase():'';kid=/savannah/.test(t)?'savannah':/logan/.test(t)?'logan':null}
if(!kid)return;
var ids=[];
document.querySelectorAll('a.lcard[href]').forEach(function(a){
  var mm=/(lesson-\d{2,3})\.html(?:[?#].*)?$/.exec(a.getAttribute('href')||'');if(!mm)return;var id=mm[1];
  var b=a.querySelector('.sb[data-lid="'+id+'"]');
  if(!b){b=document.createElement('span');b.className='sb';b.setAttribute('data-lid',id);b.hidden=true;b.textContent='Submitted';(a.querySelector('.lt')||a).appendChild(b)}
  if(ids.indexOf(id)<0)ids.push(id)});
function paint(map){for(var id in map){var b=document.querySelector('.sb[data-lid="'+id+'"]');if(b){var x=map[id];b.hidden=false;b.classList.toggle('wait',!x.synced&&!x.failed);b.classList.toggle('bad',!!x.failed);b.textContent=x.synced?'Submitted':x.failed?'Not sent':'Not sent yet'}}}
function local(){var o={};ids.forEach(function(id){var s=HSSubmit.local(kid,id);if(s)o[id]=s});return o}
paint(local());
HSSubmit.status(kid,ids).then(paint);
window.addEventListener('hs-sync',function(){paint(local())});
})();
