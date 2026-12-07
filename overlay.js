/* MCC Overlay Module
   Edit this file only when changing Overlay designs, themes, rendering or broadcast behavior.
*/

const OVERLAY_THEMES = [
  {id:1,name:'MCC 01 • Royal Blue Broadcast',badge:'MCC PREMIUM'},
  {id:2,name:'MCC 02 • Gold Navy Premium',badge:'MCC GOLD'},
  {id:3,name:'MCC 03 • Cyan Tech Broadcast',badge:'MCC LIVE'},
  {id:4,name:'MCC 04 • Red Power Score',badge:'MCC POWER'},
  {id:5,name:'MCC 05 • Green Cricket Classic',badge:'MCC CLASSIC'},
  {id:6,name:'MCC 06 • Purple Night Broadcast',badge:'MCC NIGHT'},
  {id:7,name:'MCC 07 • Black Gold VVIP',badge:'MCC VVIP'},
  {id:8,name:'MCC 08 • Blue White Clean',badge:'MCC CLEAN'},
  {id:9,name:'MCC 09 • Orange Action',badge:'MCC ACTION'},
  {id:10,name:'MCC 10 • Teal Pro',badge:'MCC PRO'},
  {id:11,name:'MCC 11 • Red Navy TV',badge:'MCC TV'},
  {id:12,name:'MCC 12 • Sky Blue Live',badge:'MCC SKY'},
  {id:13,name:'MCC 13 • Yellow Wings',badge:'MCC BROADCAST'},
  {id:14,name:'MCC 14 • Lime Green Lite',badge:'MCC LITE'},
  {id:15,name:'MCC 15 • White Royal Gold',badge:'MCC TOURNAMENT'},
  {id:16,name:'MCC 16 • Diamond Score',badge:'MCC DIAMOND'},
  {id:17,name:'MCC 17 • Stadium Red',badge:'MCC STADIUM'},
  {id:18,name:'MCC 18 • Ultra VVIP',badge:'MCC ULTRA'}
];

  let selectedStudioTheme = 1;

