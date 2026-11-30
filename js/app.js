// 문맥 연금술사 - 메인 애플리케이션 진입점 및 컨트롤러
import { state } from './state.js';
import { sound } from './audio.js';
import { ELEMENT_TYPES, CARD_GRADES, QUIZ_DATA } from './data.js';
import { QuizEngine } from './quiz.js';
import { CollectionView } from './collection.js';
import { WorkshopView } from './workshop.js';
import { TeacherDashboard } from './teacher.js';

class AppController {
  constructor() {
    this.currentView = 'onboarding'; // 'onboarding', 'student', 'teacher'
    this.currentTab = 'quiz'; // 'quiz', 'collection', 'workshop'

    this.initDOMElements();
    this.initComponents();
    this.bindEvents();
    this.checkInitialState();
  }

  initDOMElements() {
    // 뷰 컨테이너
    this.viewOnboarding = document.getElementById('view-onboarding');
    this.viewStudent = document.getElementById('view-student');
    this.viewTeacher = document.getElementById('view-teacher');

    // 탭 컨테이너
    this.tabQuiz = document.getElementById('tab-quiz-content');
    this.tabCollection = document.getElementById('tab-collection-content');
    this.tabWorkshop = document.getElementById('tab-workshop-content');

    // 모달 컨테이너들
    this.modalReward = document.getElementById('modal-reward');
    this.modalSettings = document.getElementById('modal-settings');
    this.modalCardDetail = document.getElementById('modal-card-detail');

    // 상단 헤더 요소들
    this.headerStudentName = document.getElementById('header-student-name');
    this.headerGradeBadge = document.getElementById('header-grade-badge');
    this.headerCardCount = document.getElementById('header-card-count');
    this.headerPotionCount = document.getElementById('header-potion-count');
    this.btnSoundToggle = document.getElementById('btn-sound-toggle');
  }

  initComponents() {
    // 1. 퀴즈 엔진
    this.quizEngine = new QuizEngine(this.tabQuiz, (rewardData) => {
      this.openRewardModal(rewardData);
    });

    // 2. 도감 뷰
    this.collectionView = new CollectionView(this.tabCollection, (card, question) => {
      this.openCardDetailModal(card, question);
    });

    // 3. 공방 뷰
    this.workshopView = new WorkshopView(this.tabWorkshop);

    // 4. 선생님 대시보드
    this.teacherDashboard = new TeacherDashboard(this.viewTeacher, () => {
      this.switchToView('student');
    });
  }

