/* Perspective: depth-scattered points align into a form from one angle. */
(() => {
  const section = document.querySelector('#chaos');
  if (!section || section.hidden) return;
  const studies = [
    {id:'yacht', name:'Yacht Configurator', category:'PIXEL STREAMING', description:'Customize a yacht across independent browser sessions.', href:'projects/16-yacht/index.html', color:'#82c9df'},
    {id:'147', name:'Project 147', category:'CONNECTED SYSTEMS', description:'Separate signals. One shared experience.', href:'projects/02-147/index.html', color:'#ff784b'},
    {id:'diage', name:'DIAGE Festival', category:'SOUND INTO LIGHT', description:'A wave of sound becomes a live visual world.', href:'projects/05-diage/index.html', color:'#d5a5e5'},
    {id:'invisible', name:'Invisible', category:'CHARACTER & CRAFT', description:'A character comes together, one connection at a time.', href:'projects/01-invisible/index.html', color:'#a6d5bd'},
    {id:'rebirth', name:'Rebirth Royale ’95', category:'MOTION AS PLAY', description:'Two players. Body movement becomes the controller.', href:'projects/03-rebirth/index.html', color:'#a6d5a3'},
    {id:'foreverMiles', name:'ForeverMiles', category:'ONE ROAD. NO BRAKES.', description:'A retro driving game about staying on the road.', href:'projects/08-driving/index.html', color:'#e8c68a'},
    {id:'templeBoy', name:'เด็กวัด (Temple Boy)', category:'RHYTHM & HORROR', description:'Keep the rhythm. Face the unknown.', href:'projects/09-rhythm/index.html', color:'#dbb8eb'},
    {id:'hotWings', name:'Hot Wings: Overdrive', category:'SURVIVE THE HEAT', description:'A roguelite set in a hot Thai kitchen.', href:'projects/10-hotwings/index.html', color:'#ffac70'},
    {id:'spookyGranny', name:'Spooky Granny Drift', category:'A STRANGE RIDE HOME', description:'A late-night shortcut takes an unexpected turn.', href:'projects/11-spooky/index.html', color:'#b7cda2'},
    {id:'vrMuseum', name:'VR Museum', category:'AN EXHIBITION BEYOND THE ROOM', description:'Explore a virtual exhibition in VR or on a desktop.', href:'projects/14-astra/index.html', color:'#91ced9'},
    {id:'lottoAuto', name:'Lotto Auto', category:'FROM DATA TO DELIVERY', description:'An automated workflow from data to image to Lark.', href:'projects/15-lotto/index.html', color:'#e6d39c'},
  ].filter(study => portfolioVisibility.project(study.id));
  if (!studies.length) { section.hidden = true; return; }
  const canvas = document.querySelector('#chaos-canvas');
  const context = canvas.getContext('2d');
  if (!context) { section.hidden = true; return; }
  const hint = document.querySelector('#chaos-hint');
  const next = document.querySelector('#chaos-next');
  const overlay=document.querySelector('#perspective-overlay');
  const media=document.querySelector('#perspective-media');
  const reopen=document.querySelector('#perspective-reopen');
  const skip=document.querySelector('#perspective-skip');
  let previewRequest=0, overlayShown=false, backgroundNodes=[];
  let previousOverflow='';
  const ring = document.querySelector('#perspective-ring');
  const reduced = () => document.documentElement.classList.contains('motion-off');
  let studyIndex=Math.floor(Math.random()*studies.length), width=1, height=1, frame=0, last=0, inView=false;
  let yaw=.62, pitch=-.36, viewYaw=yaw, viewPitch=pitch, vx=0, vy=0;
  let drag=null, solved=false, particles=[], seed=147, lastState='', formCanvas=null, reveal=0;
  function random() { seed=(seed*1664525+1013904223)>>>0;return seed/4294967296; }
  function makeForm() {
    const mask = document.createElement('canvas'); mask.width = 600; mask.height = 320;
    const c = mask.getContext('2d'); c.strokeStyle = '#fff'; c.fillStyle = '#fff'; c.lineWidth = 3;
    drawPerspectiveShape(c,studies[studyIndex].id);
    c.globalCompositeOperation='source-over';
    const pixels=c.getImageData(0,0,600,320).data, points=[];
    for(let y=0;y<320;y+=3) for(let x=0;x<600;x+=3) if(pixels[(y*600+x)*4+3]>100) points.push({x:x/600,y:y/320});
    c.globalCompositeOperation='source-in';c.fillStyle=studies[studyIndex].color;c.fillRect(0,0,600,320);
    c.globalCompositeOperation='source-over';formCanvas=mask;
    seed=147;
    particles=Array.from({length:1250},(_,i)=>{
      const point=points[Math.floor(i/1250*points.length)];
      return {x:(point.x-.5)*600,y:(point.y-.5)*320,z:(random()-.5)*850,size:.7+random()*1.1};
    });
  }
  function stopPreview() {
    media.querySelector('video')?.pause();
    // Removing embeds stops remote playback as well as local media.
    media.replaceChildren();
  }
  async function loadPreview() {
    const request=++previewRequest, study=studies[studyIndex];
    stopPreview();
    media.textContent='Loading project preview…';
    const caption=document.querySelector('#perspective-media-caption');
    try {
      const albumUrl=new URL('gallery.json',new URL(study.href,location.href));
      const response=await fetch(albumUrl, {cache:'no-store'});
      if(!response.ok)throw new Error('Preview unavailable');
      const album=await response.json();
      if(request!==previewRequest||!solved||overlay.hidden)return;
      const item=album.media?.find(item=>['video','image','youtube','drive'].includes(item.type));
      media.replaceChildren();
      let player;
      if(item?.type==='video'){
        player=document.createElement('video');player.src=new URL(item.src,albumUrl).href;
        player.controls=true;player.muted=true;player.loop=true;player.playsInline=true;player.preload='metadata';
        player.setAttribute('aria-label',study.name+' project preview');
        if(item.poster)player.poster=new URL(item.poster,albumUrl).href;
      } else if(item?.type==='image'){
        player=document.createElement('img');player.src=new URL(item.src,albumUrl).href;player.alt=item.alt||item.caption||study.name;
      } else if(item?.type==='drive'){
        const id=item.src.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/)?.[1];
        if(!id)throw new Error('Invalid Drive preview');
        player=document.createElement('iframe');player.src='https://drive.google.com/file/d/'+id+'/preview';
        player.title=study.name+' on-site video';player.allowFullscreen=true;
        player.allow='fullscreen; encrypted-media';
      } else {
        const url=item?.type==='youtube'?item.src:album.externalLink;
        const id=url?.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]+)/)?.[1];
        if(!id)throw new Error('No preview media');
        player=document.createElement('iframe');player.src='https://www.youtube-nocookie.com/embed/'+id;
        player.title=study.name+' film preview';player.allowFullscreen=true;
        player.allow='encrypted-media; picture-in-picture; fullscreen';
      }
      caption.textContent=item?.caption||study.name+' · official film';
      if(item?.type==='drive'||item?.sourceLink){
        const source=document.createElement('a');source.href=item.sourceLink||item.src;source.target='_blank';source.rel='noopener noreferrer';source.textContent='Open in Google Drive ↗';
        caption.append(' · ',source);
      }
      player.addEventListener('error',()=>{if(request===previewRequest){media.textContent='Preview unavailable. Open the project to see more.';}});
      media.append(player);
      if(player.tagName==='VIDEO'&&!reduced())player.play().catch(()=>{});
    } catch {
      if(request!==previewRequest)return;
      media.textContent='Preview unavailable. Open the project to see more.';
      caption.textContent=study.name;
    }
  }
  function unlockBackground() {
    for(const [node,wasInert] of backgroundNodes)node.inert=wasInert;
    backgroundNodes=[];document.body.style.overflow=previousOverflow;
  }
  function openDiscovery() {
    previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
    let branch=overlay;
    while(branch.parentElement){
      for(const node of branch.parentElement.children){if(node!==branch){backgroundNodes.push([node,node.inert]);node.inert=true;}}
      branch=branch.parentElement;if(branch===document.body)break;
    }
    overlay.hidden=false;overlayShown=true;section.classList.add('discovery-open');
    reopen.hidden=true;loadPreview();document.querySelector('#perspective-close').focus({preventScroll:true});
  }
  function closeDiscovery() {
    overlay.hidden=true;unlockBackground();section.classList.remove('discovery-open');previewRequest++;stopPreview();
    studyIndex=drawNextIndex();selectStudy();canvas.focus({preventScroll:true});
  }
  document.querySelector('#perspective-close').addEventListener('click',closeDiscovery);
  overlay.addEventListener('keydown',e=>{
    if(e.key==='Escape'){e.preventDefault();closeDiscovery();}
    if(e.key==='Tab'){
      const controls=[...overlay.querySelectorAll('button,a[href],video[controls],iframe')].filter(node=>!node.hidden);
      const first=controls[0],last=controls[controls.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  reopen.addEventListener('click',openDiscovery);
  function feedback() {
    const distance=Math.hypot(viewYaw,viewPitch);
    const proximity=solved?1:Math.max(0,1-distance/.95);
    ring.style.strokeDashoffset=String(169.65*(1-proximity));
    const state=solved?'YOU FOUND IT!':distance<.19?'ALMOST THERE':distance<.44?'GETTING WARMER':'A DIFFERENT PERSPECTIVE';
    if(state!==lastState){document.querySelector('#chaos-state').textContent=state;lastState=state;}
    document.querySelector('#perspective-feedback').textContent=solved?'One new perspective. One new discovery.':distance<.19?'Just a little further. Find the last connection.':'Follow the ring. It fills as you get closer.';
    section.style.setProperty('--alignment',String(proximity));
  }
  function solve() {
    if(solved)return;
    solved=true;reveal=0;overlayShown=false;drag=null;canvas.classList.remove('is-dragging');yaw=0;pitch=0;vx=0;vy=0;
    section.classList.add('perspective-solved');
    const s=studies[studyIndex];
    document.querySelector('#chaos-category').textContent=s.category;
    document.querySelector('#chaos-title').textContent=s.name;
    document.querySelector('#chaos-description').textContent=s.description;
    document.querySelector('#chaos-link').href=s.href;
    document.querySelector('#chaos-link').textContent='View this project ↗';
    document.querySelector('#chaos-link').hidden=!portfolioVisibility.section('work');
    hint.hidden=true;skip.hidden=true;next.textContent='Find another project →';
    document.querySelector('#perspective-success').hidden=false;
    document.querySelector('#perspective-symbol').textContent='✓';
    canvas.setAttribute('aria-label',`${s.name} revealed. Use Find another project to play again.`);
    schedule();
  }
  function selectStudy() {
    if(backgroundNodes.length)unlockBackground();
    overlay.hidden=true;overlayShown=false;previewRequest++;stopPreview();reopen.hidden=true;section.classList.remove('discovery-open');
    solved=false;reveal=0;drag=null;vx=0;vy=0;yaw=.62;pitch=-.36;viewYaw=yaw;viewPitch=pitch;
    section.classList.remove('perspective-solved');
    section.style.setProperty('--study-color',studies[studyIndex].color);
    document.querySelector('#chaos-index').textContent=`${String(studyIndex+1).padStart(2,'0')} / ${String(studies.length).padStart(2,'0')}`;
    document.querySelector('#chaos-category').textContent='HIDDEN IN PLAIN SIGHT';
    document.querySelector('#chaos-title').textContent='Find a new perspective.';
    document.querySelector('#chaos-description').textContent='A small turn can change everything.';
    const link=document.querySelector('#chaos-link');link.href='work.html';link.textContent='Explore all work ↗';link.hidden=true;
    skip.hidden=studies.length<2;hint.hidden=false;hint.innerHTML='Give me a hint <span>↗</span>';next.textContent='Try another shape →';
    document.querySelector('#perspective-success').hidden=true;
    document.querySelector('#perspective-symbol').textContent='✳';
    canvas.setAttribute('aria-label','Perspective puzzle. Drag to rotate, or use arrow keys. Press Enter to reveal.');
    makeForm();feedback();schedule();
  }
  function draw() {
    context.clearRect(0,0,width,height);
    const settle=solved?Math.min(1,reveal/0.7):0;
    const eased=settle*settle*(3-2*settle);
    const cy=Math.cos(viewYaw),sy=Math.sin(viewYaw),cx=Math.cos(viewPitch),sx=Math.sin(viewPitch);
    const scale=Math.min(width/700,height/470);
    const align=Math.max(0,1-Math.hypot(viewYaw,viewPitch)/.95);
    context.strokeStyle=studies[studyIndex].color;context.fillStyle=studies[studyIndex].color;
    let previous=null;
    for(const p of particles){
      const x=p.x*cy+p.z*sy,z=-p.x*sy+p.z*cy;
      const y=p.y*cx-z*sx,depth=p.y*sx+z*cx;
      const px=width/2+x*scale,py=height/2+y*scale;
      context.globalAlpha=Math.max(.18,Math.min(.95,.5+depth/1800+align*.25))*(1-eased*.8);
      context.beginPath();context.arc(px,py,p.size*(.8+scale*.4),0,Math.PI*2);context.fill();
      if(previous&&Math.hypot(px-previous.x,py-previous.y)<16){context.globalAlpha=(.08+align*.16)*(1-eased);context.beginPath();context.moveTo(previous.x,previous.y);context.lineTo(px,py);context.stroke();}
      previous={x:px,y:py};
    }
    if(solved&&formCanvas){
      const pulse=reduced()?1:1+Math.sin(settle*Math.PI)*.055;
      const sw=600*scale*pulse,sh=320*scale*pulse;
      context.globalAlpha=eased;context.shadowColor=studies[studyIndex].color;
      context.shadowBlur=16*(1-settle)+5;
      context.drawImage(formCanvas,(width-sw)/2,(height-sh)/2,sw,sh);context.shadowBlur=0;
      if(!reduced()&&reveal<.85){
        const burst=reveal/.85;context.globalAlpha=(1-burst)*.7;context.lineWidth=1.5;
        for(let i=0;i<18;i++){const angle=i/18*Math.PI*2;const radius=(140+burst*85)*scale;context.beginPath();context.moveTo(width/2+Math.cos(angle)*radius,height/2+Math.sin(angle)*radius);context.lineTo(width/2+Math.cos(angle)*(radius+12*(1-burst)),height/2+Math.sin(angle)*(radius+12*(1-burst)));context.stroke();}
      }
    }
    context.globalAlpha=1;feedback();
  }
  function tick(now){
    frame=0;const dt=Math.min((now-last)/1000||.016,.04);last=now;
    if(!drag&&!solved){yaw+=vx*dt*60;pitch+=vy*dt*60;vx*=Math.exp(-dt*12);vy*=Math.exp(-dt*12);}
    yaw=Math.max(-1.45,Math.min(1.45,yaw));pitch=Math.max(-1.1,Math.min(1.1,pitch));
    if(!solved&&Math.hypot(yaw,pitch)<.105)solve();
    const blend=reduced()?1:1-Math.exp(-dt*(solved?12:18));
    viewYaw+=(yaw-viewYaw)*blend;viewPitch+=(pitch-viewPitch)*blend;
    if(solved)reveal=reduced()?1:Math.min(1,reveal+dt);
    draw();
    if(solved&&reveal>=.72&&!overlayShown)openDiscovery();
    if((solved&&reveal<1)||drag||Math.abs(vx)+Math.abs(vy)>.0001||Math.abs(viewYaw-yaw)+Math.abs(viewPitch-pitch)>.0001)schedule();
  }
  function schedule(){if(!frame&&inView&&!document.hidden)frame=requestAnimationFrame(tick);}
  function resize(){const box=canvas.getBoundingClientRect();width=box.width;height=box.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);context.setTransform(dpr,0,0,dpr,0,0);draw();}
  canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||solved)return;canvas.focus({preventScroll:true});drag={x:e.clientX,y:e.clientY};vx=0;vy=0;canvas.setPointerCapture(e.pointerId);canvas.classList.add('is-dragging');});
  canvas.addEventListener('pointermove',e=>{if(!drag||solved)return;const sensitivity=3/Math.max(300,Math.min(width,650));const dx=(e.clientX-drag.x)*sensitivity,dy=(e.clientY-drag.y)*sensitivity;yaw+=dx;pitch+=dy;vx=reduced()?0:dx*.25;vy=reduced()?0:dy*.25;drag={x:e.clientX,y:e.clientY};schedule();});
  function endDrag(){drag=null;canvas.classList.remove('is-dragging');schedule();}
  for(const type of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(type,endDrag);
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter'].includes(e.key))return;
    e.preventDefault();if(solved)return;vx=0;vy=0;
    if(e.key==='Enter')solve();
    if(e.key==='ArrowLeft')yaw-=.06;if(e.key==='ArrowRight')yaw+=.06;
    if(e.key==='ArrowUp')pitch-=.06;if(e.key==='ArrowDown')pitch+=.06;
    schedule();
  });
  hint.addEventListener('click',()=>{if(solved){selectStudy();return;}yaw=.14;pitch=-.10;vx=0;vy=0;hint.innerHTML='Try left + down <span>↙</span>';schedule();});
  let remaining = [];
  function drawNextIndex() {
    if (studies.length < 2) return studyIndex;
    if (!remaining.length) {
      remaining = studies.map((_, index) => index).filter(index => index !== studyIndex);
      for (let i = remaining.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [remaining[i], remaining[j]] = [remaining[j], remaining[i]];
      }
      remaining.unshift(studyIndex);
    }
    return remaining.pop();
  }
  function nextStudy(){studyIndex=drawNextIndex();selectStudy();canvas.focus();}
  next.addEventListener('click',nextStudy);skip.addEventListener('click',nextStudy);next.hidden=studies.length<2;skip.hidden=studies.length<2;
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;if(inView){last=0;schedule();}else{cancelAnimationFrame(frame);frame=0;endDrag();vx=0;vy=0;} }).observe(section);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){drag=null;vx=0;vy=0;media.querySelector('video')?.pause();}schedule();});
  document.addEventListener('motionchange',()=>{if(reduced()){vx=vy=0;media.querySelector('video')?.pause();}viewYaw=yaw;viewPitch=pitch;draw();schedule();});
  selectStudy();resize();
})();