/* ================= 18 LIVE BROADCAST OVERLAYS ================= */
function getOverlaySnapshot() {
  const m = appState.activeMatch || appState.history[0];
  if (!m) {
return {
  team: 'NZ', fullTeam: 'NEW ZEALAND', opp: 'IND', fullOpp: 'INDIA',
  logoHTML: '🏏', oppLogoHTML: '🦁',
  score: '12-0', scoreSlash: '12/0', overs: '3.5', maxOv: '20',
  b1Name: 'यंग', b1Runs: '5', b1Balls: '8',
  b2Name: 'साइफर्ट', b2Runs: '7', b2Balls: '15',
  s1: 'यंग* 5 (8)', s2: 'साइफर्ट 7 (15)',
  bowlerName: 'आकिब', bowlerFig: '0-5', bowlerOv: '1.5',
  bowler: 'आकिब 0-5 (1.5)',
  crr: '3.13', rrr: '10.17', proj: '109', partnership: '12 (23)',
  tossText: 'TOSS INDIA A', stageText: 'LEAGUE MATCH',
  fours: 2, sixes: 3,
  balls: ['0', '0', '0', '0', '0'],
  sub: '3.13 CRR'
};
  }
  const inn = (Array.isArray(m.innings) && m.innings[m.inningsIndex]) || (Array.isArray(m.innings) && m.innings[0]);
  if (!inn || !inn.batters || !inn.bowlers) {
return {
  team: 'MCC', fullTeam: 'MEGHAUNA CRICKET', opp: 'OPP', fullOpp: 'OPPONENT',
  logoHTML: '🏏', oppLogoHTML: '🦁',
  score: '0-0', scoreSlash: '0/0', overs: '0.0', maxOv: '20',
  b1Name: 'Batter 1', b1Runs: '0', b1Balls: '0',
  b2Name: 'Batter 2', b2Runs: '0', b2Balls: '0',
  s1: 'Batter 1* 0 (0)', s2: 'Batter 2 0 (0)',
  bowlerName: 'Bowler', bowlerFig: '0-0', bowlerOv: '0.0',
  bowler: 'Bowler 0-0 (0.0)',
  crr: '0.00', rrr: '0.00', proj: '0', partnership: '0 (0)',
  tossText: 'LIVE MATCH', stageText: 'LEAGUE MATCH',
  fours: 0, sixes: 0,
  balls: ['0'],
  sub: '0.00 CRR'
};
  }
  if (!Array.isArray(inn.thisOver)) inn.thisOver = [];
  const teamObj = appState.teams.find(t => t.id === inn.batTeamId);
  const oppObj = appState.teams.find(t => t.id === inn.bowlTeamId);
  const b1 = inn.batters[inn.striker] || { name: 'Batter 1', runs: 0, balls: 0 };
  const b2 = inn.batters[inn.nonStriker] || { name: 'Batter 2', runs: 0, balls: 0 };
  const bw = inn.bowlers[inn.currentBowler] || { name: 'Bowler', wickets: 0, runs: 0, balls: 0 };
  const curPart = (inn.partnerships && inn.partnerships[inn.partnerships.length - 1]) || { runs: inn.runs, balls: inn.legalBalls };

  let fours = 0, sixes = 0;
  Object.values(inn.batters).forEach(x => { fours += (x.fours || 0); sixes += (x.sixes || 0); });

  const crrVal = inn.legalBalls ? (inn.runs / (inn.legalBalls / 6)) : 0;
  const crr = crrVal.toFixed(2);
  const proj = String(Math.round(crrVal * (m.maxOvers || 20)));
  let rrr = '0.00';
  let sub = `CRR ${crr}`;
  if (inn.freeHit) {
sub = '⚡ FREE HIT';
  } else if (m.inningsIndex === 1) {
const target = m.innings[0].runs + 1;
const need = Math.max(0, target - inn.runs);
const rem = Math.max(1, (m.maxOvers * 6) - inn.legalBalls);
rrr = ((need / rem) * 6).toFixed(2);
sub = `NEED ${need} OFF ${rem}`;
  }

  const tossTeam = appState.teams.find(t => t.id === m.tossTeamId);
  return {
team: inn.batTeamName.slice(0, 6).toUpperCase(),
fullTeam: inn.batTeamName.toUpperCase(),
opp: inn.bowlTeamName.slice(0, 6).toUpperCase(),
fullOpp: inn.bowlTeamName.toUpperCase(),
logoHTML: renderTeamLogoHTML(teamObj),
oppLogoHTML: renderTeamLogoHTML(oppObj),
score: `${inn.runs}-${inn.wickets}`,
scoreSlash: `${inn.runs}/${inn.wickets}`,
overs: `${Math.floor(inn.legalBalls / 6)}.${inn.legalBalls % 6}`,
maxOv: String(m.maxOvers || 20),
b1Name: b1.name, b1Runs: b1.runs, b1Balls: b1.balls,
b2Name: b2.name, b2Runs: b2.runs, b2Balls: b2.balls,
s1: `${b1.name}* ${b1.runs} (${b1.balls})`,
s2: `${b2.name} ${b2.runs} (${b2.balls})`,
bowlerName: bw.name,
bowlerFig: `${bw.wickets}-${bw.runs}`,
bowlerOv: `${Math.floor(bw.balls / 6)}.${bw.balls % 6}`,
bowler: `${bw.name} ${bw.wickets}-${bw.runs} (${Math.floor(bw.balls / 6)}.${bw.balls % 6})`,
crr, rrr, proj,
partnership: `${curPart.runs} (${curPart.balls})`,
tossText: tossTeam ? `TOSS ${tossTeam.name}` : 'LIVE MATCH',
stageText: (m.stage || 'LEAGUE MATCH').toUpperCase(),
fours, sixes,
balls: inn.thisOver.map(x => x.label),
sub
  };
}

function renderHardPreview(mountId){
  renderOverlayHTML(mountId, selectedStudioTheme || 1, '');
}

