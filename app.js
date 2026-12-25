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
  // blog filter + 关键词搜索（两者叠加，任一变化都重新计算）
  var fb=document.querySelectorAll('.filters button');
  var searchInput=document.getElementById('postSearch');
  var searchClear=document.getElementById('postSearchClear');
  var activeCat='全部';
  var applyFilter=function(){
    var q=searchInput?searchInput.value.trim().toLowerCase():'';
    var shown=0;
    document.querySelectorAll('.post').forEach(function(p){
      var inCat=(activeCat==='全部'||p.dataset.cat===activeCat);
      var inQuery=!q||p.textContent.toLowerCase().indexOf(q)>-1;
      var show=inCat&&inQuery;
      p.style.display=show?'':'none'; if(show)shown++;
    });
    var empty=document.getElementById('postsEmpty');
    if(empty){
      empty.hidden=shown>0;
      empty.textContent=q?('没有找到「'+searchInput.value.trim()+'」，换个关键词或清除搜索试试 🌱'):'这个分类还没有种下内容，换个分类看看吧 🌱';
    }
    var count=document.getElementById('postsCount');
    if(count)count.textContent=(q?('搜索「'+searchInput.value.trim()+'」· '):'')+activeCat+'：'+shown+' 篇';
    if(searchClear)searchClear.hidden=!q;
  };
  fb.forEach(function(b){b.addEventListener('click',function(){
    fb.forEach(function(x){x.classList.remove('on');x.setAttribute('aria-pressed','false')});
    b.classList.add('on');b.setAttribute('aria-pressed','true');
    activeCat=b.dataset.cat;
    document.querySelectorAll('.topics-line button').forEach(function(t){
      var on=t.dataset.topic===activeCat;
      t.classList.toggle('on',on);t.setAttribute('aria-pressed',on?'true':'false');
    });
    applyFilter();
  })});
  // 主题纯文字清单与上方筛选按钮共用同一套筛选
  document.querySelectorAll('.topics-line button').forEach(function(t){
    t.addEventListener('click',function(){
      var target=null;
      fb.forEach(function(b){if(b.dataset.cat===t.dataset.topic)target=b});
      if(target)target.click();
    });
  });
  if(searchInput){
    searchInput.addEventListener('input',applyFilter);
    var form=document.getElementById('postSearchForm');
    if(form)form.addEventListener('submit',function(e){e.preventDefault()});
    if(searchClear)searchClear.addEventListener('click',function(){
      searchInput.value='';applyFilter();searchInput.focus();
    });
    // 支持 blog.html?q=关键词 直达搜索结果，方便从别处链接过来
    try{
      var q0=new URLSearchParams(location.search).get('q');
      if(q0){searchInput.value=q0;applyFilter();}
    }catch(e){}
  }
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
