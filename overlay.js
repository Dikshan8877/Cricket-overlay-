/* MCC Broadcast Overlay Module - separate from main scorer */
const OVERLAY_THEMES = Array.from({length:18}, (_,i)=>({id:i+1,name:`MCC Broadcast Design ${i+1}`,badge:'MCC LIVE'}));
let selectedStudioTheme = 1;
let overlayLastSeq = 0;
let overlayBannerTimer = null;

function overlayEsc(v){return String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function getOverlaySnapshot(){
  const m = (typeof appState!=='undefined' && appState.activeMatch) ? appState.activeMatch : null;
  if(!m || !Array.isArray(m.innings)) return {team:'MEGHAUNA',opp:'OPP',score:'0/0',overs:'0.0',b1:'Batter 1',b1r:0,b1b:0,b2:'Batter 2',b2r:0,b2b:0,bowler:'Bowler',bfig:'0-0',bov:'0.0',crr:'0.00',rrr:'0.00',target:'—',need:'—',ballsLeft:'—',balls:['0','0','0','0','0','0'],part:'0 (0)'};
  const inn=m.innings[m.inningsIndex]||m.innings[0];
  if(!inn) return {team:'MEGHAUNA',opp:'OPP',score:'0/0',overs:'0.0',b1:'Batter 1',b1r:0,b1b:0,b2:'Batter 2',b2r:0,b2b:0,bowler:'Bowler',bfig:'0-0',bov:'0.0',crr:'0.00',rrr:'0.00',target:'—',need:'—',ballsLeft:'—',balls:['0','0','0','0','0','0'],part:'0 (0)'};
  const b1=inn.batters?.[inn.striker]||{name:'Batter 1',runs:0,balls:0};
  const b2=inn.batters?.[inn.nonStriker]||{name:'Batter 2',runs:0,balls:0};
  const bw=inn.bowlers?.[inn.currentBowler]||{name:'Bowler',wickets:0,runs:0,balls:0};
  const crr=inn.legalBalls ? (inn.runs/(inn.legalBalls/6)).toFixed(2) : '0.00';
  let target='—',need='—',ballsLeft='—',rrr='0.00';
  if(m.inningsIndex===1 && m.innings[0]){
    target=Number(m.innings[0].runs||0)+1;
    need=Math.max(0,target-Number(inn.runs||0));
    ballsLeft=Math.max(0,(Number(m.maxOvers)||20)*6-Number(inn.legalBalls||0));
    rrr=ballsLeft ? (need/ballsLeft*6).toFixed(2) : '0.00';
  }
  const team=inn.batTeamName||'MEGHAUNA';
  const opp=inn.bowlTeamName||'OPPONENT';
  return {team:team.toUpperCase(),opp:opp.toUpperCase(),score:`${inn.runs||0}/${inn.wickets||0}`,overs:`${Math.floor((inn.legalBalls||0)/6)}.${(inn.legalBalls||0)%6}`,b1:b1.name,b1r:b1.runs||0,b1b:b1.balls||0,b2:b2.name,b2r:b2.runs||0,b2b:b2.balls||0,bowler:bw.name,bfig:`${bw.wickets||0}-${bw.runs||0}`,bov:`${Math.floor((bw.balls||0)/6)}.${(bw.balls||0)%6}`,crr,rrr,target,need,ballsLeft,balls:(inn.thisOver||[]).map(x=>x.label).slice(-6),part:(inn.partnerships&&inn.partnerships.length?`${inn.partnerships[inn.partnerships.length-1].runs} (${inn.partnerships[inn.partnerships.length-1].balls})`:'0 (0)')};
}

function renderBottomOverlay(mountId, themeId, bannerText=''){
  let mount=document.getElementById(mountId);

  // Self-heal the Studio preview if the main HTML did not create its mount.
  if(!mount && mountId==='studioPreviewMount'){
    const box=document.querySelector('.overlay-preview-box');
    if(box){
      mount=document.createElement('div');
      mount.id=mountId;
      mount.className='ov-wrap';
      box.innerHTML='';
      box.appendChild(mount);
    }
  }
  if(!mount)return;
  const d=getOverlaySnapshot(); const tid=Math.max(1,Math.min(18,Number(themeId)||1));
  const balls=(d.balls.length?d.balls:['0','0','0','0','0','0']).slice(-6);
  const ballHtml=balls.map(x=>`<span class="mcc-ball ${String(x).includes('6')?'six':String(x).includes('4')?'four':String(x).toUpperCase().includes('W')?'wicket':''}">${overlayEsc(x)}</span>`).join('');
  const logo=(typeof appState!=='undefined' && appState.teams?.[0]?.logo) ? (appState.teams[0].logoType==='image'?`<img src="${appState.teams[0].logo}">`:appState.teams[0].logo) : 'MCC';
  const palettes=[['#061a46','#0b56b7','#ffd21a'],['#101828','#243f9d','#36d1ff'],['#063b63','#0b8ccf','#7af0ff'],['#3b0710','#b5122a','#ffd23f'],['#063a28','#0a9b62','#d8f45b'],['#260647','#7b2bc9','#ff9cf5'],['#090909','#292929','#e4bd55'],['#f0f7ff','#2d64d8','#18a8ff'],['#431c05','#ef6c16','#ffe06a'],['#063b3b','#0d9d91','#7af5e4'],['#210a32','#b51e4b','#ff6680'],['#073e70','#2caaff','#c4efff'],['#12234e','#245fd4','#ff4fa5'],['#163d18','#75c92d','#e1ff90'],['#ffffff','#2255bb','#e6bf45'],['#11182f','#6476e8','#c4d0ff'],['#35060d','#d62040','#ffb31c'],['#050505','#282828','#e9c35a']][tid-1];
  const [c1,c2,accent]=palettes;
  const layouts=[
    `<div class="mcc-team"><span class="mcc-logo">${logo}</span><b>${overlayEsc(d.team)}</b></div><div class="mcc-score"><strong>${d.score}</strong><small>${d.overs} OV</small></div><div class="mcc-bat"><div>▶ ${overlayEsc(d.b1)} <b>${d.b1r}*</b> <small>(${d.b1b})</small></div><div>○ ${overlayEsc(d.b2)} <b>${d.b2r}</b> <small>(${d.b2b})</small></div></div><div class="mcc-bowl"><b>${overlayEsc(d.bowler)}</b><span>${d.bfig} • ${d.bov} OV</span></div><div class="mcc-rate"><small>CRR</small><b>${d.crr}</b></div>`,
    `<div class="mcc-team"><span class="mcc-logo">${logo}</span><b>${overlayEsc(d.team)}</b></div><div class="mcc-score alt"><small>SCORE</small><strong>${d.score}</strong><span>${d.overs} OV</span></div><div class="mcc-bat wide"><b>${overlayEsc(d.b1)}* ${d.b1r} (${d.b1b})</b><b>${overlayEsc(d.b2)} ${d.b2r} (${d.b2b})</b></div><div class="mcc-target"><small>TARGET</small><b>${d.target}</b><span>NEED ${d.need}</span></div><div class="mcc-bowl"><b>${overlayEsc(d.bowler)}</b><span>${d.bfig}</span></div>`,
    `<div class="mcc-team"><b>${overlayEsc(d.team)}</b></div><div class="mcc-score"><strong>${d.score}</strong><small>${d.overs} OV</small></div><div class="mcc-bat"><b>▶ ${overlayEsc(d.b1)} ${d.b1r}*</b><b>${overlayEsc(d.b2)} ${d.b2r}</b></div><div class="mcc-part">PARTNERSHIP <b>${d.part}</b></div><div class="mcc-bowl"><b>${overlayEsc(d.bowler)}</b><span>${d.bfig}</span></div>`,
    `<div class="mcc-team light"><span class="mcc-logo">${logo}</span><b>${overlayEsc(d.team)}</b></div><div class="mcc-score dark"><strong>${d.score}</strong><small>${d.overs} OV</small></div><div class="mcc-bat light wide"><b>${overlayEsc(d.b1)}* ${d.b1r} (${d.b1b})</b><b>${overlayEsc(d.b2)} ${d.b2r} (${d.b2b})</b></div><div class="mcc-target"><small>RRR</small><b>${d.rrr}</b></div><div class="mcc-bowl red"><b>${overlayEsc(d.bowler)}</b><span>${d.bfig}</span></div>`,
    `<div class="mcc-team"><b>${overlayEsc(d.team)}</b><small>VS ${overlayEsc(d.opp)}</small></div><div class="mcc-score"><strong>${d.score}</strong><small>${d.overs} OV</small></div><div class="mcc-bat"><b>▶ ${overlayEsc(d.b1)} ${d.b1r}*</b><b>${overlayEsc(d.b2)} ${d.b2r}</b></div><div class="mcc-rate"><small>CRR</small><b>${d.crr}</b></div><div class="mcc-target"><small>NEED</small><b>${d.need}</b></div>`,
    `<div class="mcc-team"><span class="mcc-logo">${logo}</span><b>${overlayEsc(d.team)}</b></div><div class="mcc-score"><strong>${d.score}</strong><small>${d.overs} OV</small></div><div class="mcc-bat wide"><b>${overlayEsc(d.b1)}* ${d.b1r} (${d.b1b})</b><b>${overlayEsc(d.b2)} ${d.b2r} (${d.b2b})</b></div><div class="mcc-bowl"><b>${overlayEsc(d.bowler)}</b><span>${d.bfig} • ${d.bov}</span></div><div class="mcc-target"><small>RRR</small><b>${d.rrr}</b></div>`,
  ];
  const base=layouts[(tid-1)%layouts.length];
  const event=bannerText?`<div class="mcc-event">${overlayEsc(bannerText)}</div>`:'';
  mount.innerHTML=`<div class="mcc-overlay mcc-design-${tid}" style="--c1:${c1};--c2:${c2};--accent:${accent}">${base}<div class="mcc-last"><b>LAST</b>${ballHtml}<span class="mcc-need">${d.target==='—'?'':`NEED <b>${d.need}</b> RUNS • <b>${d.ballsLeft}</b> BALLS`}</span><span>CRR <b>${d.crr}</b> • RRR <b>${d.rrr}</b></span></div>${event}</div>`;
  if(bannerText){const e=mount.querySelector('.mcc-event');setTimeout(()=>e?.classList.add('show'),10);}
}

function initOverlayStudio(){
  const sel=document.getElementById('studioThemeSelect');
  if(sel)sel.innerHTML=OVERLAY_THEMES.map(t=>`<option value="${t.id}" ${t.id===selectedStudioTheme?'selected':''}>${t.name}</option>`).join('');
  updateOverlayUrlBox();
  renderBottomOverlay('studioPreviewMount',selectedStudioTheme,'');
}
function selectStudioTheme(v){selectedStudioTheme=Number(v)||1;updateOverlayUrlBox();renderBottomOverlay('studioPreviewMount',selectedStudioTheme,'');}
function updateOverlayUrlBox(){const el=document.getElementById('overlayShareUrl');if(!el)return;const base=location.href.split('?')[0];el.value=`${base}?mode=overlay&theme=${selectedStudioTheme}&clean=1`;}
function copyOverlayUrl(){const el=document.getElementById('overlayShareUrl');if(!el)return;el.select();navigator.clipboard?.writeText(el.value).then(()=>alert('Overlay URL copied!')).catch(()=>alert('URL selected — copy it manually.'));}
function launchFullscreenOverlay(){const base=location.href.split('?')[0];window.open(`${base}?mode=overlay&theme=${selectedStudioTheme}&clean=1`,'_blank','noopener');}
function changeOverlayTheme(v){selectedStudioTheme=Number(v)||1;renderBottomOverlay('ovLiveMount',selectedStudioTheme,'');}
function changeOverlayBg(bg){document.body.style.background=bg==='green'?'#00b140':bg==='blue'?'#0047bb':'transparent';}
function exitOverlayMode(){location.href=location.href.split('?')[0];}

function initOverlayModeFromUrl(){
  const p=new URLSearchParams(location.search);if(p.get('mode')!=='overlay')return;
  document.body.classList.add('overlay-only');
  document.getElementById('mainApp')?.classList.add('hidden');
  document.getElementById('overlayOnlyView')?.classList.remove('hidden');
  selectedStudioTheme=Number(p.get('theme'))||1;
  changeOverlayBg('transparent');
  document.getElementById('ovFloatingBar')?.classList.add('hidden');
  renderBottomOverlay('ovLiveMount',selectedStudioTheme,'');
  startOverlayLiveSync();
}
function startOverlayLiveSync(){
  const url=(typeof FIREBASE_DB_URL!=='undefined'?FIREBASE_DB_URL:'https://mcc-score-42325-default-rtdb.asia-southeast1.firebasedatabase.app')+'/live_match_state.json';
  const tick=()=>fetch(url+'?t='+Date.now()).then(r=>r.ok?r.json():null).then(data=>{if(!data?.state)return;const seq=Number(data.state.syncSeq||data.syncSeq||0);if(seq<overlayLastSeq)return;overlayLastSeq=seq;try{window.appState=data.state}catch(e){};renderBottomOverlay('ovLiveMount',selectedStudioTheme,data.bannerText||'');}).catch(()=>{});
  tick();setInterval(tick,1200);
}

function bootMccOverlay(){
  try{
    initOverlayModeFromUrl();
  }catch(e){
    console.error('MCC overlay mode init failed:',e);
  }

  // Do not depend on currentScreen being set before window.load.
  // The Overlay Studio may be opened after the main app has already loaded.
  try{
    if(document.getElementById('studioThemeSelect') || document.getElementById('studioPreviewMount')){
      initOverlayStudio();
    }
  }catch(e){
    console.error('MCC overlay studio init failed:',e);
  }
}

if(document.readyState === 'loading'){
  document.addEventListener('DOMContentLoaded',bootMccOverlay,{once:true});
}else{
  bootMccOverlay();
}
window.addEventListener('load',bootMccOverlay,{once:true});

// If the main scorer creates the Overlay Studio dynamically after page load,
// initialize it as soon as its controls/mount appear.
try{
  const overlayStudioObserver = new MutationObserver(()=>{
    if(document.getElementById('studioThemeSelect') || document.getElementById('studioPreviewMount')){
      try{ initOverlayStudio(); }catch(e){ console.error('MCC overlay observer init failed:',e); }
    }
  });
  overlayStudioObserver.observe(document.documentElement,{childList:true,subtree:true});
}catch(e){}
