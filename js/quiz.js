// 문맥 연금술사 - 2단계 문맥 추론 퀴즈 엔진
import { state } from './state.js';
import { CARD_GRADES, ELEMENT_TYPES } from './data.js';
import { sound } from './audio.js';

export class QuizEngine {
  constructor(containerElement, onRewardModalOpen) {
    this.container = containerElement;
    this.onRewardModalOpen = onRewardModalOpen;

    // 현재 문제 풀이 상태
    this.stage = 1; // 1: 근거 문장 찾기, 2: 단어 선택
    this.stage1Wrongs = 0;
    this.stage2Wrongs = 0;
    this.selectedSentenceIdx = null;
    this.isStage1Cleared = false;
    this.isCooldownActive = false;
    this.cooldownTimer = null;
    this.cooldownSecondsRemaining = 0;
    this.lastWrongChoiceWord = null;

    // 상태 구독
    state.subscribe((event) => {
      if (
        event === 'question:changed' || 
        event === 'question:next' || 
        event === 'questions:shuffled' || 
        event === 'grade:changed' || 
        event === 'data:reset' || 
        event === 'buff:changed' ||
        event === 'buff:expired' ||
        event === 'questions:updated'
      ) {
        this.resetQuizState();
        this.render();
      }
    });
  }

  resetQuizState() {
    this.stage = 1;
    this.stage1Wrongs = 0;
    this.stage2Wrongs = 0;
    this.selectedSentenceIdx = null;
    this.isStage1Cleared = false;
    this.isCooldownActive = false;
    this.lastWrongChoiceWord = null;
    if (this.cooldownTimer) {
      clearInterval(this.cooldownTimer);
      this.cooldownTimer = null;
    }
  }

  // 예상 획득 카드 등급 계산
  getExpectedGrade() {
    const totalWrongs = this.stage1Wrongs + this.stage2Wrongs;
    if (totalWrongs === 0) return CARD_GRADES.S;
    if (totalWrongs <= 2) return CARD_GRADES.A;
    return CARD_GRADES.C;
  }

  // 4초 쿨타임 시작 (물약 버프가 있으면 3초로 단축!)
  startCooldown(message = '잠시 숨을 고르고 지문을 다시 꼼꼼히 읽어보세요.') {
    if (this.isCooldownActive) return;
    this.isCooldownActive = true;

    // 버프에 따른 쿨타임 단축 적용
    let totalDuration = 4;
    let buffNotice = '';
    if (state.activeBuff?.buffCode === 'philosophers_stone') {
      totalDuration = 2; // 현자의 돌: 2초 단축 (2초 쿨타임)
      buffNotice = '🌟 현자의 돌 효과: 쿨타임 2초 초고속 단축!';
    } else if (state.activeBuff?.buffCode === 'phoenix_feather') {
      totalDuration = 2.5; // 불사조 깃털: 1.5초 단축
      buffNotice = '🪶 불사조 깃털 효과: 쿨타임 1.5초 단축!';
    } else if (state.activeBuff?.buffCode === 'cooldown_reduction') {
      totalDuration = 3; // 용기의 비약: 1초 단축
      buffNotice = '🏺 용기의 비약 효과: 쿨타임 1초 단축!';
    }

    this.cooldownSecondsRemaining = Math.ceil(totalDuration);
    sound.playWrong();

    this.updateCooldownUI(message, totalDuration, buffNotice);

    this.cooldownTimer = setInterval(() => {
      this.cooldownSecondsRemaining--;
      if (this.cooldownSecondsRemaining > 0) {
        sound.playTick();
        this.updateCooldownUI(message, totalDuration, buffNotice);
      } else {
        clearInterval(this.cooldownTimer);
        this.cooldownTimer = null;
        this.isCooldownActive = false;
        this.removeCooldownUI();
      }
    }, 1000);
  }

