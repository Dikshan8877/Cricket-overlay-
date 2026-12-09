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
  const mount=document.getElementById(mountId); if(!mount)return;
  const d=getOverlaySnapshot(); const tid=Math.max(1,Math.min(18,Number(themeId)||1));
  const balls=(d.balls.length?d.balls:['0','0','0','0','0','0']).slice(-6);
  const ballHtml=balls.map(x=>`<span class="mcc-ball ${String(x).includes('6')?'six':String(x).includes('4')?'four':String(x).toUpperCase().includes('W')?'wicket':''}">${overlayEsc(x)}</span>`).join('');
  const logo=(typeof appState!=='undefined' && appState.teams?.[0]?.logo) ? (appState.teams[0].logoType==='image'?`<img src="${appState.teams[0].logo}">`:appState.teams[0].logo) : 'MCC';
  const palettes=[
    ['#061a46','#0b56b7','#ffd21a'],['#071a35','#1685d8','#e9f6ff'],['#082a5a','#0a68d1','#55d9ff'],
    ['#26020a','#b5122a','#ffd23f'],['#063a28','#0a9b62','#d8f45b'],['#260647','#7b2bc9','#ff9cf5'],
    ['#090909','#292929','#e4bd55'],['#f0f7ff','#2d64d8','#18a8ff'],['#431c05','#ef6c16','#ffe06a'],
    ['#063b3b','#0d9d91','#7af5e4'],['#210a32','#b51e4b','#ff6680'],['#073e70','#2caaff','#c4efff'],
    ['#12234e','#245fd4','#ff4fa5'],['#163d18','#75c92d','#e1ff90'],['#ffffff','#2255bb','#e6bf45'],
    ['#11182f','#6476e8','#c4d0ff'],['#35060d','#d62040','#ffb31c'],['#050505','#282828','#e9c35a']
  ];
  const [c1,c2,accent]=palettes[tid-1];
  const team=`<span class="mcc-team-name">${overlayEsc(d.team)}</span>`;
  const score=`<span class="mcc-score-main">${d.score}</span><span class="mcc-score-sub">${d.overs} OV</span>`;
  const b1=`<span class="bat-name">▶ ${overlayEsc(d.b1)}</span><strong>${d.b1r}*</strong><small>(${d.b1b})</small>`;
  const b2=`<span class="bat-name">• ${overlayEsc(d.b2)}</span><strong>${d.b2r}</strong><small>(${d.b2b})</small>`;
  const bow=`<b>${overlayEsc(d.bowler)}</b><span>${d.bfig} • ${d.bov} OV</span>`;
  const last=`<div class="mcc-last"><b>LAST BALL</b><div class="mcc-ball-row">${ballHtml}</div><span class="mcc-need">${d.target==='—'?'':`NEED <b>${d.need}</b> RUNS • <b>${d.ballsLeft}</b> BALLS`}</span><span>CRR <b>${d.crr}</b> • RRR <b>${d.rrr}</b></span></div>`;
  const layouts=[
    `<div class="ov18 team-score-bat"><div class="seg team">${logo}${team}</div><div class="seg score">${score}</div><div class="seg bats">${b1}${b2}</div><div class="seg bow">${bow}</div><div class="seg rate"><small>CRR</small><b>${d.crr}</b></div></div>`,
    `<div class="ov18 split-score"><div class="team-card">${logo}${team}<small>VS ${overlayEsc(d.opp)}</small></div><div class="score-card">${score}</div><div class="bat-card"><div>${b1}</div><div>${b2}</div></div><div class="need-card"><small>TARGET</small><b>${d.target}</b><span>NEED ${d.need}</span></div><div class="bow-card">${bow}</div></div>`,
    `<div class="ov18 center-score"><div class="side-team left">${logo}${team}</div><div class="center-core"><small>SCORE</small><b>${d.score}</b><span>${d.overs} OV</span></div><div class="center-bats"><div>${b1}</div><div>${b2}</div></div><div class="side-team right">${bow}</div></div>`,
    `<div class="ov18 diagonal-red"><div class="team-notch">${logo}${team}</div><div class="score-notch">${score}</div><div class="bats-notch">${b1}<br>${b2}</div><div class="rrr-notch"><small>RRR</small><b>${d.rrr}</b></div><div class="bow-notch">${bow}</div></div>`,
    `<div class="ov18 clean-blue"><div class="flag-team">${team}</div><div class="blue-score">${score}</div><div class="clean-bats"><div>${b1}</div><div>${b2}</div></div><div class="clean-target"><small>TO WIN</small><b>${d.need}</b><span>RUNS</span></div><div class="clean-balls"><small>BALLS</small><b>${d.ballsLeft}</b></div></div>`,
    `<div class="ov18 purple-ribbon"><div class="ribbon-team">${logo}${team}</div><div class="ribbon-bat"><div>${b1}</div><div>${b2}</div></div><div class="ribbon-score">${score}</div><div class="ribbon-bow">${bow}</div><div class="ribbon-rate">CRR<br><b>${d.crr}</b></div></div>`,
    `<div class="ov18 black-gold"><div class="gold-team">${team}</div><div class="gold-score">${score}</div><div class="gold-bats"><div>${b1}</div><div>${b2}</div></div><div class="gold-bow">${bow}</div><div class="gold-rate"><small>RR</small><b>${d.crr}</b></div></div>`,
    `<div class="ov18 white-modern"><div class="white-team">${logo}${team}</div><div class="white-score">${score}</div><div class="white-bats"><div>${b1}</div><div>${b2}</div></div><div class="white-bow">${bow}</div><div class="white-target">${d.need}<small> TO WIN</small></div></div>`,
    `<div class="ov18 orange-sport"><div class="orange-team">${team}</div><div class="orange-score">${score}</div><div class="orange-bats"><div>${b1}</div><div>${b2}</div></div><div class="orange-bow">${bow}</div><div class="orange-rate">CRR <b>${d.crr}</b></div></div>`,
    `<div class="ov18 teal-sweep"><div class="teal-score">${score}</div><div class="teal-team">${logo}${team}</div><div class="teal-bats"><div>${b1}</div><div>${b2}</div></div><div class="teal-bow">${bow}</div><div class="teal-target"><b>${d.need}</b><small>RUNS</small></div></div>`,
    `<div class="ov18 magenta"><div class="mag-team">${team}</div><div class="mag-bat"><div>${b1}</div><div>${b2}</div></div><div class="mag-score">${score}</div><div class="mag-bow">${bow}</div><div class="mag-rate">${d.rrr}<small> RRR</small></div></div>`,
    `<div class="ov18 cyan-world"><div class="world-left">${logo}${team}</div><div class="world-score">${score}</div><div class="world-bats"><div>${b1}</div><div>${b2}</div></div><div class="world-middle"><small>TO WIN</small><b>${d.need}</b></div><div class="world-right">${bow}</div></div>`,
    `<div class="ov18 pink-cut"><div class="pink-team">${team}</div><div class="pink-score">${score}</div><div class="pink-bats"><div>${b1}</div><div>${b2}</div></div><div class="pink-bow">${bow}</div><div class="pink-target"><small>TARGET</small><b>${d.target}</b></div></div>`,
    `<div class="ov18 green-premium"><div class="green-team">${logo}${team}</div><div class="green-score">${score}</div><div class="green-bats"><div>${b1}</div><div>${b2}</div></div><div class="green-bow">${bow}</div><div class="green-rr"><small>RRR</small><b>${d.rrr}</b></div></div>`,
    `<div class="ov18 white-blue"><div class="wb-team">${team}</div><div class="wb-score">${score}</div><div class="wb-bats"><div>${b1}</div><div>${b2}</div></div><div class="wb-bow">${bow}</div><div class="wb-target">${d.need}<small>RUNS</small></div></div>`,
    `<div class="ov18 lavender"><div class="lav-team">${logo}${team}</div><div class="lav-bat"><div>${b1}</div><div>${b2}</div></div><div class="lav-score">${score}</div><div class="lav-bow">${bow}</div><div class="lav-rate">${d.crr}</div></div>`,
    `<div class="ov18 red-champion"><div class="champ-team">${team}</div><div class="champ-score">${score}</div><div class="champ-bats"><div>${b1}</div><div>${b2}</div></div><div class="champ-bow">${bow}</div><div class="champ-target">${d.need}<small>NEED</small></div></div>`,
    `<div class="ov18 black-vvip"><div class="vip-team">${logo}${team}</div><div class="vip-score">${score}</div><div class="vip-bats"><div>${b1}</div><div>${b2}</div></div><div class="vip-bow">${bow}</div><div class="vip-rate"><small>CRR</small><b>${d.crr}</b></div></div>`
  ];
  const event=bannerText?`<div class="mcc-event">${overlayEsc(bannerText)}</div>`:'';
  mount.innerHTML=`<div class="mcc-overlay mcc-design-${tid} ov-theme-${tid}" style="--c1:${c1};--c2:${c2};--accent:${accent}">${layouts[tid-1]}${last}${event}</div>`;
  if(bannerText){const e=mount.querySelector('.mcc-event');setTimeout(()=>e?.classList.add('show'),10);}
}

// Backward-compatible name used by the main scorer's Firebase/BroadcastChannel sync.
function renderOverlayHTML(mountId, themeId, bannerText=''){ renderBottomOverlay(mountId, themeId, bannerText); }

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

window.addEventListener('load',()=>{try{initOverlayModeFromUrl();}catch(e){console.error(e)} if(typeof currentScreen!=='undefined'&&currentScreen==='overlayStudio')initOverlayStudio();});
