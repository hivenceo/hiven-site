/* 앞 회원 값 막기(안 · 2026.12.29) — 내 정보 · 구독 화면(첫 화면 · 신청 · 내 구독)이 함께 씀. 회원 번호는 이 화면의 메모리에만 두고 저장하지 않음.
   받은 회원 번호를 기억해 두고, 화면을 떠날 때 가리고, 돌아온 때 · 뒤로 가기로 되살아난 때 · 정한 틈마다 다시 물음.
   번호가 같을 때만 보임. 다르거나 로그인이 끝났으면 값을 지우고 로그인 화면으로. 그 밖의 답(429 · 503 · 끊김)은 가린 채 다시 물음 */
(function(){
'use strict';
/* 설계 값 · 첫 실측 뒤 고침. every: 보고 있는 창이 묻는 틈(보기 셈 1분 60번을 다른 화면과 함께 씀) · slow: 답이 늦으면 가리는 때 · cut: 답을 버리는 때 · again: 가린 채 다시 묻는 틈 */
var T={every:15000,slow:1000,cut:10000,again:5000};
/* o = {id: 기억할 회원 번호, ask: 내 정보를 묻는 함수(약속을 돌려줌), wipe: 값 지우기, out: 로그인 화면으로, text: 거절의 글} → {stop, same} */
window.HVWHO=function(o){
  var ep=0, q=[], era=0, at=0, busy=false, off=false, held=false, foc=null, then=null, ts=[], root=document.documentElement;
  var note=document.createElement('p'); note.setAttribute('role','status'); note.hidden=true;
  note.style.cssText='visibility:visible;position:fixed;top:40%;left:0;right:0;margin:0;padding:0 16px;text-align:center;font-size:15px'; document.body.appendChild(note);
  function clear(){ ts.forEach(clearTimeout); ts=[]; }
  function later(f,ms){ ts.push(setTimeout(f,ms)); }
  function hold(){ if(held) return; held=true; foc=document.activeElement; root.style.visibility='hidden'; }
  function quiet(){ note.hidden=true; note.textContent=''; }   // 거절의 글을 거둠
  function show(){ if(!held) return; held=false; quiet(); root.style.visibility=''; if(foc&&foc!==document.body&&foc.focus) foc.focus({preventScroll:true}); foc=null; }
  // 늦은 답 버리기: ep 는 화면을 떠남 · 초점 잃음 · 다시 묻기 · 로그인 바뀜마다 1 올림. 가린 동안의 일은 q 에 두었다가 번호가 같다고 확인된 뒤에만 함
  function when(f){ if(off) return; if(held){ q.push(f); return; } f(); }
  function load(ask,draw){ function run(){ if(off) return; if(held){ q.push(run); return; } var e=ep; ask().then(function(r){ if(off) return; if(e!==ep){ when(run); return; } q.push(function(){ if(e!==ep){ run(); return; } draw(r); }); busy=false; check(false); },function(x){ if(off) return; if(e!==ep){ when(run); return; } throw x; }); } run(); }
  function again(r){ ep++; era++; busy=false; then=null; clear(); hold(); note.textContent=o.text(r)||''; note.hidden=!note.textContent; later(function(){ check(true); },T.again); }
  function leave(){ off=true; ep++; q=[]; era++; then=null; clear(); hold(); quiet(); o.wipe(); o.out(); }
  function check(mask){
    if(off) return; if(mask) hold();
    if(busy&&Date.now()-at<500) return;   // 돌아온 알림 둘(보임 · 초점)이 잇달아 온 때 한 번만 물음
    var my=++era; busy=true; at=Date.now(); clear(); later(hold,T.slow); later(function(){ if(my===era) again({}); },T.cut);
    o.ask().then(function(r){ if(my!==era||off) return;
      if(r&&r.ok&&r.member_id){ if(r.member_id!==o.id){ leave(); return; } busy=false; clear(); quiet(); /* 받아들여진 답이면 초점이 없어 가린 채여도 앞 거절의 글은 거둠 */ if(document.hidden||!document.hasFocus()) return; show(); later(function(){ check(false); },T.every); var f=then; then=null; if(f) f(); var w=q; q=[]; w.forEach(when); return; }
      if(r&&r.why==='login'){ leave(); return; }
      again(r||{}); }).catch(function(){ if(my===era&&!off) again({}); });
  }
  document.addEventListener('visibilitychange',function(){ if(off) return; if(document.hidden){ ep++; era++; busy=false; then=null; clear(); quiet(); hold(); } else check(true); });
  window.addEventListener('pagehide',function(){ if(off) return; ep++; era++; busy=false; then=null; clear(); quiet(); hold(); });
  window.addEventListener('pageshow',function(e){ if(!e.persisted) return; if(off){ location.reload(); return; } check(true); });
  window.addEventListener('focus',function(){ check(true); });
  window.addEventListener('blur',function(){ if(!off){ ep++; hold(); } });   // 보이지만 초점이 없는 창도 가림. then · era 는 두어, 확인 창 뒤의 누름을 버리지 않음
  if(window.BroadcastChannel){ new BroadcastChannel('hv-who').onmessage=function(){ if(off) return; ep++; busy=false; check(true); }; }   // 다른 탭의 로그인 · 로그아웃 · 탈퇴 알림. 값은 받지 않음
  if(document.hidden||!document.hasFocus()) hold(); else check(true);   // 첫 조회의 늦은 답: 만들어지자마자 가리고 한 번 맞댐
  return {when:when, load:load, stop:function(){ off=true; ep++; q=[]; era++; then=null; clear(); show(); },   // 로그아웃 · 탈퇴가 받아들여진 뒤. 값은 부른 쪽이 지움
    same:function(f,more){ if(off) return; var p=more&&then; then=p?function(){ p(); f(); }:f; busy=false; check(false); }};   // 지금 다시 물어 번호가 같을 때만 f 를 부름. 다르면 떠나고, 답을 받지 못하면 부르지 않음. more: 답을 기다리는 앞 누름도 함께 부름(없으면 뒤 누름만)
};
})();
