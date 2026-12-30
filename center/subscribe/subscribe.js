/* HIVEN 구독(고객) 화면 공통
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
SUB.STATES = ['신청','결제 대기','활성','해지 예정','만료','베타 무상']; // PG-12 응답 상태
SUB.CAN_CANCEL = ['베타 무상','활성']; // 서버(store/write.js subCancel)가 해지를 받는 상태 둘과 같은 글자
SUB.BETA = true; // 베타: 결제 없음

/* 네 언어(갈3-0230 · 만7 · KO 가 원문). 서버가 주는 상태 값은 한글 그대로 견주고 보이는 글만 바꿈. 모르는 값은 그대로 보임 */
SUB.lang = (document.documentElement.lang||'ko').slice(0,2);
var TX = {"en": {"이미 신청했거나 구독 중인 사업군입니다": "You have already applied for or subscribed to this business group", "신청": "Applied", "결제 대기": "Awaiting payment", "활성": "Active", "해지 예정": "Cancellation scheduled", "만료": "Expired", "베타 무상": "Free during beta", "미연동": "Not connected", "회원 고유 아이디": "Member ID", "통합회원 세션 미연동": "Member session not connected", "통합회원 로그인": "Member login", "완료": "Done", "미연동 — 서버 연결 전입니다.": "Not connected — the server is not linked yet.", "필수 동의를 거두셔서 신청할 수 없습니다": "You have withdrawn a required consent, so you cannot apply", "비밀번호가 맞지 않습니다": "The password is not correct", "여러 번 틀려 잠시 잠겼습니다": "Locked for a while after several wrong attempts", "로그인이 끝났습니다. 다시 로그인해 주십시오": "Your login has ended. Please log in again", "본인 확인을 다시 해 주십시오": "Please confirm your identity again", "요청이 많습니다. 잠시 뒤 다시 해 주십시오": "Too many requests. Please try again shortly", "지금 상태에서는 해지할 수 없습니다": "It cannot be cancelled in its current status", "구독 건을 찾을 수 없습니다": "The subscription could not be found", "구독 서버 열기 전입니다": "The subscription server is not open yet", "처리하지 못했습니다. 잠시 뒤 다시 해 주십시오": "We could not process your request. Please try again shortly", " · 남은 시도 ": " · Attempts left: "}, "ja": {"이미 신청했거나 구독 중인 사업군입니다": "すでに申し込み済み、または購読中の事業群です", "신청": "申し込み", "결제 대기": "決済待ち", "활성": "有効", "해지 예정": "解約予定", "만료": "満了", "베타 무상": "ベータ無償", "미연동": "未連動", "회원 고유 아이디": "会員固有ID", "통합회원 세션 미연동": "統合会員セッション未連動", "통합회원 로그인": "統合会員ログイン", "완료": "完了", "미연동 — 서버 연결 전입니다.": "未連動 — サーバー接続前です。", "필수 동의를 거두셔서 신청할 수 없습니다": "必須の同意を取り消されたため、申し込めません", "비밀번호가 맞지 않습니다": "パスワードが正しくありません", "여러 번 틀려 잠시 잠겼습니다": "複数回間違えたため、しばらくロックされています", "로그인이 끝났습니다. 다시 로그인해 주십시오": "ログインが終了しました。もう一度ログインしてください", "본인 확인을 다시 해 주십시오": "本人確認をもう一度行ってください", "요청이 많습니다. 잠시 뒤 다시 해 주십시오": "リクエストが多すぎます。しばらくしてからもう一度お試しください", "지금 상태에서는 해지할 수 없습니다": "現在の状態では解約できません", "구독 건을 찾을 수 없습니다": "購読が見つかりません", "구독 서버 열기 전입니다": "購読サーバーの公開前です", "처리하지 못했습니다. 잠시 뒤 다시 해 주십시오": "処理できませんでした。しばらくしてからもう一度お試しください", " · 남은 시도 ": " · 残りの試行回数: "}, "zh": {"이미 신청했거나 구독 중인 사업군입니다": "您已申请或正在订阅该事业群", "신청": "已申请", "결제 대기": "待支付", "활성": "有效", "해지 예정": "预定取消", "만료": "已到期", "베타 무상": "测试版免费", "미연동": "未连接", "회원 고유 아이디": "会员唯一ID", "통합회원 세션 미연동": "统一会员会话未连接", "통합회원 로그인": "统一会员登录", "완료": "完成", "미연동 — 서버 연결 전입니다.": "未连接 — 服务器尚未接通。", "필수 동의를 거두셔서 신청할 수 없습니다": "您已撤回必填同意，因此无法申请", "비밀번호가 맞지 않습니다": "密码不正确", "여러 번 틀려 잠시 잠겼습니다": "因多次输入错误，已暂时锁定", "로그인이 끝났습니다. 다시 로그인해 주십시오": "登录已结束。请重新登录", "본인 확인을 다시 해 주십시오": "请重新核实本人", "요청이 많습니다. 잠시 뒤 다시 해 주십시오": "请求过多。请稍后再试", "지금 상태에서는 해지할 수 없습니다": "当前状态下无法取消订阅", "구독 건을 찾을 수 없습니다": "找不到该订阅", "구독 서버 열기 전입니다": "订阅服务器尚未开放", "처리하지 못했습니다. 잠시 뒤 다시 해 주십시오": "未能处理。请稍后再试", " · 남은 시도 ": " · 剩余尝试次数: "}, "ru": {"이미 신청했거나 구독 중인 사업군입니다": "Вы уже подали заявку или подписаны на это направление", "신청": "Заявка", "결제 대기": "Ожидает оплаты", "활성": "Активна", "해지 예정": "Отмена запланирована", "만료": "Истекла", "베타 무상": "Бета — бесплатно", "미연동": "Не подключено", "회원 고유 아이디": "Уникальный ID участника", "통합회원 세션 미연동": "Сеанс участника не подключён", "통합회원 로그인": "Вход участника", "완료": "Готово", "미연동 — 서버 연결 전입니다.": "Не подключено — сервер ещё не связан.", "필수 동의를 거두셔서 신청할 수 없습니다": "Вы отозвали обязательное согласие, поэтому подать заявку нельзя", "비밀번호가 맞지 않습니다": "Неверный пароль", "여러 번 틀려 잠시 잠겼습니다": "Временно заблокировано из-за нескольких неверных попыток", "로그인이 끝났습니다. 다시 로그인해 주십시오": "Сеанс завершён. Войдите снова", "본인 확인을 다시 해 주십시오": "Подтвердите личность ещё раз", "요청이 많습니다. 잠시 뒤 다시 해 주십시오": "Слишком много запросов. Повторите попытку чуть позже", "지금 상태에서는 해지할 수 없습니다": "В текущем статусе отменить подписку нельзя", "구독 건을 찾을 수 없습니다": "Подписка не найдена", "구독 서버 열기 전입니다": "Сервер подписки ещё не открыт", "처리하지 못했습니다. 잠시 뒤 다시 해 주십시오": "Не удалось обработать запрос. Повторите попытку чуть позже", " · 남은 시도 ": " · Осталось попыток: "}};
SUB.st = function(v){return (TX[SUB.lang]||{})[v]||v;};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
SUB.esc = esc;
SUB.kst = function(v){var t=Date.parse(v); if(isNaN(t)) return ''; return new Date(t+32400000).toISOString().slice(0,19).replace('T',' ')+' KST';} // 보이는 때는 한국 시각. 저장하고 보내는 값은 그대로
SUB.qs = function(k){return new URLSearchParams(location.search).get(k);};
SUB.bizOf = function(id){return SUB.BIZ.filter(function(b){return b.id===id;})[0]||null;};
/* 두고 간 화면 지움(고침14 · sso.js SSO.idle 과 같은 셈): 마지막 입력 · 누름 · touch() 부터 10분이 지나면 fn 을 한 번 부름 */
SUB.idle = function(fn){
 var MS=600000, on=false, p=0, d=0, tm=0;
 function tick(){ clearTimeout(tm); if(!on) return; var left=MS-Math.max(performance.now()-p, Date.now()-d);
  if(left<=0){ on=false; fn(); } else tm=setTimeout(tick, Math.min(left,5000)); }
 function touch(){ tick(); on=true; p=performance.now(); d=Date.now(); tick(); }
 document.addEventListener('input',touch,true); document.addEventListener('click',touch,true); document.addEventListener('visibilitychange',tick);
 touch(); return touch;
};

