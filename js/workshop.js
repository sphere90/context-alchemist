// 문맥 연금술사 - 리얼 마법서 책 모양 레시피 북 & 다원소(2~4원소) 연금술 공방
import { state } from './state.js';
import { ALCHEMY_RECIPES, ELEMENT_TYPES, findRecipeByElements } from './data.js';
import { sound } from './audio.js';

export class WorkshopView {
  constructor(containerElement) {
    this.container = containerElement;
    this.currentSubTab = 'cauldron'; // 'cauldron', 'recipes', 'inventory'
    this.recipeFilter = 'all'; // 'all', '2', '3', '4'
    this.selectedRecipeId = 'potion_1'; // 레시피 북에서 현재 펼쳐진 레시피

    // 가마솥 연성 슬롯 (최대 4개 원소까지 자유 조합 지원)
    this.slots = [null, null, null, null];
    this.isBrewing = false;

    // 상태 변경 구독
    state.subscribe((event) => {
      if (
        event === 'attempt:saved' || 
        event === 'grade:changed' || 
        event === 'data:reset' || 
        event === 'potion:crafted' || 
        event === 'potion:failure' ||
        event === 'cards:changed' ||
        event === 'buff:changed'
      ) {
        this.render();
      }
    });
  }

  setSubTab(subTabName) {
    this.currentSubTab = subTabName;
    this.render();
  }

  setRecipeFilter(filterVal) {
    this.recipeFilter = filterVal;
    // 필터 변경 시 해당 필터의 첫 번째 레시피를 기본 선택
    const filtered = this.getFilteredRecipes();
    if (filtered.length > 0) {
      this.selectedRecipeId = filtered[0].id;
    }
    this.render();
  }

  getFilteredRecipes() {
    if (this.recipeFilter === '2') {
      return ALCHEMY_RECIPES.filter(r => (r.elementCount || r.elements.length) === 2);
    } else if (this.recipeFilter === '3') {
      return ALCHEMY_RECIPES.filter(r => (r.elementCount || r.elements.length) === 3);
    } else if (this.recipeFilter === '4') {
      return ALCHEMY_RECIPES.filter(r => (r.elementCount || r.elements.length) === 4);
    }
    return ALCHEMY_RECIPES;
  }

  selectRecipe(recipeId) {
    this.selectedRecipeId = recipeId;
    this.render();
  }

  navigateRecipe(delta) {
    const list = this.getFilteredRecipes();
    if (list.length === 0) return;

    let currentIndex = list.findIndex(r => r.id === this.selectedRecipeId);
    if (currentIndex === -1) currentIndex = 0;

    let nextIndex = currentIndex + delta;
    if (nextIndex < 0) nextIndex = list.length - 1;
    if (nextIndex >= list.length) nextIndex = 0;

    this.selectedRecipeId = list[nextIndex].id;
    this.render();
  }

  // 슬롯에 원소 투입
  selectElementForSlot(elemKey) {
    const cardStats = state.getCardStats();
    const availableCount = cardStats.byElement[elemKey] || 0;

    // 현재 슬롯들에 이미 투입된 동일 원소 개수 카운트
    const currentUsedCount = this.slots.filter(s => s === elemKey).length;

    if (currentUsedCount >= availableCount) {
      alert(`${ELEMENT_TYPES[elemKey].name} 원소를 더 넣으려면 카드가 더 필요합니다! (보유: ${availableCount}개, 가마솥 투입: ${currentUsedCount}개)`);
      return;
    }

    // 빈 첫 번째 슬롯 찾기
    const emptyIndex = this.slots.findIndex(s => s === null);
    if (emptyIndex === -1) {
      alert('가마솥 슬롯(최대 4개)이 모두 찼습니다. 슬롯의 ❌를 눌러 비우거나 연성하기를 진행하세요.');
      return;
    }

    this.slots[emptyIndex] = elemKey;
    this.render();
  }

  // 특정 슬롯 비우기
  clearSlot(slotIdx) {
    if (slotIdx >= 0 && slotIdx < this.slots.length) {
      this.slots[slotIdx] = null;
      const nonNulls = this.slots.filter(Boolean);
      this.slots = [nonNulls[0] || null, nonNulls[1] || null, nonNulls[2] || null, nonNulls[3] || null];
      this.render();
    }
  }

  // 모든 슬롯 비우기
  clearAllSlots() {
    this.slots = [null, null, null, null];
    this.render();
  }

  // 가마솥 연성 실행
  handleBrew() {
    const filledElements = this.slots.filter(Boolean);
    if (filledElements.length < 2 || this.isBrewing) return;

    const recipe = findRecipeByElements(filledElements);
    if (!recipe) {
      alert('현재 투입된 원소들로는 연성 가능한 레시피가 없습니다. 레시피 북을 참고하여 올바른 조합을 맞춰보세요!');
      return;
    }

    this.isBrewing = true;
    sound.playBrewing();
    this.render();

    setTimeout(() => {
      const result = state.craftPotion(recipe);
      this.isBrewing = false;

      if (result.success) {
        this.clearAllSlots();
        this.showCraftSuccessModal(result.potion, result.durationQuestions, result.isAllSGrade);
      } else if (result.isFailureEvent) {
        this.clearAllSlots();
        sound.playBrewFailure();
        this.showCraftFailureModal(result.recipe, result.successRate, result.message);
      } else {
        alert(result.message);
      }
      this.render();
    }, 1900);
  }

