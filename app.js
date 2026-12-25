
(function(){
 var saved=null; try{saved=localStorage.getItem('shijiu-theme')}catch(e){}
 var prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
 document.documentElement.dataset.theme=saved||(prefersDark?'dark':'light');
 document.addEventListener('DOMContentLoaded',function(){
  var btn=document.getElementById('themeBtn');
  if(btn)btn.addEventListener('click',function(){
    var next=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next;
    try{localStorage.setItem('shijiu-theme',next)}catch(e){}
  });
  // blog filter
  var fb=document.querySelectorAll('.filters button');
  fb.forEach(function(b){b.addEventListener('click',function(){
    fb.forEach(function(x){x.classList.remove('on')});b.classList.add('on');
    var cat=b.dataset.cat;
    document.querySelectorAll('.post').forEach(function(p){
      p.style.display=(cat==='全部'||p.dataset.cat===cat)?'':'none';
    });
  })});
 });
})();
