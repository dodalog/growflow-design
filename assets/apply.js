/* GrowFlow 신청 폼 */
(function () {
  'use strict';

  var SB_URL = 'https://agvntewavnqtyntwjgzw.supabase.co';
  var SB_KEY = 'sb_publishable_dTGfimLaXaM8XaCHCbbUtw_YjboEmiB';
  var TABLE = SB_URL + '/rest/v1/growflow_design_applies';

  var TYPES = {
    A: { name: 'A타입 교체형', price: 100000, days: '3일', edits: '수정 1회' },
    B: { name: 'B타입 커스텀형', price: 150000, days: '5일', edits: '수정 3회' },
    C: { name: 'C타입 맞춤형', price: 250000, days: '7일', edits: '상담 포함 · 수정 협의 (최대 5회)' }
  };
  var OPT = {
    widget: { label: '위젯', unit: 5000 },
    gif: { label: 'GIF 움짤', price: 20000 },
    char3d: { label: '3D 캐릭터', price: 15000 },
    illust: { label: '일러스트', price: 30000 },
    thumb: { label: '썸네일 2장', price: 15000 },
    template: { label: '미캔·캔바 템플릿', price: 20000 }
  };

  var form = document.getElementById('applyForm');
  if (!form) return;

  var $ = function (id) { return document.getElementById(id); };
  var sumType = $('sumType'), sumPackage = $('sumPackage'), sumOptions = $('sumOptions'), sumTotal = $('sumTotal');
  var elWidget = $('optWidget'), elGif = $('optGif'), el3d = $('opt3d'), elIllust = $('optIllust');
  var elThumb = $('optThumb'), elTemplate = $('optTemplate'), elCount = $('widgetCount');
  var errorBox = $('errorBox'), typeHint = $('typeHint');
  var submitBtn = $('submitBtn');

  /* 영업일 표기 없이, 타입 미선택 안내 문구는 그대로 유지 */
  function won(n) { return Number(n).toLocaleString('ko-KR') + '원'; }

  function selectedType() {
    var el = form.querySelector('input[name="type"]:checked');
    return el ? el.value : null;
  }

  function widgetCount() {
    var n = parseInt(elCount.value, 10);
    if (!n || n < 1) n = 1;
    if (n > 30) n = 30;
    return n;
  }

  function optionsList() {
    var out = [];
    if (elWidget.checked) out.push({ key: 'widget', label: '위젯 ' + widgetCount() + '개', amount: OPT.widget.unit * widgetCount() });
    if (elGif.checked) out.push({ key: 'gif', label: OPT.gif.label, amount: OPT.gif.price });
    if (el3d.checked) out.push({ key: 'char3d', label: OPT.char3d.label, amount: OPT.char3d.price });
    if (elIllust.checked) out.push({ key: 'illust', label: OPT.illust.label, amount: OPT.illust.price });
    if (elThumb.checked) out.push({ key: 'thumb', label: OPT.thumb.label, amount: OPT.thumb.price });
    if (elTemplate.checked) out.push({ key: 'template', label: OPT.template.label, amount: OPT.template.price });
    return out;
  }

  function render() {
    var t = selectedType();
    var opts = optionsList();
    var optTotal = opts.reduce(function (a, o) { return a + o.amount; }, 0);
    var pkg = t ? TYPES[t].price : 0;
    sumType.textContent = t ? TYPES[t].name : '선택 전';
    sumPackage.textContent = t ? won(pkg) : '-';
    sumOptions.innerHTML = opts.map(function (o) {
      return '<div class="summary-line"><span>' + o.label + '</span><b>' + won(o.amount) + '</b></div>';
    }).join('');
    sumTotal.textContent = t ? won(pkg + optTotal) : '-';
    if (t) {
      typeHint.textContent = TYPES[t].name + ' · ' + TYPES[t].days + ' · ' + TYPES[t].edits;
      typeHint.style.color = 'var(--sage-700)';
    } else {
      typeHint.textContent = '타입을 선택해 주세요. 잘 모르시겠으면 상담에서 정하셔도 됩니다.';
      typeHint.style.color = '';
    }
  }

  /* 타입 미리 선택 (?type=A|B|C) */
  var params = new URLSearchParams(window.location.search);
  var qType = (params.get('type') || '').toUpperCase();
  if (TYPES[qType]) {
    var radio = form.querySelector('input[name="type"][value="' + qType + '"]');
    if (radio) radio.checked = true;
  }

  /* 템플릿 옵션은 썸네일 2장에 얹는 옵션이라, 썸네일을 함께 선택시킵니다 */
  elTemplate.addEventListener('change', function () {
    if (elTemplate.checked) elThumb.checked = true;
  });
  elThumb.addEventListener('change', function () {
    if (!elThumb.checked) elTemplate.checked = false;
  });

  form.addEventListener('change', render);
  elCount.addEventListener('input', render);
  render();

  /* 블로그 상태에 따라 주소 필드 안내 전환 */
  var blogUrl = $('blogUrl');
  form.querySelectorAll('input[name="blog_status"]').forEach(function (r) {
    r.addEventListener('change', function () {
      var isNew = form.querySelector('input[name="blog_status"]:checked').value === 'new';
      blogUrl.placeholder = isNew
        ? '신규 개설 예정이면 비워 두셔도 됩니다 (원하는 아이디가 있으면 적어 주세요)'
        : 'http://blog.naver.com/아이디';
    });
  });

  function clearFieldError() {
    form.querySelectorAll('.field-error').forEach(function (n) { n.remove(); });
    form.querySelectorAll('[aria-invalid="true"]').forEach(function (n) { n.removeAttribute('aria-invalid'); });
  }
  function fail(el, msg) {
    if (!el) return;
    el.setAttribute('aria-invalid', 'true');
    var p = document.createElement('p');
    p.className = 'hint field-error';
    p.style.color = 'var(--warn)';
    p.textContent = msg;
    (el.closest('.field') || el.parentNode).appendChild(p);
  }

  function validate() {
    clearFieldError();
    var problems = 0;
    if (!selectedType()) {
      typeHint.textContent = '타입을 먼저 선택해 주세요.';
      typeHint.style.color = 'var(--warn)';
      document.querySelector('.type-cards').scrollIntoView({ block: 'center', behavior: 'smooth' });
      problems++;
    }
    var industry = $('industry');
    if (!industry.value.trim()) { fail(industry, '업종을 적어 주세요.'); problems++; }

    var blogNew = form.querySelector('input[name="blog_status"]:checked').value === 'new';
    if (!blogNew && !blogUrl.value.trim()) { fail(blogUrl, '블로그 주소를 적어 주시거나 “신규 개설 예정”을 선택해 주세요.'); problems++; }

    var contact = $('contact');
    if (!contact.value.trim()) { fail(contact, '연락받으실 카카오톡 ID나 전화번호를 적어 주세요.'); problems++; }

    if (!$('editsAgree').checked) { fail($('editsAgree'), '수정 범위 안내를 확인해 주세요.'); problems++; }
    if (!$('portfolioConsent').checked) { fail($('portfolioConsent'), '포트폴리오 공개 동의를 확인해 주세요.'); problems++; }

    if (problems) {
      var first = form.querySelector('[aria-invalid="true"]');
      if (first) first.focus({ preventScroll: true });
      return false;
    }
    return true;
  }

  function payload() {
    var t = selectedType();
    var opts = optionsList();
    var optTotal = opts.reduce(function (a, o) { return a + o.amount; }, 0);
    var flag = {};
    opts.forEach(function (o) { flag[o.key === 'widget' ? 'widget' : o.key] = o.key === 'widget' ? widgetCount() : true; });
    var blogNew = form.querySelector('input[name="blog_status"]:checked').value === 'new';
    var start = $('desiredStart').value;
    return {
      type: t,
      package_name: TYPES[t].name,
      package_price: TYPES[t].price,
      industry: $('industry').value.trim(),
      blog_status: blogNew ? 'new' : 'existing',
      blog_url: $('blogUrl').value.trim() || null,
      desired_start: start || null,
      schedule_note: $('scheduleNote').value.trim() || null,
      contact: $('contact').value.trim(),
      contact_kind: $('contactKind').value,
      mood: $('mood').value.trim() || null,
      reference_site: $('referenceSite').value.trim() || null,
      request_text: $('requestText').value.trim() || null,
      options: flag,
      options_total: optTotal,
      total_price: TYPES[t].price + optTotal,
      portfolio_consent: true,
      consent_at: new Date().toISOString(),
      edits_agreed: true,
      page_url: window.location.href,
      user_agent: navigator.userAgent.slice(0, 400)
    };
  }

  function success(data) {
    var el = document.getElementById('formArea');
    var box = document.getElementById('successArea');
    el.hidden = true;
    box.hidden = false;
    box.innerHTML =
      '<div class="success-card">' +
      '<div class="success-mark">✓</div>' +
      '<h2>신청이 접수되었습니다</h2>' +
      '<p>남겨 주신 내용을 확인하고 <strong>1영업일 안에 카카오톡</strong>으로 연락드리겠습니다. 급하시면 아래 카카오채널로 먼저 말씀해 주세요.</p>' +
      '<div class="receipt"><span>신청 타입</span><b>' + TYPES[data.type].name + '</b><span>예상 금액</span><b>' + won(data.total_price) + '</b></div>' +
      '<div class="success-actions">' +
      '<a class="btn btn-kakao" href="http://pf.kakao.com/_xcxgxhcn" target="_blank" rel="noopener">카카오채널로 상담하기</a>' +
      '<a class="btn btn-ghost" href="/">홈으로</a>' +
      '</div></div>';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    errorBox.hidden = true;
    if (!validate()) return;
    var data = payload();

    submitBtn.disabled = true;
    submitBtn.textContent = '보내는 중…';

    fetch(TABLE, {
      method: 'POST',
      headers: {
        'apikey': SB_KEY,
        'Authorization': 'Bearer ' + SB_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal'
      },
      body: JSON.stringify(data)
    }).then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      success(data);
    }).catch(function () {
      errorBox.hidden = false;
      errorBox.scrollIntoView({ block: 'center', behavior: 'smooth' });
      submitBtn.disabled = false;
      submitBtn.textContent = '신청서 보내기';
    });
  });
})();
