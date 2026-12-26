(function(){
 var saved=null; try{saved=localStorage.getItem('shijiu-theme')}catch(e){}
 var prefersDark=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches;
 document.documentElement.dataset.theme=saved||(prefersDark?'dark':'light');
 document.addEventListener('DOMContentLoaded',function(){
  // v19 背景视频（约 1.8MB）按条件加载：HTML 里只有 data-src、preload=none，
  // 减少动态 / 省流量 / 2G 慢网时根本不下载，只留静态海景图；
  // 条件允许时也等页面空闲再加载，不和正文抢带宽；切后台暂停省电。
  var video=document.querySelector('.bg-video');
  var poster=document.querySelector('.bg-poster');
  var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var conn=navigator.connection||null;
  var saveData=!!(conn&&conn.saveData);
  var slowNet=!!(conn&&/(^|-)2g$/.test(conn.effectiveType||''));
  if(video&&!reduceMotion&&!saveData&&!slowNet){
    var started=false;
    var startVideo=function(){
      if(started||document.hidden)return;
      started=true;
      var source=video.querySelector('source[data-src]');
      if(source){source.src=source.getAttribute('data-src');source.removeAttribute('data-src');}
      video.load();
      var p=video.play();
      if(p&&p.catch)p.catch(function(){video.style.display='none';});
      video.addEventListener('playing',function(){video.classList.add('is-playing');});
    };
    if(window.requestIdleCallback)requestIdleCallback(startVideo,{timeout:1500});
    else if(document.readyState==='complete')setTimeout(startVideo,400);
    else window.addEventListener('load',function(){setTimeout(startVideo,400);});
    document.addEventListener('visibilitychange',function(){
      if(document.hidden){if(started)video.pause();}
      else if(started){var p=video.play();if(p&&p.catch)p.catch(function(){});}
      else startVideo();
    });
  }else if(video){
    video.style.display='none';
  }
  var btn=document.getElementById('themeBtn');
  var syncThemeBtn=function(){
    if(!btn)return;
    var dark=document.documentElement.dataset.theme==='dark';
    btn.setAttribute('aria-pressed',dark?'true':'false');
    btn.setAttribute('aria-label',dark?'当前深色模式，切换到浅色模式':'当前浅色模式，切换到深色模式');
  };
  syncThemeBtn();
  // 404 页：把走错的地址原样显示出来，方便检查拼写（textContent 写入，不拼 HTML）
  var nfWrap=document.getElementById('notFoundPathWrap');
  var nfPath=document.getElementById('notFoundPath');
  if(nfWrap&&nfPath){
    var shown=location.pathname;
    try{shown=decodeURIComponent(shown)}catch(e){}
    nfPath.textContent=shown;
    nfWrap.hidden=false;
  }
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

/* v11 · 命令菜单（⌘K / Ctrl+K / 顶栏搜索按钮）：搜页面、分享与常用操作 */
(function(){
 // 链接按 app.js 所在目录解析：404 页会在任意深路径下被返回，
 // 相对链接在那里会指错地方；按脚本目录解析则到处都对。
 var scriptBase=(document.currentScript&&document.currentScript.src)||location.href;
 document.addEventListener('DOMContentLoaded',function(){
  var ITEMS=[
   {g:'页面',t:'首页',h:'十九的个人世界',k:'home shouye index',ico:'⌂',href:'index.html'},
   {g:'页面',t:'分享',h:'技术、工具与生活记录',k:'blog fenxiang posts',ico:'✎',href:'blog.html'},
   {g:'页面',t:'交友',h:'讨论墙与联系方式',k:'links jiaoyou friends',ico:'◎',href:'links.html'},
   {g:'页面',t:'现在',h:'最近在忙什么',k:'now xianzai zuijin',ico:'◷',href:'now.html'},
   {g:'页面',t:'关于',h:'关于十九',k:'about guanyu',ico:'☺',href:'about.html'},
   {g:'分享',t:'腾讯版小龙虾测试',h:'工具推荐 · 🌿 生长中',k:'qclaw xiaolongxia tengxun',ico:'🌿',href:'blog.html?q='+encodeURIComponent('腾讯版小龙虾测试')},
   {g:'分享',t:'收到QClaw的邀请码了',h:'技术分享 · 🌱 幼苗',k:'qclaw yaoqingma',ico:'🌱',href:'blog.html?q='+encodeURIComponent('收到QClaw的邀请码了')},
   {g:'分享',t:'OpenCode装好小龙虾',h:'工具推荐 · 🌱 幼苗',k:'opencode xiaolongxia',ico:'🌱',href:'blog.html?q='+encodeURIComponent('OpenCode装好小龙虾')},
   {g:'页面',t:'本站如何建成',h:'幕后说明 · Colophon',k:'colophon muhou jiancheng site',ico:'⚙',href:'colophon.html'},
   {g:'操作',t:'切换深色 / 浅色模式',h:'外观',k:'theme dark light shense qianse',ico:'◐',act:'theme'},
   {g:'操作',t:'复制本站链接',h:'hugo-nineteen.github.io/shijiu',k:'copy link fuzhi lianjie share',ico:'⧉',act:'copy'}
  ];
  var nav=document.querySelector('.nav'),themeBtn=document.getElementById('themeBtn');
  var openBtn=document.createElement('button');
  openBtn.type='button';openBtn.className='cmd-open-btn';
  openBtn.setAttribute('aria-label','打开快速跳转（⌘K）');openBtn.setAttribute('aria-haspopup','dialog');
  openBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>';
  if(nav&&themeBtn)nav.insertBefore(openBtn,themeBtn);else if(nav)nav.appendChild(openBtn);
  var overlay=document.createElement('div');
  overlay.className='cmd-overlay';overlay.hidden=true;
  overlay.innerHTML='<div class="cmd-panel" role="dialog" aria-modal="true" aria-label="快速跳转">'
   +'<div class="cmd-search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/></svg>'
   +'<input id="cmdInput" type="search" autocomplete="off" placeholder="搜页面、分享或操作…" aria-label="搜索页面、分享或操作" role="combobox" aria-expanded="true" aria-controls="cmdList" aria-activedescendant="">'
   +'<kbd>Esc</kbd></div>'
   +'<div class="cmd-list" id="cmdList" role="listbox" aria-label="结果"></div>'
   +'<div class="cmd-foot"><span><kbd>↑↓</kbd> 选择</span><span><kbd>Enter</kbd> 打开</span><span><kbd>Esc</kbd> 关闭</span><span id="cmdStatus" aria-live="polite"></span></div></div>';
  document.body.appendChild(overlay);
  var input=overlay.querySelector('#cmdInput'),list=overlay.querySelector('#cmdList'),
      status=overlay.querySelector('#cmdStatus'),visible=[],sel=0,lastFocus=null;
  function render(){
   var q=input.value.trim().toLowerCase();
   visible=ITEMS.filter(function(it){return !q||(it.t+' '+it.h+' '+it.k).toLowerCase().indexOf(q)>-1});
   if(sel>=visible.length)sel=Math.max(0,visible.length-1);
   list.innerHTML='';
   if(!visible.length){
     var e=document.createElement('p');e.className='cmd-empty';
     e.textContent='没有找到「'+input.value.trim()+'」，换个词试试 🌱';list.appendChild(e);
     input.setAttribute('aria-activedescendant','');return;
   }
   var lastG='';
   visible.forEach(function(it,i){
     if(it.g!==lastG){lastG=it.g;var gh=document.createElement('p');gh.className='cmd-group';gh.textContent=it.g;list.appendChild(gh);}
     var b=document.createElement('button');
     b.type='button';b.className='cmd-item';b.id='cmd-item-'+i;
     b.setAttribute('role','option');b.setAttribute('aria-selected',i===sel?'true':'false');
     b.innerHTML='<span class="cmd-ico" aria-hidden="true"></span><span class="cmd-main"><strong></strong><small></small></span><span class="cmd-go" aria-hidden="true">→</span>';
     b.querySelector('.cmd-ico').textContent=it.ico;
     b.querySelector('strong').textContent=it.t;
     b.querySelector('small').textContent=it.h;
     b.addEventListener('click',function(){activate(it)});
     b.addEventListener('mousemove',function(){if(sel!==i){sel=i;paint();}});
     list.appendChild(b);
   });
   input.setAttribute('aria-activedescendant','cmd-item-'+sel);
  }
  function paint(){
   list.querySelectorAll('.cmd-item').forEach(function(el,i){
     el.setAttribute('aria-selected',i===sel?'true':'false');
     if(i===sel)el.scrollIntoView({block:'nearest'});
   });
   input.setAttribute('aria-activedescendant',visible.length?'cmd-item-'+sel:'');
  }
  function open(){lastFocus=document.activeElement;overlay.hidden=false;status.textContent='';
    input.value='';sel=0;render();document.documentElement.style.overflow='hidden';input.focus();}
  function close(){overlay.hidden=true;document.documentElement.style.overflow='';
    if(lastFocus&&lastFocus.focus)lastFocus.focus();}
  function activate(it){
    if(it.href){location.href=new URL(it.href,scriptBase).href;return;}
    if(it.act==='theme'&&themeBtn){themeBtn.click();close();return;}
    if(it.act==='copy'){
      var url='https://hugo-nineteen.github.io/shijiu/';
      var done=function(){status.textContent='链接已复制 ✓';setTimeout(close,650);};
      if(navigator.clipboard&&navigator.clipboard.writeText)
        navigator.clipboard.writeText(url).then(done,function(){status.textContent=url;});
      else status.textContent=url;
    }
  }
  openBtn.addEventListener('click',open);
  overlay.addEventListener('click',function(e){if(e.target===overlay)close();});
  input.addEventListener('input',function(){sel=0;render();});
  input.addEventListener('keydown',function(e){
    if(e.key==='ArrowDown'){e.preventDefault();if(visible.length){sel=(sel+1)%visible.length;paint();}}
    else if(e.key==='ArrowUp'){e.preventDefault();if(visible.length){sel=(sel-1+visible.length)%visible.length;paint();}}
    else if(e.key==='Enter'){e.preventDefault();if(visible[sel])activate(visible[sel]);}
    else if(e.key==='Tab'){e.preventDefault();}
  });
  document.addEventListener('keydown',function(e){
    var tag=(e.target&&e.target.tagName)||'';
    var typing=tag==='INPUT'||tag==='TEXTAREA'||tag==='SELECT'||(e.target&&e.target.isContentEditable);
    if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();overlay.hidden?open():close();}
    else if(e.key==='Escape'&&!overlay.hidden){e.preventDefault();close();}
    else if(e.key==='/'&&!typing&&overlay.hidden){e.preventDefault();open();}
  });
 });
})();

/* v12 · 阅读进度兜底 + 回到顶部（进度条优先走 CSS scroll-driven animations，
   不支持的浏览器才由这里写 --read-progress；回到顶部滚过一屏多才出现） */
(function(){
 document.addEventListener('DOMContentLoaded',function(){
  var reduceMotion=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nativeProgress=window.CSS&&CSS.supports&&CSS.supports('animation-timeline: scroll()');
  var btn=document.createElement('button');
  btn.type='button';btn.className='to-top';
  btn.setAttribute('aria-label','回到顶部');btn.title='回到顶部';
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m5 12 7-7 7 7"/></svg>';
  document.body.appendChild(btn);
  btn.addEventListener('click',function(){
    window.scrollTo({top:0,behavior:reduceMotion?'auto':'smooth'});
  });
  var ticking=false;
  function update(){
    ticking=false;
    var y=window.scrollY||0;
    btn.classList.toggle('show',y>window.innerHeight*0.9);
    if(!nativeProgress){
      var max=document.documentElement.scrollHeight-window.innerHeight;
      var p=max>0?Math.min(1,Math.max(0,y/max)):0;
      document.body.style.setProperty('--read-progress',p.toFixed(4));
    }
  }
  function onScroll(){if(!ticking){ticking=true;requestAnimationFrame(update);}}
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',onScroll);
  update();
 });
})();

/* v20 · 离线增强（Jake Archibald 式：网络是增强、不是前提）。
   在线时 Service Worker 永远先走网络拿最新版，断网才用缓存副本；
   注册失败或浏览器不支持就当没这回事，站点照常。路径按 app.js
   所在目录解析，404 深路径下也能注册到正确的 sw.js。 */
(function(){
 if(!('serviceWorker' in navigator))return;
 var base=(document.currentScript&&document.currentScript.src)||location.href;
 window.addEventListener('load',function(){
  try{
   navigator.serviceWorker.register(new URL('sw.js',base).href).catch(function(){});
  }catch(e){}
 });
})();
