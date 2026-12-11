/* HIVEN 구독(고객) 화면 공통 0.1 — Opus 5.5, 대표님 2026-12-04 16:05 지시.
   고객(customer)=사업군별 구독 대상. 통합회원(로그인한 회원 고유 아이디)이 먼저다.
   서버 호출 번호는 admin/api/API_목록-261204_0.1 기준. 지금 서버는 모두 501 「미연동」.
   카드 번호 · 계좌 · 주민번호 · 인증서 암호 칸은 만들지 않는다(PG사 · 인증 기관 창에서만 다룸). */
(function(){
'use strict';
var SUB = window.SUB = {};
SUB.BIZ = [ // 사업군 이름은 customer_form.json biz.values 그대로. 구독 가능 여부: Hi Coffer만 베타 진행.
 {id:'hicoffer',name:'Hi Coffer',open:true},
 {id:'hisilver',name:'Hi Silver',open:false},{id:'hidam',name:'Hi DAM',open:false},
 {id:'hiasi',name:'Hi ASI',open:false},{id:'hiict',name:'Hi ICT',open:false},
 {id:'hiserve',name:'Hi Serve',open:false},{id:'hitrade',name:'Hi Trade',open:false},
 {id:'hiueba',name:'Hi UEBA',open:false}];
SUB.STATES = ['Заявка','Ожидает оплаты','Активна','Отмена запланирована','Истекла','Бесплатно в бете']; // PG-12 응답 상태
SUB.BETA = true; // 베타: 결제 없음(설계안 2-3, 1장 4항)

function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
SUB.esc = esc;
SUB.qs = function(k){return new URLSearchParams(location.search).get(k);};
SUB.bizOf = function(id){return SUB.BIZ.filter(function(b){return b.id===id;})[0]||null;};

/* 서버 호출: 501이면 {ok:false,state:'미연동',api} 로 돌려준다. 값을 지어 내지 않는다. */
SUB.call = function(api, method, path, body){
 return fetch(path,{method:method,credentials:'include',headers:{'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined})
 .then(function(r){
   if(r.status===501) return {ok:false,state:'Не подключено',api:api,status:501};
   return r.json().catch(function(){return {};}).then(function(j){j.status=r.status;j.api=api;if(j.ok===undefined)j.ok=r.ok;return j;});
 })
 .catch(function(){return {ok:false,state:'Не подключено',api:api,status:0};});
};
SUB.API = {
 session:   function(){return SUB.call('SA-04','GET','/api/member/me');},              // 통합회원 세션(로그인 여부만 봄)
 subList:   function(){return SUB.call('PG-12','GET','/api/sub');},                  // 구독 상태
 subApply:  function(b){return SUB.call('PG-01','POST','/api/sub',b);},              // 구독 신청
 subCancel: function(b){return SUB.call('PG-11','POST','/api/sub/cancel',b);},       // 구독 해지
 certCheck: function(b){return SUB.call('CT-01','POST','/api/idv/cert/check',b);},   // C-1 · C-2
 certVerify:function(b){return SUB.call('CT-02','POST','/api/idv/cert/verify',b);},  // C-3
 certResult:function(b){return SUB.call('CT-03','POST','/api/idv/cert/result',b);},  // C-4
 certToPay: function(b){return SUB.call('CT-04','POST','/api/idv/cert/to-pay',b);},  // C-5 진입
 checkout:  function(b){return SUB.call('PG-02','POST','/api/pay/checkout',b);},     // PG 결제창
 payGet:    function(id){return SUB.call('PG-09','GET','/api/pay/'+encodeURIComponent(id));}, // 결제 조회
 billingDel:function(b){return SUB.call('PG-10','DELETE','/api/pay/billing-key',b);},// 결제 수단 변경 전 삭제
 payHist:   function(){return SUB.call('PG-14','GET','/api/pay?mine=1');},          // 결제 이력 목록(PG-14)
 shareLog:  function(){return SUB.call('PG-15','GET','/api/sub/share-log');}         // PG 정보 공유 기록 열람(PG-15)
};

/* 통합회원 먼저(대표님 16:07, 중소벤처24 onepass 사례 return_client · return_uri):
   로그인 안 했으면 ../sso/login.html?svc=사업군&return_client=사업군&return_uri=구독 화면 으로 넘긴다.
   구독 절차는 통합회원 세션이 있어야만 시작된다. 세션 API가 미연동(501)이면 넘기지 않고 「미연동」 표시 후 절차를 잠근다. */
SUB.loginUrl = function(biz){
 var b = biz || 'hicoffer';
 return '../../sso/ru/login.html?svc='+encodeURIComponent(b)+'&return_client='+encodeURIComponent(b)+
  '&return_uri='+encodeURIComponent(location.pathname+location.search);
};
SUB.requireMember = function(biz, cb){
 SUB.API.session().then(function(r){
  if(r.state==='Не подключено'){cb({member_id:null,linked:false,biz:biz});return;}
  if(!r.ok||!r.member_id){location.href=SUB.loginUrl(biz);return;}
  cb({member_id:r.member_id,linked:true,biz:biz});
 });
};
SUB.memberBar = function(el, m){
 el.innerHTML = m.linked ? 'Уникальный ID участника <b>'+esc(m.member_id)+'</b>'
  : '<span class="tag wa">Сеанс единого аккаунта не подключён</span> <a href="'+esc(SUB.loginUrl(m.biz))+'">Вход в единый аккаунт</a>';
};
SUB.say = function(el, r, okText){
 if(r.ok){el.className='msg ok';el.textContent=okText||'Готово';}
 else if(r.state==='Не подключено'){el.className='msg wa';el.textContent='Не подключено ('+r.api+') — до подключения к серверу.';}
 else {el.className='msg no';el.textContent='Ошибка ('+r.api+(r.reason?': '+r.reason:'')+')';}
};
SUB.mask = function(v){v=String(v||'');return v.length<=4?'****':v.slice(0,2)+'****'+v.slice(-2);}; // PG 식별 값 가림
})();