  updateCooldownUI(message, totalDuration = 4, buffNotice = '') {
    let overlay = this.container.querySelector('.cooldown-overlay');

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'cooldown-overlay';
      overlay.innerHTML = `
        <div class="cooldown-card">
          <div class="cooldown-timer-ring">
            <span class="cooldown-number">${this.cooldownSecondsRemaining}</span>
          </div>
          <h4 class="cooldown-title">생각하는 쿨타임</h4>
          ${buffNotice ? `<span class="cooldown-buff-badge">${buffNotice}</span>` : ''}
          <p class="cooldown-msg">${message}</p>
          <div class="cooldown-progress-bar">
            <div class="cooldown-bar-fill" style="width: ${(this.cooldownSecondsRemaining / totalDuration) * 100}%"></div>
          </div>
        </div>
      `;
      this.container.appendChild(overlay);
    } else {
      const numSpan = overlay.querySelector('.cooldown-number');
      const barFill = overlay.querySelector('.cooldown-bar-fill');
      if (numSpan) numSpan.textContent = this.cooldownSecondsRemaining;
      if (barFill) barFill.style.width = `${(this.cooldownSecondsRemaining / totalDuration) * 100}%`;
    }
  }

  removeCooldownUI() {
    const overlay = this.container.querySelector('.cooldown-overlay');
    if (overlay) {
      overlay.classList.add('fade-out');
      setTimeout(() => overlay.remove(), 250);
    }
    // 상태 UI 재갱신
    this.updateStatusBadges();
  }

  // 1단계: 문장 클릭 핸들러
  handleSentenceClick(index, question) {
    if (this.isCooldownActive || this.isStage1Cleared) return;

    if (index === question.evidenceSentenceIndex) {
      // 1단계 정답!
      this.isStage1Cleared = true;
      this.selectedSentenceIdx = index;
      this.stage = 2;
      sound.playStep1Correct();

      // UI 즉시 업데이트
      this.renderPassage(question);
      this.renderStageGuidance(question);
      this.renderStage2Cards(question);
      this.updateStatusBadges();
    } else {
      // 1단계 오답
      this.stage1Wrongs++;
      const sentenceEl = this.container.querySelector(`[data-sentence-idx="${index}"]`);
      if (sentenceEl) {
        sentenceEl.classList.add('sentence-wrong-shake');
        setTimeout(() => sentenceEl.classList.remove('sentence-wrong-shake'), 600);
      }
      this.startCooldown('선택한 문장은 빈칸의 직접적인 근거가 아니에요. 힌트를 확인해 보세요!');
      this.renderStageGuidance(question, true);
      this.updateStatusBadges();
    }
  }

  // 2단계: 단어 카드 클릭 핸들러
  handleChoiceClick(choice, question) {
    if (this.isCooldownActive || !this.isStage1Cleared) return;

    if (choice.isCorrect) {
      // 최종 정답 달성!
      const finalGrade = this.getExpectedGrade().code;
      // 속성 배정: 4대 원소(불, 물, 바람, 땅) 중 100% 무작위 추첨 배정!
      const elements = ['fire', 'water', 'wind', 'earth'];
      const assignedElement = elements[Math.floor(Math.random() * elements.length)];

      // 상태 저장
      state.saveAttempt({
        questionId: question.id,
        word: choice.word,
        meaning: choice.meaning,
        example: question.dailyExample,
        stage1Wrongs: this.stage1Wrongs,
        stage2Wrongs: this.stage2Wrongs,
        earnedGrade: finalGrade,
        earnedElement: assignedElement
      });

      // 축하 모달 열기
      if (this.onRewardModalOpen) {
        this.onRewardModalOpen({
          question,
          choice,
          stage1Wrongs: this.stage1Wrongs,
          stage2Wrongs: this.stage2Wrongs,
          totalWrongs: this.stage1Wrongs + this.stage2Wrongs,
          earnedGrade: finalGrade,
          earnedElement: assignedElement
        });
      }
    } else {
      // 2단계 오답
      this.stage2Wrongs++;
      this.lastWrongChoiceWord = choice;

      const cardEl = this.container.querySelector(`[data-choice-word="${choice.word}"]`);
      if (cardEl) {
        cardEl.classList.add('choice-wrong-shake');
        setTimeout(() => cardEl.classList.remove('choice-wrong-shake'), 600);
      }

      this.startCooldown(`'${choice.word}'의 뜻을 다시 살펴보고, 문맥과 어울리는지 고민해 보세요.`);
      this.renderStageGuidance(question);
      this.updateStatusBadges();
    }
  }

  updateStatusBadges() {
    const wrongCountEl = this.container.querySelector('.stat-wrong-count');
    const gradeBadgeEl = this.container.querySelector('.stat-grade-badge');
    const totalWrongs = this.stage1Wrongs + this.stage2Wrongs;
    const expGrade = this.getExpectedGrade();

    if (wrongCountEl) {
      wrongCountEl.innerHTML = `오답 누적: <strong>${totalWrongs}회</strong>`;
    }
    if (gradeBadgeEl) {
      gradeBadgeEl.className = `stat-grade-badge grade-${expGrade.code.toLowerCase()}`;
      gradeBadgeEl.innerHTML = `예상 등급: <strong>${expGrade.badge}</strong>`;
    }
  }

  // 지문 렌더링
  renderPassage(question) {
    const passageContainer = this.container.querySelector('.passage-content');
    if (!passageContainer) return;

    const sentencesHtml = question.sentences.map((sentence, idx) => {
      const isBlank = idx === question.blankSentenceIndex;
      const isEvidence = idx === question.evidenceSentenceIndex;
      const isEvidenceCleared = this.isStage1Cleared && isEvidence;

      let displaySentence = sentence;
      if (isBlank) {
        displaySentence = sentence.replace(
          '[ 빈칸 ]',
          `<span class="blank-word-token ${this.isStage1Cleared ? 'unlocked' : ''}">[ &nbsp;? 빈칸&nbsp; ]</span>`
        );
      }

      let cls = 'passage-sentence';
      if (isEvidenceCleared) {
        cls += ' evidence-correct';
      } else if (!this.isStage1Cleared) {
        cls += ' interactive-target';
      }

      return `
        <p class="${cls}" data-sentence-idx="${idx}">
          <span class="sentence-number">${idx + 1}</span>
          <span class="sentence-text">${displaySentence}</span>
          ${isEvidenceCleared ? '<span class="evidence-check-badge">✓ 근거 문장</span>' : ''}
        </p>
      `;
    }).join('');

    passageContainer.innerHTML = sentencesHtml;

    // 문장 클릭 이벤트 등록
    passageContainer.querySelectorAll('.passage-sentence').forEach(el => {
      const idx = parseInt(el.getAttribute('data-sentence-idx'), 10);
      el.addEventListener('click', () => this.handleSentenceClick(idx, question));
    });
  }

  // 단계별 힌트 및 안내 패널
  renderStageGuidance(question, isWrongStage1 = false) {
    const guidanceContainer = this.container.querySelector('.stage-guidance-box');
    if (!guidanceContainer) return;

    if (!this.isStage1Cleared) {
      guidanceContainer.className = 'stage-guidance-box stage-1-active';
      guidanceContainer.innerHTML = `
        <div class="guidance-header">
          <span class="step-pill">1단계</span>
          <h4>단서가 되는 <span class="highlight">근거 문장</span>을 찾아보세요!</h4>
        </div>
        <p class="guidance-subtext">지문 속에서 빈칸에 들어갈 낱말을 짐작할 수 있게 해 주는 문장을 터치하세요.</p>
        ${(state.activeBuff?.buffCode === 'hint_boost' || state.activeBuff?.buffCode === 'world_tree' || state.activeBuff?.buffCode === 'philosophers_stone') ? `
          <div class="hint-alert-box potion-buff-hint">
            <span class="hint-icon">${state.activeBuff.icon}</span>
            <div class="hint-body">
              <strong>[${state.activeBuff.name}] 단서 직관 힌트 활성화</strong>
              <p>${question.hintStage1}</p>
            </div>
          </div>
        ` : (isWrongStage1 || this.stage1Wrongs > 0) ? `
          <div class="hint-alert-box">
            <span class="hint-icon">💡</span>
            <div class="hint-body">
              <strong>문맥 힌트</strong>
              <p>${question.hintStage1}</p>
            </div>
          </div>
        ` : ''}
      `;
    } else {
      guidanceContainer.className = 'stage-guidance-box stage-2-active';
      guidanceContainer.innerHTML = `
        <div class="guidance-header">
          <span class="step-pill cleared">1단계 완료 ✓</span>
          <span class="step-pill current">2단계</span>
          <h4>빈칸에 들어갈 <span class="highlight">어휘 원소</span>를 선택하세요!</h4>
        </div>
        <div class="evidence-recap-box">
          <span class="recap-label">발견한 근거</span>
          <p class="recap-text">"${question.sentences[question.evidenceSentenceIndex]}"</p>
        </div>
        ${this.lastWrongChoiceWord ? `
          <div class="dict-diff-hint-box">
            <div class="dict-hint-header">
              <span class="dict-icon">📖</span>
              <strong>국어사전 뜻 비교 힌트</strong>
            </div>
            <p class="dict-hint-text">
              방금 고른 <strong>'${this.lastWrongChoiceWord.word}'</strong>의 뜻은 
              <em>"${this.lastWrongChoiceWord.meaning}"</em> 입니다. 
              위의 근거 문장과 어울리는 다른 단어를 찾아보세요!
            </p>
          </div>
        ` : ''}
      `;
    }
  }

  // 2단계 4지선다 카드 렌더링
  renderStage2Cards(question) {
    const cardsContainer = this.container.querySelector('.choice-cards-grid');
    if (!cardsContainer) return;

    const isLocked = !this.isStage1Cleared;
    cardsContainer.className = `choice-cards-grid ${isLocked ? 'locked-state' : 'active-state'}`;

    const cardsHtml = question.choices.map((choice, idx) => {
      return `
        <button class="choice-word-card ${isLocked ? 'disabled' : ''}" 
                data-choice-word="${choice.word}" 
                data-choice-idx="${idx}"
                ${isLocked ? 'disabled' : ''}>
          <div class="card-element-sigil">✨</div>
          <div class="card-word-title">${choice.word}</div>
          <div class="card-lock-indicator">${isLocked ? '🔒 1단계 완료 시 해제' : '터치하여 선택'}</div>
        </button>
      `;
    }).join('');

    cardsContainer.innerHTML = cardsHtml;

    if (!isLocked) {
      cardsContainer.querySelectorAll('.choice-word-card').forEach(btn => {
        const word = btn.getAttribute('data-choice-word');
        const choice = question.choices.find(c => c.word === word);
        btn.addEventListener('click', () => this.handleChoiceClick(choice, question));
      });
    }
  }

  // 메인 렌더 함수
  render() {
    const questionInfo = state.getCurrentQuestion();
    if (!questionInfo || !questionInfo.question || questionInfo.isAllCompleted) {
      this.renderEmptyState();
      return;
    }

    const { question, index, total, isAllCompleted } = questionInfo;
    const expGrade = this.getExpectedGrade();
    const totalWrongs = this.stage1Wrongs + this.stage2Wrongs;

    this.container.innerHTML = `
      <div class="quiz-view-wrapper">
        <!-- 상단 진행 상태 헤더 -->
        <div class="quiz-top-status-bar">
          <div class="status-left">
            <span class="category-tag">${question.category}</span>
            <span class="question-progress-text">문제 <strong>${index + 1}</strong> / ${total}</span>
            <button type="button" class="btn-shuffle-quiz" id="btn-shuffle-questions" title="문제 순서를 무작위로 다시 섞습니다">
              🎲 순서 섞기
            </button>
            <div class="progress-track">
              <div class="progress-fill" style="width: ${((index + 1) / total) * 100}%"></div>
            </div>
          </div>
          <div class="status-right">
            ${state.activeBuff ? `
              <span class="quiz-active-buff-chip" title="${state.activeBuff.effect}">
                ${state.activeBuff.icon} <strong>${state.activeBuff.name}</strong> (${state.activeBuff.remainingUses || 3}문제 남음)
              </span>
            ` : ''}
            <span class="stat-wrong-count">오답 누적: <strong>${totalWrongs}회</strong></span>
            <span class="stat-grade-badge grade-${expGrade.code.toLowerCase()}">예상 등급: <strong>${expGrade.badge}</strong></span>
          </div>
        </div>

        <!-- 2분할 퀴즈 본문 영역 -->
        <div class="quiz-content-split">
          <!-- 좌측(데스크톱) / 상단(모바일): 지문 카드 -->
          <div class="quiz-passage-panel">
            <div class="passage-card">
              <div class="passage-header">
                <span class="passage-scroll-icon">📜</span>
                <h3 class="passage-title">${question.title}</h3>
                <span class="passage-instruction-tag">문장을 터치하여 단서를 찾으세요</span>
              </div>
              <div class="passage-content">
                <!-- 문장 리스트 동적 삽입 -->
              </div>
            </div>
          </div>

          <!-- 우측(데스크톱) / 하단(모바일): 2단계 추론 패널 -->
          <div class="quiz-interaction-panel">
            <!-- 1단계 안내 & 힌트 박스 -->
            <div class="stage-guidance-box">
              <!-- 단계 안내 동적 삽입 -->
            </div>

            <!-- 2단계 단어 선택 영역 -->
            <div class="stage-2-choice-wrapper">
              <div class="choice-panel-header">
                <span class="alchemy-flask-icon">⚗️</span>
                <h4>어휘 원소 선택지 (4택)</h4>
                ${!this.isStage1Cleared ? '<span class="lock-notice">🔒 근거 문장을 먼저 찾으세요</span>' : '<span class="ready-notice">🔓 활성화됨</span>'}
              </div>
              <div class="choice-cards-grid">
                <!-- 4지선다 카드 동적 삽입 -->
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    // 하위 서브 렌더링
    this.renderPassage(question);
    this.renderStageGuidance(question);
    this.renderStage2Cards(question);

    // 문제 순서 섞기 버튼 바인딩
    const btnShuffle = this.container.querySelector('#btn-shuffle-questions');
    if (btnShuffle) {
      btnShuffle.addEventListener('click', () => {
        sound.playCardClick();
        state.shuffleQuizQuestions();
        this.resetQuizState();
        this.render();
      });
    }
  }

  renderEmptyState() {
    this.container.innerHTML = `
      <div class="all-completed-card">
        <div class="trophy-icon">🏆</div>
        <h2>모든 문맥 추론 훈련을 마쳤습니다!</h2>
        <p>해당 학년군의 모든 어휘 원소 카드를 성공적으로 탐구했습니다.</p>
        <div class="all-completed-actions">
          <button class="btn btn-primary" id="btn-review-quiz">🎲 문제 섞어서 다시 복습하기</button>
          <button class="btn btn-secondary" id="btn-goto-cards">도감에서 카드 감상하기</button>
        </div>
      </div>
    `;

    const btnReview = this.container.querySelector('#btn-review-quiz');
    const btnGotoCards = this.container.querySelector('#btn-goto-cards');
    if (btnReview) {
      btnReview.addEventListener('click', () => {
        state.shuffleQuizQuestions(null, true);
        this.resetQuizState();
        this.render();
      });
    }
    if (btnGotoCards) {
      btnGotoCards.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('nav:tab', { detail: 'collection' }));
      });
    }
  }
}