/* 서버 호출: 501 이거나 문이 닫힌 때(423 · closed)이면 {ok:false,state:'미연동',api} 로 돌려준다. 값을 지어 내지 않는다. */
SUB.call = function(api, method, path, body){
 return fetch(path,{method:method,credentials:'include',headers:{'Content-Type':'application/json'},
   body:body?JSON.stringify(body):undefined})
 .then(function(r){
   if(r.status===501) return {ok:false,state:'미연동',api:api,status:501};
   return r.json().catch(function(){return {};}).then(function(j){if(r.status===423&&j.why==='closed') return {ok:false,state:'미연동',api:api,status:423};j.status=r.status;j.api=api;if(j.ok===undefined)j.ok=r.ok;return j;});
 })
 .catch(function(){return {ok:false,state:'미연동',api:api,status:0};});
};
SUB.API = {
 session:   function(){return SUB.call('SA-04','GET','/api/member/me');},              // 통합회원 세션(로그인 여부만 봄)
 reauth:    function(pw){return SUB.call('SA-27','POST','/api/member/reauth',{password:pw});},   // 비밀번호 재확인(해지 앞 · SA-27)
 subList:   function(){return SUB.call('PG-12','GET','/api/sub');},                  // 구독 상태
 subPlans:  function(){return SUB.call('PG-01','GET','/api/sub/plans');},            // 상품과 동의 판(서버 값)
 subApply:  function(b){return SUB.call('PG-01','POST','/api/sub',b);},              // 구독 신청
 subCancel: function(b){return SUB.call('PG-11','POST','/api/sub/cancel',b);}        // 구독 해지. 베타 화면에는 인증서 · 결제의 길이 없음(갈2-0202)
};

