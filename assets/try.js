(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function fmt(n){ return (Math.round(n*10)/10).toLocaleString('ko-KR'); }

  /* ---------- 탭 ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.try-tab'));
  function openTab(tab){
    tabs.forEach(function(t){
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
      $(t.getAttribute('aria-controls')).hidden = !on;
    });
  }
  tabs.forEach(function(t, i){
    t.addEventListener('click', function(){ openTab(t); });
    t.addEventListener('keydown', function(e){
      var k = e.key, j = null;
      if (k === 'ArrowRight') j = (i+1) % tabs.length;
      if (k === 'ArrowLeft') j = (i-1+tabs.length) % tabs.length;
      if (j !== null){ e.preventDefault(); openTab(tabs[j]); tabs[j].focus(); }
    });
  });
  // 주소 끝이 #try-kpi 처럼 오면 그 탭을 엶 (카드의 '직접 써 보기' 버튼용)
  function byHash(){
    var h = location.hash.replace('#','');
    tabs.forEach(function(t){ if (t.getAttribute('aria-controls') === h){ openTab(t); var s=document.getElementById('try'); if(s) s.scrollIntoView({behavior:'smooth'}); } });
  }
  byHash(); window.addEventListener('hashchange', byHash);

  /* ---------- 1. 일일업무 달력 ---------- */
  var DAYS = ['월','화','수','목','금'];
  var CATS = [
    {k:'issue', n:'이슈', c:'var(--c-issue)'},
    {k:'proj',  n:'추진업무', c:'var(--c-proj)'},
    {k:'hire',  n:'채용·인사', c:'var(--c-hire)'},
    {k:'edu',   n:'교육', c:'var(--c-edu)'},
    {k:'meet',  n:'회의', c:'var(--c-meet)'}
  ];
  var catOf = {}; CATS.forEach(function(c){ catOf[c.k] = c; });
  var SEED = [
    {d:0, c:'meet',  t:'주간 팀 회의 · 이번 주 우선순위 정리', s:'done'},
    {d:0, c:'proj',  t:'신규 입사자 안내 일정표 초안 작성', s:'done'},
    {d:1, c:'hire',  t:'가상 직무 1차 면접 3건 진행', s:'done'},
    {d:1, c:'issue', t:'교육장 예약 겹침 · 다른 방으로 조정', s:'done'},
    {d:2, c:'edu',   t:'리더 피드백 교육 자료 검토', s:'done'},
    {d:3, c:'proj',  t:'평가 기준 설명회 질문 모음 정리', s:'plan'},
    {d:3, c:'hire',  t:'합격자 입사 안내 준비', s:'plan'},
    {d:4, c:'meet',  t:'월간 보고 자료 최종 점검', s:'plan'}
  ];
  var items = [], uid = 0;
  function resetCal(){ items = SEED.map(function(x){ return {id:++uid, d:x.d, c:x.c, t:x.t, s:x.s}; }); renderCal(); }

  $('calLegend').innerHTML = CATS.map(function(c){ return '<span style="--c:'+c.c+'">'+c.n+'</span>'; }).join('') +
    '<span style="--c:transparent;border:1px dashed rgba(255,255,255,.4);border-radius:4px;padding:0 6px">점선 = 예정</span>';
  $('calDay').innerHTML = DAYS.map(function(d,i){ return '<option value="'+i+'">'+d+'요일</option>'; }).join('');
  $('calCat').innerHTML = CATS.map(function(c){ return '<option value="'+c.k+'">'+c.n+'</option>'; }).join('');
  $('calDay').value = '4';

  function renderCal(){
    $('calWeek').innerHTML = DAYS.map(function(d, i){
      var list = items.filter(function(x){ return x.d === i; });
      return '<div class="cal-day"><div class="cal-dh">'+d+'<small>'+list.length+'건</small></div><ul class="cal-list">' +
        (list.length ? list.map(function(x){
          var c = catOf[x.c];
          return '<li class="cal-item'+(x.s==='plan'?' is-plan':'')+'" style="--c:'+c.c+'" data-id="'+x.id+'" tabindex="0" role="button" aria-label="'+esc(c.n+' '+x.t+' '+(x.s==='done'?'완료':'예정')+', 눌러서 상태 바꾸기')+'">' +
            '<b>'+c.n+'</b>'+esc(x.t)+' <span class="st">· '+(x.s==='done'?'완료':'예정')+'</span>' +
            '<button class="cal-x" type="button" data-del="'+x.id+'" aria-label="지우기">×</button></li>';
        }).join('') : '<li class="cal-empty">기록 없음</li>') + '</ul></div>';
    }).join('');

    var done = items.filter(function(x){ return x.s==='done'; }).length;
    $('calKpi').innerHTML = '<div><strong>'+items.length+'</strong><span>전체</span></div><div><strong>'+done+'</strong><span>완료</span></div><div><strong>'+(items.length-done)+'</strong><span>예정</span></div>';
    var max = 1, cnt = {};
    CATS.forEach(function(c){ cnt[c.k] = items.filter(function(x){ return x.c===c.k; }).length; max = Math.max(max, cnt[c.k]); });
    $('calBars').innerHTML = CATS.map(function(c){
      return '<li style="--c:'+c.c+'"><span>'+c.n+'</span><span><i style="width:'+(cnt[c.k]/max*100)+'%"></i></span><em>'+cnt[c.k]+'</em></li>';
    }).join('');

    var lines = [];
    if (!items.length){ lines.push('이번 주 기록이 없습니다. 위에서 업무를 적어 보세요.'); }
    else {
      var top = CATS.slice().sort(function(a,b){ return cnt[b.k]-cnt[a.k]; }).filter(function(c){ return cnt[c.k]>0; });
      var tie = top.filter(function(c){ return cnt[c.k] === cnt[top[0].k]; });
      lines.push('<b>이번 주 '+items.length+'건</b> (완료 '+done+' · 예정 '+(items.length-done)+'). 가장 많은 분류는 <b>'+tie.map(function(c){ return c.n; }).join(', ')+(tie.length>1?' (각 ':' (')+cnt[top[0].k]+'건)</b>입니다.');
      var iss = items.filter(function(x){ return x.c==='issue'; });
      lines.push(iss.length ? '이슈 '+iss.length+'건: '+iss.map(function(x){ return esc(x.t)+'('+(x.s==='done'?'처리 완료':'처리 중')+')'; }).join(', ') : '이번 주 이슈는 없습니다.');
      var plan = items.filter(function(x){ return x.s==='plan'; });
      if (plan.length) lines.push('남은 일: '+plan.map(function(x){ return DAYS[x.d]+' '+esc(x.t); }).join(' / '));
    }
    $('calText2').innerHTML = lines.map(function(l){ return '<p>'+l+'</p>'; }).join('');
  }
  $('calWeek').addEventListener('click', function(e){
    var del = e.target.getAttribute('data-del');
    if (del){ items = items.filter(function(x){ return x.id !== +del; }); renderCal(); return; }
    var li = e.target.closest('.cal-item'); if (!li) return;
    toggleItem(+li.getAttribute('data-id'));
  });
  $('calWeek').addEventListener('keydown', function(e){
    if ((e.key==='Enter'||e.key===' ') && e.target.classList.contains('cal-item')){ e.preventDefault(); toggleItem(+e.target.getAttribute('data-id')); }
  });
  function toggleItem(id){ items.forEach(function(x){ if (x.id===id) x.s = x.s==='done'?'plan':'done'; }); renderCal(); }
  $('calForm').addEventListener('submit', function(e){
    e.preventDefault();
    var t = $('calText').value.trim();
    if (!t){ $('calText').focus(); $('calText').placeholder = '업무 내용을 적어 주세요'; return; }
    items.push({id:++uid, d:+$('calDay').value, c:$('calCat').value, t:t, s:$('calSt').value});
    $('calText').value = ''; renderCal();
  });
  $('calReset').addEventListener('click', resetCal);
  resetCal();

  /* ---------- 2. 성과 지표 건강검진 ---------- */
  var MONTHS = ['1월','2월','3월'];
  var DEPTS = [
    {n:'영업1팀', m:[
      {n:'신규 계약', u:'건', v:[42,45,47], memo:'신규 거래처 소개 행사 효과'},
      {n:'고객 유지율', u:'%', v:[91,90,88], memo:''},
      {n:'1인당 매출', u:'백만 원', v:[18,18.4,18.2], memo:''}]},
    {n:'영업2팀', m:[
      {n:'신규 계약', u:'건', v:[38,40,43], memo:'제휴 채널 추가로 상담 건수 증가'},
      {n:'상담 전환율', u:'%', v:[21,20,22], memo:''},
      {n:'미수금 비율', u:'%', v:[6.0,6.8,7.5], low:true, memo:''}]},
    {n:'고객지원팀', m:[
      {n:'평균 응답 시간', u:'분', v:[14,12,11], low:true, memo:'자주 묻는 질문 답변 모음 도입'},
      {n:'고객 만족도', u:'점', v:[4.2,4.1,4.0], memo:''},
      {n:'재문의율', u:'%', v:[9.0,9.2,8.9], low:true, memo:''}]},
    {n:'마케팅팀', m:[
      {n:'문의 유입', u:'건', v:[520,480,450], memo:''},
      {n:'문의당 비용', u:'천 원', v:[32,34,33], low:true, memo:''},
      {n:'행사 참여자', u:'명', v:[300,340,390], memo:'온라인 설명회 회차 확대'}]},
    {n:'운영팀', m:[
      {n:'처리 정확도', u:'%', v:[98.1,98.4,98.6], memo:''},
      {n:'처리 지연', u:'건', v:[25,22,30], low:true, memo:''},
      {n:'1인당 초과근무', u:'시간', v:[12,11,13], low:true, memo:''}]}
  ];
  var cur = 1;
  var SIG = { good:{n:'좋음', c:'var(--s-good)', o:2}, warn:{n:'주의', c:'var(--s-warn)', o:1}, check:{n:'확인', c:'var(--s-check)', o:0} };

  function judge(m){
    var a = +m.v[0], b = +m.v[1], c = +m.v[2];
    var pct = a ? (c - a) / Math.abs(a) * 100 : 0;
    var better = m.low ? -pct : pct;
    var sig = better > 3 ? 'good' : (better < -3 ? 'check' : 'warn');
    var trend;
    if (a < b && b < c) trend = '3개월 연속 상승';
    else if (a > b && b > c) trend = '3개월 연속 하락';
    else if (a === b && b === c) trend = '3개월 보합';
    else trend = '3개월 등락(최근 ' + (c > b ? '상승' : c < b ? '하락' : '보합') + ')';
    var p = (pct > 0 ? '+' : '') + (Math.round(pct*10)/10) + '%';
    return {sig:sig, trend:trend, p:p};
  }
  function chart(m, s){
    var v = m.v.map(Number), max = Math.max.apply(null, v), min = Math.min.apply(null, v);
    var lo = min - (max - min || max*0.1 || 1) * 0.6, span = (max - lo) || 1;
    var W = 128, H = 78, bw = 26, gap = (W - bw*3) / 4, out = '';
    v.forEach(function(x, i){
      var bh = Math.max(4, (x - lo) / span * 50), xx = gap + i*(bw+gap), y = 60 - bh;
      out += '<rect x="'+xx+'" y="'+y+'" width="'+bw+'" height="'+bh+'" rx="4" fill="'+(i===2? s : 'rgba(255,255,255,.22)')+'"/>' +
             '<text x="'+(xx+bw/2)+'" y="74" text-anchor="middle">'+MONTHS[i]+'</text>';
    });
    return '<svg class="kpi-chart" viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+esc(m.n+' 3개월 막대: '+v.join(', '))+'">'+out+'</svg>';
  }
  function renderDepts(){
    $('kpiDepts').innerHTML = DEPTS.map(function(d, i){ return '<button class="kpi-dept" type="button" data-i="'+i+'" aria-pressed="'+(i===cur)+'">'+d.n+'</button>'; }).join('');
  }
  function renderCards(){
    var d = DEPTS[cur];
    $('kpiCards').innerHTML = d.m.map(function(m, j){
      var r = judge(m), s = SIG[r.sig];
      return '<div class="kpi-card" data-j="'+j+'">' +
        '<div><p class="kpi-name">'+esc(m.n)+' <small>('+m.u+(m.low?' · 낮을수록 좋음':'')+')</small> <span class="kpi-sig" style="--s:'+s.c+'">'+s.n+'</span></p>' +
        '<p class="kpi-trend">'+r.trend+' · '+r.p+'</p>' +
        '<div class="kpi-vals">'+m.v.map(function(x, k){ return '<label><span class="try-label">'+MONTHS[k]+'</span><input type="number" step="any" inputmode="decimal" data-k="'+k+'" value="'+x+'" aria-label="'+esc(m.n+' '+MONTHS[k])+'"></label>'; }).join('')+'</div></div>' +
        chart(m, s.c) +
        '<div class="kpi-memo"><label class="try-label" for="memo'+j+'">증감 사유 메모</label><textarea id="memo'+j+'" rows="1" maxlength="60" data-memo placeholder="예: 담당자 교체로 처리 지연">'+esc(m.memo)+'</textarea></div>' +
      '</div>';
    }).join('');
  }
  function reportLines(){
    var d = DEPTS[cur];
    return d.m.map(function(m){ var r = judge(m); return {m:m, r:r}; })
      .sort(function(a, b){ return SIG[a.r.sig].o - SIG[b.r.sig].o; })
      .map(function(x){
        var m = x.m, r = x.r, memo = m.memo.trim();
        return {s:SIG[x.r.sig].c,
          html: esc(d.n+' '+m.n+' '+r.trend+'('+r.p+', '+fmt(m.v[0])+'→'+fmt(m.v[2])+m.u+')')+', 사유: '+(memo ? esc(memo) : '<span class="need">[사유 입력 필요]</span>'),
          text: d.n+' '+m.n+' '+r.trend+'('+r.p+', '+fmt(m.v[0])+'→'+fmt(m.v[2])+m.u+'), 사유: '+(memo || '[사유 입력 필요]')};
      });
  }
  function renderReport(){
    $('kpiReport').innerHTML = reportLines().map(function(l){ return '<li style="--s:'+l.s+'">'+l.html+'</li>'; }).join('');
    $('kpiCopied').textContent = '';
  }
  function refreshCard(card){
    var j = +card.getAttribute('data-j'), m = DEPTS[cur].m[j], r = judge(m), s = SIG[r.sig];
    var sig = card.querySelector('.kpi-sig'); sig.textContent = s.n; sig.style.setProperty('--s', s.c);
    card.querySelector('.kpi-trend').textContent = r.trend + ' · ' + r.p;
    var old = card.querySelector('svg'); old.insertAdjacentHTML('afterend', chart(m, s.c)); old.remove();
  }
  $('kpiDepts').addEventListener('click', function(e){
    var b = e.target.closest('.kpi-dept'); if (!b) return;
    cur = +b.getAttribute('data-i'); renderDepts(); renderCards(); renderReport();
  });
  $('kpiCards').addEventListener('input', function(e){
    var card = e.target.closest('.kpi-card'); if (!card) return;
    var m = DEPTS[cur].m[+card.getAttribute('data-j')];
    if (e.target.hasAttribute('data-memo')) m.memo = e.target.value;
    else {
      var val = parseFloat(e.target.value);
      if (isNaN(val)) return;
      m.v[+e.target.getAttribute('data-k')] = val; refreshCard(card);
    }
    renderReport();
  });
  $('kpiCopy').addEventListener('click', function(){
    var txt = '['+DEPTS[cur].n+' 성과 지표 점검 · 가상 자료]\n' + reportLines().map(function(l){ return '- '+l.text; }).join('\n');
    var ok = function(){ $('kpiCopied').textContent = '복사했습니다. 보고서에 붙여 넣어 보세요.'; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(ok, function(){ $('kpiCopied').textContent = '이 브라우저에서는 복사가 막혀 있습니다.'; });
    else $('kpiCopied').textContent = '이 브라우저에서는 복사가 막혀 있습니다.';
  });
  renderDepts(); renderCards(); renderReport();

  /* ---------- 3. 추진업무 평가 계산기 ---------- */
  var GRADES = [
    {g:'S', min:4.5, c:'#3CC8B4'},
    {g:'A', min:4.0, c:'#6FDB9A'},
    {g:'B', min:3.0, c:'#7FB2FF'},
    {g:'C', min:2.0, c:'#FFC857'},
    {g:'D', min:1.0, c:'#FF8A8A'}
  ];
  function gradeOf(x){ for (var i=0;i<GRADES.length;i++) if (x >= GRADES[i].min - 1e-9) return GRADES[i]; return GRADES[4]; }
  var TASKS = [
    {n:'신규 입사자 안내 과정 개편', w:30, a:4, b:4},
    {n:'리더 피드백 교육 운영', w:30, a:4, b:5},
    {n:'평가 기준 설명회 진행', w:20, a:3, b:3},
    {n:'채용 소요 기간 줄이기', w:20, a:3, b:4}
  ];
  var EXTRA = ['구성원 의견 조사 개선','온보딩 만족도 높이기'];
  function opts(sel){ var s=''; for (var i=1;i<=5;i++) s += '<option value="'+i+'"'+(i===sel?' selected':'')+'>'+i+'</option>'; return s; }
  function renderRows(){
    $('evRows').innerHTML = TASKS.map(function(t, i){
      var gap = Math.abs(t.a - t.b) >= 2;
      return '<div class="ev-row" data-i="'+i+'">' +
        '<div class="ev-name"><span class="ev-mlabel">추진업무 '+(i+1)+'</span><input data-f="n" value="'+esc(t.n)+'" maxlength="30" aria-label="추진업무 '+(i+1)+' 이름"></div>' +
        '<div><span class="ev-mlabel">비중(%)</span><input data-f="w" type="number" min="0" max="100" step="5" inputmode="numeric" value="'+t.w+'" aria-label="비중"></div>' +
        '<div><span class="ev-mlabel">1차 평점</span><select data-f="a" aria-label="1차 평점">'+opts(t.a)+'</select></div>' +
        '<div><span class="ev-mlabel">2차 평점</span><select data-f="b" aria-label="2차 평점">'+opts(t.b)+'</select></div>' +
        '<div class="ev-score" data-score></div>' +
        '<button class="ev-del" type="button" data-del aria-label="업무 지우기"'+(TASKS.length<=3?' disabled':'')+'>×</button>' +
        (gap ? '<p class="ev-gap">1차·2차 차이 2점 이상 · 평가 근거를 함께 확인하세요</p>' : '') +
      '</div>';
    }).join('');
    $('evAdd').disabled = TASKS.length >= 5;
    calc();
  }
  function calc(){
    var w1 = +$('evW').value, w2 = 1 - w1, avg = +$('evAvg').value;
    var sumW = TASKS.reduce(function(s, t){ return s + (+t.w || 0); }, 0);
    var rows = $('evRows').querySelectorAll('.ev-row');
    var total = 0;
    TASKS.forEach(function(t, i){
      t.s = t.a*w1 + t.b*w2;
      if (rows[i]) rows[i].querySelector('[data-score]').textContent = t.s.toFixed(2);
      total += t.s * ((+t.w || 0) / (sumW || 1));
    });
    if (!sumW) total = TASKS.reduce(function(s,t){ return s+t.s; },0) / TASKS.length;
    $('evWarn').textContent = sumW === 100 ? '' : '비중 합계가 '+sumW+'%입니다. 100%로 맞추면 정확합니다(지금은 비율로 나눠 계산).';
    var g = gradeOf(total);
    $('evScore').textContent = total.toFixed(2);
    $('evGrade').textContent = g.g; $('evGrade').style.setProperty('--g', g.c);
    var diff = total - avg;
    $('evCmp').innerHTML = '가상 부서 평균 '+avg.toFixed(1)+' 대비 <b style="color:'+(diff>=0?'var(--s-good)':'var(--s-check)')+'">'+(diff>=0?'+':'')+diff.toFixed(2)+'</b> ('+(Math.abs(diff)<0.05?'평균 수준':diff>0?'평균보다 높음':'평균보다 낮음')+')' +
      '<br><span style="color:var(--t-muted);font-size:13px">계산: 업무 점수 = 1차×'+Math.round(w1*100)+'% + 2차×'+Math.round(w2*100)+'%, 종합 = 업무 점수 × 비중의 합</span>';
    var pos = function(x){ return ((Math.min(5, Math.max(1, x)) - 1) / 4 * 100) + '%'; };
    $('evTickMe').style.left = pos(total); $('evTickMe').textContent = '나 ' + total.toFixed(2);
    $('evTickAvg').style.left = pos(avg); $('evTickAvg').textContent = '부서 평균 ' + avg.toFixed(1);
  }
  // 등급 구간 막대와 표 (구간은 화면에 그대로 보여 줌)
  (function(){
    var asc = GRADES.slice().reverse(), b = '', tr = '<tr><th>등급</th><th>종합 평점 구간</th></tr>';
    asc.forEach(function(g, i){
      var hi = i < asc.length-1 ? asc[i+1].min : 5;
      b += '<i style="--g:'+g.c+';width:'+((hi - g.min)/4*100)+'%" title="'+g.g+'"></i>';
    });
    GRADES.forEach(function(g, i){
      var txt = i === 0 ? g.min.toFixed(1)+' 이상' : g.min.toFixed(1)+' 이상 ~ '+GRADES[i-1].min.toFixed(1)+' 미만';
      if (g.g === 'D') txt = GRADES[3].min.toFixed(1)+' 미만';
      tr += '<tr><td><b style="--g:'+g.c+'">'+g.g+'</b></td><td>'+txt+'</td></tr>';
    });
    $('evBands').innerHTML = b; $('evTable').innerHTML = tr;
  })();
  $('evRows').addEventListener('input', onEv);
  $('evRows').addEventListener('change', onEv);
  function onEv(e){
    var row = e.target.closest('.ev-row'); if (!row) return;
    var t = TASKS[+row.getAttribute('data-i')], f = e.target.getAttribute('data-f');
    if (f === 'n') t.n = e.target.value;
    else if (f === 'w') t.w = Math.max(0, Math.min(100, parseFloat(e.target.value) || 0));
    else if (f === 'a' || f === 'b'){ t[f] = +e.target.value; if (e.type === 'change') { renderRows(); return; } }
    calc();
  }
  $('evRows').addEventListener('click', function(e){
    if (!e.target.hasAttribute('data-del') || TASKS.length <= 3) return;
    TASKS.splice(+e.target.closest('.ev-row').getAttribute('data-i'), 1); renderRows();
  });
  $('evAdd').addEventListener('click', function(){
    if (TASKS.length >= 5) return;
    TASKS.push({n: EXTRA[TASKS.length - 4] || '새 추진업무', w:0, a:3, b:3}); renderRows();
  });
  $('evW').addEventListener('change', calc);
  $('evAvg').addEventListener('change', calc);
  renderRows();
})();
