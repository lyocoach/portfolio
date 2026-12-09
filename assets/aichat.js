/* AI 팀원 카드: 누르면 크게 보기 + 미리 준비한 대화 체험판 (12-09 대표 선택: 실제 AI 연결 없음) */
(function(){
  'use strict';
  var D = {
    '노무 담당': [
      ['직원이 육아휴직을 신청했어요. 무엇부터 하면 되나요?',
       '확인할 순서를 정리했어요.\n① 신청서 접수일과 휴직 시작일 확인(보통 30일 전 신청)\n② 4대보험 휴직 신고 서류 목록\n③ 고용센터 육아휴직 급여 안내문 초안\n④ 대체 인력 검토 메모\n각 단계의 근거 조문은 함께 적어 두었습니다. 최종 판단은 인사 담당자와 노무사가 해 주세요.'],
      ['연차 계산이 헷갈려요. 입사 1년 미만은요?',
       '입사 1년 미만은 1개월 개근 시 1일씩, 최대 11일이 생겨요. 직원별 입사일을 주시면 오늘 기준 발생·사용·남은 연차 표를 만들어 드릴게요. 회사 취업규칙이 더 유리하면 그 기준이 먼저라서, 규칙 원문도 함께 확인해야 해요.'],
      ['근로계약서 점검도 되나요?',
       '네. 필수 기재 항목(임금·소정근로시간·휴일·연차·근무 장소·업무)이 빠졌는지 표로 점검하고, 바뀐 법령과 다른 문구를 표시해 드려요. 수정 문구는 초안이고, 확정은 사람이 검토한 뒤에 합니다.']
    ],
    '채용 담당': [
      ['영업팀 경력직 면접 질문을 만들어 줘요.',
       '직무 역량 3개(고객 발굴·협상·성과 관리)별로 행동 사례 질문 2개씩, 모두 6개를 만들었어요.\n예) "목표에 못 미치던 분기에 무엇을 바꿨고, 결과는 어땠나요?"\n질문마다 좋은 답의 기준(STAR 요소)도 함께 적었어요. 어떤 질문을 쓸지는 면접관이 고릅니다.'],
      ['평가표는 어떻게 만들어요?',
       '역량별 1~5점 기준표를 만들고, 점수마다 "이런 답이면 몇 점" 예시를 붙여요. 면접관끼리 점수 차이가 커지지 않게 하려는 거예요. 블라인드 채용 원칙에 어긋나는 질문(나이·가족 등)은 자동으로 걸러 냅니다.'],
      ['채용 공고 문안도 써 주나요?',
       '네. 하는 일, 자격 요건, 우대 사항, 근무 조건을 나눠 초안을 쓰고, 채용절차법상 꼭 알려야 할 내용이 빠졌는지 점검해요. 회사 문화를 보여 줄 한 줄 소개는 대표님과 함께 정해요.']
    ],
    '교육설계(HRD) 담당': [
      ['신입사원 온보딩 과정을 설계해 줘요.',
       '요구분석부터 시작할게요. 현업 리더 인터뷰 질문 5개와 신입 설문 문항을 먼저 드리고, 결과가 오면 5일 과정 초안(첫날 회사 이해 → 직무 실습 → 멘토링 → 회고)을 만들어요. 과정마다 학습 목표와 효과 측정 방법(커크패트릭 1~3단계)을 붙입니다.'],
      ['리더십 교육 교안 초안이 필요해요.',
       '2시간 과정 기준으로 장별 흐름, 활동(사례 토론·역할극), 강사 멘트 초안을 만들어요. 장마다 "왜 이 내용을 들어야 하는지" 한 줄을 넣어요. 사례와 강의 방향은 강사가 정합니다.'],
      ['교육 효과는 어떻게 보여 주나요?',
       '만족도(1단계)에서 멈추지 않고, 사전·사후 퀴즈(2단계)와 3개월 뒤 현업 적용 설문(3단계)을 설계해요. 결과는 경영진이 보기 쉬운 한 장 보고서로 정리합니다.']
    ],
    '평가·보상 담당': [
      ['연봉 인상 시나리오를 계산해 줘요.',
       '평가 등급별 인상률 3가지 안(균등형·성과 차등형·절충형)을 만들고, 안마다 총 인건비 증가액과 직급 간 역전이 생기는 사람이 있는지 표로 보여 드려요. 어느 안을 고를지는 경영진과 협의해서 정합니다.'],
      ['성과 데이터가 엑셀로 흩어져 있어요.',
       '파일들을 하나의 표로 모으고, 부서·항목별 월 추이와 증감 사유를 적을 칸을 만들어요. 숫자가 서로 안 맞는 곳은 따로 표시해서 원자료로 확인할 수 있게 합니다.'],
      ['평가 기준을 공정하게 만들려면요?',
       '등급마다 "어떤 결과·행동이면 이 등급"인지 예시를 붙이고, 부서별 등급 분포를 비교해 너무 후하거나 박한 곳을 찾아요. 기준 설계와 최종 결정은 사람이 하고, 저는 근거 자료를 준비합니다.']
    ],
    '조직문화·진단 담당': [
      ['조직문화 진단 설문을 만들어 줘요.',
       '소속감·리더 피드백·업무 프로세스·성장 4영역, 20문항 초안을 만들었어요. 5점 척도와 주관식 2문항을 넣고, 익명이 보장되도록 부서 인원이 적은 곳은 결과를 합쳐서 보여 주게 했어요.'],
      ['주관식 응답이 너무 많아요.',
       '응답을 주제별로 나누고(예: 소통 32건, 업무 도구 18건), 주제마다 대표 문장 2~3개를 골라 드려요. 특정 개인이 드러나는 문장은 빼고 요약합니다. 해석과 변화 과제는 사람이 정해요.'],
      ['진단 결과를 경영진에게 어떻게 보고하죠?',
       '가장 낮은 영역과 가장 높은 영역, 지난번과 달라진 점, 바로 할 수 있는 과제 1~2개를 한 장으로 정리해요. 숫자 옆에 구성원 목소리 한두 줄을 붙이면 설득력이 커집니다.']
    ]
  };

  var box = document.createElement('div');
  box.className = 'aic'; box.hidden = true;
  // 디자인 파일(style.css)이 예전 것으로 남아 있어도 창이 페이지 맨 아래가 아니라 화면 위에 뜨도록 (12-09 대표 지적)
  box.style.position = 'fixed'; box.style.inset = '0'; box.style.zIndex = '1000';
  box.setAttribute('role','dialog'); box.setAttribute('aria-modal','true');
  box.innerHTML = '<div class="aic-in"><button type="button" class="aic-x" aria-label="닫기">×</button>'
    + '<div class="aic-top"><img alt=""><div><span class="aim-tag">AI</span><h4></h4><p class="aic-note">체험판 · 미리 준비한 대화입니다. 실제 AI와 연결되어 있지 않습니다.</p></div></div>'
    + '<div class="aic-log" aria-live="polite"></div><div class="aic-qs"></div></div>';
  document.body.appendChild(box);
  var img = box.querySelector('.aic-top img'), h4 = box.querySelector('.aic-top h4'),
      log = box.querySelector('.aic-log'), qs = box.querySelector('.aic-qs'), last = null, busy = false;

  function bubble(text, me){
    var b = document.createElement('div'); b.className = 'aic-b' + (me ? ' me' : ''); b.textContent = text;
    log.appendChild(b); log.scrollTop = log.scrollHeight; return b;
  }
  function open(card){
    var name = card.querySelector('h4').textContent.trim(), ph = card.querySelector('.aim-ph img');
    var list = D[name]; if (!list) return;
    img.src = ph.src; img.alt = ph.alt; h4.textContent = name; log.innerHTML = ''; qs.innerHTML = '';
    bubble('안녕하세요, ' + name + '입니다. 아래 질문을 눌러 보세요.', false);
    list.forEach(function(qa){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = qa[0];
      b.addEventListener('click', function(){
        if (busy) return; busy = true; b.disabled = true;
        bubble(qa[0], true); var t = bubble('입력 중…', false); t.classList.add('wait');
        setTimeout(function(){ t.classList.remove('wait'); t.textContent = qa[1]; log.scrollTop = log.scrollHeight; busy = false; }, 700);
      });
      qs.appendChild(b);
    });
    last = document.activeElement; box.hidden = false; document.body.style.overflow = 'hidden';
    box.querySelector('.aic-x').focus({preventScroll:true});
  }
  function close(){ box.hidden = true; document.body.style.overflow = ''; if (last && last.focus) last.focus({preventScroll:true}); }
  box.addEventListener('click', function(e){ if (e.target === box || e.target.classList.contains('aic-x')) close(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !box.hidden) close(); });
  Array.prototype.forEach.call(document.querySelectorAll('.aim'), function(card){
    card.tabIndex = 0; card.setAttribute('role','button');
    card.setAttribute('aria-label', card.querySelector('h4').textContent.trim() + ' — 크게 보고 대화 체험하기');
    card.addEventListener('click', function(){ open(card); });
    card.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); open(card); } });
  });
})();