/* 통합회원 먼저(return_client · return_uri):
   로그인 안 했으면 ../sso/login.html?svc=사업군&return_client=사업군&return_uri=구독 화면 으로 넘긴다.
   구독 절차는 통합회원 세션이 있어야만 시작된다. 세션 API가 미연동(501)이면 넘기지 않고 「미연동」 표시 후 절차를 잠근다. */
SUB.loginUrl = function(biz){
 var b = biz || 'hicoffer';
 return (TX[SUB.lang]?'../../sso/'+SUB.lang+'/':'../sso/')+'login.html?svc='+encodeURIComponent(b)+'&return_client='+encodeURIComponent(b)+
  '&return_uri='+encodeURIComponent(location.pathname+location.search);
};
var asked = 0; // 다시 불리면 앞 차례의 답은 버림
SUB.requireMember = function(biz, cb){
 var n = ++asked, moved = false, ev = ['focus','blur'];
 function mark(){ moved = true; } // 답을 기다리는 사이 창을 떠났거나 돌아옴: 그 사이 회원이 바뀌었을 수 있음
 ev.forEach(function(e){ window.addEventListener(e, mark); }); document.addEventListener('visibilitychange', mark);
 SUB.API.session().then(function(r){
  ev.forEach(function(e){ window.removeEventListener(e, mark); }); document.removeEventListener('visibilitychange', mark);
  if(n!==asked) return;
  if(moved){ SUB.requireMember(biz, cb); return; } // 앞 답은 쓰지 않고 지금 회원으로 다시 물음
  if(r.state==='미연동'){cb({member_id:null,linked:false,biz:biz});return;}
  if(r.status===401){location.href=SUB.loginUrl(biz);return;} // 로그인으로 보내는 것은 401 하나
  if(!r.ok||!r.member_id){cb({member_id:null,linked:false,busy:true,biz:biz});return;} // 503 들: 잠시 뒤 다시
  cb({member_id:r.member_id,linked:true,biz:biz});
 });
};
SUB.memberBar = function(el, m){
 el.innerHTML = m.linked ? SUB.st('회원 고유 아이디')+' <b>'+esc(m.member_id)+'</b>'
  : m.busy ? '<span class="tag wa">'+esc(SUB.why({}))+'</span>'
  : '<span class="tag wa">'+SUB.st('통합회원 세션 미연동')+'</span> <a href="'+esc(SUB.loginUrl(m.biz))+'">'+SUB.st('통합회원 로그인')+'</a>';
};
/* 거절의 까닭(회원 문 · 저장이 내는 why). 모르는 까닭은 한 가지 글 */
var WHY = {off:'필수 동의를 거두셔서 신청할 수 없습니다',pw:'비밀번호가 맞지 않습니다',lock:'여러 번 틀려 잠시 잠겼습니다',login:'로그인이 끝났습니다. 다시 로그인해 주십시오',reauth:'본인 확인을 다시 해 주십시오',rate:'요청이 많습니다. 잠시 뒤 다시 해 주십시오',state:'지금 상태에서는 해지할 수 없습니다',none:'구독 건을 찾을 수 없습니다',closed:'구독 서버 열기 전입니다',have:'이미 신청했거나 구독 중인 사업군입니다',ver:'구독 동의 글이 새 판으로 바뀌었습니다. 다시 확인하고 동의해 주십시오'};
TX.en[WHY.ver] = 'The subscription consent documents have a new version. Please review them and agree again.';
TX.ja[WHY.ver] = '購読の同意文書が新しい版に変わりました。もう一度確認して同意してください';
TX.zh[WHY.ver] = '订阅同意文件已更新为新版本，请重新查看并同意';
TX.ru[WHY.ver] = 'Документы согласия на подписку обновлены. Проверьте их и дайте согласие ещё раз.';
/* 지웠을 때의 글: sso.js idle_page 와 같은 글자 · 대외 검수 앞 */
SUB.IDLE = '10분 동안 입력이 없어 화면을 비웠습니다. 다시 보시려면 이 화면을 새로 여십시오.';
TX.en[SUB.IDLE] = 'The screen was cleared after 10 minutes without input. To see it again, please reload this page.';
TX.ja[SUB.IDLE] = '10分間入力がなかったため、画面を消去しました。もう一度表示するには、このページを再読み込みしてください。';
TX.zh[SUB.IDLE] = '10分钟内没有输入，已清空此页面。如需再次查看，请重新加载本页。';
TX.ru[SUB.IDLE] = 'Экран очищен, так как в течение 10 минут не было ввода. Чтобы увидеть данные снова, обновите страницу.';
SUB.why = function(r){return SUB.st(WHY[r.why]||'처리하지 못했습니다. 잠시 뒤 다시 해 주십시오')+(r.left>0?SUB.st(' · 남은 시도 ')+r.left:'');};
SUB.say = function(el, r, okText){
 if(r.ok){el.className='msg ok';el.textContent=okText||SUB.st('완료');}
 else if(r.state==='미연동'){el.className='msg wa';el.textContent=SUB.st('미연동 — 서버 연결 전입니다.');}
 else {el.className='msg no';el.textContent=SUB.why(r);}
};
})();
