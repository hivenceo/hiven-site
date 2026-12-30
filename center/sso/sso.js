/* HIVEN 통합회원(SSO) 사용자 화면 공통 스크립트
 * 문이 닫혀 있으면 어떤 값도 보내지 않는다. 문의 상태는 서버에서만 받는다. */
(function(){
'use strict';
var SSO = window.SSO = {};
SSO.DOOR = {member:false, join:false, resend:''}; // 서버가 답한 문의 상태. 답을 받기 전 · 받지 못한 때는 닫힘. 여기서 손으로 열지 않음

// 서버 끝점
SSO.API = {
  signup:      {m:'POST',   p:'/api/member/signup',          sa:'SA-01'},
  terms:       {m:'GET',    p:'/api/member/signup/terms',    sa:'SA-01'}, // 약관 · 방침의 판 번호(서버 값)
  verify:      {m:'POST',   p:'/api/member/verify',          sa:'SA-02'},
  login:       {m:'POST',   p:'/api/member/login',           sa:'SA-03'},
  logout:      {m:'POST',   p:'/api/member/logout',          sa:'SA-03'},
  me:          {m:'GET',    p:'/api/member/me',              sa:'SA-04'},
  meUpdate:    {m:'PUT',    p:'/api/member/me',              sa:'SA-04'},
  withdraw:    {m:'DELETE', p:'/api/member/me',              sa:'SA-05'},
  session:     {m:'GET',    p:'/api/session',         sa:'SA-12'},
  extend:      {m:'POST',   p:'/api/session/extend',  sa:'SA-12'},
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
  signupState: {m:'GET',    p:'/api/member/signup/state',    sa:'SA-30'}
};

// 8개 사업군
SSO.BIZ = ['Hi Silver','Hi ASI','Hi Coffer','Hi DAM','Hi ICT','Hi Serve','Hi Trade','Hi UEBA'];

// 5개 언어 틀: KO 원문, 나머지는 키만(빈 값이면 KO 로 보임)
var KO = {
  closed: '가입 서버 열기 전(지금은 어떤 값도 보내지 않습니다)',
  prep: '준비 중',
  sessLeft: '남은 시간',
  sessExtend: '연장',
  sessNone: '로그인 전',
  sessMin: '분 ', sessSec: '초', svcBack: '되돌아갈 서비스: ',
  pwShort: '비밀번호는 10자 이상입니다',
  pwMismatch: '비밀번호가 서로 다릅니다',
  emailBad: '이메일 주소 꼴이 맞지 않습니다',
  needAll: '필수 칸을 모두 채워 주세요',
  age19: '만 19세 이상만 가입할 수 있습니다',
  pwLabel: '비밀번호', okBtn: '확인',
  // 거절의 까닭과 알림(소넷 KO 5판)
  why_login:'이메일 주소나 비밀번호가 맞지 않습니다', why_pw:'비밀번호가 맞지 않습니다', why_left:'남은 시도', why_lock:'여러 번 틀려 잠시 잠겼습니다', why_mail:'확인 메일의 주소를 열면 가입이 끝납니다', resend_btn:'확인 메일 다시 받기', resend_sent:'아직 확인하지 않은 가입 주소라면 확인 메일이 다시 갑니다', mail_on:'받음', mail_off:'받지 않음', why_reauth:'본인 확인을 다시 해 주십시오', why_sub:'구독 해지를 먼저 해 주십시오', why_ver:'약관이나 개인정보 처리 방침이 새 판으로 바뀌었습니다. 다시 확인해 주십시오', why_rate:'요청이 많습니다. 잠시 뒤 다시 해 주십시오', why_etc:'처리하지 못했습니다. 잠시 뒤 다시 해 주십시오', why_link:'재설정 주소가 맞지 않거나 이미 썼거나 기한이 지났습니다. 다시 받아 주십시오', pw_sent:'재설정할 수 있는 가입 주소라면 재설정 메일이 갑니다', pw_done:'비밀번호를 바꿨습니다. 다른 곳의 로그인과 등록한 기기는 모두 로그아웃되었습니다.', restore_t:'탈퇴 되살리기', restore_help:'탈퇴를 접수한 뒤 4일 안이면 이메일 주소와 지금 비밀번호로 되살릴 수 있습니다. 비밀번호를 잊으셨으면 이 칸에서 재설정 메일을 받아 비밀번호를 바꾼 뒤 되살려 주십시오. 되살린 뒤에는 다시 로그인해 주십시오.',
  restore_pw:'비밀번호 재설정 메일 받기', restore_pw_sent:'되살릴 수 있는 가입 주소라면 재설정 메일이 갑니다', pw_reset_done:'비밀번호를 바꿨습니다. 탈퇴를 접수하신 분은 로그인 화면의 「탈퇴 되살리기」 칸에서 새 비밀번호로 되살려 주십시오.',
  restore_done:'되살렸습니다. 다시 로그인해 주십시오', dev_first:'처음 사용', dev_last:'마지막 사용',
  why_off:'필수 동의를 거두셔서 이 기능은 쓸 수 없습니다. 탈퇴를 접수하거나 문의해 주십시오', cons_off:'거둠', cons_ask:'필수 동의를 거두면 앱 연결 · 구독 신청 · 정보 수정이 바로 멈추고 되돌릴 수 없으며, 탈퇴로 이어집니다. 계속하시겠습니까?', cons_next:'동의를 거두었습니다. 아래 「회원정보수정 / 탈퇴」에서 탈퇴를 접수해 주십시오',
  idle_clear:'10분 동안 입력이 없어 적으신 내용을 지웠습니다.', idle_link:'10분 동안 입력이 없어 화면을 비웠습니다. 메일에 있는 주소를 다시 열어 주십시오.', idle_page:'10분 동안 입력이 없어 화면을 비웠습니다. 다시 보시려면 이 화면을 새로 여십시오.',
  ver_label:'판 번호', at_label:'동의 시각', ver_none:'약관과 개인정보 처리 방침의 판 번호를 받지 못했습니다. 잠시 뒤 다시 해 주십시오'
};
SSO.I18N = {ko:KO, en:{}, ja:{}, zh:{}, ru:{}};
Object.keys(KO).forEach(function(k){ ['en','ja','zh','ru'].forEach(function(l){ SSO.I18N[l][k]=''; }); });
/* 나이 기준 문구 5개 언어 */
SSO.I18N.en.age19='Only users aged 19 or older can sign up'; SSO.I18N.ja.age19='満19歳以上の方のみ登録できます'; SSO.I18N.zh.age19='仅限年满19周岁的用户注册'; SSO.I18N.ru.age19='Регистрация доступна только лицам от 19 лет';
/* 판 번호 · 다시 받기 · 동의 보기 칸의 네 언어 — 모델 번역(Opus 5.6) · 소넷 글 검수 앞 */
(function(){ var W={
 en:{why_off:'You have withdrawn a required consent, so this feature is not available. Please request account withdrawal or contact us.',cons_off:'Withdrawn',cons_ask:'If you withdraw a required consent, app connections, subscription requests and profile changes stop immediately. This cannot be undone and leads to account withdrawal. Continue?',cons_next:'Your consent has been withdrawn. Please request account withdrawal in the section below.',resend_btn:'Resend the verification email',resend_sent:'If this address has a sign-up that is not yet verified, the verification email will be sent again.',mail_on:'On',mail_off:'Off',ver_label:'Version',at_label:'Agreed at',ver_none:'The version numbers of the Terms and the Privacy Policy could not be loaded. Please try again shortly.'},
 ja:{why_off:'必須の同意を撤回されたため、この機能はご利用いただけません。退会の手続きをするか、お問い合わせください',cons_off:'撤回済み',cons_ask:'必須の同意を撤回すると、アプリ連携・購読の申し込み・情報の変更がすぐに停止し、元に戻すことはできず、退会の手続きに進みます。続けますか？',cons_next:'同意を撤回しました。下の欄で退会の手続きをしてください',resend_btn:'確認メールを再送する',resend_sent:'まだ確認が済んでいない登録アドレスであれば、確認メールを再送します',mail_on:'受け取る',mail_off:'受け取らない',ver_label:'版番号',at_label:'同意日時',ver_none:'利用規約と個人情報処理方針の版番号を取得できませんでした。しばらくしてからもう一度お試しください'},
 zh:{why_off:'您已撤回必需的同意，因此无法使用此功能。请提交注销申请或与我们联系',cons_off:'已撤回',cons_ask:'撤回必需的同意后，应用连接、订阅申请和信息修改将立即停止，且无法恢复，并将进入注销流程。是否继续？',cons_next:'已撤回同意。请在下方提交注销申请',resend_btn:'重新发送验证邮件',resend_sent:'如果该地址的注册尚未确认，将重新发送验证邮件',mail_on:'接收',mail_off:'不接收',ver_label:'版本号',at_label:'同意时间',ver_none:'未能获取使用条款和个人信息处理方针的版本号，请稍后再试'},
 ru:{why_off:'Вы отозвали обязательное согласие, поэтому эта функция недоступна. Подайте запрос на удаление учётной записи или свяжитесь с нами.',cons_off:'Отозвано',cons_ask:'При отзыве обязательного согласия сразу прекращаются подключение приложений, оформление подписки и изменение данных. Отменить это нельзя, далее следует удаление учётной записи. Продолжить?',cons_next:'Согласие отозвано. Подайте запрос на удаление учётной записи в разделе ниже.',resend_btn:'Отправить письмо подтверждения ещё раз',resend_sent:'Если регистрация с этим адресом ещё не подтверждена, письмо будет отправлено повторно.',mail_on:'Получать',mail_off:'Не получать',ver_label:'Номер версии',at_label:'Время согласия',ver_none:'Не удалось получить номера версий Условий использования и Политики обработки персональных данных. Повторите попытку позже.'}};
 Object.keys(W).forEach(function(l){ Object.keys(W[l]).forEach(function(k){ SSO.I18N[l][k]=W[l][k]; }); }); })();
/* 네 언어(갈3-0230 · 만7 · KO 가 원문). 대외 검수 앞 */
Object.assign(SSO.I18N.en, {"closed": "The sign-up server is not open yet (no values are sent at this time)", "prep": "Coming soon", "sessLeft": "Time left", "sessExtend": "Extend", "sessNone": "Not logged in", "sessMin": " min ", "sessSec": " sec", "svcBack": "Service to return to: ", "pwShort": "The password must be at least 10 characters", "pwMismatch": "The passwords do not match", "emailBad": "The email address format is not valid", "needAll": "Please fill in all required fields", "pwLabel": "Password", "okBtn": "Confirm", "why_login": "The email address or password is not correct", "why_pw": "The password is not correct", "why_left": "Attempts left:", "why_lock": "Locked for a while after several wrong attempts", "why_mail": "Open the link in the verification email to finish signing up", "why_reauth": "Please confirm your identity again", "why_sub": "Please cancel your subscription first", "why_ver": "The terms or the privacy policy have been updated to a new version. Please check them again", "why_rate": "Too many requests. Please try again shortly", "why_etc": "We could not process your request. Please try again shortly", "why_link": "The reset link is invalid, has already been used or has expired. Please request a new one", "pw_sent": "If the address belongs to an account that can be reset, a reset email will be sent", "pw_done": "Your password has been changed. All other logins and registered devices have been logged out.", "restore_t": "Restore withdrawn account", "restore_help": "Within 4 days of requesting withdrawal, you can restore your account with your email address and current password. If you forgot your password, get a reset email in this box, change the password, and then restore the account. After restoring, please log in again.", "restore_pw": "Get password reset email", "restore_pw_sent": "If the address belongs to an account that can be restored, a reset email will be sent", "pw_reset_done": "Your password has been changed. If you requested withdrawal, restore your account with the new password in the “Restore withdrawn account” box on the login page.", "restore_done": "Your account has been restored. Please log in again", "dev_first": "First used", "dev_last": "Last used"});
Object.assign(SSO.I18N.ja, {"closed": "登録サーバーの公開前です(現在はどの値も送信しません)", "prep": "準備中", "sessLeft": "残り時間", "sessExtend": "延長", "sessNone": "ログイン前", "sessMin": "分 ", "sessSec": "秒", "svcBack": "戻り先のサービス: ", "pwShort": "パスワードは10文字以上です", "pwMismatch": "パスワードが一致しません", "emailBad": "メールアドレスの形式が正しくありません", "needAll": "必須項目をすべて入力してください", "pwLabel": "パスワード", "okBtn": "確認", "why_login": "メールアドレスまたはパスワードが正しくありません", "why_pw": "パスワードが正しくありません", "why_left": "残りの試行回数:", "why_lock": "複数回間違えたため、しばらくロックされています", "why_mail": "確認メールのリンクを開くと登録が完了します", "why_reauth": "本人確認をもう一度行ってください", "why_sub": "先に購読を解約してください", "why_ver": "利用規約または個人情報処理方針が新しい版に変わりました。もう一度ご確認ください", "why_rate": "リクエストが多すぎます。しばらくしてからもう一度お試しください", "why_etc": "処理できませんでした。しばらくしてからもう一度お試しください", "why_link": "再設定リンクが正しくないか、すでに使用済みか、期限が過ぎています。もう一度受け取ってください", "pw_sent": "再設定できる登録アドレスであれば、再設定メールが届きます", "pw_done": "パスワードを変更しました。他のログインと登録済みの機器はすべてログアウトされました。", "restore_t": "退会の取り消し", "restore_help": "退会の受付から4日以内であれば、メールアドレスと現在のパスワードで復元できます。パスワードをお忘れの場合は、この欄で再設定メールを受け取り、パスワードを変更してから復元してください。復元後は、もう一度ログインしてください。", "restore_pw": "パスワード再設定メールを受け取る", "restore_pw_sent": "復元できる登録アドレスであれば、再設定メールが届きます", "pw_reset_done": "パスワードを変更しました。退会を受け付けた方は、ログイン画面の「退会の取り消し」欄で新しいパスワードを使って復元してください。", "restore_done": "復元しました。もう一度ログインしてください", "dev_first": "初回使用", "dev_last": "最終使用"});
Object.assign(SSO.I18N.zh, {"closed": "注册服务器尚未开放(目前不发送任何内容)", "prep": "准备中", "sessLeft": "剩余时间", "sessExtend": "延长", "sessNone": "未登录", "sessMin": "分 ", "sessSec": "秒", "svcBack": "返回的服务: ", "pwShort": "密码至少为10个字符", "pwMismatch": "两次输入的密码不一致", "emailBad": "电子邮箱格式不正确", "needAll": "请填写所有必填项", "pwLabel": "密码", "okBtn": "确认", "why_login": "电子邮箱或密码不正确", "why_pw": "密码不正确", "why_left": "剩余尝试次数:", "why_lock": "因多次输入错误，已暂时锁定", "why_mail": "打开验证邮件中的链接即可完成注册", "why_reauth": "请重新核实本人", "why_sub": "请先取消订阅", "why_ver": "使用条款或个人信息处理方针已更新为新版本。请重新确认", "why_rate": "请求过多。请稍后再试", "why_etc": "未能处理。请稍后再试", "why_link": "重置链接无效、已使用或已过期。请重新获取", "pw_sent": "如果该地址是可重置的注册地址，将会收到重置邮件", "pw_done": "密码已修改。其他登录和已登记的设备均已退出。", "restore_t": "恢复已注销账户", "restore_help": "受理注销后4天内，可用电子邮箱和当前密码恢复。如忘记密码，请在本栏接收重置邮件，修改密码后再恢复。恢复后请重新登录。", "restore_pw": "接收密码重置邮件", "restore_pw_sent": "如果该地址是可恢复的注册地址，将会收到重置邮件", "pw_reset_done": "密码已修改。已申请注销的用户，请在登录页面的“恢复已注销账户”栏中用新密码恢复。", "restore_done": "已恢复。请重新登录", "dev_first": "首次使用", "dev_last": "最后使用"});
Object.assign(SSO.I18N.ru, {"closed": "Сервер регистрации ещё не открыт (сейчас никакие данные не отправляются)", "prep": "Готовится", "sessLeft": "Осталось", "sessExtend": "Продлить", "sessNone": "Вход не выполнен", "sessMin": " мин ", "sessSec": " с", "svcBack": "Сервис для возврата: ", "pwShort": "Пароль должен содержать не менее 10 символов", "pwMismatch": "Пароли не совпадают", "emailBad": "Неверный формат адреса e-mail", "needAll": "Заполните все обязательные поля", "pwLabel": "Пароль", "okBtn": "Подтвердить", "why_login": "Неверный адрес e-mail или пароль", "why_pw": "Неверный пароль", "why_left": "Осталось попыток:", "why_lock": "Временно заблокировано из-за нескольких неверных попыток", "why_mail": "Откройте ссылку из письма, чтобы завершить регистрацию", "why_reauth": "Подтвердите личность ещё раз", "why_sub": "Сначала отмените подписку", "why_ver": "Условия или политика обработки персональных данных обновлены до новой версии. Ознакомьтесь с ними ещё раз", "why_rate": "Слишком много запросов. Повторите попытку чуть позже", "why_etc": "Не удалось обработать запрос. Повторите попытку чуть позже", "why_link": "Ссылка для сброса недействительна, уже использована или истекла. Запросите новую", "pw_sent": "Если для этого адреса сброс возможен, на него придёт письмо", "pw_done": "Пароль изменён. Все остальные входы и зарегистрированные устройства отключены.", "restore_t": "Восстановление учётной записи", "restore_help": "В течение 4 дней после заявки на удаление учётную запись можно восстановить с помощью адреса e-mail и текущего пароля. Если вы забыли пароль, получите в этом блоке письмо для сброса, измените пароль и затем восстановите учётную запись. После восстановления войдите снова.", "restore_pw": "Получить письмо для сброса пароля", "restore_pw_sent": "Если учётную запись с этим адресом можно восстановить, на него придёт письмо", "pw_reset_done": "Пароль изменён. Если вы подали заявку на удаление, восстановите учётную запись с новым паролем в блоке «Восстановление учётной записи» на странице входа.", "restore_done": "Учётная запись восстановлена. Войдите снова", "dev_first": "Первое использование", "dev_last": "Последнее использование"});
/* 두고 간 화면을 지웠을 때의 글 셋(고침13 · KO 가 원문). 네 언어는 모델 번역(Opus 5.6) · 대외 검수 앞 */
Object.assign(SSO.I18N.en, {"idle_clear": "What you entered was cleared after 10 minutes without input.", "idle_link": "The screen was cleared after 10 minutes without input. Please open the link in the email again.", "idle_page": "The screen was cleared after 10 minutes without input. To see it again, please reload this page."});
Object.assign(SSO.I18N.ja, {"idle_clear": "10分間入力がなかったため、入力内容を消去しました。", "idle_link": "10分間入力がなかったため、画面を消去しました。メールのリンクをもう一度開いてください。", "idle_page": "10分間入力がなかったため、画面を消去しました。もう一度表示するには、このページを再読み込みしてください。"});
Object.assign(SSO.I18N.zh, {"idle_clear": "10分钟内没有输入，已清除您填写的内容。", "idle_link": "10分钟内没有输入，已清空此页面。请重新打开邮件中的链接。", "idle_page": "10分钟内没有输入，已清空此页面。如需再次查看，请重新加载本页。"});
Object.assign(SSO.I18N.ru, {"idle_clear": "Введённые данные удалены, так как в течение 10 минут не было ввода.", "idle_link": "Экран очищен, так как в течение 10 минут не было ввода. Откройте ссылку из письма ещё раз.", "idle_page": "Экран очищен, так как в течение 10 минут не было ввода. Чтобы увидеть данные снова, обновите страницу."});
/* 서버가 주는 회원 구분은 한글 값 그대로 두고 보이는 글만 바꿈. 모르는 값은 그대로 보임 */
var VAL={en:{'무료':'Free','구독':'Subscription'},ja:{'무료':'無料','구독':'購読'},zh:{'무료':'免费','구독':'订阅'},ru:{'무료':'Бесплатно','구독':'Подписка'}};
SSO.val = function(v){ return (VAL[SSO.lang]||{})[v]||v; };
SSO.lang = (document.documentElement.lang||'ko').slice(0,2);
SSO.t = function(k){ var d=SSO.I18N[SSO.lang]||{}; return d[k]||KO[k]||k; };

// 거절의 까닭 한 줄과 남은 시도(F10-37). 모르는 까닭은 한 가지 글로 보임
SSO.g = function(k){ var d=SSO.I18N[SSO.lang]||{}; return d[k]||KO[k]||''; }; // 빈칸이면 칸 이름이 아니라 빈 글
SSO.why = function(j, name){ var w=j.why||'etc', k = w==='login'&&name!=='login'&&name!=='restore' ? 'sessNone' : w==='password' ? 'pwShort' : w==='email' ? 'emailBad' : KO['why_'+w]!==undefined ? 'why_'+w : 'why_etc';
  return SSO.g(k)+(j.left>0&&SSO.g('why_left') ? ' '+SSO.g('why_left')+' '+j.left : ''); };

// 서버 호출 — 열기 전에는 보내지 않고 막힘 사유만 돌려준다
// 문의 상태 읽기: 보내는 값 0. 답이 없거나 꼴이 다르면 닫힘 그대로
SSO.ready = fetch(SSO.API.signupState.p, {credentials:'omit'}).then(function(r){ return r.ok ? r.json() : null; }).then(function(j){
  if(!j||j.ok!==true) return; SSO.DOOR.member=j.member===true; SSO.DOOR.join=j.join===true;
  if(typeof j.resend==='string' && /^\/api\//.test(j.resend)){ SSO.DOOR.resend=j.resend; SSO.API.resend={m:'POST',p:j.resend,sa:'SA-02'}; }
}).catch(function(){});
SSO.open = function(name){ return name==='signup'||name==='terms' ? SSO.DOOR.join : SSO.DOOR.member; };
// 확인 메일 다시 받기 단추: 서버가 길을 알려 준 때만 보임. 어느 주소든 같은 글
var away = 0; window.addEventListener('pagehide', function(){ away++; });   // 페이지를 떠난 뒤 온 늦은 답은 안내 글을 다시 쓰지 않음
SSO.resend = function(btn, msg, getMail){ SSO.ready.then(function(){ if(!SSO.DOOR.resend) return; btn.textContent=SSO.t('resend_btn'); btn.hidden=false; });
  btn.addEventListener('click',function(){ var v=getMail(); if(!SSO.isEmail(v)){ SSO.msg(msg,SSO.t('emailBad')); return; }
    var g=away; SSO.call('resend',{email:v}).then(function(r){ if(g===away) SSO.msg(msg,!r.closed&&r.ok?SSO.t('resend_sent'):r.msg||''); }).catch(function(){ if(g===away) SSO.msg(msg,SSO.t('why_etc')); }); }); };
// 회원이 바뀌는 호출(로그인 · 로그아웃 · 탈퇴)이 성공하면 차례를 올림: 앞 차례의 늦은 답은 넘기지 않고 남은 시간 셈도 끔
var gen = 0, sessEls = [];
var WHO = {login:1, logout:1, withdraw:1};
function changed(name){
  gen++;
  sessEls.forEach(function(el){ el.hvN++; clearTimeout(el.hvT); el.textContent = name==='login' ? '' : SSO.t('sessNone'); if(name==='login') SSO.session(el); });
}
SSO.call = function(name, body){ return SSO.ready.then(function(){ return send(name, body); }); };
function send(name, body){
  var e = SSO.API[name];
  if(!e) return Promise.reject(new Error('unknown api '+name));
  if(!SSO.open(name)) return Promise.resolve({ok:false, closed:true, sa:e.sa, msg:SSO.t('closed')});
  body=body||{}; if(name==='login') body.to=SSO.safeReturn(new URLSearchParams(location.search).get('return_uri'))||'';   // 어디로 돌아갈 로그인인지(9차 안) — 문이 하이챕으로 가는 것만 가려 표지를 둠. 저장하지 않음
  if(e.m==='POST') body.lang=SSO.lang;   // 메일 글의 언어(문은 가입 · 다시 받기 · 재설정에서만 읽음)
  var url = e.p.replace(/\{(\w+)\}/, function(_, k){ return encodeURIComponent(body[k]||''); }); if(e.m==='GET' && Object.keys(body).length){ url += '?' + new URLSearchParams(body).toString(); } // GET 은 질의문으로
  var g = gen;
  return fetch(url, {method:e.m, credentials:'include', headers:{'Content-Type':'application/json'},
    body: (e.m==='GET'||(e.m==='DELETE'&&name!=='withdraw')) ? undefined : JSON.stringify(body||{})})
    .then(function(r){ return r.json().then(function(j){ j.ok = r.ok && j.ok!==false; j.sa=e.sa; if(!j.ok&&!j.msg) j.msg=SSO.why(j,name);
      if(WHO[name]){ if(j.ok) changed(name); return j; }
      return g===gen ? j : {ok:false, stale:true, sa:e.sa, msg:''}; }); });
}

// 되돌아갈 서비스(svc) — 사업군 식별값만 허용, 모르는 값은 보이지 않음
var SVC = {hisilver:'Hi Silver',hiasi:'Hi ASI',hicoffer:'Hi Coffer',hidam:'Hi DAM',hiict:'Hi ICT',hiserve:'Hi Serve',hitrade:'Hi Trade',hiueba:'Hi UEBA'};
// return_client(예 hicoffer-prd, 중소벤처24 smes-prd 꼴) · return_uri 넘김. svc 도 받음.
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
SSO.pwOk = function(v){ return (v||'').length>=10; }; // 10자 이상

SSO.msg = function(el, text){ if(el){ el.textContent=text; el.hidden=!text; } };

// 두고 간 화면 지움(총괄 정함 261230): 마지막으로 적거나 누른 때, 또는 touch() 를 부른 때부터 10분이 지나면 fn 을 한 번 부름. 다시 만지면 새로 셈
// 5초마다 페이지 시간과 PC 시계 가운데 더 많이 흐른 쪽으로 셈함(기기가 잠든 동안을 빠뜨리지 않게). 만진 때에도 지났는지를 먼저 봄
SSO.idle = function(fn){
  var MS=600000, on=false, p=0, d=0, tm=0;
  function tick(){ clearTimeout(tm); if(!on) return; var left=MS-Math.max(performance.now()-p, Date.now()-d);
    if(left<=0){ on=false; fn(); } else tm=setTimeout(tick, Math.min(left,5000)); }
  function touch(){ tick(); on=true; p=performance.now(); d=Date.now(); tick(); }
  document.addEventListener('input',touch,true); document.addEventListener('click',touch,true); document.addEventListener('visibilitychange',tick);
  touch(); return touch;
};

// 머리 줄 세션 남은 시간 — 서버 값이 있을 때만 셈
SSO.session = function(el){
  if(!el) return;
  // 다시 불리면 앞 차례의 답과 셈은 버림
  var n = el.hvN = (el.hvN||0)+1; clearTimeout(el.hvT); el.textContent='';
  if(sessEls.indexOf(el)<0) sessEls.push(el);
  SSO.call('session').then(function(r){
    if(n!==el.hvN) return;
    if(r.closed || !r.ok || !r.left){ el.textContent = SSO.t('sessNone'); return; }
    var left = r.left|0;
    var tick = function(){ if(left<=0){ el.textContent=SSO.t('sessNone'); return; }
      el.textContent = SSO.t('sessLeft')+' '+Math.floor(left/60)+SSO.t('sessMin')+(left%60)+SSO.t('sessSec'); left--; el.hvT=setTimeout(tick,1000); };
    tick();
  }).catch(function(){ if(n===el.hvN) el.textContent = SSO.t('why_etc'); });
};

document.addEventListener('DOMContentLoaded', function(){
  document.querySelectorAll('[data-t]').forEach(function(n){ n.textContent=SSO.t(n.getAttribute('data-t')); });
  SSO.ready.then(function(){ document.querySelectorAll('[data-closed]').forEach(function(n){ SSO.msg(n, (n.getAttribute('data-closed')==='join'?SSO.DOOR.join:SSO.DOOR.member)?'':SSO.t('closed')); }); });
  document.querySelectorAll('[data-svc]').forEach(function(n){
    var s=SSO.svc(); if(s){ n.textContent=SSO.t('svcBack')+s.name+(s.uri?' ('+s.uri+')':''); n.hidden=false; } });
  document.querySelectorAll('a[data-keep-svc]').forEach(function(a){ a.setAttribute('href', SSO.withSvc(a.getAttribute('href'))); });
  SSO.session(document.getElementById('sess'));
});
})();
