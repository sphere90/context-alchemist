// 문맥 연금술사 - 단어 카드 도감 모듈 (3~4 & 5~6학년군 통합 및 개별 조회 지원)
import { state } from './state.js';
import { QUIZ_DATA, ELEMENT_TYPES, CARD_GRADES } from './data.js';

export class CollectionView {
  constructor(containerElement, onCardSelect) {
    this.container = containerElement;
    this.onCardSelect = onCardSelect;
    this.activeGradeGroupFilter = 'all'; // 'all', '3-4', '5-6'
    this.activeGradeFilter = 'all'; // 'all', 'S', 'A', 'C'
    this.activeElementFilter = 'all'; // 'all', 'fire', 'water', 'wind', 'earth'
    this.activeSortBy = 'recent'; // 'recent', 'grade_desc', 'name_asc', 'element', 'collected_first'

    state.subscribe((event) => {
      if (
        event === 'attempt:saved' || 
        event === 'grade:changed' || 
        event === 'data:reset' || 
        event === 'cards:changed' || 
        event === 'potion:crafted' || 
        event === 'potion:failure' ||
        event === 'questions:updated'
      ) {
        this.render();
      }
    });
  }

  setFilters(gradeFilter, elementFilter, sortBy, gradeGroupFilter) {
    if (gradeFilter !== undefined) this.activeGradeFilter = gradeFilter;
    if (elementFilter !== undefined) this.activeElementFilter = elementFilter;
    if (sortBy !== undefined) this.activeSortBy = sortBy;
    if (gradeGroupFilter !== undefined) this.activeGradeGroupFilter = gradeGroupFilter;
    this.render();
  }

