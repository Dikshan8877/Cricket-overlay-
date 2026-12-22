<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>MCC Overlay</title><link rel="stylesheet" href="overlay.css"></head>
<body><div id="stage"></div>
<script type="module">
import {initializeApp} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {getDatabase,ref,onValue} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-database.js";
const firebaseConfig={apiKey:"AIzaSyBznIOsiVkKuz6NAfkfit6VqU-SWc8waLM",authDomain:"mcc-score-42325.firebaseapp.com",databaseURL:"https://mcc-score-42325-default-rtdb.asia-southeast1.firebasedatabase.app",projectId:"mcc-score-42325",storageBucket:"mcc-score-42325.firebasestorage.app",messagingSenderId:"975549195987",appId:"1:975549195987:web:1038f5e1ea671ed2a6d626",measurementId:"G-WCJKRP7FRV"};
const app=initializeApp(firebaseConfig),db=getDatabase(app);
const p=new URLSearchParams(location.search),design=Math.max(1,Math.min(22,+(p.get('design')||1)));
function esc(x){return String(x??'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function draw(root){
 const s=root?.state||root||{}, balls=s.balls||0, ov=Math.floor(balls/6)+'.'+(balls%6), crr=balls?(s.score||0)/(balls/6):0;
 const hist=(s.history||[]).slice(-6).map(x=>`<i>${esc(x)}</i>`).join('');
 const stage=document.getElementById('stage');
 stage.innerHTML=`<div class="overlay d${design}">
 <div class="strip">
  <div class="logo"><div><b>MCC</b><small>MEGHAUNA<br>CRICKET CLUB</small></div></div>
  <div class="team"><div class="name">${esc(s.team||'MEGHAUNA')}</div><div class="sub">VS ${esc(s.opponent||'ALAULI')}</div></div>
  <div class="score"><strong>${s.score||0}/${s.wickets||0}</strong><span>${ov} OVERS</span></div>
  <div class="players">
   <div class="player"><span>★ ${esc(s.striker||'VIKASH SHARMA')}</span><em>52* (32)</em></div>
   <div class="player"><span>${esc(s.nonStriker||'AJAY YADAV')}</span><em>34 (28)</em></div>
  </div>
  <div class="bowler"><b>${esc(s.bowler||'SABIR ALAM')}</b><span>1/24 (2.2)</span></div>
  <div class="rate"><strong>RR : ${crr.toFixed(2)}</strong><span>CRR : ${crr.toFixed(2)}</span></div>
 </div><div class="last">${hist}</div></div>`;
}
draw({state:{team:'MEGHAUNA',opponent:'ALAULI',score:128,wickets:4,balls:86,striker:'VIKASH SHARMA',nonStriker:'AJAY YADAV',bowler:'SABIR ALAM',history:['1','4','0','6','W','2']}});
onValue(ref(db,'live_match_state'),snap=>{const v=snap.val();if(v)draw(v)});
</script></body></html>
