(function(){
 var saved=null; try{saved=localStorage.getItem('shijiu-theme')}catch(e){}
 var prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
 document.documentElement.dataset.theme=saved||(prefersDark?'dark':'light');
 document.addEventListener('DOMContentLoaded',function(){
  var video=document.querySelector('.bg-video');
  var poster=document.querySelector('.bg-poster');
  var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saveData=!!(navigator.connection&&navigator.connection.saveData);
  if(video&&(reduceMotion||saveData)){
    video.removeAttribute('autoplay');video.pause();
    var source=video.querySelector('source');if(source)source.remove();
    video.removeAttribute('src');video.load();video.style.display='none';
    video=null;
  }
  var btn=document.getElementById('themeBtn');
  var syncThemeBtn=function(){
    if(!btn)return;
    var dark=document.documentElement.dataset.theme==='dark';
    btn.setAttribute('aria-pressed',dark?'true':'false');
    btn.setAttribute('aria-label',dark?'当前深色模式，切换到浅色模式':'当前浅色模式，切换到深色模式');
  };
  syncThemeBtn();
  if(btn)btn.addEventListener('click',function(){
    var next=document.documentElement.dataset.theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=next;
    syncThemeBtn();
    try{localStorage.setItem('shijiu-theme',next)}catch(e){}
  });
  // 长/短简介切换
  var bioBtns=document.querySelectorAll('.bio-toggle button');
  bioBtns.forEach(function(b){b.addEventListener('click',function(){
    bioBtns.forEach(function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false')});
    var s=document.getElementById('bioShort'),l=document.getElementById('bioLong');
    if(s&&l){var long=b.dataset.bio==='long';s.hidden=long;l.hidden=!long;}
  })});
  // blog filter
  var fb=document.querySelectorAll('.filters button');
  fb.forEach(function(b){b.addEventListener('click',function(){
    fb.forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')});
    b.classList.add('on');b.setAttribute('aria-pressed','true');
    var cat=b.dataset.cat,shown=0;
    document.querySelectorAll('.post').forEach(function(p){
      var show=(cat==='全部'||p.dataset.cat===cat);
      p.style.display=show?'':'none'; if(show)shown++;
    });
    var empty=document.getElementById('postsEmpty');
    if(empty)empty.hidden=shown>0;
    var count=document.getElementById('postsCount');
    if(count)count.textContent=cat+'：'+shown+' 篇';
    document.querySelectorAll('.topics-line button').forEach(function(t){
      var on=t.dataset.topic===cat;
      t.classList.toggle('on',on);t.setAttribute('aria-pressed',on?'true':'false');
    });
  })});
  // 主题纯文字清单与上方筛选按钮共用同一套筛选
  document.querySelectorAll('.topics-line button').forEach(function(t){
    t.addEventListener('click',function(){
      var target=null;
      fb.forEach(function(b){if(b.dataset.cat===t.dataset.topic)target=b});
      if(target)target.click();
    });
  });
  // 滚动视差 + 视频离屏暂停
  if(!reduceMotion){
    var ticking=false;
    var onScroll=function(){
      if(ticking)return; ticking=true;
      requestAnimationFrame(function(){
        var y=window.scrollY||0;
        var shift=Math.min(y*0.22,window.innerHeight*0.35);
        if(video)video.style.transform='translateY('+(-shift)+'px)';
        if(poster)poster.style.transform='translateY('+(-shift)+'px)';
        if(video){
          if(y>window.innerHeight*1.05){ if(!video.paused)video.pause(); }
          else if(video.paused){ var p=video.play(); if(p&&p.catch)p.catch(function(){}); }
        }
        ticking=false;
      });
    };
    window.addEventListener('scroll',onScroll,{passive:true});
    onScroll();
  }
 });
})();
