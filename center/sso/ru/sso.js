/* HIVEN 통합회원(SSO) 사용자 화면 공통 스크립트 — Opus 5.5 · 2026.12.04
 * 회원 = member = HIVEN 사업 전체 통합회원(SSO, 8개 사업군 공통). 고객(구독)은 이 화면 범위 아님.
 * 서버 호출 경로는 API 목록(정본)과 같은 /api/member/* (세션은 /api/session*, 본인인증은 /api/idv/*) 이며, API 목록(admin/api/API_목록-261204_0.1) SA 번호를 주석으로 단다.
 * 지금은 「가입 서버 열기 전」: SSO.OPEN=false 이므로 어떤 값도 보내지 않는다.
 */
(function(){
'use strict';
var SSO = window.SSO = {};
SSO.OPEN = false; // 가입 서버 열기 전 — true 로 바꾸기 전까지 네트워크 호출 없음

// 서버 끝점 — 경로 · SA 번호 모두 API 목록(admin/api/openapi.yaml 0.3.0) 기준
SSO.API = {
  signup:      {m:'POST',   p:'/api/member/signup',          sa:'SA-01'},
  verify:      {m:'GET',    p:'/api/member/verify',          sa:'SA-02'},
  login:       {m:'POST',   p:'/api/member/login',           sa:'SA-03'},
  logout:      {m:'POST',   p:'/api/member/logout',          sa:'SA-03'},
  me:          {m:'GET',    p:'/api/member/me',              sa:'SA-04'},
  meUpdate:    {m:'PUT',    p:'/api/member/me',              sa:'SA-04'},
  withdraw:    {m:'DELETE', p:'/api/member/me',              sa:'SA-05'},
  session:     {m:'GET',    p:'/api/session',         sa:'SA-12'},
  extend:      {m:'POST',   p:'/api/session/extend',  sa:'SA-12'},
  findId:      {m:'POST',   p:'/api/member/find-id',         sa:'SA-14'},
  pwReset:     {m:'POST',   p:'/api/member/pw-reset',        sa:'SA-15'},
  pwConfirm:   {m:'POST',   p:'/api/member/pw-reset/confirm',sa:'SA-16'},
  password:    {m:'PUT',    p:'/api/member/password',        sa:'SA-17'},
  consents:    {m:'GET',    p:'/api/member/consents',        sa:'SA-18'},
  consentDel:  {m:'DELETE', p:'/api/member/consents/{kind}', sa:'SA-19'},
  restore:     {m:'POST',   p:'/api/member/restore',         sa:'SA-20'},
  links:       {m:'GET',    p:'/api/member/links',           sa:'SA-22'},
  linkAdd:     {m:'POST',   p:'/api/member/links',           sa:'SA-23'},
  linkDel:     {m:'DELETE', p:'/api/member/links/{biz}',     sa:'SA-24'},
  devices:     {m:'GET',    p:'/api/member/devices',         sa:'SA-26'},
  deviceDel:   {m:'DELETE', p:'/api/member/devices/{id}',    sa:'SA-26'},
  reauth:      {m:'POST',   p:'/api/member/reauth',          sa:'SA-27'},
  idv:         {m:'POST',   p:'/api/idv/start',       sa:'SA-29'},
  signupState: {m:'GET',    p:'/api/member/signup/state',    sa:'SA-30'},
  convert:     {m:'POST',   p:'/api/member/convert',         sa:'SA-31'}
};

// 8개 사업군(설계안 1장 1항, 연결 순서 Hi Silver 먼저)
SSO.BIZ = ['Hi Silver','Hi ASI','Hi Coffer','Hi DAM','Hi ICT','Hi Serve','Hi Trade','Hi UEBA'];

// 5개 언어 틀: KO 원문, 나머지는 키만(빈 값이면 KO 로 보임)
var KO = {
  closed: 'Сервер регистрации ещё не открыт (сейчас ничего не отправляется)',
  hold: 'Ожидает решения (Fable)',
  prep: 'В подготовке',
  sessLeft: 'Осталось времени',
  sessExtend: 'Продлить',
  sessNone: 'Вход не выполнен',
  pwShort: 'Пароль должен быть не короче 10 символов',
  pwMismatch: 'Пароли не совпадают',
  emailBad: 'Неверный формат адреса e-mail',
  needAll: 'Заполните все обязательные поля',
  age19: 'Регистрация доступна только лицам от 19 лет'
};
SSO.I18N = {ko:KO, en:{}, ja:{}, zh:{}, ru:{}};
Object.keys(KO).forEach(function(k){ ['en','ja','zh','ru'].forEach(function(l){ SSO.I18N[l][k]=''; }); });
/* X-5(P10b, 12-11 14:44): 나이 기준 문구 5개 언어 */
SSO.I18N.en.age19='Only users aged 19 or older can sign up'; SSO.I18N.ja.age19='満19歳以上の方のみ登録できます'; SSO.I18N.zh.age19='仅限年满19周岁的用户注册'; SSO.I18N.ru.age19='Регистрация доступна только лицам от 19 лет';
SSO.lang = (document.documentElement.lang||'ko').slice(0,2);
SSO.t = function(k){ var d=SSO.I18N[SSO.lang]||{}; return d[k]||KO[k]||k; };

// 서버 호출 — 열기 전에는 보내지 않고 막힘 사유만 돌려준다
SSO.call = function(name, body){
  var e = SSO.API[name];
  if(!e) return Promise.reject(new Error('unknown api '+name));
  if(!SSO.OPEN) return Promise.resolve({ok:false, closed:true, sa:e.sa, msg:SSO.t('closed')});
  return fetch(e.p, {method:e.m, credentials:'include', headers:{'Content-Type':'application/json'},
    body: (e.m==='GET'||e.m==='DELETE') ? undefined : JSON.stringify(body||{})})
    .then(function(r){ return r.json().then(function(j){ j.ok = r.ok && j.ok!==false; j.sa=e.sa; return j; }); });
};

// 되돌아갈 서비스(svc) — 사업군 식별값만 허용, 모르는 값은 보이지 않음
var SVC = {hisilver:'Hi Silver',hiasi:'Hi ASI',hicoffer:'Hi Coffer',hidam:'Hi DAM',hiict:'Hi ICT',hiserve:'Hi Serve',hitrade:'Hi Trade',hiueba:'Hi UEBA'};
// return_client(예 hicoffer-prd, 중소벤처24 smes-prd 꼴) · return_uri 넘김(실측 1장). svc 도 받음.
SSO.svc = function(){ var q=new URLSearchParams(location.search);
  var v=(q.get('return_client')||q.get('svc')||'').toLowerCase().replace(/-(prd|dev|stg)$/,'');
  return SVC[v]?{id:v,name:SVC[v],client:q.get('return_client')||'',uri:SSO.safeReturn(q.get('return_uri'))||''}:null; };

// return_uri 검사(열린 되돌림 막기): 같은 출처, 또는 https://hiven.ai.kr · https://*.hiven.ai.kr 만 허용.
// 「//」로 시작 · 역빗금 · 제어문자 · javascript: 등은 거절. 통과하면 원래 문자열, 아니면 null.
SSO.safeReturn = function(uri){
  if(!uri || typeof uri!=='string' || uri.length>2048) return null;
  if(/^\s*\/\//.test(uri) || /[\\\u0000-\u001f\u007f]/.test(uri)) return null;
  var u; try{ u=new URL(uri, location.href); }catch(e){ return null; }
  if(u.origin===location.origin) return uri;
  if(u.protocol==='https:' && (u.hostname==='hiven.ai.kr' || /\.hiven\.ai\.kr$/.test(u.hostname)) && !u.username && !u.password) return uri;
  return null;
};
// 로그인 뒤 갈 곳: 검사 통과한 return_uri, 없으면 마이홈
SSO.returnTo = function(){ return SSO.safeReturn(new URLSearchParams(location.search).get('return_uri')) || 'mypage.html'; };

// 화면 사이 이동 때 svc · return_client · return_uri 를 그대로 이어 붙임(가입 흐름 포함)
SSO.withSvc = function(href){ var q=new URLSearchParams(location.search), o=[];
  var c=q.get('return_client'), v=q.get('svc'), r=SSO.safeReturn(q.get('return_uri'));
  if(v) o.push('svc='+encodeURIComponent(v));
  if(c) o.push('return_client='+encodeURIComponent(c));
  if(r) o.push('return_uri='+encodeURIComponent(r));
  if(!o.length) return href;
  var h=href.split('#'); return h[0]+(h[0].indexOf('?')<0?'?':'&')+o.join('&')+(h.length>1?'#'+h.slice(1).join('#'):''); };

SSO.isEmail = function(v){ return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v||''); };
SSO.pwOk = function(v){ return (v||'').length>=10; }; // SF-02 · 스탠다드 1.0: 10자 이상 (설계안 2.5는 8~20자 — 판정 대기(Fable))

SSO.msg = function(el, text){ if(el){ el.textContent=text; el.hidden=!text; } };

// 머리 줄 세션 남은 시간 — 세션 길이 값은 판정 대기이므로 서버 값이 있을 때만 셈
SSO.session = function(el){
  if(!el) return;
  SSO.call('session').then(function(r){
    if(r.closed || !r.ok || !r.left){ el.textContent = SSO.t('sessNone'); return; }
    var left = r.left|0;
    var tick = function(){ if(left<=0){ el.textContent=SSO.t('sessNone'); return; }
      el.textContent = SSO.t('sessLeft')+' '+Math.floor(left/60)+'мин '+(left%60)+'с'; left--; setTimeout(tick,1000); };
    tick();
  });
};

document.addEventListener('DOMContentLoaded', function(){
  document.querySelectorAll('[data-closed]').forEach(function(n){ n.textContent=SSO.t('closed'); });
  document.querySelectorAll('[data-svc]').forEach(function(n){
    var s=SSO.svc(); if(s){ n.textContent='Вернуться в сервис: '+s.name+(s.uri?' ('+s.uri+')':''); n.hidden=false; } });
  document.querySelectorAll('a[data-keep-svc]').forEach(function(a){ a.setAttribute('href', SSO.withSvc(a.getAttribute('href'))); });
  SSO.session(document.getElementById('sess'));
});
})();