  // 물약 버프 활성화
  handleDrinkPotion(potionId) {
    sound.playPotionDrink();
    state.activateBuff(potionId);
    this.render();
  }

  render() {
    const cardStats = state.getCardStats();
    const elemCounts = cardStats.byElement;
    const craftedList = state.craftedPotions || [];
    const activeBuff = state.activeBuff;

    this.container.innerHTML = `
      <div class="workshop-view-wrapper">
        <!-- 상단 헤더: 발동 중인 버프 현황 -->
        <div class="workshop-buff-banner ${activeBuff ? 'has-buff' : 'no-buff'}">
          <div class="buff-left">
            <span class="buff-banner-icon">${activeBuff ? activeBuff.icon : '✨'}</span>
            <div>
              <span class="buff-banner-tag">현재 발동 중인 문해력 버프</span>
              <h4 class="buff-banner-title">
                ${activeBuff ? `<strong>[${activeBuff.name}]</strong> ${activeBuff.effect} <span class="buff-uses-tag">⏱️ 남은 효력: <strong>${activeBuff.remainingUses || 3}문제</strong></span>` : '현재 활성화된 물약 버프가 없습니다.'}
              </h4>
            </div>
          </div>
          ${activeBuff ? `
            <button class="btn btn-sm btn-outline btn-clear-buff" id="btn-clear-active-buff">
              버프 해제
            </button>
          ` : `
            <span class="buff-guide-text">원소를 조합해 마법 물약을 완성하고 문해력 버프를 발동하세요!</span>
          `}
        </div>

        <!-- 공방 서브 탭 내비게이션 -->
        <div class="workshop-nav-tabs">
          <button class="workshop-tab-btn ${this.currentSubTab === 'cauldron' ? 'active' : ''}" data-workshop-tab="cauldron">
            ⚗️ 다원소 마법 가마솥 (2~4원소 연성실)
          </button>
          <button class="workshop-tab-btn ${this.currentSubTab === 'recipes' ? 'active' : ''}" data-workshop-tab="recipes">
            📖 연금술 비전서 (마법 책 도감)
          </button>
          <button class="workshop-tab-btn ${this.currentSubTab === 'inventory' ? 'active' : ''}" data-workshop-tab="inventory">
            🎒 내 물약 보관함 (<span class="inventory-badge">${craftedList.length}개</span>)
          </button>
        </div>

        <!-- 탭 1: 마법 가마솥 (자유 연성실) -->
        ${this.currentSubTab === 'cauldron' ? this.renderCauldronTabHtml(elemCounts) : ''}

        <!-- 탭 2: 진짜 책 모양 연금술 비전서 (Grimoire) -->
        ${this.currentSubTab === 'recipes' ? this.renderRealisticGrimoireHtml(elemCounts, craftedList, activeBuff) : ''}

        <!-- 탭 3: 내 물약 보관함 -->
        ${this.currentSubTab === 'inventory' ? this.renderInventoryTabHtml(craftedList, activeBuff) : ''}
      </div>
    `;

    this.bindEvents();
  }