  render() {
    const allQuestions = state.getQuestions(this.activeGradeGroupFilter);
    const collectedCards = state.collectedCards || [];
    const unlockedDict = state.unlockedDictionary || {};

    // 문제 목록 기준으로 카드 슬롯 생성 (미획득 카드는 실루엣으로 표시)
    let cardSlots = allQuestions.map(q => {
      // 1. 도감 영구 해금 기록에서 탐색 (카드를 연성 재료로 소모했더라도 도감 학습 기록은 영구 보존)
      const dictCard = unlockedDict[q.id];
      // 2. 현재 인벤토리에 보유 중인 동일 문제 카드들
      const inventoryCards = collectedCards.filter(c => c.questionId === q.id);
      const card = dictCard || inventoryCards[0] || null;

      return {
        question: q,
        isCollected: !!card,
        cardData: card ? {
          ...card,
          inventoryCount: inventoryCards.length // 현재 보유 장수
        } : null
      };
    });

    // 필터링 적용
    const totalCount = allQuestions.length;
    const collectedCount = cardSlots.filter(s => s.isCollected).length;

    const sCount = cardSlots.filter(s => s.isCollected && s.cardData?.grade === 'S').length;
    const aCount = cardSlots.filter(s => s.isCollected && s.cardData?.grade === 'A').length;
    const cCount = cardSlots.filter(s => s.isCollected && s.cardData?.grade === 'C').length;

    // 1. 필터 조건 적용
    if (this.activeGradeFilter !== 'all') {
      cardSlots = cardSlots.filter(slot => slot.cardData?.grade === this.activeGradeFilter);
    }
    if (this.activeElementFilter !== 'all') {
      cardSlots = cardSlots.filter(slot => {
        if (!slot.isCollected) return false;
        return slot.cardData?.element === this.activeElementFilter;
      });
    }

    // 2. 정렬 조건 적용
    cardSlots.sort((a, b) => {
      // 1) 최신 획득순 (최근 푼 카드부터)
      if (this.activeSortBy === 'recent') {
        if (a.isCollected && b.isCollected) {
          const timeA = new Date(a.cardData.completedAt || 0).getTime();
          const timeB = new Date(b.cardData.completedAt || 0).getTime();
          return timeB - timeA;
        }
        return a.isCollected ? -1 : 1;
      }

      // 2) 높은 등급순 (S급 -> A급 -> 희미한 원소 -> 미획득)
      if (this.activeSortBy === 'grade_desc') {
        const gradeRank = { 'S': 3, 'A': 2, 'C': 1 };
        const rankA = a.isCollected ? (gradeRank[a.cardData.grade] || 0) : -1;
        const rankB = b.isCollected ? (gradeRank[b.cardData.grade] || 0) : -1;
        if (rankB !== rankA) return rankB - rankA;
        const nameA = (a.isCollected ? a.cardData?.word : a.question?.targetWord) || a.question?.word || '';
        const nameB = (b.isCollected ? b.cardData?.word : b.question?.targetWord) || b.question?.word || '';
        return String(nameA).localeCompare(String(nameB), 'ko');
      }

      // 3) 가나다순 (어휘명 오름차순 ㄱ~ㅎ)
      if (this.activeSortBy === 'name_asc') {
        const nameA = (a.isCollected ? a.cardData?.word : a.question?.targetWord) || a.question?.word || '';
        const nameB = (b.isCollected ? b.cardData?.word : b.question?.targetWord) || b.question?.word || '';
        return String(nameA).localeCompare(String(nameB), 'ko');
      }

      // 4) 원소 속성순 (불 🔥 -> 물 💧 -> 바람 🍃 -> 땅 🪨)
      if (this.activeSortBy === 'element') {
        const elemOrder = { fire: 0, water: 1, wind: 2, earth: 3 };
        const orderA = a.isCollected ? (elemOrder[a.cardData.element] ?? 99) : 100;
        const orderB = b.isCollected ? (elemOrder[b.cardData.element] ?? 99) : 100;
        if (orderA !== orderB) return orderA - orderB;
        const nameA = (a.isCollected ? a.cardData?.word : a.question?.targetWord) || a.question?.word || '';
        const nameB = (b.isCollected ? b.cardData?.word : b.question?.targetWord) || b.question?.word || '';
        return String(nameA).localeCompare(String(nameB), 'ko');
      }

      // 5) 수집 완료순 (획득한 카드 우선 표시)
      if (this.activeSortBy === 'collected_first') {
        if (a.isCollected !== b.isCollected) {
          return a.isCollected ? -1 : 1;
        }
        const nameA = (a.isCollected ? a.cardData?.word : a.question?.targetWord) || a.question?.word || '';
        const nameB = (b.isCollected ? b.cardData?.word : b.question?.targetWord) || b.question?.word || '';
        return String(nameA).localeCompare(String(nameB), 'ko');
      }

      return 0;
    });

    const gradeGroupLabel = this.activeGradeGroupFilter === 'all'
      ? '전체 (3~4 & 5~6학년군)'
      : `${this.activeGradeGroupFilter}학년군`;

    this.container.innerHTML = `
      <div class="collection-view-wrapper">
        <!-- 상단 요약 헤더 -->
        <div class="collection-header-card">
          <div class="collection-summary-info">
            <div class="collection-trophy-badge">🏆</div>
            <div>
              <h3>원소 어휘 도감</h3>
              <p class="collection-subtitle">
                ${gradeGroupLabel}: 전체 <strong>${totalCount}개</strong> 중 
                <strong>${collectedCount}개</strong> 수집 완료 (${Math.round((collectedCount / (totalCount || 1)) * 100)}%)
              </p>
            </div>
          </div>

          <!-- 학년군 선택 바 (3-4, 5-6, 전체 통합 모두 보기) -->
          <div class="grade-group-filter-bar">
            <span class="filter-label">학년군:</span>
            <button class="grade-filter-btn ${this.activeGradeGroupFilter === 'all' ? 'active' : ''}" data-filter-gradegroup="all">
              📚 전체 (3~4 & 5~6학년 모두 보기)
            </button>
            <button class="grade-filter-btn ${this.activeGradeGroupFilter === '3-4' ? 'active' : ''}" data-filter-gradegroup="3-4">
              🌱 3~4학년군
            </button>
            <button class="grade-filter-btn ${this.activeGradeGroupFilter === '5-6' ? 'active' : ''}" data-filter-gradegroup="5-6">
              🌿 5~6학년군
            </button>
          </div>

          <!-- 등급별 보유 현황 필터 -->
          <div class="collection-filter-pills">
            <button class="filter-pill ${this.activeGradeFilter === 'all' ? 'active' : ''}" data-filter-grade="all">
              전체 (${collectedCount})
            </button>
            <button class="filter-pill grade-s ${this.activeGradeFilter === 'S' ? 'active' : ''}" data-filter-grade="S">
              🌟 온전한 S급 (${sCount})
            </button>
            <button class="filter-pill grade-a ${this.activeGradeFilter === 'A' ? 'active' : ''}" data-filter-grade="A">
              ✨ 선명한 A급 (${aCount})
            </button>
            <button class="filter-pill grade-c ${this.activeGradeFilter === 'C' ? 'active' : ''}" data-filter-grade="C">
              🌫️ 희미한 원소 (${cCount})
            </button>
          </div>

          <!-- 원소 속성 필터 -->
          <div class="element-filter-bar">
            <span class="filter-label">원소 속성:</span>
            <button class="element-filter-btn ${this.activeElementFilter === 'all' ? 'active' : ''}" data-filter-elem="all">전체</button>
            <button class="element-filter-btn elem-fire ${this.activeElementFilter === 'fire' ? 'active' : ''}" data-filter-elem="fire">🔥 불</button>
            <button class="element-filter-btn elem-water ${this.activeElementFilter === 'water' ? 'active' : ''}" data-filter-elem="water">💧 물</button>
            <button class="element-filter-btn elem-wind ${this.activeElementFilter === 'wind' ? 'active' : ''}" data-filter-elem="wind">🍃 바람</button>
            <button class="element-filter-btn elem-earth ${this.activeElementFilter === 'earth' ? 'active' : ''}" data-filter-elem="earth">🪨 땅</button>
          </div>

          <!-- 정렬 기준 선택 바 (단어카드 정렬 기능) -->
          <div class="collection-sort-bar">
            <span class="sort-label">정렬 기준:</span>
            <div class="sort-btn-group">
              <button class="sort-btn ${this.activeSortBy === 'recent' ? 'active' : ''}" data-sort-by="recent">
                🕒 최신 획득순
              </button>
              <button class="sort-btn ${this.activeSortBy === 'grade_desc' ? 'active' : ''}" data-sort-by="grade_desc">
                ⭐ 높은 등급순
              </button>
              <button class="sort-btn ${this.activeSortBy === 'name_asc' ? 'active' : ''}" data-sort-by="name_asc">
                🔤 가나다순
              </button>
              <button class="sort-btn ${this.activeSortBy === 'element' ? 'active' : ''}" data-sort-by="element">
                🔮 원소 속성순
              </button>
              <button class="sort-btn ${this.activeSortBy === 'collected_first' ? 'active' : ''}" data-sort-by="collected_first">
                🏆 수집 완료순
              </button>
            </div>
          </div>
        </div>

        <!-- 카드 그리드 영역 -->
        <div class="cards-display-grid">
          ${cardSlots.length === 0 ? `
            <div class="no-cards-placeholder">
              <span class="placeholder-icon">🔍</span>
              <p>선택한 조건에 맞는 원소 카드가 아직 없습니다.</p>
            </div>
          ` : cardSlots.map(slot => this.renderCardSlotHtml(slot)).join('')}
        </div>
      </div>
    `;

    // 학년군 필터 리스너 연결
    this.container.querySelectorAll('[data-filter-gradegroup]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeGradeGroupFilter = btn.getAttribute('data-filter-gradegroup');
        this.render();
      });
    });

    // 등급 필터 리스너 연결
    this.container.querySelectorAll('[data-filter-grade]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeGradeFilter = btn.getAttribute('data-filter-grade');
        this.render();
      });
    });

    // 원소 필터 리스너 연결
    this.container.querySelectorAll('[data-filter-elem]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeElementFilter = btn.getAttribute('data-filter-elem');
        this.render();
      });
    });

    // 정렬 버튼 이벤트 리스너 연결
    this.container.querySelectorAll('[data-sort-by]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.activeSortBy = btn.getAttribute('data-sort-by');
        this.render();
      });
    });

    // 카드 상세 모달 열기 리스너 연결
    this.container.querySelectorAll('.alchemy-card-item.collected').forEach(cardEl => {
      cardEl.addEventListener('click', () => {
        const questionId = cardEl.getAttribute('data-question-id');
        const card = (state.unlockedDictionary && state.unlockedDictionary[questionId]) || collectedCards.find(c => c.questionId === questionId);
        const question = allQuestions.find(q => q.id === questionId) || state.getQuestions('all').find(q => q.id === questionId);
        if (card && this.onCardSelect) {
          this.onCardSelect(card, question || {
            targetWord: card.word,
            category: '어휘',
            dailyExample: card.example,
            contextSentence: card.example,
            gradeGroup: card.gradeGroup || '3-4'
          });
        }
      });
    });
  }

  renderCardSlotHtml(slot) {
    const qGradeGroup = slot.question.gradeGroup || '3-4';

    if (!slot.isCollected) {
      // 미획득 카드 실루엣
      return `
        <div class="alchemy-card-item uncollected">
          <div class="uncollected-silhouette">
            <span class="lock-glyph">🔒</span>
            <div class="unknown-text">???</div>
            <span class="uncollected-grade-badge">${qGradeGroup}학년군</span>
            <span class="uncollected-category">${slot.question.category}</span>
            <span class="uncollected-hint">문맥 추론 완료 시 해제</span>
          </div>
        </div>
      `;
    }

    const card = slot.cardData;
    const elem = ELEMENT_TYPES[card.element] || ELEMENT_TYPES.fire;
    const grade = CARD_GRADES[card.grade] || CARD_GRADES.C;

    return `
      <div class="alchemy-card-item collected elem-${card.element} grade-${card.grade.toLowerCase()}" 
           data-question-id="${card.questionId}">
        <div class="card-inner-frame">
          <div class="card-top-meta">
            <div class="card-top-meta-left">
              <span class="card-elem-badge" style="background: ${elem.bg}; color: ${elem.color};">
                ${elem.icon} ${elem.name}
              </span>
              <span class="card-grade-badge grade-${card.grade.toLowerCase()}">
                ${grade.badge}
              </span>
            </div>
            <span class="card-gradegroup-tag">${qGradeGroup}학년</span>
          </div>

          <div class="card-center-sigil">
            <div class="sigil-glow" style="background: ${elem.color}"></div>
            <span class="sigil-icon">${elem.icon}</span>
          </div>

          <div class="card-bottom-info">
            <h4 class="card-word-name">${card.word}</h4>
            <p class="card-short-meaning">${card.meaning}</p>
            <div class="card-stock-pill-row">
              ${card.inventoryCount > 0 
                ? `<span class="dict-stock-tag in-stock">🎒 재료 보유: <strong>${card.inventoryCount}장</strong></span>`
                : `<span class="dict-stock-tag used-out">⚗️ 공방 연성 사용완료</span>`}
            </div>
          </div>

          <div class="card-inspect-tag">클릭하여 상세 보기 🔍</div>
        </div>
      </div>
    `;
  }
}
