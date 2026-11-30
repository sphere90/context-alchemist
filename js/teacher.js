// 문맥 연금술사 - 선생님 모드 (학급 대시보드 & AI 퀴즈 출제 공방) 모듈
import { state } from './state.js';
import { ELEMENT_TYPES, CARD_GRADES } from './data.js';
import { sound } from './audio.js';
import { 
  generateQuestionFromWord, 
  generateQuestionFromText, 
  RECOMMENDED_TEACHER_WORDS 
} from './generator.js';
import {
  getNiklDefinition,
  getNiklDistractors,
  fetchNiklOnlineDefinition
} from './niklDictionary.js';

export class TeacherDashboard {
  constructor(containerElement, onReturnToStudent) {
    this.container = containerElement;
    this.onReturnToStudent = onReturnToStudent;

    // 대시보드 서브 탭: 'dashboard' (학생 현황), 'creator' (퀴즈 출제 공방), 'manage' (출제 문제 관리)
    this.activeTab = 'dashboard';

    // 학생 현황 탭 필터
    this.gradeFilter = 'all'; // 'all', '3-4', '5-6'
    this.searchTerm = '';
    this.sortBy = 'firstTryAsc'; // 'firstTryAsc', 'progressDesc', 'nameAsc'
    this.selectedStudent = null;

    // 퀴즈 출제 공방 상태
    this.creatorMode = 'word'; // 'word' (단어 입력), 'text' (긴 글 입력)
    this.previewQuestion = null; // 현재 생성되어 미리보기/편집 중인 문제
    this.creatorInputs = {
      word: '',
      gradeGroup: '3-4',
      category: '인성·생활',
      text: '',
      textWord: ''
    };

    // 국립국어원 표준국어대사전 연동 및 실시간 사전 뜻 상태
    this.niklApiKey = (typeof localStorage !== 'undefined' ? localStorage.getItem('context_alchemy_nikl_api_key') : '') || '';
    this.dictPreview = null; // { word, definition, source, isFromDb }

    // 문제 관리 탭 필터
    this.manageGradeFilter = 'all';
    this.previewModalQuestion = null;

    state.subscribe((event) => {
      if (
        event === 'attempt:saved' || 
        event === 'grade:changed' || 
        event === 'data:reset' || 
        event === 'questions:updated'
      ) {
        this.render();
      }
    });
  }

  setTab(tabName) {
    this.activeTab = tabName;
    this.render();
  }

  setCreatorMode(mode) {
    this.creatorMode = mode;
    this.render();
  }

  setFilters({ gradeFilter, searchTerm, sortBy }) {
    if (gradeFilter !== undefined) this.gradeFilter = gradeFilter;
    if (searchTerm !== undefined) this.searchTerm = searchTerm;
    if (sortBy !== undefined) this.sortBy = sortBy;
    this.render();
  }

  openStudentDetail(student) {
    this.selectedStudent = student;
    this.renderStudentModal();
  }