  bindEvents() {
    // 온보딩 학년군 선택 버튼
    const gradeButtons = document.querySelectorAll('.btn-grade-select');
    let selectedGrade = '3-4';
    gradeButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        gradeButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedGrade = btn.getAttribute('data-grade');
      });
    });

    // 온보딩 CTA 시작 버튼
    const btnStart = document.getElementById('btn-start-learning');
    if (btnStart) {
      btnStart.addEventListener('click', () => {
        const nameInput = document.getElementById('input-student-name');
        const name = nameInput ? nameInput.value.trim() : '';
        state.setStudent(name, selectedGrade);
        this.switchToView('student');
        this.switchTab('quiz');
      });
    }

    // 온보딩에서 선생님 모드 직행 버튼
    const btnGoTeacherFromOnboarding = document.getElementById('btn-teacher-mode-direct');
    if (btnGoTeacherFromOnboarding) {
      btnGoTeacherFromOnboarding.addEventListener('click', () => {
        // 기본 학생이 없으면 임시 설정
        if (!state.currentStudent) {
          state.setStudent('체험 학생', '3-4');
        }
        this.switchToView('teacher');
      });
    }

    // 헤더 내 선생님 모드 전환 버튼
    const btnHeaderTeacher = document.getElementById('btn-header-teacher-mode');
    if (btnHeaderTeacher) {
      btnHeaderTeacher.addEventListener('click', () => {
        this.switchToView('teacher');
      });
    }

    // 헤더 내 설정 및 현황 버튼
    const btnHeaderSettings = document.getElementById('btn-header-settings');
    if (btnHeaderSettings) {
      btnHeaderSettings.addEventListener('click', () => {
        this.openSettingsModal();
      });
    }

    // 학생 헤더 탭 버튼들
    document.querySelectorAll('[data-nav-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tabKey = btn.getAttribute('data-nav-tab');
        this.switchTab(tabKey);
      });
    });

    // 커스텀 탭 이동 이벤트 수신
    window.addEventListener('nav:tab', (e) => {
      if (e.detail) this.switchTab(e.detail);
    });

    // 사운드 토글 버튼
    if (this.btnSoundToggle) {
      this.updateSoundButtonUI();
      this.btnSoundToggle.addEventListener('click', () => {
        sound.toggleMute();
        this.updateSoundButtonUI();
      });
    }

    // 상태 변경 시 헤더 업데이트
    state.subscribe((event) => {
      this.updateHeaderUI();
      if (event === 'data:reset') {
        this.closeAllModals();
        this.switchToView('onboarding');
      }
    });
  }

  updateSoundButtonUI() {
    if (!this.btnSoundToggle) return;
    const isMuted = sound.isMuted();
    this.btnSoundToggle.innerHTML = isMuted ? '🔇 음소거됨' : '🔊 소리 켬';
    this.btnSoundToggle.title = isMuted ? '소리 켜기' : '소리 끄기';
  }

  checkInitialState() {
    if (state.currentStudent) {
      this.switchToView('student');
      this.switchTab('quiz');
    } else {
      this.switchToView('onboarding');
    }
    this.updateHeaderUI();
  }

  switchToView(viewName) {
    this.currentView = viewName;
    this.viewOnboarding.classList.toggle('active', viewName === 'onboarding');
    this.viewStudent.classList.toggle('active', viewName === 'student');
    this.viewTeacher.classList.toggle('active', viewName === 'teacher');

    if (viewName === 'student') {
      this.updateHeaderUI();
      if (this.currentTab === 'quiz') this.quizEngine.render();
      if (this.currentTab === 'collection') this.collectionView.render();
      if (this.currentTab === 'workshop') this.workshopView.render();
    } else if (viewName === 'teacher') {
      this.teacherDashboard.render();
    }
  }

  switchTab(tabName) {
    this.currentTab = tabName;
    document.querySelectorAll('[data-nav-tab]').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-nav-tab') === tabName);
    });

    this.tabQuiz.classList.toggle('active', tabName === 'quiz');
    this.tabCollection.classList.toggle('active', tabName === 'collection');
    this.tabWorkshop.classList.toggle('active', tabName === 'workshop');

    if (tabName === 'quiz') this.quizEngine.render();
    if (tabName === 'collection') this.collectionView.render();
    if (tabName === 'workshop') this.workshopView.render();
  }

  updateHeaderUI() {
    if (!state.currentStudent) return;
    if (this.headerStudentName) this.headerStudentName.textContent = state.currentStudent.name;
    if (this.headerGradeBadge) this.headerGradeBadge.textContent = `${state.currentStudent.gradeGroup}학년군`;

    const cardStats = state.getCardStats();
    if (this.headerCardCount) {
      this.headerCardCount.textContent = `${cardStats.total}장 보유`;
    }

    const potionCount = state.craftedPotions ? state.craftedPotions.length : 0;
    if (this.headerPotionCount) {
      this.headerPotionCount.textContent = `${potionCount}개`;
    }
  }

  // ====================== 모달 제어 ======================

  // 정답 보상 및 어휘 학습 모달
  openRewardModal(rewardData) {
    const { question, choice, stage1Wrongs, stage2Wrongs, totalWrongs, earnedGrade, earnedElement } = rewardData;
    const elem = ELEMENT_TYPES[earnedElement] || ELEMENT_TYPES.fire;
    const grade = CARD_GRADES[earnedGrade] || CARD_GRADES.C;

    // 사운드 재생
    sound.playRewardFanfare(earnedGrade);

    const isFirstTry = totalWrongs === 0;

    this.modalReward.innerHTML = `
      <div class="modal-dialog modal-reward-dialog">
        <div class="modal-content reward-modal-box">
          <!-- 축하 헤더 -->
          <div class="reward-header">
            <span class="confetti-icon">🎉</span>
            <h3>${isFirstTry ? '첫 시도에 단번에 추론 성공!' : '문맥 추론 완료!'}</h3>
            <p class="reward-attempt-summary">
              ${isFirstTry 
                ? '오답 없이 완벽한 단서를 찾아 <strong>온전한 S급 카드</strong>를 획득했습니다!' 
                : `1단계 오답 ${stage1Wrongs}회 / 2단계 오답 ${stage2Wrongs}회로 정답을 찾아냈습니다.`}
            </p>
          </div>

          <!-- 획득 카드 시각 연출 -->
          <div class="earned-card-showcase elem-${earnedElement} grade-${earnedGrade.toLowerCase()}">
            <div class="card-glow-aurora" style="background: radial-gradient(circle, ${elem.color} 0%, transparent 70%);"></div>
            <div class="showcase-card-inner">
              <div class="card-meta-top">
                <span class="elem-pill" style="background: ${elem.bg}; color: ${elem.color}">
                  ${elem.icon} ${elem.name} 원소
                </span>
                <span class="grade-pill grade-${earnedGrade.toLowerCase()}">${grade.badge}</span>
              </div>
              <div class="showcase-sigil">
                <span class="large-sigil-icon">${elem.icon}</span>
              </div>
              <h2 class="showcase-word">${choice.word}</h2>
              <span class="grade-subtitle">${grade.subtitle}</span>
            </div>
          </div>

          <!-- 랜덤 원소 정제 안내 태그 -->
          <div class="random-element-infusion-tag" style="background: ${elem.bg}; border-color: ${elem.border}; color: ${elem.color};">
            <span class="dice-icon">🎲</span> 
            <span>마법 융합 결과: 4대 원소 중 <strong>${elem.icon} ${elem.name}의 원소</strong>가 랜덤 배정되었습니다!</span>
          </div>

          <!-- 어휘 학습 카드 -->
          <div class="vocab-learning-box">
            <div class="vocab-def-row">
              <span class="vocab-tag">국어사전 뜻</span>
              <p class="vocab-def-text">${choice.meaning}</p>
            </div>
            <div class="vocab-context-row">
              <span class="vocab-tag">지문 속 쓰임</span>
              <p class="vocab-context-text">"${question.contextSentence || question.sentences[question.blankSentenceIndex]}"</p>
            </div>
            <div class="vocab-daily-row">
              <span class="vocab-tag">일상 대화 예시</span>
              <p class="vocab-daily-text">${question.dailyExample || choice.meaning}</p>
            </div>
          </div>

          <!-- 하단 액션 버튼들 -->
          <div class="modal-reward-actions">
            <button class="btn btn-secondary" id="btn-reward-goto-collection">
              📖 도감에서 확인하기
            </button>
            <button class="btn btn-primary" id="btn-reward-next-question">
              다음 문제 풀기 ➡️
            </button>
          </div>
        </div>
      </div>
    `;

    this.modalReward.classList.add('active');

    const btnGotoCol = this.modalReward.querySelector('#btn-reward-goto-collection');
    const btnNextQ = this.modalReward.querySelector('#btn-reward-next-question');

    if (btnGotoCol) {
      btnGotoCol.addEventListener('click', () => {
        this.modalReward.classList.remove('active');
        this.switchTab('collection');
      });
    }

    if (btnNextQ) {
      btnNextQ.addEventListener('click', () => {
        this.modalReward.classList.remove('active');
        state.nextQuestion();
        this.quizEngine.resetQuizState();
        this.quizEngine.render();
      });
    }
  }

  // 카드 상세 보기 모달
  openCardDetailModal(card, question) {
    const elem = ELEMENT_TYPES[card.element] || ELEMENT_TYPES.fire;
    const grade = CARD_GRADES[card.grade] || CARD_GRADES.C;

    this.modalCardDetail.innerHTML = `
      <div class="modal-dialog modal-card-dialog">
        <div class="modal-content card-detail-box">
          <div class="modal-header">
            <h4>어휘 원소 카드 상세</h4>
            <button class="modal-close-btn" id="btn-close-card-detail">&times;</button>
          </div>

          <div class="modal-body">
            <div class="card-detail-layout">
              <!-- 좌측: 카드 비주얼 -->
              <div class="card-large-visual elem-${card.element} grade-${card.grade.toLowerCase()}">
                <div class="visual-header">
                  <span class="badge-elem" style="background: ${elem.bg}; color: ${elem.color}">
                    ${elem.icon} ${elem.name} 원소
                  </span>
                  <span class="badge-grade grade-${card.grade.toLowerCase()}">${grade.badge}</span>
                </div>
                <div class="visual-center">
                  <span class="visual-sigil">${elem.icon}</span>
                  <h2 class="visual-word">${card.word}</h2>
                </div>
                <div class="visual-footer">
                  <span class="visual-date">획득일: ${card.completedAt || '-'}</span>
                </div>
              </div>

              <!-- 우측: 어휘 및 원소 정보 -->
              <div class="card-detail-info">
                <div class="info-block">
                  <span class="info-label">국어사전 뜻</span>
                  <p class="info-text highlight-meaning">${card.meaning}</p>
                </div>

                <div class="info-block">
                  <span class="info-label">지문 문맥 속 예문</span>
                  <p class="info-text">${question?.contextSentence || card.example}</p>
                </div>

                <div class="info-block">
                  <span class="info-label">일상 활용 예시 문장</span>
                  <p class="info-text">${question?.dailyExample || card.example}</p>
                </div>

                <div class="info-block elem-info-block">
                  <span class="info-label">원소 속성 정보</span>
                  <p class="info-text elem-desc-text">
                    <strong>${elem.icon} ${elem.name} 원소:</strong> ${elem.desc}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" id="btn-close-card-detail-btn">닫기</button>
          </div>
        </div>
      </div>
    `;

    this.modalCardDetail.classList.add('active');

    const closeBtn1 = this.modalCardDetail.querySelector('#btn-close-card-detail');
    const closeBtn2 = this.modalCardDetail.querySelector('#btn-close-card-detail-btn');
    const closeHandler = () => this.modalCardDetail.classList.remove('active');

    if (closeBtn1) closeBtn1.addEventListener('click', closeHandler);
    if (closeBtn2) closeBtn2.addEventListener('click', closeHandler);
    this.modalCardDetail.addEventListener('click', (e) => {
      if (e.target === this.modalCardDetail) closeHandler();
    });
  }

  // 학생 설정 및 누적 현황 모달
  openSettingsModal() {
    const stats = state.getStudentStats();
    if (!stats) return;

    this.modalSettings.innerHTML = `
      <div class="modal-dialog modal-settings-dialog">
        <div class="modal-content">
          <div class="modal-header">
            <div class="settings-title-row">
              <span class="settings-icon">⚙️</span>
              <h3>학습 설정 및 내 현황</h3>
            </div>
            <button class="modal-close-btn" id="btn-close-settings">&times;</button>
          </div>

          <div class="modal-body">
            <!-- 프로필 및 학년군 변경 섹션 -->
            <div class="settings-section">
              <h5 class="settings-subheading">학생 정보 및 학년군 전환</h5>
              <div class="student-info-row">
                <span class="info-tag">학생 이름: <strong>${stats.studentName}</strong></span>
                <div class="grade-switch-pills">
                  <button class="btn-switch-grade ${stats.gradeGroup === '3-4' ? 'active' : ''}" data-switch-grade="3-4">
                    3~4학년군
                  </button>
                  <button class="btn-switch-grade ${stats.gradeGroup === '5-6' ? 'active' : ''}" data-switch-grade="5-6">
                    5~6학년군
                  </button>
                </div>
              </div>
            </div>

            <!-- 내 누적 학습 현황 -->
            <div class="settings-section">
              <h5 class="settings-subheading">내 문맥 추론 학습 통계</h5>
              <div class="stats-overview-grid">
                <div class="stat-tile">
                  <span class="tile-label">문제 진행률</span>
                  <strong>${stats.solvedCount} / ${stats.totalQuestions}문항</strong>
                  <div class="stat-progress-bar">
                    <div class="stat-bar-fill" style="width: ${stats.progressPercent}%"></div>
                  </div>
                </div>

                <div class="stat-tile">
                  <span class="tile-label">첫 시도 정답률 (찍기 예방)</span>
                  <strong class="text-emerald">${stats.firstTryRate}%</strong>
                  <span class="tile-sub">첫 시도 ${stats.firstTryCount}회 성공</span>
                </div>

                <div class="stat-tile">
                  <span class="tile-label">원소 카드 수집</span>
                  <strong>${stats.cardStats.total}장</strong>
                  <span class="tile-sub">S급 ${stats.cardStats.byGrade.S} / A급 ${stats.cardStats.byGrade.A} / 희미 ${stats.cardStats.byGrade.C}</span>
                </div>
              </div>
            </div>

            <!-- 소리 설정 및 초기화 섹션 -->
            <div class="settings-section danger-zone">
              <h5 class="settings-subheading">데이터 관리</h5>
              <div class="danger-actions-row">
                <button class="btn btn-outline btn-sm" id="btn-toggle-sound-modal">
                  ${sound.isMuted() ? '🔇 소리 켜기' : '🔊 소리 끄기'}
                </button>
                <button class="btn btn-danger-outline btn-sm" id="btn-reset-data">
                  ⚠️ 학습 기록 전체 초기화
                </button>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" id="btn-close-settings-btn">확인 및 닫기</button>
          </div>
        </div>
      </div>
    `;

    this.modalSettings.classList.add('active');

    // 학년군 변경 이벤트
    this.modalSettings.querySelectorAll('[data-switch-grade]').forEach(btn => {
      btn.addEventListener('click', () => {
        const targetGrade = btn.getAttribute('data-switch-grade');
        if (targetGrade !== stats.gradeGroup) {
          state.changeGradeGroup(targetGrade);
          this.openSettingsModal(); // 모달 통계 갱신
        }
      });
    });

    // 소리 토글
    const btnSoundModal = this.modalSettings.querySelector('#btn-toggle-sound-modal');
    if (btnSoundModal) {
      btnSoundModal.addEventListener('click', () => {
        sound.toggleMute();
        this.updateSoundButtonUI();
        btnSoundModal.textContent = sound.isMuted() ? '🔇 소리 켜기' : '🔊 소리 끄기';
      });
    }

    // 기록 초기화
    const btnReset = this.modalSettings.querySelector('#btn-reset-data');
    if (btnReset) {
      btnReset.addEventListener('click', () => {
        if (confirm('현재 기기의 모든 풀이 기록과 수집한 단어 카드를 초기화하시겠습니까?')) {
          state.resetAllProgress();
        }
      });
    }

    const closeHandler = () => this.modalSettings.classList.remove('active');
    const closeBtn1 = this.modalSettings.querySelector('#btn-close-settings');
    const closeBtn2 = this.modalSettings.querySelector('#btn-close-settings-btn');
    if (closeBtn1) closeBtn1.addEventListener('click', closeHandler);
    if (closeBtn2) closeBtn2.addEventListener('click', closeHandler);
    this.modalSettings.addEventListener('click', (e) => {
      if (e.target === this.modalSettings) closeHandler();
    });
  }

  closeAllModals() {
    [this.modalReward, this.modalSettings, this.modalCardDetail].forEach(m => {
      if (m) m.classList.remove('active');
    });
    const teacherModal = document.getElementById('teacher-student-modal');
    if (teacherModal) teacherModal.classList.remove('active');
  }
}

// 애플리케이션 DOM 로드 시 인스턴스 시작
document.addEventListener('DOMContentLoaded', () => {
  window.app = new AppController();
});