function renderOverlayHTML(mountId, themeId, bannerText) {
  const mount=document.getElementById(mountId); if(!mount) return;
  try{
const d=getOverlaySnapshot();
const tid=Math.min(18,Math.max(1,Number(themeId)||1));
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const team=esc(d.team), fullTeam=esc(d.fullTeam), b1=esc(d.b1Name), b2=esc(d.b2Name), bow=esc(d.bowlerName);
const balls=(d.balls&&d.balls.length?d.balls:['0','0','0','0','0','0']).slice(-6);
const ballHTML=balls.map(b=>{const u=String(b).toUpperCase();const cl=u.includes('6')?'six':u.includes('4')?'four':u.includes('W')?'wicket':'';return `<span class="bo-ball ${cl}">${esc(b)}</span>`}).join('');
const target=(appState.activeMatch&&appState.activeMatch.innings&&appState.activeMatch.innings[0])?Number(appState.activeMatch.innings[0].runs||0)+1:0;
const curRuns=Number(String(d.scoreSlash).split('/')[0]||0), need=Math.max(0,target-curRuns);
const maxBalls=Number(d.maxOv||20)*6, ov=String(d.overs).split('.'), used=(Number(ov[0]||0)*6)+Number(ov[1]||0), ballsLeft=Math.max(0,maxBalls-used);
const palettes=[['#062a9e','#0b55e8','#ffd21a','#fff','#07112f'],['#06142f','#123b86','#f7c948','#fff','#07101e'],['#063f72','#0aa9e6','#70efff','#fff','#031624'],['#33040a','#a50e1d','#ffcf32','#fff','#180407'],['#053522','#0a8f5b','#d7ef55','#fff','#04170f'],['#200642','#7629c9','#f3a7ff','#fff','#10031f'],['#070707','#252525','#e4bd55','#fff','#000'],['#e9f4ff','#2c64d6','#0b77e8','#07111f','#fff'],['#461b00','#f56d16','#ffe16a','#fff','#1d0900'],['#03383a','#0c9c91','#7af5e4','#fff','#021a1c'],['#160a2d','#b41d46','#ff6079','#fff','#090514'],['#063d70','#2ba9ff','#c3efff','#fff','#06152a'],['#12234e','#f2c80f','#ff4fa5','#fff','#08122c'],['#143b18','#82d82e','#ddff8c','#fff','#091c0b'],['#f7f7f7','#2254b9','#e4bd55','#07111f','#fff'],['#121a32','#5f72e5','#b8c7ff','#fff','#070a12'],['#2a050a','#d51d3e','#ffb21c','#fff','#120306'],['#020202','#232323','#e9c35a','#fff','#000']];
const [c1,c2,accent,white,dark]=palettes[tid-1];
const vars=`--c1:${c1};--c2:${c2};--accent:${accent};--white:${white};--dark:${dark};`;
const logo=d.logoHTML||'<span>MCC</span>';
const html=`<div class="ref-overlay ref-layout-${tid}" style="${vars}"><div class="bottom-overlay">
  <div class="bo-logo">${logo}</div>
  <div class="bo-team"><strong>${team}</strong><small>MCC • LIVE CRICKET</small></div>
  <div class="bo-score"><strong>${esc(d.scoreSlash)}</strong><small>${esc(d.overs)} OVERS</small></div>
  <div class="bo-bats"><div class="bo-bat"><span>▶ ${b1}</span><b>${esc(d.b1Runs)}* (${esc(d.b1Balls)})</b></div><div class="bo-bat"><span>${b2}</span><b>${esc(d.b2Runs)} (${esc(d.b2Balls)})</b></div></div>
  <div class="bo-bowler"><small>BOWLER</small><strong>${bow}</strong><b>${esc(d.bowlerFig)} (${esc(d.bowlerOv)} OV)</b></div>
  <div class="bo-chase"><div>CRR <b>${esc(d.crr)}</b></div><div>RRR <b>${esc(d.rrr)}</b></div><div>TARGET <b>${target||'—'}</b></div></div>
  <div class="bo-last"><div class="bo-last-label">LAST BALL</div>${ballHTML}<div class="bo-need">${target?`NEED <b>${need}</b> RUNS FROM <b>${ballsLeft}</b> BALLS`:esc(d.sub)}</div><div class="bo-rate">CRR <b>${esc(d.crr)}</b> | RRR <b>${esc(d.rrr)}</b></div></div>
  ${bannerText?`<div class="bo-event">${esc(bannerText)}</div>`:''}
</div></div>`;
mount.className='ov-wrap'; mount.innerHTML=html; mount.style.display='block';mount.style.visibility='visible';mount.style.opacity='1';
syncTvDetailCardElement();
  }catch(e){console.error('Overlay render error',e);mount.innerHTML='';}
}