  closeStudentModal() {
    this.selectedStudent = null;
    const modal = document.getElementById('teacher-student-modal');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  openQuestionPreviewModal(question) {
    this.previewModalQuestion = question;
    this.renderQuestionPreviewModal();
  }

  closeQuestionPreviewModal() {
    this.previewModalQuestion = null;
    const modal = document.getElementById('teacher-question-preview-modal');
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // =========================================================================
  // 메인 렌더 함수
  // =========================================================================
  render() {
    const totalCustomCount = ((state.customQuestions?.['3-4'] || []).length) + ((state.customQuestions?.['5-6'] || []).length);

    this.container.innerHTML = `
      <div class="teacher-dashboard-wrapper">
        <!-- 상단 헤더 바 -->
        <div class="teacher-top-header">
          <div class="header-brand">
            <span class="teacher-icon-badge">👩‍🏫</span>
            <div>
              <h2>선생님 모드 <span class="sub-title">- 학급 관리 및 문맥 퀴즈 출제</span></h2>
              <p class="header-desc">학생들의 첫 시도 정답률을 모니터링하고, 단어나 글을 입력하여 새로운 문맥 추론 퀴즈를 직접 출제합니다.</p>
            </div>
          </div>
          <button class="btn btn-secondary" id="btn-return-student">
            ⬅️ 학생 학습 화면으로 돌아가기
          </button>
        </div>

        <!-- 서브 탭 내비게이션 바 -->
        <div class="teacher-subtab-bar">
          <button class="teacher-subtab-btn ${this.activeTab === 'dashboard' ? 'active' : ''}" data-teacher-tab="dashboard">
            📊 학급 문해력 현황 및 학생 분석
          </button>
          <button class="teacher-subtab-btn ${this.activeTab === 'creator' ? 'active' : ''}" data-teacher-tab="creator">
            ✨ 퀴즈 출제 공방 (단어·글 자동 생성)
          </button>
          <button class="teacher-subtab-btn ${this.activeTab === 'manage' ? 'active' : ''}" data-teacher-tab="manage">
            📚 출제 문제 관리 (<span class="badge-custom-count">${totalCustomCount}개 직접 출제</span>)
          </button>
        </div>

        <!-- 탭 1: 학생 문해력 현황 대시보드 -->
        ${this.activeTab === 'dashboard' ? this.renderDashboardViewHtml() : ''}

        <!-- 탭 2: 퀴즈 출제 공방 (단어 & 글 기반 자동 생성) -->
        ${this.activeTab === 'creator' ? this.renderCreatorViewHtml() : ''}

        <!-- 탭 3: 출제 문제 관리 -->
        ${this.activeTab === 'manage' ? this.renderManageViewHtml() : ''}
      </div>
    `;

    this.bindEvents();
  }

  // =========================================================================
  // 탭 1. 학생 문해력 현황 대시보드 렌더링
  // =========================================================================
  renderDashboardViewHtml() {
    const allStudents = state.getClassroomRecords();

    // 1. 학년 필터링
    let filtered = allStudents.filter(s => {
      if (this.gradeFilter === 'all') return true;
      return s.gradeGroup === this.gradeFilter;
    });

    // 2. 검색어 필터링
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.trim().toLowerCase();
      filtered = filtered.filter(s => s.name.toLowerCase().includes(term));
    }

    // 3. 정렬
    filtered.sort((a, b) => {
      if (this.sortBy === 'firstTryAsc') {
        return a.firstTryRate - b.firstTryRate; // 낮은 순 (지도 우선)
      } else if (this.sortBy === 'progressDesc') {
        return b.solvedCount - a.solvedCount; // 진행률 높은 순
      } else if (this.sortBy === 'nameAsc') {
        return a.name.localeCompare(b.name);
      }
      return 0;
    });

    // 4. 학급 핵심 지표 계산
    const totalStudents = allStudents.length;
    const totalSolved = allStudents.reduce((acc, s) => acc + s.solvedCount, 0);
    const avgSolved = totalStudents > 0 ? (totalSolved / totalStudents).toFixed(1) : 0;

    const avgFirstTryRate = totalStudents > 0
      ? Math.round(allStudents.reduce((acc, s) => acc + s.firstTryRate, 0) / totalStudents)
      : 0;

    const totalCardsS = allStudents.reduce((acc, s) => acc + (s.cards?.S || 0), 0);
    const totalCardsAll = allStudents.reduce((acc, s) => acc + (s.cards?.S || 0) + (s.cards?.A || 0) + (s.cards?.C || 0), 0);
    const sRate = totalCardsAll > 0 ? Math.round((totalCardsS / totalCardsAll) * 100) : 0;

    return `
      <!-- 학급 핵심 지표 3종 카드 -->
      <div class="kpi-cards-grid">
        <div class="kpi-card">
          <div class="kpi-icon-wrap kpi-blue">👥</div>
          <div class="kpi-content">
            <span class="kpi-label">참여 학생 및 평균 진행 문항</span>
            <div class="kpi-value-row">
              <strong>${totalStudents}명</strong>
              <span class="kpi-sub">평균 ${avgSolved}문항 완료</span>
            </div>
          </div>
        </div>

        <div class="kpi-card highlight-kpi">
          <div class="kpi-icon-wrap kpi-green">🎯</div>
          <div class="kpi-content">
            <span class="kpi-label">학급 평균 첫 시도 정답률 (찍기 방지)</span>
            <div class="kpi-value-row">
              <strong class="text-emerald">${avgFirstTryRate}%</strong>
              <span class="kpi-sub">목표: 75% 이상 유지</span>
            </div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon-wrap kpi-amber">🌟</div>
          <div class="kpi-content">
            <span class="kpi-label">온전한 원소(S급) 획득 비율</span>
            <div class="kpi-value-row">
              <strong class="text-amber">${sRate}%</strong>
              <span class="kpi-sub">총 ${totalCardsS}장 수집</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 필터 및 정렬 컨트롤 바 -->
      <div class="teacher-control-bar">
        <div class="control-left-filters">
          <div class="filter-group">
            <label>학년군:</label>
            <select id="teacher-grade-select" class="form-select">
              <option value="all" ${this.gradeFilter === 'all' ? 'selected' : ''}>전체 학년군</option>
              <option value="3-4" ${this.gradeFilter === '3-4' ? 'selected' : ''}>3~4학년군</option>
              <option value="5-6" ${this.gradeFilter === '5-6' ? 'selected' : ''}>5~6학년군</option>
            </select>
          </div>

          <div class="filter-group search-group">
            <span class="search-icon">🔍</span>
            <input type="text" id="teacher-search-input" class="form-input" 
                   placeholder="학생 이름 검색..." value="${this.searchTerm}">
          </div>
        </div>

        <div class="control-right-sort">
          <label>정렬:</label>
          <select id="teacher-sort-select" class="form-select">
            <option value="firstTryAsc" ${this.sortBy === 'firstTryAsc' ? 'selected' : ''}>⚠️ 첫 시도 정답률 낮은순 (지도 우선)</option>
            <option value="progressDesc" ${this.sortBy === 'progressDesc' ? 'selected' : ''}>📈 진행 문항 많은순</option>
            <option value="nameAsc" ${this.sortBy === 'nameAsc' ? 'selected' : ''}>가나다 이름순</option>
          </select>
        </div>
      </div>

      <!-- 학생별 현황 테이블 -->
      <div class="teacher-table-card">
        <div class="table-responsive">
          <table class="teacher-data-table">
            <thead>
              <tr>
                <th>학생 이름</th>
                <th>학년군</th>
                <th>풀이 완료</th>
                <th>첫 시도 정답률</th>
                <th>학습 상태</th>
                <th>카드 등급 분포 (S / A / C)</th>
                <th>관리</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr>
                  <td colspan="7" class="empty-table-cell">
                    조회된 학생 정보가 없습니다.
                  </td>
                </tr>
              ` : filtered.map(student => {
                const maxQuestions = state.getQuestions(student.gradeGroup).length || 5;
                const progressPct = Math.round((student.solvedCount / maxQuestions) * 100);

                return `
                  <tr class="${student.isCurrentUser ? 'current-user-row' : ''}">
                    <td class="student-name-cell">
                      <strong>${student.name}</strong>
                      ${student.isCurrentUser ? '<span class="self-tag">현재 기기</span>' : ''}
                    </td>
                    <td>
                      <span class="badge-grade">${student.gradeGroup}학년군</span>
                    </td>
                    <td>
                      <span class="solved-count-text">${student.solvedCount} / ${maxQuestions}</span>
                      <div class="mini-progress-bar">
                        <div class="mini-progress-fill" style="width: ${progressPct}%"></div>
                      </div>
                    </td>
                    <td>
                      <div class="rate-cell-wrap">
                        <strong class="rate-number">${student.firstTryRate}%</strong>
                        <div class="rate-bar-track">
                          <div class="rate-bar-fill ${student.firstTryRate < 50 ? 'rate-low' : student.firstTryRate >= 80 ? 'rate-high' : 'rate-mid'}"
                               style="width: ${student.firstTryRate}%"></div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span class="status-pill ${student.statusClass}">
                        ${student.statusBadge}
                      </span>
                    </td>
                    <td>
                      <div class="card-dist-pills">
                        <span class="card-dist s" title="S급">${student.cards?.S || 0}</span>
                        <span class="card-dist a" title="A급">${student.cards?.A || 0}</span>
                        <span class="card-dist c" title="희미한 원소">${student.cards?.C || 0}</span>
                      </div>
                    </td>
                    <td>
                      <button class="btn btn-sm btn-outline btn-detail-student" data-student-id="${student.id}">
                        상세 분석 🔍
                      </button>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 탭 2. 퀴즈 출제 공방 (단어 & 긴 글 입력 기반 자동 생성)
  // =========================================================================
  renderCreatorViewHtml() {
    const recommendedWords = RECOMMENDED_TEACHER_WORDS[this.creatorInputs.gradeGroup] || RECOMMENDED_TEACHER_WORDS['3-4'];

    return `
      <div class="quiz-creator-container">
        <!-- 상단 가이드 배너 -->
        <div class="creator-intro-banner">
          <div class="intro-left">
            <span class="creator-magic-icon">🔮</span>
            <div>
              <h3>선생님 전용 문맥 퀴즈 출제 공방</h3>
              <p>어휘(단어) 하나만 적거나 교과서 지문 글을 복사해 붙여넣으면, <strong>근거 문장·빈칸·4지선다 보기</strong>가 담긴 고품질 퀴즈가 자동으로 완성됩니다.</p>
            </div>
          </div>
          <!-- 모드 전환 버튼 -->
          <div class="creator-mode-switch-group">
            <button class="mode-switch-btn ${this.creatorMode === 'word' ? 'active' : ''}" data-creator-mode="word">
              🔤 단어 입력으로 출제
            </button>
            <button class="mode-switch-btn ${this.creatorMode === 'text' ? 'active' : ''}" data-creator-mode="text">
              📜 긴 글(지문) 입력으로 출제
            </button>
          </div>
        </div>

        <div class="creator-workspace-split">
          <!-- 좌측: 입력 폼 패널 -->
          <div class="creator-form-panel">
            <div class="card creator-form-card">
              <h4 class="form-section-title">
                ${this.creatorMode === 'word' ? '1. 단어 및 설정 입력' : '1. 지문 글 및 핵심 단어 입력'}
              </h4>

              <!-- 공통: 학년군 및 카테고리 선택 -->
              <div class="form-row-grid">
                <div class="form-field">
                  <label class="form-label">대상 학년군:</label>
                  <select id="creator-grade-select" class="form-select">
                    <option value="3-4" ${this.creatorInputs.gradeGroup === '3-4' ? 'selected' : ''}>🌱 3~4학년군 (기초 문맥·생활 어휘)</option>
                    <option value="5-6" ${this.creatorInputs.gradeGroup === '5-6' ? 'selected' : ''}>🌳 5~6학년군 (비판적 독해·개념 어휘)</option>
                  </select>
                </div>

                <div class="form-field">
                  <label class="form-label">문맥 카테고리:</label>
                  <select id="creator-category-select" class="form-select">
                    <option value="인성·생활" ${this.creatorInputs.category === '인성·생활' ? 'selected' : ''}>인성·생활</option>
                    <option value="과학·탐구" ${this.creatorInputs.category === '과학·탐구' ? 'selected' : ''}>과학·탐구</option>
                    <option value="사회·문화" ${this.creatorInputs.category === '사회·문화' ? 'selected' : ''}>사회·문화</option>
                    <option value="문학·예술" ${this.creatorInputs.category === '문학·예술' ? 'selected' : ''}>문학·예술</option>
                    <option value="환경·자연" ${this.creatorInputs.category === '환경·자연' ? 'selected' : ''}>환경·자연</option>
                  </select>
                </div>
              </div>

              ${this.creatorMode === 'word' ? `
                <!-- 모드 1: 단어 입력 모드 -->
                <div class="form-field word-input-field">
                  <div class="field-title-flex">
                    <label class="form-label" for="creator-word-input">추론 대상 어휘(단어):</label>
                    <button type="button" class="btn-nikl-api-link" id="btn-open-nikl-modal" title="국립국어원 표준국어대사전 Open API 연동 설정">
                      🔑 국어사전 API 설정 ${this.niklApiKey ? '<span class="status-dot online" title="Open API 실시간 연동 중"></span>' : '<span class="status-dot local" title="내장 표준국어대사전 250+ DB 사용 중"></span>'}
                    </button>
                  </div>
                  <div class="input-with-button">
                    <input type="text" id="creator-word-input" class="form-input large-input" 
                           placeholder="예: 협동, 배려, 성실, 호기심, 자립 등" 
                           value="${this.creatorInputs.word}">
                    <button type="button" class="btn btn-secondary btn-search-nikl" id="btn-search-nikl-dict" title="국립국어원 표준국어대사전에서 공식 뜻을 조회합니다">
                      📖 사전 검색
                    </button>
                  </div>
                  <span class="field-help">초등·중등 필수 교육과정 250+ 어휘의 국립국어원 표준 정의가 내장되어 있으며, 새 단어도 표준 국어사전 편찬 양식으로 뜻이 생성됩니다.</span>

                  <!-- 국립국어원 사전 실시간 뜻 미리보기 및 직접 수정 박스 -->
                  <div class="nikl-def-box ${this.dictPreview ? 'active' : ''}" id="nikl-def-box" style="${this.dictPreview ? '' : 'display: none;'}">
                    <div class="nikl-def-badge-row">
                      <span class="nikl-badge-pill">📖 ${this.dictPreview?.source || '국립국어원 표준국어대사전'}</span>
                      <strong class="nikl-preview-word">${this.dictPreview?.word || ''}</strong>
                    </div>
                    <textarea id="nikl-preview-meaning-input" class="form-textarea nikl-preview-def" rows="2" placeholder="국립국어원 공식 사전 뜻">${this.dictPreview?.definition || ''}</textarea>
                    <div class="nikl-def-subtext">💡 위 국어사전 뜻이 문제의 정답 해설로 자동 적용되며, 선생님께서 직접 문구를 다듬으실 수도 있습니다.</div>
                  </div>
                </div>

                <!-- 1클릭 추천 단어 칩 목록 -->
                <div class="recommended-chips-section">
                  <span class="chips-label">💡 원클릭 추천 단어 (클릭 시 즉시 생성):</span>
                  <div class="recommended-chips-list">
                    ${recommendedWords.map(item => `
                      <button type="button" class="word-chip-btn" data-chip-word="${item.word}" data-chip-cat="${item.category}">
                        <span class="chip-icon">${item.icon}</span>
                        <strong class="chip-word">${item.word}</strong>
                      </button>
                    `).join('')}
                  </div>
                </div>

                <button class="btn btn-cta btn-lg btn-trigger-generate" id="btn-generate-from-word">
                  🔮 AI 문맥 퀴즈 자동 생성하기
                </button>
              ` : `
                <!-- 모드 2: 긴 글 입력 모드 -->
                <div class="form-field">
                  <label class="form-label">지문 글 본문 입력 (교과서·동화·기사):</label>
                  <textarea id="creator-text-input" class="form-textarea" rows="6" 
                            placeholder="학생들에게 읽히고 싶은 글을 입력하거나 붙여넣으세요. (최소 2문장 이상)&#10;&#10;예시:&#10;우리 모둠은 학예회 연극 준비를 위해 매일 방과 후에 모였습니다. 처음에는 서로 자기 역할만 돋보이려고 다투기도 했지만, 양보하고 호흡을 맞추며 멋진 무대를 완성했습니다. 친구들이 한마음으로 힘을 모아 도운 덕분에 연극은 큰 박수를 받았습니다. 우리 반의 협동하는 태도가 빛난 순간이었습니다.">${this.creatorInputs.text}</textarea>
                </div>

                <div class="form-field">
                  <div class="field-title-flex">
                    <label class="form-label" for="creator-text-word-input">지문 속 빈칸으로 만들 핵심 어휘:</label>
                    <button type="button" class="btn-nikl-api-link" id="btn-open-nikl-modal-text" title="국립국어원 표준국어대사전 Open API 연동 설정">
                      🔑 국어사전 API 설정
                    </button>
                  </div>
                  <div class="input-with-button">
                    <input type="text" id="creator-text-word-input" class="form-input" 
                           placeholder="위 지문 속에 등장하는 핵심 낱말 입력 (예: 협동)" 
                           value="${this.creatorInputs.textWord}">
                    <button type="button" class="btn btn-secondary btn-search-nikl" id="btn-search-text-nikl-dict" title="국립국어원 표준국어대사전에서 공식 뜻을 조회합니다">
                      📖 사전 검색
                    </button>
                  </div>
                  <span class="field-help">입력한 단어가 지문 속에서 [ 빈칸 ]으로 자동 치환되며 국립국어원 공식 뜻이 적용됩니다.</span>

                  <!-- 국립국어원 사전 실시간 뜻 미리보기 박스 (텍스트 모드) -->
                  <div class="nikl-def-box ${this.dictPreview && this.dictPreview.word === this.creatorInputs.textWord ? 'active' : ''}" id="nikl-text-def-box" style="${this.dictPreview && this.dictPreview.word === this.creatorInputs.textWord ? '' : 'display: none;'}">
                    <div class="nikl-def-badge-row">
                      <span class="nikl-badge-pill">📖 ${this.dictPreview?.source || '국립국어원 표준국어대사전'}</span>
                      <strong class="nikl-preview-word">${this.dictPreview?.word || ''}</strong>
                    </div>
                    <textarea id="nikl-text-preview-meaning-input" class="form-textarea nikl-preview-def" rows="2" placeholder="국립국어원 공식 사전 뜻">${this.dictPreview?.definition || ''}</textarea>
                  </div>
                </div>

                <button class="btn btn-cta btn-lg btn-trigger-generate" id="btn-generate-from-text">
                  🔮 입력한 글로 문맥 퀴즈 변환하기
                </button>
              `}
            </div>
          </div>

          <!-- 우측: 실시간 시각적 문제 미리보기 및 편집기 -->
          <div class="creator-preview-panel">
            ${this.previewQuestion ? this.renderPreviewQuestionHtml() : `
              <div class="empty-preview-placeholder">
                <span class="empty-sparkle">📜</span>
                <h4>출제할 퀴즈가 아직 생성되지 않았습니다</h4>
                <p>좌측에서 단어를 적거나 글을 입력한 후 <strong>'자동 생성하기'</strong> 버튼을 눌러보세요.<br>
                지문 문맥, 근거 문장 하이라이트, 4지선다 선택지가 이곳에 실시간으로 펼쳐집니다.</p>
              </div>
            `}
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 생성된 퀴즈 실시간 대화형 편집기 카드 (선생님 직접 수정 지원)
  // =========================================================================
  renderPreviewQuestionHtml() {
    const q = this.previewQuestion;

    return `
      <div class="generated-preview-card">
        <!-- 상단 헤더 및 안내 -->
        <div class="preview-card-header">
          <div class="preview-header-meta">
            <span class="badge-custom-tag">✨ 교사 출제 퀴즈 편집기</span>
            <span class="badge-grade">${q.gradeGroup}학년군</span>
            <span class="category-tag">${q.category}</span>
            <span class="badge-elem-random">🎲 원소 속성: 학생 풀이 시 무작위 부여</span>
          </div>
          <div class="preview-editor-notice">
            <span>💡 <strong>직접 수정 기능:</strong> 자동 생성된 제목, 핵심 어휘, 지문 문장, 1단계 근거, 4지선다 보기 및 사전 뜻을 원하는 대로 자유롭게 수정하실 수 있습니다.</span>
          </div>
        </div>

        <!-- 1. 기본 메타정보 직접 수정 (제목, 대상 어휘, 카테고리, 학년군) -->
        <div class="preview-meta-edit-grid">
          <div class="form-field field-grow-2">
            <label class="form-label" for="edit-preview-title">📝 문제 제목:</label>
            <input type="text" id="edit-preview-title" class="form-input" value="${q.title}" placeholder="문제 제목">
          </div>
          <div class="form-field">
            <label class="form-label" for="edit-preview-target-word">🎯 추론 대상 어휘(정답):</label>
            <input type="text" id="edit-preview-target-word" class="form-input highlight-target-word" value="${q.targetWord}" placeholder="핵심 단어">
          </div>
          <div class="form-field">
            <label class="form-label" for="edit-preview-category">📂 카테고리:</label>
            <select id="edit-preview-category" class="form-select">
              <option value="인성·생활" ${q.category === '인성·생활' ? 'selected' : ''}>인성·생활</option>
              <option value="과학·탐구" ${q.category === '과학·탐구' ? 'selected' : ''}>과학·탐구</option>
              <option value="사회·문화" ${q.category === '사회·문화' ? 'selected' : ''}>사회·문화</option>
              <option value="문학·예술" ${q.category === '문학·예술' ? 'selected' : ''}>문학·예술</option>
              <option value="환경·자연" ${q.category === '환경·자연' ? 'selected' : ''}>환경·자연</option>
            </select>
          </div>
          <div class="form-field">
            <label class="form-label" for="edit-preview-grade">🌱 대상 학년군:</label>
            <select id="edit-preview-grade" class="form-select">
              <option value="3-4" ${q.gradeGroup === '3-4' ? 'selected' : ''}>3~4학년군</option>
              <option value="5-6" ${q.gradeGroup === '5-6' ? 'selected' : ''}>5~6학년군</option>
            </select>
          </div>
        </div>

        <!-- 2. 지문 문장 직접 수정 & 근거 문장 / 빈칸 지정 -->
        <div class="preview-passage-card">
          <div class="preview-section-header">
            <div>
              <h4 class="section-title">📜 지문 문장 직접 수정 & 1단계 근거 지정</h4>
              <span class="preview-help-text">각 문장의 글을 직접 타이핑하여 고칠 수 있습니다. <strong>[근거로 지정]</strong> 버튼을 누르면 1단계 정답 단서가 됩니다.</span>
            </div>
            <button type="button" class="btn btn-xs btn-outline" id="btn-add-preview-sentence">
              ➕ 문장 추가
            </button>
          </div>

          <div class="preview-sentences-list">
            ${q.sentences.map((sent, idx) => {
              const isEvidence = idx === q.evidenceSentenceIndex;
              const isBlank = idx === q.blankSentenceIndex;

              return `
                <div class="preview-sentence-edit-card ${isEvidence ? 'is-evidence' : ''} ${isBlank ? 'is-blank' : ''}" data-sentence-card-idx="${idx}">
                  <div class="sent-card-top">
                    <div class="sent-top-left">
                      <span class="p-sentence-num">${idx + 1}</span>
                      <span class="sent-num-label">${idx + 1}번째 문장</span>
                      ${isEvidence ? '<span class="badge-evidence-pill">✓ 1단계 정답 근거</span>' : ''}
                      ${isBlank ? '<span class="badge-blank-pill">? 빈칸 [ ] 문장</span>' : ''}
                    </div>
                    <div class="sent-actions-group">
                      <button type="button" class="btn-sent-role btn-set-evidence ${isEvidence ? 'active' : ''}" 
                              data-action="set-evidence" data-idx="${idx}" title="이 문장을 1단계 단서 근거로 지정">
                        ${isEvidence ? '✓ 근거 지정됨' : '근거로 지정'}
                      </button>
                      <button type="button" class="btn-sent-role btn-set-blank ${isBlank ? 'active' : ''}" 
                              data-action="set-blank" data-idx="${idx}" title="이 문장을 빈칸 문장으로 지정">
                        ${isBlank ? '? 빈칸 지정됨' : '빈칸으로 지정'}
                      </button>
                      ${q.sentences.length > 2 ? `
                        <button type="button" class="btn-sent-delete" data-action="delete-sentence" data-idx="${idx}" title="문장 삭제">
                          🗑️
                        </button>
                      ` : ''}
                    </div>
                  </div>
                  <textarea class="sentence-edit-textarea" data-sentence-idx="${idx}" rows="2" placeholder="문장 내용을 직접 입력하세요.">${sent}</textarea>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- 3. 1단계 문맥 힌트 직접 수정 -->
        <div class="preview-hint-box">
          <label class="form-label" for="edit-preview-hint">💡 1단계 문맥 단서 힌트 (학생이 1단계에서 힌트 요청 시 표시):</label>
          <input type="text" id="edit-preview-hint" class="form-input" value="${q.hintStage1}" placeholder="1단계 문맥 힌트 문구">
        </div>

        <!-- 4. 2단계 4지선다 선택지 & 사전 뜻 직접 수정 -->
        <div class="preview-choices-section">
          <div class="choices-section-header">
            <div>
              <h4 class="section-title">🎯 2단계 4지선다 보기 및 사전 뜻 직접 수정</h4>
              <span class="preview-help-text">단어와 뜻을 원하는 대로 고치고, 라디오 버튼으로 <strong>정답</strong>을 지정하세요.</span>
            </div>
          </div>

          <div class="preview-choices-grid">
            ${q.choices.map((c, idx) => `
              <div class="preview-choice-card ${c.isCorrect ? 'is-correct-choice' : ''}" data-choice-card-idx="${idx}">
                <div class="p-choice-top">
                  <span class="p-choice-marker">${idx + 1}번 보기</span>
                  <label class="choice-radio-wrap">
                    <input type="radio" name="choice-correct-radio" value="${idx}" ${c.isCorrect ? 'checked' : ''} class="choice-correct-radio">
                    <span class="choice-role-tag ${c.isCorrect ? 'tag-correct' : 'tag-wrong'}">
                      ${c.isCorrect ? '🎯 정답 단어' : '오답 보기'}
                    </span>
                  </label>
                </div>
                <div class="p-choice-field-group">
                  <div class="field-mini">
                    <label class="mini-label">보기 단어:</label>
                    <input type="text" class="form-input choice-input-word" data-choice-idx="${idx}" value="${c.word}" placeholder="단어 입력">
                  </div>
                  <div class="field-mini">
                    <div class="mini-label-with-action">
                      <label class="mini-label">사전 뜻 풀이:</label>
                      <button type="button" class="btn-lookup-choice-dict" data-choice-idx="${idx}" title="국립국어원 표준국어대사전에서 이 단어의 공식 뜻을 조회하여 입력합니다">
                        📖 사전 뜻 조회
                      </button>
                    </div>
                    <textarea class="form-textarea choice-input-meaning" data-choice-idx="${idx}" rows="2" placeholder="단어의 뜻 또는 해설">${c.meaning}</textarea>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- 5. 지문 속 예문 및 일상 활용 예문 -->
        <div class="preview-examples-section">
          <div class="form-row-grid">
            <div class="form-field">
              <label class="form-label" for="edit-preview-context">📖 지문 속 활용 예문 (정답 보상 시 학생에게 표시)</label>
              <input type="text" id="edit-preview-context" class="form-input" value="${q.contextSentence || ''}" placeholder="지문 속 활용 예문">
            </div>
            <div class="form-field">
              <label class="form-label" for="edit-preview-daily">🌱 일상 실생활 활용 예문</label>
              <input type="text" id="edit-preview-daily" class="form-input" value="${q.dailyExample || ''}" placeholder="일상 실생활 활용 예문">
            </div>
          </div>
        </div>

        <!-- 6. 하단 액션 버튼 -->
        <div class="preview-actions-bar">
          <button class="btn btn-secondary" id="btn-cancel-preview">
            ❌ 출제 취소
          </button>
          <button class="btn btn-outline" id="btn-regenerate-preview">
            🎲 다른 지문으로 다시 생성
          </button>
          <button class="btn btn-cta btn-lg" id="btn-save-custom-quiz">
            💾 학급 퀴즈로 출제하기 (수정 내용 저장 완료)
          </button>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 탭 3. 출제 문제 목록 관리 렌더링
  // =========================================================================
  renderManageViewHtml() {
    const questions34 = state.getQuestions('3-4');
    const questions56 = state.getQuestions('5-6');
    const custom34 = state.customQuestions?.['3-4'] || [];
    const custom56 = state.customQuestions?.['5-6'] || [];

    const currentQuestions = (this.manageGradeFilter === 'all') 
      ? [...questions34, ...questions56]
      : state.getQuestions(this.manageGradeFilter);

    const totalCount = currentQuestions.length;
    const customCount = (this.manageGradeFilter === 'all')
      ? custom34.length + custom56.length
      : (state.customQuestions?.[this.manageGradeFilter] || []).length;
    const defaultCount = totalCount - customCount;

    return `
      <div class="question-manage-container">
        <!-- 상단 헤더 및 통계 -->
        <div class="manage-header-row">
          <div>
            <h3>출제된 문제 목록 관리</h3>
            <span class="manage-sub">기본 제공 문항과 선생님께서 직접 출제하신 문제를 한눈에 확인하고 미리보거나 삭제할 수 있습니다.</span>
          </div>

          <div class="manage-summary-stats">
            <span class="stat-tag tag-total">전체: <strong>${totalCount}문항</strong></span>
            <span class="stat-tag tag-default">기본: <strong>${defaultCount}문항</strong></span>
            <span class="stat-tag tag-custom">교사 출제: <strong>${customCount}문항</strong></span>
            <button class="btn btn-primary btn-sm" id="btn-go-create-new">
              ➕ 새 문제 출제하기
            </button>
          </div>
        </div>

        <!-- 학년 필터 바 -->
        <div class="manage-filter-bar">
          <div class="grade-filter-pills">
            <button class="pill-btn ${this.manageGradeFilter === 'all' ? 'active' : ''}" data-manage-filter="all">전체 학년군</button>
            <button class="pill-btn ${this.manageGradeFilter === '3-4' ? 'active' : ''}" data-manage-filter="3-4">3~4학년군 (${questions34.length}문항)</button>
            <button class="pill-btn ${this.manageGradeFilter === '5-6' ? 'active' : ''}" data-manage-filter="5-6">5~6학년군 (${questions56.length}문항)</button>
          </div>
        </div>

        <!-- 문제 목록 테이블 (원소 속성은 랜덤 배정되므로 제외) -->
        <div class="manage-table-card">
          <div class="table-responsive">
            <table class="manage-data-table">
              <thead>
                <tr>
                  <th>번호</th>
                  <th>구분</th>
                  <th>문제 제목</th>
                  <th>추론 대상 어휘</th>
                  <th>카테고리</th>
                  <th>학년군</th>
                  <th>관리</th>
                </tr>
              </thead>
              <tbody>
                ${currentQuestions.map((q, idx) => {
                  const isCustom = !!q.isCustom;

                  return `
                    <tr class="${isCustom ? 'custom-question-row' : ''}">
                      <td>${idx + 1}</td>
                      <td>
                        ${isCustom 
                          ? '<span class="badge-type-custom">🌟 선생님 출제</span>' 
                          : '<span class="badge-type-default">기본 제공</span>'}
                      </td>
                      <td class="q-title-cell">
                        <strong>${q.title}</strong>
                      </td>
                      <td>
                        <span class="target-word-pill">${q.targetWord}</span>
                      </td>
                      <td>
                        <span class="category-tag">${q.category}</span>
                      </td>
                      <td>
                        <span class="badge-grade">${q.gradeGroup || '3-4'}학년군</span>
                      </td>
                      <td>
                        <div class="table-action-group">
                          <button class="btn btn-xs btn-outline btn-preview-question" data-preview-qid="${q.id}">
                            미리보기 🔍
                          </button>
                          ${isCustom ? `
                            <button class="btn btn-xs btn-danger-outline btn-delete-custom-question" 
                                    data-delete-qid="${q.id}" data-delete-grade="${q.gradeGroup || '3-4'}">
                              삭제 🗑️
                            </button>
                          ` : ''}
                        </div>
                      </td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // 문제 전체 미리보기 팝업 모달
  // =========================================================================
  renderQuestionPreviewModal() {
    let modal = document.getElementById('teacher-question-preview-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'teacher-question-preview-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    if (!this.previewModalQuestion) {
      modal.classList.remove('active');
      return;
    }

    const q = this.previewModalQuestion;

    modal.innerHTML = `
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <div>
              <h3>문제 전체 상세 미리보기</h3>
              <span class="badge-grade">${q.gradeGroup || '3-4'}학년군</span>
              <span class="category-tag">${q.category}</span>
              ${q.isCustom ? '<span class="badge-type-custom">🌟 선생님 출제</span>' : ''}
            </div>
            <button class="modal-close-btn" id="btn-close-q-preview-modal">&times;</button>
          </div>

          <div class="modal-body">
            <h3 class="modal-preview-title">${q.title} (어휘: <strong>${q.targetWord}</strong>)</h3>

            <div class="modal-preview-passage">
              ${q.sentences.map((sent, idx) => `
                <p class="modal-preview-sent ${idx === q.evidenceSentenceIndex ? 'is-evidence' : ''} ${idx === q.blankSentenceIndex ? 'is-blank' : ''}">
                  <span class="num">${idx + 1}</span>
                  <span>${sent}</span>
                  ${idx === q.evidenceSentenceIndex ? '<strong class="tag">✓ 1단계 근거 문장</strong>' : ''}
                </p>
              `).join('')}
            </div>

            <div class="modal-preview-hint">
              <strong>💡 1단계 문맥 힌트:</strong>
              <p>${q.hintStage1}</p>
            </div>

            <div class="modal-preview-choices-grid">
              ${q.choices.map((c, i) => `
                <div class="modal-preview-choice ${c.isCorrect ? 'correct' : ''}">
                  <strong>${i + 1}. ${c.word} ${c.isCorrect ? '(정답)' : ''}</strong>
                  <p>${c.meaning}</p>
                </div>
              `).join('')}
            </div>

            <div class="modal-preview-examples">
              <p><strong>📖 지문 속 예문:</strong> ${q.contextSentence || '-'}</p>
              <p><strong>🌱 일상 활용 예문:</strong> ${q.dailyExample || '-'}</p>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" id="btn-close-q-preview-modal-bottom">닫기</button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const btnClose1 = modal.querySelector('#btn-close-q-preview-modal');
    const btnClose2 = modal.querySelector('#btn-close-q-preview-modal-bottom');
    if (btnClose1) btnClose1.addEventListener('click', () => this.closeQuestionPreviewModal());
    if (btnClose2) btnClose2.addEventListener('click', () => this.closeQuestionPreviewModal());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeQuestionPreviewModal();
    });
  }

  // =========================================================================
  // 학생 상세 분석 모달
  // =========================================================================
  renderStudentModal() {
    let modal = document.getElementById('teacher-student-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'teacher-student-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    if (!this.selectedStudent) {
      modal.classList.remove('active');
      return;
    }

    const s = this.selectedStudent;
    const logs = s.logs || [];

    modal.innerHTML = `
      <div class="modal-dialog modal-lg">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-student-title">
              <span class="user-avatar-icon">🧑‍🎓</span>
              <div>
                <h3>${s.name} 학생의 문맥 추론 상세 기록</h3>
                <span class="badge-grade">${s.gradeGroup}학년군</span>
                <span class="status-pill ${s.statusClass}">${s.statusBadge}</span>
              </div>
            </div>
            <button class="modal-close-btn" id="btn-close-teacher-modal">&times;</button>
          </div>

          <div class="modal-body">
            <div class="student-modal-summary-grid">
              <div class="modal-stat-box">
                <span class="stat-lbl">푼 문항 수</span>
                <strong>${s.solvedCount}개</strong>
              </div>
              <div class="modal-stat-box">
                <span class="stat-lbl">첫 시도 정답률</span>
                <strong class="text-emerald">${s.firstTryRate}%</strong>
              </div>
              <div class="modal-stat-box">
                <span class="stat-lbl">보유 원소 카드</span>
                <strong>S: ${s.cards?.S || 0} / A: ${s.cards?.A || 0} / C: ${s.cards?.C || 0}</strong>
              </div>
            </div>

            <div class="table-responsive modal-detail-table-wrap">
              <table class="detail-log-table">
                <thead>
                  <tr>
                    <th>문제 어휘</th>
                    <th>1단계(근거 문장) 오답</th>
                    <th>2단계(어휘 선택) 오답</th>
                    <th>첫 시도 여부</th>
                    <th>획득 등급 및 원소</th>
                    <th>완료 시간</th>
                  </tr>
                </thead>
                <tbody>
                  ${logs.length === 0 ? `
                    <tr><td colspan="6" class="empty-table-cell">아직 완료한 문항 로그가 없습니다.</td></tr>
                  ` : logs.map(l => {
                    const elem = ELEMENT_TYPES[l.earnedElement] || ELEMENT_TYPES.fire;

                    return `
                      <tr>
                        <td><strong>${l.word}</strong></td>
                        <td>
                          <span class="wrong-count-badge ${l.stage1Wrongs > 0 ? 'has-wrongs' : 'zero-wrongs'}">
                            ${l.stage1Wrongs}회
                          </span>
                        </td>
                        <td>
                          <span class="wrong-count-badge ${l.stage2Wrongs > 0 ? 'has-wrongs' : 'zero-wrongs'}">
                            ${l.stage2Wrongs}회
                          </span>
                        </td>
                        <td>
                          ${l.isFirstTrySuccess 
                            ? '<span class="success-tag">🎯 첫 시도 성공</span>' 
                            : '<span class="retry-tag">재시도 통과</span>'}
                        </td>
                        <td>
                          <span class="earned-card-chip grade-${l.earnedGrade.toLowerCase()}" style="border-color: ${elem.border}">
                            ${elem.icon} ${l.earnedGrade}급 (${elem.name})
                          </span>
                        </td>
                        <td class="time-col">${l.completedAt || '-'}</td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>

            <div class="teacher-guide-box">
              <span class="guide-icon">💡</span>
              <div class="guide-text">
                <strong>교사 지도 제언:</strong>
                ${s.firstTryRate >= 80 
                  ? '문맥을 차분하게 살피고 근거 문장을 정확히 찾아내는 자기주도 추론 능력이 매우 뛰어납니다.' 
                  : s.firstTryRate >= 50 
                  ? '대체로 양호하나, 1단계 근거 문장 선택 시 조금 더 문맥 전후 관계를 따져보도록 격려해 주세요.' 
                  : '찍기 습관이 관찰됩니다. 문제를 풀기 전 문장을 소리 내어 읽어보고, 4초 쿨타임 동안 생각하는 습관을 집중 지도해 주세요.'}
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn btn-secondary" id="btn-close-teacher-modal-bottom">닫기</button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const btnClose1 = modal.querySelector('#btn-close-teacher-modal');
    const btnClose2 = modal.querySelector('#btn-close-teacher-modal-bottom');
    if (btnClose1) btnClose1.addEventListener('click', () => this.closeStudentModal());
    if (btnClose2) btnClose2.addEventListener('click', () => this.closeStudentModal());
    modal.addEventListener('click', (e) => {
      if (e.target === modal) this.closeStudentModal();
    });
  }

  // =========================================================================
  // 국립국어원 표준국어대사전 Open API 연동 설정 팝업 모달
  // =========================================================================
  renderNiklApiKeyModal() {
    let modal = document.getElementById('teacher-nikl-api-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'teacher-nikl-api-modal';
      modal.className = 'modal-backdrop';
      document.body.appendChild(modal);
    }

    const currentKey = this.niklApiKey;

    modal.innerHTML = `
      <div class="modal-dialog modal-md">
        <div class="modal-content">
          <div class="modal-header">
            <div class="modal-title-with-icon">
              <span class="modal-icon">📖</span>
              <div>
                <h3>국립국어원 표준국어대사전 연동 설정</h3>
                <p class="modal-sub-desc">문제 생성 및 어휘 뜻풀이를 국립국어원 표준국어대사전 기준으로 조회합니다.</p>
              </div>
            </div>
            <button class="modal-close-btn" id="btn-close-nikl-modal">&times;</button>
          </div>

          <div class="modal-body">
            <!-- 상태 배너 -->
            <div class="nikl-status-card ${currentKey ? 'status-connected' : 'status-builtin'}">
              <div class="status-icon">${currentKey ? '🌐' : '📦'}</div>
              <div class="status-info">
                <strong>${currentKey ? '국립국어원 실시간 Open API 연동 활성화' : '자체 탑재 국립국어원 표준 사전 DB 사용 중 (인증키 불필요)'}</strong>
                <p>${currentKey 
                  ? '국립국어원 표준국어대사전 서버와 실시간으로 통신하여 50,000+개 이상의 전 어휘를 공식 검색합니다.' 
                  : '초등·중등 교육과정 필수 어휘 250여 개의 공식 표제어와 국립국어원 표준 편찬 양식이 완벽 내장되어 있어 별도 인증키 없이도 모든 단어가 국립국어원 표준 양식으로 즉시 생성됩니다.'}</p>
              </div>
            </div>

            <!-- API 키 입력 폼 -->
            <div class="form-field mt-3">
              <label class="form-label" for="nikl-key-input">
                국립국어원 Open API 인증키 (선택 사항):
              </label>
              <input type="text" id="nikl-key-input" class="form-input" 
                     placeholder="국립국어원에서 발급받은 인증키(certkey)를 입력하세요" 
                     value="${currentKey}">
              <span class="field-help">
                키 발급처: <a href="https://stdict.korean.go.kr" target="_blank" rel="noopener noreferrer">국립국어원 표준국어대사전 (stdict.korean.go.kr)</a> Open API 신청 (무료 발급)<br>
                * 인증키가 없어도 내장된 250여 개 공식 표준 어휘와 표준 합성기로 100% 정상 작동합니다.
              </span>
            </div>
          </div>

          <div class="modal-footer">
            ${currentKey ? `
              <button class="btn btn-secondary" id="btn-clear-nikl-key">
                인증키 삭제 (내장 사전으로 전환)
              </button>
            ` : ''}
            <button class="btn btn-primary" id="btn-save-nikl-key">
              인증키 저장 및 적용
            </button>
            <button class="btn btn-outline" id="btn-close-nikl-modal-bottom">
              닫기
            </button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const close = () => {
      modal.classList.remove('active');
    };

    modal.querySelector('#btn-close-nikl-modal')?.addEventListener('click', close);
    modal.querySelector('#btn-close-nikl-modal-bottom')?.addEventListener('click', close);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });

    modal.querySelector('#btn-save-nikl-key')?.addEventListener('click', () => {
      const input = modal.querySelector('#nikl-key-input');
      const newKey = (input?.value || '').trim();
      this.niklApiKey = newKey;
      if (typeof localStorage !== 'undefined') {
        if (newKey) {
          localStorage.setItem('context_alchemy_nikl_api_key', newKey);
        } else {
          localStorage.removeItem('context_alchemy_nikl_api_key');
        }
      }
      alert(newKey ? '국립국어원 Open API 인증키가 저장되었습니다.' : '내장 국립국어원 표준국어대사전 DB 모드로 전환되었습니다.');
      close();
      this.render();
    });

    modal.querySelector('#btn-clear-nikl-key')?.addEventListener('click', () => {
      this.niklApiKey = '';
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('context_alchemy_nikl_api_key');
      }
      alert('인증키가 삭제되어 내장 국립국어원 표준국어대사전 DB 모드로 전환되었습니다.');
      close();
      this.render();
    });
  }

  // =========================================================================
  // 이벤트 바인딩
  // =========================================================================
  bindEvents() {
    // 1. 학생 학습 화면으로 복귀
    const btnReturn = this.container.querySelector('#btn-return-student');
    if (btnReturn && this.onReturnToStudent) {
      btnReturn.addEventListener('click', this.onReturnToStudent);
    }

    // 2. 서브 탭 전환
    this.container.querySelectorAll('[data-teacher-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-teacher-tab');
        this.setTab(tab);
      });
    });

    // 3. 퀴즈 출제 공방 모드 전환 (단어 vs 긴 글)
    this.container.querySelectorAll('[data-creator-mode]').forEach(btn => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-creator-mode');
        this.setCreatorMode(mode);
      });
    });

    // 4. 출제 공방 입력 필드 이벤트
    const selectGrade = this.container.querySelector('#creator-grade-select');
    if (selectGrade) {
      selectGrade.addEventListener('change', (e) => {
        this.creatorInputs.gradeGroup = e.target.value;
        this.render();
      });
    }

    const selectCategory = this.container.querySelector('#creator-category-select');
    if (selectCategory) {
      selectCategory.addEventListener('change', (e) => {
        this.creatorInputs.category = e.target.value;
      });
    }

    const inputWord = this.container.querySelector('#creator-word-input');
    if (inputWord) {
      inputWord.addEventListener('input', (e) => {
        this.creatorInputs.word = e.target.value;
      });
      inputWord.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.handleGenerateFromWord();
        }
      });
    }

    const inputText = this.container.querySelector('#creator-text-input');
    if (inputText) {
      inputText.addEventListener('input', (e) => {
        this.creatorInputs.text = e.target.value;
      });
    }

    const inputTextWord = this.container.querySelector('#creator-text-word-input');
    if (inputTextWord) {
      inputTextWord.addEventListener('input', (e) => {
        this.creatorInputs.textWord = e.target.value;
      });
    }

    // 사전 검색 버튼 (단어 모드)
    const btnSearchNikl = this.container.querySelector('#btn-search-nikl-dict');
    if (btnSearchNikl) {
      btnSearchNikl.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const input = this.container.querySelector('#creator-word-input');
        const w = (input ? input.value : this.creatorInputs.word || '').trim();
        this.creatorInputs.word = w;

        if (!w) {
          alert('검색할 어휘(단어)를 먼저 입력해주세요.');
          if (input) input.focus();
          return;
        }

        const originalText = btnSearchNikl.textContent;
        btnSearchNikl.textContent = '조회 중...';
        btnSearchNikl.disabled = true;

        try {
          const res = await fetchNiklOnlineDefinition(w, this.niklApiKey);
          this.dictPreview = res;

          const defBox = this.container.querySelector('#nikl-def-box');
          if (defBox) {
            defBox.style.display = 'block';
            defBox.classList.add('active');
            const badge = defBox.querySelector('.nikl-badge-pill');
            if (badge) badge.textContent = `📖 ${res.source}`;
            const wordEl = defBox.querySelector('.nikl-preview-word');
            if (wordEl) wordEl.textContent = res.word || w;
            const meaningInput = defBox.querySelector('#nikl-preview-meaning-input');
            if (meaningInput) meaningInput.value = res.definition || '';
          } else {
            this.render();
          }
        } catch (err) {
          alert('사전 조회 중 오류가 발생했습니다: ' + err.message);
        } finally {
          btnSearchNikl.textContent = originalText;
          btnSearchNikl.disabled = false;
        }
      });
    }

    // 사전 검색 버튼 (긴 글 모드)
    const btnSearchTextNikl = this.container.querySelector('#btn-search-text-nikl-dict');
    if (btnSearchTextNikl) {
      btnSearchTextNikl.addEventListener('click', async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const input = this.container.querySelector('#creator-text-word-input');
        const w = (input ? input.value : this.creatorInputs.textWord || '').trim();
        this.creatorInputs.textWord = w;

        if (!w) {
          alert('검색할 핵심 어휘를 먼저 입력해주세요.');
          if (input) input.focus();
          return;
        }

        const originalText = btnSearchTextNikl.textContent;
        btnSearchTextNikl.textContent = '조회 중...';
        btnSearchTextNikl.disabled = true;

        try {
          const res = await fetchNiklOnlineDefinition(w, this.niklApiKey);
          this.dictPreview = res;

          const defBox = this.container.querySelector('#nikl-text-def-box');
          if (defBox) {
            defBox.style.display = 'block';
            defBox.classList.add('active');
            const badge = defBox.querySelector('.nikl-badge-pill');
            if (badge) badge.textContent = `📖 ${res.source}`;
            const wordEl = defBox.querySelector('.nikl-preview-word');
            if (wordEl) wordEl.textContent = res.word || w;
            const meaningInput = defBox.querySelector('#nikl-text-preview-meaning-input');
            if (meaningInput) meaningInput.value = res.definition || '';
          } else {
            this.render();
          }
        } catch (err) {
          alert('사전 조회 중 오류가 발생했습니다: ' + err.message);
        } finally {
          btnSearchTextNikl.textContent = originalText;
          btnSearchTextNikl.disabled = false;
        }
      });
    }

    // 사전 뜻 직접 수정 textarea 동기화
    const previewMeaningInput = this.container.querySelector('#nikl-preview-meaning-input');
    if (previewMeaningInput) {
      previewMeaningInput.addEventListener('input', (e) => {
        if (this.dictPreview) {
          this.dictPreview.definition = e.target.value;
        }
      });
    }

    const textPreviewMeaningInput = this.container.querySelector('#nikl-text-preview-meaning-input');
    if (textPreviewMeaningInput) {
      textPreviewMeaningInput.addEventListener('input', (e) => {
        if (this.dictPreview) {
          this.dictPreview.definition = e.target.value;
        }
      });
    }

    // 국립국어원 Open API 연동 설정 모달 열기
    this.container.querySelectorAll('#btn-open-nikl-modal, #btn-open-nikl-modal-text').forEach(btn => {
      btn.addEventListener('click', () => {
        this.renderNiklApiKeyModal();
      });
    });

    // 5. 추천 단어 칩 클릭 -> 즉시 단어 입력 및 자동 생성 실행
    this.container.querySelectorAll('[data-chip-word]').forEach(btn => {
      btn.addEventListener('click', () => {
        const chipWord = btn.getAttribute('data-chip-word');
        const chipCat = btn.getAttribute('data-chip-cat');
        this.creatorInputs.word = chipWord;
        if (chipCat) this.creatorInputs.category = chipCat;
        this.handleGenerateFromWord(chipWord);
      });
    });

    // 6. 생성 트리거 버튼
    const btnGenWord = this.container.querySelector('#btn-generate-from-word');
    if (btnGenWord) {
      btnGenWord.addEventListener('click', () => this.handleGenerateFromWord());
    }

    const btnGenText = this.container.querySelector('#btn-generate-from-text');
    if (btnGenText) {
      btnGenText.addEventListener('click', () => this.handleGenerateFromText());
    }

    // 7. 실시간 퀴즈 편집기 인터랙션 이벤트
    // 문장 추가 버튼
    const btnAddSent = this.container.querySelector('#btn-add-preview-sentence');
    if (btnAddSent) {
      btnAddSent.addEventListener('click', () => {
        this.syncInputsToPreviewQuestion();
        if (this.previewQuestion) {
          this.previewQuestion.sentences.push('새로운 문장 내용을 입력하세요.');
          this.render();
        }
      });
    }

    // 근거 지정 버튼
    this.container.querySelectorAll('[data-action="set-evidence"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.syncInputsToPreviewQuestion();
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        if (this.previewQuestion) {
          this.previewQuestion.evidenceSentenceIndex = idx;
          if (this.previewQuestion.blankSentenceIndex === idx) {
            this.previewQuestion.blankSentenceIndex = (idx + 1) % this.previewQuestion.sentences.length;
          }
          this.render();
        }
      });
    });

    // 빈칸 지정 버튼
    this.container.querySelectorAll('[data-action="set-blank"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.syncInputsToPreviewQuestion();
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        if (this.previewQuestion) {
          this.previewQuestion.blankSentenceIndex = idx;
          if (this.previewQuestion.evidenceSentenceIndex === idx) {
            this.previewQuestion.evidenceSentenceIndex = (idx + 1) % this.previewQuestion.sentences.length;
          }
          this.render();
        }
      });
    });

    // 문장 삭제 버튼
    this.container.querySelectorAll('[data-action="delete-sentence"]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.syncInputsToPreviewQuestion();
        const idx = parseInt(btn.getAttribute('data-idx'), 10);
        if (this.previewQuestion && this.previewQuestion.sentences.length > 2) {
          this.previewQuestion.sentences.splice(idx, 1);
          if (this.previewQuestion.evidenceSentenceIndex >= this.previewQuestion.sentences.length) {
            this.previewQuestion.evidenceSentenceIndex = 0;
          }
          if (this.previewQuestion.blankSentenceIndex >= this.previewQuestion.sentences.length) {
            this.previewQuestion.blankSentenceIndex = this.previewQuestion.sentences.length - 1;
          }
          this.render();
        }
      });
    });

    // 4지선다 정답 라디오 변경
    this.container.querySelectorAll('input[name="choice-correct-radio"]').forEach(radio => {
      radio.addEventListener('change', () => {
        this.syncInputsToPreviewQuestion();
        const checkedIdx = parseInt(radio.value, 10);
        if (this.previewQuestion && this.previewQuestion.choices[checkedIdx]) {
          const choiceWord = this.previewQuestion.choices[checkedIdx].word;
          if (choiceWord && choiceWord.trim()) {
            this.previewQuestion.targetWord = choiceWord.trim();
          }
        }
        this.render();
      });
    });

    // 메타데이터 입력값 실시간 동기화
    const editTitle = this.container.querySelector('#edit-preview-title');
    if (editTitle) {
      editTitle.addEventListener('input', (e) => {
        if (this.previewQuestion) this.previewQuestion.title = e.target.value;
      });
    }

    const editTargetWord = this.container.querySelector('#edit-preview-target-word');
    if (editTargetWord) {
      editTargetWord.addEventListener('input', (e) => {
        if (this.previewQuestion) {
          const newWord = e.target.value.trim();
          this.previewQuestion.targetWord = newWord;
          const correctChoice = this.previewQuestion.choices?.find(c => c.isCorrect);
          if (correctChoice) {
            correctChoice.word = newWord;
            const correctChoiceIdx = this.previewQuestion.choices.indexOf(correctChoice);
            const inputEl = this.container.querySelector(`.choice-input-word[data-choice-idx="${correctChoiceIdx}"]`);
            if (inputEl) inputEl.value = newWord;
          }
        }
      });
    }

    const editCategory = this.container.querySelector('#edit-preview-category');
    if (editCategory) {
      editCategory.addEventListener('change', (e) => {
        if (this.previewQuestion) this.previewQuestion.category = e.target.value;
      });
    }

    const editGrade = this.container.querySelector('#edit-preview-grade');
    if (editGrade) {
      editGrade.addEventListener('change', (e) => {
        if (this.previewQuestion) this.previewQuestion.gradeGroup = e.target.value;
      });
    }

    const editHint = this.container.querySelector('#edit-preview-hint');
    if (editHint) {
      editHint.addEventListener('input', (e) => {
        if (this.previewQuestion) this.previewQuestion.hintStage1 = e.target.value;
      });
    }

    const editCtx = this.container.querySelector('#edit-preview-context');
    if (editCtx) {
      editCtx.addEventListener('input', (e) => {
        if (this.previewQuestion) this.previewQuestion.contextSentence = e.target.value;
      });
    }

    const editDaily = this.container.querySelector('#edit-preview-daily');
    if (editDaily) {
      editDaily.addEventListener('input', (e) => {
        if (this.previewQuestion) this.previewQuestion.dailyExample = e.target.value;
      });
    }

    // 문장 textarea 실시간 동기화
    this.container.querySelectorAll('.sentence-edit-textarea').forEach(ta => {
      ta.addEventListener('input', (e) => {
        const idx = parseInt(ta.getAttribute('data-sentence-idx'), 10);
        if (this.previewQuestion && !isNaN(idx) && idx < this.previewQuestion.sentences.length) {
          this.previewQuestion.sentences[idx] = e.target.value;
        }
      });
    });

    // 선택지 word/meaning 실시간 동기화
    this.container.querySelectorAll('.choice-input-word').forEach(input => {
      input.addEventListener('input', (e) => {
        const idx = parseInt(input.getAttribute('data-choice-idx'), 10);
        if (this.previewQuestion && this.previewQuestion.choices[idx]) {
          const val = e.target.value.trim();
          this.previewQuestion.choices[idx].word = val;
          if (this.previewQuestion.choices[idx].isCorrect) {
            this.previewQuestion.targetWord = val;
            if (editTargetWord) editTargetWord.value = val;
          }
        }
      });
    });

    this.container.querySelectorAll('.choice-input-meaning').forEach(ta => {
      ta.addEventListener('input', (e) => {
        const idx = parseInt(ta.getAttribute('data-choice-idx'), 10);
        if (this.previewQuestion && this.previewQuestion.choices[idx]) {
          this.previewQuestion.choices[idx].meaning = e.target.value;
        }
      });
    });

    // 선택지별 국어사전 공식 뜻 실시간 조회 버튼 (.btn-lookup-choice-dict)
    this.container.querySelectorAll('.btn-lookup-choice-dict').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        e.preventDefault();
        const idx = parseInt(btn.getAttribute('data-choice-idx'), 10);
        if (!this.previewQuestion || !this.previewQuestion.choices || !this.previewQuestion.choices[idx]) return;

        const wordInput = this.container.querySelector(`.choice-input-word[data-choice-idx="${idx}"]`);
        const choiceWord = (wordInput ? wordInput.value : this.previewQuestion.choices[idx].word || '').trim();
        if (!choiceWord) {
          alert('사전 뜻을 조회할 단어를 먼저 입력해주세요.');
          if (wordInput) wordInput.focus();
          return;
        }

        const originalText = btn.textContent;
        btn.textContent = '조회 중...';
        btn.disabled = true;

        try {
          const res = await fetchNiklOnlineDefinition(choiceWord, this.niklApiKey);
          if (res && res.definition) {
            this.previewQuestion.choices[idx].word = choiceWord;
            this.previewQuestion.choices[idx].meaning = res.definition;
            const meaningInput = this.container.querySelector(`.choice-input-meaning[data-choice-idx="${idx}"]`);
            if (meaningInput) meaningInput.value = res.definition;
          }
        } catch (err) {
          alert('사전 뜻 조회 중 오류가 발생했습니다: ' + err.message);
        } finally {
          btn.textContent = originalText;
          btn.disabled = false;
        }
      });
    });

    // 8. 미리보기 취소 / 재생성 / 저장
    const btnCancelPreview = this.container.querySelector('#btn-cancel-preview');
    if (btnCancelPreview) {
      btnCancelPreview.addEventListener('click', () => {
        this.previewQuestion = null;
        this.render();
      });
    }

    const btnRegenPreview = this.container.querySelector('#btn-regenerate-preview');
    if (btnRegenPreview) {
      btnRegenPreview.addEventListener('click', () => {
        if (this.creatorMode === 'word') {
          this.handleGenerateFromWord();
        } else {
          this.handleGenerateFromText();
        }
      });
    }

    const btnSaveCustomQuiz = this.container.querySelector('#btn-save-custom-quiz');
    if (btnSaveCustomQuiz) {
      btnSaveCustomQuiz.addEventListener('click', () => this.handleSaveCustomQuiz());
    }

    // 10. 학생 현황 탭 컨트롤
    const filterGrade = this.container.querySelector('#teacher-grade-select');
    if (filterGrade) {
      filterGrade.addEventListener('change', (e) => {
        this.gradeFilter = e.target.value;
        this.render();
      });
    }

    const inputSearch = this.container.querySelector('#teacher-search-input');
    if (inputSearch) {
      inputSearch.addEventListener('input', (e) => {
        this.searchTerm = e.target.value;
        this.render();
      });
    }

    const selectSort = this.container.querySelector('#teacher-sort-select');
    if (selectSort) {
      selectSort.addEventListener('change', (e) => {
        this.sortBy = e.target.value;
        this.render();
      });
    }

    const allStudents = state.getClassroomRecords();
    this.container.querySelectorAll('.btn-detail-student').forEach(btn => {
      btn.addEventListener('click', () => {
        const studentId = btn.getAttribute('data-student-id');
        const student = allStudents.find(s => s.id === studentId);
        if (student) this.openStudentDetail(student);
      });
    });

    // 11. 문제 관리 탭 이벤트
    this.container.querySelectorAll('[data-manage-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.manageGradeFilter = btn.getAttribute('data-manage-filter');
        this.render();
      });
    });

    const btnGoCreateNew = this.container.querySelector('#btn-go-create-new');
    if (btnGoCreateNew) {
      btnGoCreateNew.addEventListener('click', () => {
        this.setTab('creator');
      });
    }

    // 문제 전체 미리보기 팝업 열기
    this.container.querySelectorAll('[data-preview-qid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-preview-qid');
        const allQ = [...state.getQuestions('3-4'), ...state.getQuestions('5-6')];
        const targetQ = allQ.find(q => q.id === qid);
        if (targetQ) this.openQuestionPreviewModal(targetQ);
      });
    });

    // 커스텀 문제 삭제
    this.container.querySelectorAll('[data-delete-qid]').forEach(btn => {
      btn.addEventListener('click', () => {
        const qid = btn.getAttribute('data-delete-qid');
        const grade = btn.getAttribute('data-delete-grade');
        if (confirm('이 교사 출제 문제를 정말 삭제하시겠습니까?\n삭제된 문제는 학생 퀴즈 목록에서도 제거됩니다.')) {
          state.deleteCustomQuestion(grade, qid);
          alert('문제가 성공적으로 삭제되었습니다.');
          this.render();
        }
      });
    });
  }

  // =========================================================================
  // 문제 생성 및 저장 처리 핸들러
  // =========================================================================
  async handleGenerateFromWord(specifiedWord) {
    const input = this.container.querySelector('#creator-word-input');
    const word = specifiedWord || (input ? input.value.trim() : '') || this.creatorInputs.word;
    this.creatorInputs.word = word;

    if (!word || !word.trim()) {
      alert('추론 대상 어휘(단어)를 입력해주세요.');
      if (input) input.focus();
      return;
    }

    try {
      sound.playStep1Correct();

      // 국립국어원 표준국어대사전 공식 뜻 가져오기 (미리보기에서 수정한 경우 해당 뜻 적용)
      const previewMeaningEl = this.container.querySelector('#nikl-preview-meaning-input');
      let customDef = '';
      if (previewMeaningEl && previewMeaningEl.value.trim() && this.dictPreview?.word === word.trim()) {
        customDef = previewMeaningEl.value.trim();
      } else if (this.dictPreview && this.dictPreview.word === word.trim() && this.dictPreview.definition) {
        customDef = this.dictPreview.definition.trim();
      } else {
        const dictInfo = await fetchNiklOnlineDefinition(word.trim(), this.niklApiKey);
        customDef = dictInfo.definition;
        this.dictPreview = dictInfo;
      }

      this.previewQuestion = generateQuestionFromWord(
        word, 
        this.creatorInputs.gradeGroup, 
        this.creatorInputs.category,
        customDef
      );
      this.render();
    } catch (err) {
      alert(err.message || '문제 생성 중 오류가 발생했습니다.');
    }
  }

  async handleGenerateFromText() {
    const textarea = this.container.querySelector('#creator-text-input');
    const textWordInput = this.container.querySelector('#creator-text-word-input');
    const text = (textarea ? textarea.value.trim() : '') || this.creatorInputs.text;
    const targetWord = (textWordInput ? textWordInput.value.trim() : '') || this.creatorInputs.textWord;
    this.creatorInputs.text = text;
    this.creatorInputs.textWord = targetWord;

    if (!text || !text.trim()) {
      alert('지문으로 사용할 글 본문을 입력해주세요.');
      if (textarea) textarea.focus();
      return;
    }

    try {
      sound.playStep1Correct();

      const previewTextMeaningEl = this.container.querySelector('#nikl-text-preview-meaning-input');
      let customDef = '';
      if (previewTextMeaningEl && previewTextMeaningEl.value.trim() && this.dictPreview?.word === targetWord.trim()) {
        customDef = previewTextMeaningEl.value.trim();
      } else if (targetWord && this.dictPreview && this.dictPreview.word === targetWord.trim() && this.dictPreview.definition) {
        customDef = this.dictPreview.definition.trim();
      } else if (targetWord) {
        const dictInfo = await fetchNiklOnlineDefinition(targetWord.trim(), this.niklApiKey);
        customDef = dictInfo.definition;
        this.dictPreview = dictInfo;
      }

      this.previewQuestion = generateQuestionFromText(
        text, 
        targetWord, 
        this.creatorInputs.gradeGroup, 
        this.creatorInputs.category,
        customDef
      );
      this.render();
    } catch (err) {
      alert(err.message || '글 분석 중 오류가 발생했습니다.');
    }
  }

  syncInputsToPreviewQuestion() {
    if (!this.previewQuestion) return;
    const q = this.previewQuestion;

    const titleEl = this.container.querySelector('#edit-preview-title');
    if (titleEl) q.title = titleEl.value.trim();

    const targetWordEl = this.container.querySelector('#edit-preview-target-word');
    if (targetWordEl) q.targetWord = targetWordEl.value.trim();

    const catEl = this.container.querySelector('#edit-preview-category');
    if (catEl) q.category = catEl.value;

    const gradeEl = this.container.querySelector('#edit-preview-grade');
    if (gradeEl) q.gradeGroup = gradeEl.value;

    const hintEl = this.container.querySelector('#edit-preview-hint');
    if (hintEl) q.hintStage1 = hintEl.value.trim();

    const ctxEl = this.container.querySelector('#edit-preview-context');
    if (ctxEl) q.contextSentence = ctxEl.value.trim();

    const dailyEl = this.container.querySelector('#edit-preview-daily');
    if (dailyEl) q.dailyExample = dailyEl.value.trim();

    // 지문 문장들 동기화
    const sentenceTextareas = this.container.querySelectorAll('.sentence-edit-textarea');
    if (sentenceTextareas.length > 0) {
      sentenceTextareas.forEach((ta) => {
        const idx = parseInt(ta.getAttribute('data-sentence-idx'), 10);
        if (!isNaN(idx) && idx < q.sentences.length) {
          q.sentences[idx] = ta.value;
        }
      });
    }

    // 4지선다 선택지 동기화
    const choiceWords = this.container.querySelectorAll('.choice-input-word');
    const choiceMeanings = this.container.querySelectorAll('.choice-input-meaning');
    const checkedRadio = this.container.querySelector('input[name="choice-correct-radio"]:checked');
    const correctIdx = checkedRadio ? parseInt(checkedRadio.value, 10) : 0;

    if (choiceWords.length > 0 && q.choices) {
      choiceWords.forEach((input) => {
        const idx = parseInt(input.getAttribute('data-choice-idx'), 10);
        if (!isNaN(idx) && idx < q.choices.length) {
          q.choices[idx].word = input.value.trim();
          q.choices[idx].isCorrect = (idx === correctIdx);
        }
      });
      choiceMeanings.forEach((ta) => {
        const idx = parseInt(ta.getAttribute('data-choice-idx'), 10);
        if (!isNaN(idx) && idx < q.choices.length) {
          q.choices[idx].meaning = ta.value.trim();
        }
      });
    }
  }

  handleSaveCustomQuiz() {
    if (!this.previewQuestion) return;

    // 1. 최신 입력값 전체 동기화
    this.syncInputsToPreviewQuestion();

    const q = this.previewQuestion;

    // 2. 유효성 검증
    if (!q.title || !q.title.trim()) {
      alert('문제 제목을 입력해주세요.');
      const el = this.container.querySelector('#edit-preview-title');
      if (el) el.focus();
      return;
    }

    if (!q.targetWord || !q.targetWord.trim()) {
      alert('추론 대상 어휘(정답 단어)를 입력해주세요.');
      const el = this.container.querySelector('#edit-preview-target-word');
      if (el) el.focus();
      return;
    }

    if (!q.sentences || q.sentences.length < 2) {
      alert('지문은 최소 2개 이상의 문장이어야 합니다.');
      return;
    }

    const hasEmptySentence = q.sentences.some(s => !s || !s.trim());
    if (hasEmptySentence) {
      alert('내용이 비어있는 지문 문장이 있습니다. 모든 문장을 채워주세요.');
      return;
    }

    if (!q.choices || q.choices.length !== 4) {
      alert('4개의 선택지 보기가 모두 필요합니다.');
      return;
    }

    const hasEmptyChoice = q.choices.some(c => !c.word || !c.word.trim());
    if (hasEmptyChoice) {
      alert('선택지 보기 단어 중 비어있는 항목이 있습니다. 4개 보기를 모두 입력해주세요.');
      return;
    }

    const correctChoices = q.choices.filter(c => c.isCorrect);
    if (correctChoices.length !== 1) {
      alert('정답 보기가 정확히 1개 지정되어야 합니다.');
      return;
    }

    // 3. 원소 속성은 랜덤 배정이므로 저장 시 4대 원소 중 무작위 배정
    const elementKeys = ['fire', 'water', 'wind', 'earth'];
    const randomElement = elementKeys[Math.floor(Math.random() * elementKeys.length)];

    const finalizedQuestion = {
      ...q,
      id: q.id || `custom_${Date.now()}`,
      title: q.title.trim(),
      targetWord: q.targetWord.trim(),
      category: q.category || '인성·생활',
      gradeGroup: q.gradeGroup || '3-4',
      element: q.element || randomElement,
      sentences: q.sentences.map(s => s.trim()),
      evidenceSentenceIndex: q.evidenceSentenceIndex ?? 0,
      blankSentenceIndex: q.blankSentenceIndex ?? (q.sentences.length - 1),
      hintStage1: q.hintStage1 ? q.hintStage1.trim() : '문맥 속 단서를 주의 깊게 살펴보세요.',
      choices: q.choices.map(c => ({
        word: c.word.trim(),
        meaning: c.meaning ? c.meaning.trim() : `${c.word}의 사전적 의미`,
        isCorrect: !!c.isCorrect
      })),
      contextSentence: q.contextSentence ? q.contextSentence.trim() : `지문 속에서 ${q.targetWord}의 의미를 탐구했습니다.`,
      dailyExample: q.dailyExample ? q.dailyExample.trim() : `일상생활 속에서 ${q.targetWord}를 바르게 사용해 보세요.`,
      isCustom: true
    };

    const grade = finalizedQuestion.gradeGroup;
    const saved = state.addCustomQuestion(grade, finalizedQuestion);

    sound.playCardEarn();
    alert(`🎉 [${saved.targetWord}] 퀴즈가 ${grade}학년군 학급 문제로 성공적으로 등록되었습니다!\n선생님께서 직접 수정하신 내용이 학생 문제 풀이에 즉시 적용됩니다.`);

    this.previewQuestion = null;
    this.creatorInputs.word = '';
    this.creatorInputs.text = '';
    this.creatorInputs.textWord = '';
    this.setTab('manage');
  }
}
