(() => {
  const root = document.getElementById('video');
  const find = s => root.querySelector(s);
  const movie = find('#overview'), cover = find('.cover');
  const index = find('.film-index'), list = find('.film-list'), tabs = find('#chapters');
  const wave = find('.film-wave'), bars = find('.film-bars'), slider = find('.film-wave input');
  const preview = find('.film-preview'), elapsed = find('.film-clock span');
  const {duration, chapters, groups, level, previews} = shineFilmData;
  const sectionAt = i => groups.findLastIndex(([first])=>i>=first);
  const clock = t => [Math.floor(t/60), Math.floor(t%60)].map(n=>String(n).padStart(2,'0')).join(':');
  const chapterAt = t => chapters.findLastIndex(([start]) => start <= t);
  slider.max = duration;

  function startAt(t) {
    movie.controls = true;
    cover.hidden = true;
    render(t);
    movie.currentTime = t;
    movie.play().catch(() => { movie.controls = true; });
  }
  function addChapter(host,t,label) {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<time></time><span></span>';
    button.firstChild.textContent = clock(t);
    button.lastChild.textContent = label;
    button.addEventListener('click', () => {
      if (index.open) {
        index.open = false;
        index.querySelector('summary').focus({preventScroll:true});
      }
      startAt(t);
    });
    host.append(button);
    return button;
  }
  const topics=[], sections=[];
  function expand(n){
    sections.forEach(({head,items},i)=>{
      head.setAttribute('aria-expanded',String(i===n));
      items.hidden=i!==n;
    });
  }
  groups.forEach(([first,label],n)=>{
    const row=document.createElement('div');
    row.className='chapter-row';
    const head=document.createElement('button');
    head.type='button';
    head.innerHTML='<b></b><span></span><time></time>';
    head.firstChild.textContent=String(n+1).padStart(2,'0');
    head.children[1].textContent=label;
    head.lastChild.textContent=clock(chapters[first][0]);
    const items=document.createElement('div');
    items.id='topics-'+n;
    items.setAttribute('role','group');
    items.setAttribute('aria-label',label);
    head.setAttribute('aria-controls',items.id);
    head.onclick=()=>expand(items.hidden?n:-1);
    row.append(head,items);
    list.append(row);
    sections.push({head,items});
    for(let i=first;i<(groups[n+1]?.[0]??chapters.length);i++){
      topics.push(addChapter(items,...chapters[i]));
    }
    addChapter(tabs,chapters[first][0],label);
  });
  document.addEventListener('pointerdown',e => { if (!index.contains(e.target)) index.open = false; });
  index.addEventListener('focusout',e => { if (e.relatedTarget && !index.contains(e.relatedTarget)) index.open = false; });
  index.addEventListener('keydown',e => {
    if (e.key === 'Escape') { index.open = false; index.querySelector('summary').focus(); }
  });
  index.addEventListener('toggle',()=>{
    if (index.open) {
      expand(sectionAt(current));
      const active = topics[current];
      list.scrollTop = active.offsetTop - list.clientHeight/2;
    }
  });

  // Draw a compact soundtrack envelope. Chapter breaks stay aligned at any width.
  function drawBars() {
    const width = bars.clientWidth;
    if (!width) return;
    const count = Math.floor(width/4), step = width/count;
    const starts = chapters.slice(1).map(([t])=>width*t/duration);
    let path = '';
    for (let i=0; i<count; i++) {
      const x=(i+.5)*step;
      if (starts.some(p=>Math.abs(p-x)<(width<600?3:5))) continue;
      const samples=level.slice(Math.floor(i*level.length/count), Math.floor((i+1)*level.length/count));
      const h=1.6 + [...samples].reduce((n,a)=>n+Number(a),0)/samples.length*1.55;
      path+='M'+x.toFixed(1)+' '+(16-h).toFixed(1)+'V'+(16+h).toFixed(1);
    }
    const svg='<svg viewBox="0 0 '+width+' 32" preserveAspectRatio="none"><path d="'+path+'" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
    bars.innerHTML=svg+svg;
  }
  new ResizeObserver(drawBars).observe(bars);
  let current=-1, pointer=null;
  function render(t) {
    t=Math.min(duration, Math.max(0,t));
    const i=chapterAt(t);
    if (i!==current) {
      current=i;
      const group=sectionAt(i);
      [...tabs.children].forEach((b,n)=>b.setAttribute('aria-current',String(n===group)));
      sections.forEach(({head},n)=>head.classList.toggle('current',n===group));
      topics.forEach((b,n)=>b.setAttribute('aria-current',String(n===i)));
    }
    elapsed.textContent=clock(t);
    slider.value=t;
    slider.setAttribute('aria-valuetext',clock(t)+' · '+chapters[i][1]);
    wave.style.setProperty('--progress',100*t/duration+'%');
  }
  function showPreview(t) {
    const fraction=t/duration;
    // The local sprite has 11 rows of ten frames. No additional video is played.
    const i=chapterAt(t),start=chapters[i][0],end=chapters[i+1]?.[0]??duration;
    const first=previews[i],limit=previews[i+1]??110;
    const cell=Math.min(limit-1,first+Math.floor((t-start)/(end-start)*(limit-first)));
    preview.firstChild.style.backgroundPosition=(cell%10)*100/9+'% '+Math.floor(cell/10)*10+'%';
    preview.lastChild.textContent=clock(t)+' · '+chapters[chapterAt(t)][1];
    wave.style.setProperty('--pointer',100*fraction+'%');
    wave.classList.add('peek');
  }
  function hidePreview() { wave.classList.remove('peek'); }
  function position(e) {
    const rect=slider.getBoundingClientRect();
    return duration*Math.max(0,Math.min(1,(e.clientX-rect.left)/rect.width));
  }
  function seek(t) {
    t=Math.max(0, Math.min(t,duration-.04));
    render(t);
    if (!cover.hidden) startAt(t);
    else movie.currentTime=t;
  }
  // Match the timeline edge to edge, including on narrow touch screens.
  slider.onpointerdown=e=>{
    if (e.button!==0 || !e.isPrimary) return;
    e.preventDefault();
    slider.focus({preventScroll:true});
    pointer=e.pointerId;
    slider.setPointerCapture(pointer);
    const t=position(e);
    render(t);
    showPreview(t);
  };
  slider.onpointermove=e=>{
    if (!e.isPrimary || (pointer===null && e.pointerType==='touch')) return;
    const t=position(e);
    if (pointer===e.pointerId) render(t);
    showPreview(t);
  };
  slider.onpointerup=e=>{
    if (pointer!==e.pointerId) return;
    pointer=null;
    hidePreview();
    seek(position(e));
  };
  slider.onpointerleave=()=>{if (pointer===null) hidePreview();};
  slider.onlostpointercapture=slider.onpointercancel=slider.onblur=()=>{
    if (pointer!==null) {pointer=null; render(movie.currentTime);}
    hidePreview();
  };
  slider.oninput=()=>{if (pointer===null) seek(+slider.value);};
  slider.onkeydown=e=>{
    const moves={ArrowLeft:-5,ArrowRight:5,ArrowDown:-5,ArrowUp:5};
    if (Object.hasOwn(moves,e.key)) {
      e.preventDefault();
      seek(+slider.value+moves[e.key]);
    }
  };
  for (const event of ['timeupdate','seeked','loadedmetadata']) {
    movie.addEventListener(event,()=>{if(pointer===null) render(movie.currentTime);});
  }
  cover.onclick=()=>startAt(0);
  movie.addEventListener('play',()=>{cover.hidden=true;movie.controls=true;});
  movie.addEventListener('ended',()=>{
    movie.controls=false;
    movie.load();
    cover.hidden=false;
    render(0);
  });
  movie.controls=false;
  cover.hidden=false;
  render(0);
})();