function initOverlayStudio() {
  try {
const sel = document.getElementById('studioThemeSelect');
if (sel) {
  const themes = Array.isArray(OVERLAY_THEMES) ? OVERLAY_THEMES : [];
  sel.innerHTML = themes.map(t => `<option value="${t.id}" ${t.id===selectedStudioTheme?'selected':''}>${t.name}</option>`).join('');
}
updateOverlayUrlBox();
renderOverlayHTML('studioPreviewMount', selectedStudioTheme, '');
  } catch (err) {
const mount = document.getElementById('studioPreviewMount');
if (mount) mount.innerHTML = `<div style="background:#0f172a;color:#fff;padding:12px;border-radius:8px;font-weight:800;">MCC LIVE OVERLAY • SELECTED DESIGN</div>`;
  }
}

function selectStudioTheme(val) {
  selectedStudioTheme = parseInt(val, 10) || 1;
  updateOverlayUrlBox();
  renderOverlayHTML('studioPreviewMount', selectedStudioTheme, ''); setTimeout(() => renderOverlayHTML('studioPreviewMount', selectedStudioTheme, ''), 50);
}

function updateOverlayUrlBox() {
  const base = window.location.href.split('?')[0];
  document.getElementById('overlayShareUrl').value = `${base}?mode=overlay&theme=${selectedStudioTheme}&bg=transparent&clean=1`;
}

function copyOverlayUrl() {
  const inp = document.getElementById('overlayShareUrl');
  inp.select();
  navigator.clipboard && navigator.clipboard.writeText(inp.value);
  alert('Overlay URL copied!');
}

function launchFullscreenOverlay() {
  const url = `${window.location.href.split('?')[0]}?mode=overlay&theme=${selectedStudioTheme}&bg=transparent`;
  window.open(url, '_blank');
}

function changeOverlayTheme(val) {
  selectedStudioTheme = parseInt(val, 10) || 1;
  renderOverlayHTML('ovLiveMount', selectedStudioTheme, '');
}

function changeOverlayBg(bg) {
  if (bg === 'green') document.body.style.background = '#00b140';
  else if (bg === 'blue') document.body.style.background = '#0047bb';
  else document.body.style.background = 'transparent';
}

function exitOverlayMode() {
  window.location.href = window.location.href.split('?')[0];
}

function initOverlayModeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('mode') !== 'overlay') return;
  document.body.classList.add('overlay-only');
  document.getElementById('mainApp').classList.add('hidden');
  document.getElementById('overlayOnlyView').classList.remove('hidden');

  selectedStudioTheme = parseInt(params.get('theme'), 10) || 1;
  const bg = params.get('bg') || 'transparent';
  changeOverlayBg(bg);

  if (params.get('clean') === '1') {
    document.getElementById('ovFloatingBar').classList.add('hidden');
  } else {
    document.getElementById('ovQuickTheme').innerHTML = (Array.isArray(OVERLAY_THEMES) ? OVERLAY_THEMES : []).map(t => `<option value="${t.id}" ${t.id===selectedStudioTheme?'selected':''}>${t.name}</option>`).join('');
    document.getElementById('ovQuickBg').value = bg;
  }
  renderOverlayHTML('ovLiveMount', selectedStudioTheme, '');
}