  // 1. 마법 가마솥 탭 (최대 4개 슬롯)
  renderCauldronTabHtml(elemCounts) {
    const filledElements = this.slots.filter(Boolean);
    const recipePreview = filledElements.length >= 2 ? findRecipeByElements(filledElements) : null;
    const isUltimateFour = filledElements.length === 4 && recipePreview?.id === 'potion_ultimate_1';
    const analysis = recipePreview ? state.analyzeRecipeMaterials(recipePreview) : null;

    let cauldronGlowColor = '#6366F1';
    if (isUltimateFour) cauldronGlowColor = '#F59E0B';
    else if (filledElements.length === 3) cauldronGlowColor = '#8B5CF6';
    else if (filledElements.length === 2 && recipePreview) cauldronGlowColor = '#10B981';

    return `
      <div class="cauldron-workspace-panel ${this.isBrewing ? 'brewing-active' : ''} ${isUltimateFour ? 'ultimate-four-aura' : ''}">
        <div class="cauldron-center-stage">
          <div class="magic-circle-rune ${isUltimateFour ? 'rainbow-rune' : ''}"></div>
          
          <div class="cauldron-pot-container">
            <div class="cauldron-glow" style="background: ${cauldronGlowColor}"></div>
            <div class="cauldron-pot">
              <span class="cauldron-glyph">${isUltimateFour ? '🌟' : '⚗️'}</span>
              ${this.isBrewing ? `
                <div class="boiling-bubbles">
                  <span class="bubble b1">🫧</span>
                  <span class="bubble b2">✨</span>
                  <span class="bubble b3">🫧</span>
                  <span class="bubble b4">🌟</span>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="cauldron-status-text">
            ${this.isBrewing 
              ? '✨ 4대 원소의 마법 가마솥에서 신비한 연성이 진행 중입니다...' 
              : recipePreview 
              ? `🌟 연성 감지: <strong>[${recipePreview.name}]</strong> (${recipePreview.grade})`
              : filledElements.length >= 2
              ? '⚠️ 현재 조합에 맞는 레시피가 없습니다. 원소 구성을 조정해 보세요.'
              : '가마솥에 투입할 2개~4개의 원소를 아래 가방에서 선택하세요.'}
          </div>
        </div>

        <!-- 4개의 원소 투입 슬롯 랙 -->
        <div class="cauldron-rack-header">
          <span class="rack-title">⚗️ 원소 투입 랙 (최대 4슬롯 조합)</span>
          ${filledElements.length > 0 ? `
            <button class="btn btn-sm btn-outline btn-clear-all-slots" id="btn-clear-all-slots">전체 비우기</button>
          ` : ''}
        </div>

        <div class="infusion-slots-row multi-rack">
          ${this.slots.map((elemKey, idx) => {
            const elem = elemKey ? ELEMENT_TYPES[elemKey] : null;
            return `
              <div class="infusion-slot ${elemKey ? 'filled elem-' + elemKey : 'empty'}" data-slot-index="${idx}">
                <span class="slot-number-tag">슬롯 ${idx + 1}</span>
                ${elem ? `
                  <div class="slot-content">
                    <span class="slot-elem-icon">${elem.icon}</span>
                    <strong class="slot-elem-name">${elem.name}</strong>
                    <button class="btn-remove-slot" title="제거" data-remove-slot="${idx}">&times;</button>
                  </div>
                ` : `
                  <div class="slot-placeholder">
                    <span class="empty-plus">+</span>
                    <span class="empty-label">${idx < 2 ? '필수' : '선택'}</span>
                  </div>
                `}
              </div>
              ${idx < 3 ? '<div class="slot-fusion-plus">+</div>' : ''}
            `;
          }).join('')}
        </div>

        <!-- 연성 버튼 및 순도 안정도 미터기 -->
        <div class="brew-action-row">
          ${analysis ? `
            <div class="cauldron-stability-banner" style="border-color: ${analysis.stabilityColor}; background: ${analysis.successRate === 100 ? '#FFFBEB' : '#FEF2F2'}; color: ${analysis.stabilityColor};">
              <span class="cs-label">${analysis.stabilityLabel}</span>
              <strong class="cs-rate">연성 성공률: ${analysis.successRate}%</strong>
            </div>
          ` : ''}
          <button class="btn btn-cta btn-brew-cauldron ${isUltimateFour ? 'btn-ultimate-brew' : ''}" 
                  id="btn-trigger-brew" 
                  ${(!recipePreview || this.isBrewing || (analysis && !analysis.canCraft)) ? 'disabled' : ''}>
            ${this.isBrewing 
              ? '⚗️ 마법 융합 중...' 
              : recipePreview 
              ? (!analysis?.canCraft 
                ? `⚠️ [${recipePreview.name}] 순도 부족 (C급 원소는 2장 필요)` 
                : `🔮 [${recipePreview.name}] 연성 시도 (성공 확률 ${analysis.successRate}%)`)
              : '원소를 조합하여 레시피를 완성하세요'}
          </button>
        </div>

        <!-- 하단: 보유 원소 재료 가방 (클릭하여 슬롯에 투입) -->
        <div class="cauldron-inventory-bar">
          <div class="bar-header">
            <h5>🎒 투입할 원소 선택 (보유 카드)</h5>
            <span class="bar-sub">원소를 클릭하면 차례대로 가마솥 슬롯에 채워집니다.</span>
          </div>
          <div class="elem-pick-grid">
            ${Object.keys(ELEMENT_TYPES).map(key => {
              const elem = ELEMENT_TYPES[key];
              const totalOwned = elemCounts[key] || 0;
              const usedInSlots = this.slots.filter(s => s === key).length;
              const remaining = totalOwned - usedInSlots;

              return `
                <button class="elem-pick-card elem-${key} ${remaining <= 0 ? 'empty-stock' : ''}" 
                        data-pick-elem="${key}" ${remaining <= 0 ? 'disabled' : ''}>
                  <span class="pick-icon">${elem.icon}</span>
                  <div class="pick-meta">
                    <strong class="pick-name">${elem.name} 원소</strong>
                    <span class="pick-count">가마솥: <strong>${usedInSlots}</strong> / 보유: <strong>${totalOwned}개</strong></span>
                  </div>
                </button>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  // 2. 진짜 책 모양 양면 펼침 레시피 북 (Realistic Grimoire Book)
  renderRealisticGrimoireHtml(elemCounts, craftedList, activeBuff) {
    activeBuff = activeBuff || state.activeBuff;
    const filteredRecipes = this.getFilteredRecipes();
    
    // 현재 선택된 레시피 찾기
    let currentRecipe = filteredRecipes.find(r => r.id === this.selectedRecipeId);
    if (!currentRecipe && filteredRecipes.length > 0) {
      currentRecipe = filteredRecipes[0];
      this.selectedRecipeId = currentRecipe.id;
    }
    const currentRecipeIndex = filteredRecipes.findIndex(r => r.id === currentRecipe?.id);

    const count2 = ALCHEMY_RECIPES.filter(r => (r.elementCount || r.elements.length) === 2).length;
    const count3 = ALCHEMY_RECIPES.filter(r => (r.elementCount || r.elements.length) === 3).length;
    const count4 = ALCHEMY_RECIPES.filter(r => (r.elementCount || r.elements.length) === 4).length;

    const isCurrentCrafted = currentRecipe ? craftedList.some(p => p.id === currentRecipe.id) : false;
    const canCraftCurrent = currentRecipe ? currentRecipe.required.every(req => (elemCounts[req.element] || 0) >= req.count) : false;
    const isUltimateFour = currentRecipe?.id === 'potion_ultimate_1';

    return `
      <div class="grimoire-book-wrapper">
        <!-- 책 상단 외피 및 북마크 리본 -->
        <div class="grimoire-top-banner">
          <div class="book-title-tag">
            <span class="book-emblem">📖</span>
            <strong>연금술사 비전서 (The Context Alchemist's Grimoire)</strong>
          </div>
          <span class="grimoire-summary-tag">
            총 ${ALCHEMY_RECIPES.length}편 중 <strong>${craftedList.length}편</strong> 습득 완료
          </span>
        </div>

        <!-- 진짜 양면 책 컨테이너 -->
        <div class="grimoire-leather-cover">
          <!-- 모서리 금동 장식 -->
          <div class="grimoire-corner top-left"></div>
          <div class="grimoire-corner top-right"></div>
          <div class="grimoire-corner bottom-left"></div>
          <div class="grimoire-corner bottom-right"></div>

          <!-- 북마크 리본 끈 -->
          <div class="grimoire-bookmark-ribbon"></div>

          <!-- 양면 펼침 페이지 -->
          <div class="grimoire-pages-spread">
            <!-- 책 중앙 제본 골짜기 및 그림자 -->
            <div class="grimoire-spine-shadow"></div>

            <!-- ================= 왼쪽 페이지: 목차 및 수식 인덱스 ================= -->
            <div class="grimoire-page left-page">
              <div class="page-header left-header">
                <span class="page-ornament">⚜️</span>
                <h4 class="page-heading">비전서 목차 (Index)</h4>
                <span class="page-num">Page I</span>
              </div>

              <!-- 북마크 탭 필터 (책갈피 리본 스타일) -->
              <div class="book-category-ribbons">
                <button class="ribbon-btn ${this.recipeFilter === 'all' ? 'active' : ''}" data-recipe-filter="all">전체</button>
                <button class="ribbon-btn ${this.recipeFilter === '2' ? 'active' : ''}" data-recipe-filter="2">2원소(${count2})</button>
                <button class="ribbon-btn ${this.recipeFilter === '3' ? 'active' : ''}" data-recipe-filter="3">3원소(${count3})</button>
                <button class="ribbon-btn gold-ribbon ${this.recipeFilter === '4' ? 'active' : ''}" data-recipe-filter="4">🌟 4원소(${count4})</button>
              </div>

              <!-- 레시피 목록 (클릭 시 우측 페이지가 바로 펼쳐짐) -->
              <div class="book-index-list">
                ${filteredRecipes.map((recipe, idx) => {
                  const isSelected = (currentRecipe?.id === recipe.id);
                  const potionInShelf = craftedList.find(p => p.id === recipe.id);
                  const analysis = state.analyzeRecipeMaterials(recipe);
                  const canCraft = analysis?.canCraft;

                  return `
                    <div class="book-recipe-row ${isSelected ? 'selected' : ''}" data-select-recipe="${recipe.id}">
                      <span class="row-num">${String(idx + 1).padStart(2, '0')}</span>
                      <span class="row-icon">${recipe.icon}</span>
                      <div class="row-info">
                        <strong class="row-name">${recipe.name}</strong>
                        <div class="row-formula-inline">
                          ${recipe.required.map(req => `<span class="rf-icon">${ELEMENT_TYPES[req.element].icon}</span>`).join('<span class="rf-plus">+</span>')}
                        </div>
                      </div>
                      ${potionInShelf && (potionInShelf.stock || 0) > 0
                        ? `<span class="row-badge badge-crafted">보유 (${potionInShelf.stock}병)</span>`
                        : canCraft 
                        ? `<span class="row-badge badge-ready">연성가능 (${analysis.successRate}%)</span>`
                        : `<span class="row-badge badge-lack">재료/순도부족</span>`}
                    </div>
                  `;
                }).join('')}
              </div>

              <div class="page-footer left-footer">
                <span class="page-quote">"근거의 원소가 모여 지혜의 영약이 되리라."</span>
              </div>
            </div>

            <!-- ================= 오른쪽 페이지: 선택된 레시피 본문 (완전 직관적!) ================= -->
            <div class="grimoire-page right-page ${isUltimateFour ? 'ultimate-grimoire-page' : ''}">
              ${currentRecipe ? (() => {
                const potionInShelf = craftedList.find(p => p.id === currentRecipe.id);
                const analysis = state.analyzeRecipeMaterials(currentRecipe);
                const isCurrentActive = activeBuff?.id === currentRecipe.id;
                const isCurrentCrafted = !!potionInShelf && (potionInShelf.stock || 0) > 0;

                return `
                  <div class="page-header right-header">
                    <button class="btn-page-turn" id="btn-page-prev" title="이전 레시피">◀ 이전</button>
                    <span class="page-recipe-grade-seal">${currentRecipe.grade}</span>
                    <button class="btn-page-turn" id="btn-page-next" title="다음 레시피">다음 ▶</button>
                  </div>

                  <!-- 1. 초직관적 비주얼 공식 배너 (원소 아이콘 + + + = 물약) -->
                  <div class="visual-formula-display">
                    <div class="formula-elements-track">
                      ${currentRecipe.required.map((req, rIdx) => {
                        const elem = ELEMENT_TYPES[req.element];
                        const have = elemCounts[req.element] || 0;
                        const isEnough = have >= req.count;

                        return `
                          <div class="formula-elem-circle ${isEnough ? 'stock-enough' : 'stock-lacking'}">
                            <span class="f-elem-icon">${elem.icon}</span>
                            <span class="f-elem-name">${elem.name}</span>
                            <span class="f-elem-count">${have}/${req.count}</span>
                          </div>
                          ${rIdx < currentRecipe.required.length - 1 ? '<span class="f-operator-plus">+</span>' : ''}
                        `;
                      }).join('')}
                    </div>

                    <span class="f-operator-equal">=</span>

                    <div class="formula-result-circle ${isUltimateFour ? 'rainbow-result' : ''}">
                      <span class="f-result-icon">${currentRecipe.icon}</span>
                      <strong class="f-result-name">${currentRecipe.name}</strong>
                    </div>
                  </div>

                  <!-- 2. 본문 상세 내용 -->
                  <div class="grimoire-article-body">
                    <h3 class="article-title">${currentRecipe.icon} ${currentRecipe.name}</h3>
                    <p class="article-lore">${currentRecipe.description}</p>

                    <div class="grimoire-buff-banner">
                      <span class="buff-box-label">✨ 문해력 마법 효과</span>
                      <strong class="buff-box-value">${currentRecipe.effect}</strong>
                    </div>

                    <!-- 융합 안정도 & 성공 확률 미터기 -->
                    <div class="stability-gauge-card" style="border-color: ${analysis.stabilityColor}; background: ${analysis.successRate === 100 ? '#FFFBEB' : analysis.successRate >= 80 ? '#F0FDF4' : '#FEF2F2'};">
                      <div class="gauge-meta-row">
                        <span class="gauge-title">⚗️ 융합 안정도 & 연성 성공률</span>
                        <strong class="gauge-percent" style="color: ${analysis.stabilityColor}">${analysis.successRate}%</strong>
                      </div>
                      <div class="gauge-progress-track">
                        <div class="gauge-progress-fill" style="width: ${analysis.successRate}%; background: ${analysis.stabilityColor}"></div>
                      </div>
                      <span class="gauge-sub-notice" style="color: ${analysis.stabilityColor}">${analysis.stabilityLabel}</span>
                    </div>

                    <!-- 3. 재료 보유 & 순도 점검표 (체크리스트) -->
                    <div class="material-audit-box">
                      <span class="audit-heading">원소 재료 충족 및 순도 현황:</span>
                      <div class="audit-chips-list">
                        ${analysis.elementDetails.map(d => {
                          const elem = ELEMENT_TYPES[d.element];
                          return `
                            <div class="audit-chip ${d.isSatisfied ? 'is-pass' : 'is-fail'}">
                              <span class="audit-status-icon">${d.isSatisfied ? '✅' : '❌'}</span>
                              <div class="audit-chip-content">
                                <div class="audit-top">
                                  <span class="audit-elem-text">${elem.icon} ${d.name}</span>
                                  <span class="audit-purity-tag ${d.bestGrade ? 'purity-' + d.bestGrade.toLowerCase() : ''}">${d.gradePurityLabel}</span>
                                </div>
                                <span class="audit-count">보유: <strong>${d.ownedCount}장</strong> / 필요: <strong>${d.requiredCards}장</strong> ${d.bestGrade === 'C' ? '• C급은 순도가 낮아 2장 필요' : ''}</span>
                              </div>
                            </div>
                          `;
                        }).join('')}
                      </div>
                    </div>
                  </div>

                  <!-- 4. 하단 직관적인 실행 버튼 -->
                  <div class="grimoire-cta-footer">
                    ${isCurrentActive ? `
                      <button class="btn btn-primary btn-grimoire-cta" disabled>
                        ✨ 현재 버프 발동 중 (남은 효력: ${activeBuff.remainingUses || 3}문제)
                      </button>
                    ` : (potionInShelf && (potionInShelf.stock || 0) > 0) ? `
                      <div class="grimoire-stock-actions">
                        <button class="btn btn-primary btn-grimoire-cta btn-drink-active" data-recipe-potion-id="${currentRecipe.id}">
                          🍷 물약 마시기 (보유: ${potionInShelf.stock}병 / ⏱️ ${potionInShelf.durationQuestions || 3}문제 지속)
                        </button>
                        ${analysis.canCraft ? `
                          <button class="btn btn-secondary btn-grimoire-cta btn-craft-direct" data-craft-recipe-id="${currentRecipe.id}">
                            ⚗️ 추가 연성 (+1병, 성공률 ${analysis.successRate}%)
                          </button>
                        ` : ''}
                      </div>
                    ` : analysis.canCraft ? `
                      <button class="btn btn-cta btn-grimoire-cta btn-craft-direct ${isUltimateFour ? 'btn-ultimate-brew' : ''}" 
                              data-craft-recipe-id="${currentRecipe.id}">
                        ⚗️ 가마솥에 채워 바로 연성하기! (성공률 ${analysis.successRate}%)
                      </button>
                    ` : `
                      <div class="grimoire-lacking-alert">
                        <span>🔒 원소 재료 또는 순도가 부족합니다. (희미한 C급 원소는 2장이 필요합니다)</span>
                        <button class="btn btn-sm btn-secondary" id="btn-book-go-quiz">퀴즈 풀러 가기 ➡️</button>
                      </div>
                    `}
                  </div>

                  <div class="page-footer right-footer">
                    <span class="page-num-text">제 ${currentRecipeIndex + 1} 장 / ${filteredRecipes.length}</span>
                  </div>
                `;
              })() : `
                <div class="no-recipe-in-book">
                  <p>선택된 레시피가 없습니다.</p>
                </div>
              `}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  // 3. 내 물약 보관함 탭
  renderInventoryTabHtml(craftedList, activeBuff) {
    if (craftedList.length === 0) {
      return `
        <div class="empty-inventory-box">
          <div class="empty-potion-icon">🏺</div>
          <h3>아직 제작한 물약이 없습니다!</h3>
          <p>지문 문맥 퀴즈를 풀어 원소 카드를 모은 뒤, <strong>'마법 가마솥'</strong>에서 첫 물약을 완성해 보세요.</p>
          <button class="btn btn-primary" id="btn-go-brew-tab">
            가마솥으로 물약 연성하러 가기 ⚗️
          </button>
        </div>
      `;
    }

    const totalBottles = craftedList.reduce((acc, p) => acc + (p.stock || 0), 0);

    return `
      <div class="inventory-shelf-container">
        <div class="section-title-row">
          <div>
            <h4>🏺 내 연금술 물약 보관함</h4>
            <span class="recipe-hint">연성한 물약은 보관함에 저장되며, 마실 때마다 1병씩 소모되어 문해력 버프가 발동합니다.</span>
          </div>
          <div class="crafted-summary-group">
            <span class="crafted-summary-text">제작된 물약 종류: <strong>${craftedList.length}종</strong></span>
            <span class="crafted-summary-bottles">총 보유량: <strong>${totalBottles}병</strong></span>
          </div>
        </div>

        <div class="potion-inventory-grid">
          ${craftedList.map(potion => {
            const isActive = activeBuff?.id === potion.id;
            const stock = potion.stock || 0;
            const duration = potion.durationQuestions || 3;

            return `
              <div class="potion-shelf-card ${potion.id === 'potion_ultimate_1' ? 'ultimate-shelf-card' : ''} ${isActive ? 'active-buff-card' : ''} ${stock <= 0 ? 'card-stock-depleted' : ''}">
                <div class="potion-card-top">
                  <span class="shelf-potion-icon">${potion.icon}</span>
                  <div class="potion-meta-chips">
                    <span class="potion-stock-badge ${stock > 0 ? 'has-stock' : 'no-stock'}">
                      ${stock > 0 ? `📦 보유: ${stock}병` : '🚫 수량 소진'}
                    </span>
                    <span class="potion-grade-chip">${potion.grade}</span>
                  </div>
                </div>

                <h4 class="shelf-potion-name">${potion.name}</h4>
                <p class="shelf-potion-desc">${potion.description}</p>

                <div class="shelf-buff-pill">
                  <span class="pill-label">효과</span>
                  <span class="pill-text">${potion.effect}</span>
                </div>

                <div class="shelf-duration-indicator">
                  <span>⏱️ 1병 복용 시: <strong>${duration}문제</strong> 동안 버프 지속</span>
                </div>

                <div class="shelf-footer">
                  <span class="potion-crafted-date">연성일: ${potion.craftedAt || '-'}</span>
                  ${isActive ? `
                    <div class="active-badge-wrap">
                      <span class="badge-active-now">✨ 발동 중 (${activeBuff.remainingUses || duration}문제 남음)</span>
                      <button class="btn btn-xs btn-outline btn-cancel-buff-shelf" data-cancel-buff="true">해제</button>
                    </div>
                  ` : stock > 0 ? `
                    <button class="btn btn-sm btn-primary btn-drink-potion" data-potion-id="${potion.id}">
                      🍷 마시기 (1병 소모)
                    </button>
                  ` : `
                    <button class="btn btn-sm btn-secondary btn-rebrew-direct" data-brew-recipe-id="${potion.id}">
                      ⚗️ 가마솥에서 다시 연성하기
                    </button>
                  `}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  bindEvents() {
    // 공방 서브 탭 전환
    this.container.querySelectorAll('[data-workshop-tab]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setSubTab(btn.getAttribute('data-workshop-tab'));
      });
    });

    // 레시피 북 북마크 필터 리본
    this.container.querySelectorAll('[data-recipe-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.setRecipeFilter(btn.getAttribute('data-recipe-filter'));
      });
    });

    // 레시피 북 목차에서 특정 레시피 선택
    this.container.querySelectorAll('[data-select-recipe]').forEach(row => {
      row.addEventListener('click', () => {
        const recipeId = row.getAttribute('data-select-recipe');
        this.selectRecipe(recipeId);
      });
    });

    // 책 이전 장 / 다음 장 넘기기
    const btnPagePrev = this.container.querySelector('#btn-page-prev');
    const btnPageNext = this.container.querySelector('#btn-page-next');
    if (btnPagePrev) {
      btnPagePrev.addEventListener('click', () => this.navigateRecipe(-1));
    }
    if (btnPageNext) {
      btnPageNext.addEventListener('click', () => this.navigateRecipe(1));
    }

    // 가마솥 슬롯 개별 제거 버튼
    this.container.querySelectorAll('[data-remove-slot]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const slotIdx = parseInt(btn.getAttribute('data-remove-slot'), 10);
        this.clearSlot(slotIdx);
      });
    });

    // 가마솥 전체 비우기 버튼
    const btnClearAll = this.container.querySelector('#btn-clear-all-slots');
    if (btnClearAll) {
      btnClearAll.addEventListener('click', () => this.clearAllSlots());
    }

    // 원소 클릭하여 가마솥 슬롯에 채우기
    this.container.querySelectorAll('[data-pick-elem]').forEach(btn => {
      btn.addEventListener('click', () => {
        const elemKey = btn.getAttribute('data-pick-elem');
        this.selectElementForSlot(elemKey);
      });
    });

    // 연성 실행
    const btnBrew = this.container.querySelector('#btn-trigger-brew');
    if (btnBrew) {
      btnBrew.addEventListener('click', () => this.handleBrew());
    }

    // 활성 버프 해제
    const btnClearBuff = this.container.querySelector('#btn-clear-active-buff');
    if (btnClearBuff) {
      btnClearBuff.addEventListener('click', () => {
        state.clearActiveBuff();
        this.render();
      });
    }

    // 보관함 내부에서 버프 해제
    this.container.querySelectorAll('[data-cancel-buff]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.clearActiveBuff();
        this.render();
      });
    });

    // 레시피 북에서 바로 연성 (가마솥 슬롯 자동 채우기 후 연성)
    this.container.querySelectorAll('.btn-craft-direct, .btn-rebrew-direct').forEach(btn => {
      btn.addEventListener('click', () => {
        const recipeId = btn.getAttribute('data-craft-recipe-id') || btn.getAttribute('data-brew-recipe-id');
        const recipe = ALCHEMY_RECIPES.find(r => r.id === recipeId);
        if (recipe) {
          const newSlots = [null, null, null, null];
          recipe.elements.forEach((elem, i) => {
            if (i < 4) newSlots[i] = elem;
          });
          this.slots = newSlots;
          this.setSubTab('cauldron');
          setTimeout(() => this.handleBrew(), 200);
        }
      });
    });

    // 레시피 북 또는 보관함에서 물약 마시기
    this.container.querySelectorAll('.btn-drink-active, .btn-drink-potion').forEach(btn => {
      btn.addEventListener('click', () => {
        const pId = btn.getAttribute('data-recipe-potion-id') || btn.getAttribute('data-potion-id');
        if (pId) this.handleDrinkPotion(pId);
      });
    });

    // 레시피 북에서 퀴즈로 바로가기
    const btnBookGoQuiz = this.container.querySelector('#btn-book-go-quiz');
    if (btnBookGoQuiz) {
      btnBookGoQuiz.addEventListener('click', () => {
        window.dispatchEvent(new CustomEvent('nav:tab', { detail: 'quiz' }));
      });
    }

    // 빈 인벤토리에서 가마솥 탭으로 가기
    const btnGoBrew = this.container.querySelector('#btn-go-brew-tab');
    if (btnGoBrew) {
      btnGoBrew.addEventListener('click', () => this.setSubTab('cauldron'));
    }
  }

  // 연금술 연성 성공 모달 (수집 및 복용 선택)
  showCraftSuccessModal(potion, durationQuestions, isAllSGrade) {
    let modal = document.getElementById('modal-craft-success');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-craft-success';
      modal.className = 'modal-backdrop active';
      document.body.appendChild(modal);
    }

    const isUltimate = potion.id === 'potion_ultimate_1';
    const duration = durationQuestions || potion.durationQuestions || 3;

    modal.innerHTML = `
      <div class="modal-dialog modal-craft-dialog ${isUltimate ? 'modal-ultimate-dialog' : ''}">
        <div class="modal-content craft-modal-box">
          <div class="craft-sparkle-anim">${isUltimate ? '🌟 🔮 🌟' : '✨ ⚗️ ✨'}</div>
          <h3>${isUltimate ? '🌟 궁극의 대연금술 성공! 🌟' : '⚗️ 연금술 연성 성공!'}</h3>
          <p class="craft-modal-subtitle">
            ${isUltimate 
              ? '4대 원소가 완전무결하게 합일되어 전설의 비보를 완성했습니다!' 
              : '마법 가마솥에서 신비한 물약이 완성되어 물약 보관함에 1병 저장되었습니다.'}
          </p>

          <div class="crafted-potion-trophy ${isUltimate ? 'trophy-ultimate-rainbow' : ''}">
            <span class="trophy-potion-icon">${potion.icon}</span>
            <h2 class="trophy-potion-name">${potion.name}</h2>
            <div class="trophy-meta-badges">
              <span class="trophy-grade-badge">${potion.grade}</span>
              <span class="trophy-stock-badge">보관함 재고: <strong>${potion.stock || 1}병</strong></span>
            </div>
          </div>

          <div class="trophy-buff-info">
            <span class="info-label">1병 복용 시 마법 효과</span>
            <strong class="info-value">${potion.effect}</strong>
            <p class="info-desc">${potion.description}</p>
            <div class="info-duration-pill">
              ⏱️ 1병 복용 시 <strong>${duration}문제</strong> 동안 지속
              ${isAllSGrade ? '<span class="s-bonus-pill">🌟 S급 원소 보너스 (+2문제!)</span>' : ''}
            </div>
          </div>

          <div class="craft-modal-notice-banner">
            📦 물약은 보관함에 수집되었으며, 바로 마시거나 필요할 때 언제든 보관함에서 꺼내 마실 수 있습니다.
          </div>

          <div class="craft-modal-actions">
            <button class="btn btn-secondary" id="btn-close-craft-modal">📦 보관함에 두기</button>
            <button class="btn btn-cta" id="btn-drink-craft-modal">🍷 지금 바로 마시기 (${duration}문제 발동)</button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const closeModal = () => modal.classList.remove('active');
    const btnClose = modal.querySelector('#btn-close-craft-modal');
    const btnDrink = modal.querySelector('#btn-drink-craft-modal');

    if (btnClose) {
      btnClose.addEventListener('click', () => {
        closeModal();
        this.render();
      });
    }

    if (btnDrink) {
      btnDrink.addEventListener('click', () => {
        closeModal();
        this.handleDrinkPotion(potion.id);
        window.dispatchEvent(new CustomEvent('nav:tab', { detail: 'quiz' }));
      });
    }
  }

  // 연금술 연성 실패 (가마솥 폭발/불안정) 모달
  showCraftFailureModal(recipe, successRate, message) {
    let modal = document.getElementById('modal-craft-failure');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'modal-craft-failure';
      modal.className = 'modal-backdrop active';
      document.body.appendChild(modal);
    }

    modal.innerHTML = `
      <div class="modal-dialog modal-failure-dialog">
        <div class="modal-content failure-modal-box">
          <div class="failure-explosion-icon">💥 💨 💥</div>
          <h3 class="failure-modal-title">가마솥 연성 실패!</h3>
          <p class="failure-modal-subtitle">
            ${recipe ? `<strong>[${recipe.name}]</strong> 연성 중 원소의 순도가 불안정하여 마법 반응이 폭발했습니다!` : '원소 마법 반응이 불안정하여 연성에 실패했습니다.'}
          </p>

          <div class="failure-status-card">
            <div class="failure-rate-row">
              <span>연성 안정도(성공 확률):</span>
              <strong class="failure-rate-val">${successRate}%</strong>
            </div>
            <p class="failure-detail-msg">${message || '희미한(C급) 원소는 마법 순도가 낮아 연성 실패 확률이 높습니다.'}</p>
          </div>

          <div class="failure-alchemy-tip">
            <div class="tip-header">
              <span class="tip-icon">💡</span>
              <strong>연금술사의 조언:</strong>
            </div>
            <p class="tip-text">
              지문에서 <strong>근거 문장을 먼저 찾고 신중하게 정답을 맞히면 온전한 S급 원소</strong>를 얻을 수 있습니다.<br>
              S급 원소 카드로 연성하면 <strong>100% 무조건 성공</strong>하며, 버프 지속 시간도 <strong>5문제로 대폭 증가</strong>합니다!
            </p>
          </div>

          <div class="craft-modal-actions">
            <button class="btn btn-secondary" id="btn-close-failure-modal">확인 (다시 시도)</button>
            <button class="btn btn-primary" id="btn-failure-go-quiz">S급 카드 모으러 가기 ➡️</button>
          </div>
        </div>
      </div>
    `;

    modal.classList.add('active');

    const closeModal = () => modal.classList.remove('active');
    const btnClose = modal.querySelector('#btn-close-failure-modal');
    const btnGoQuiz = modal.querySelector('#btn-failure-go-quiz');

    if (btnClose) {
      btnClose.addEventListener('click', () => {
        closeModal();
        this.render();
      });
    }

    if (btnGoQuiz) {
      btnGoQuiz.addEventListener('click', () => {
        closeModal();
        window.dispatchEvent(new CustomEvent('nav:tab', { detail: 'quiz' }));
      });
    }
  }
}
