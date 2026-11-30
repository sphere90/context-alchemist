// 문맥 연금술사 - localStorage 상태 관리 및 실시간 동기화 모듈
import { QUIZ_DATA, INITIAL_CLASSROOM_DUMMY, ELEMENT_TYPES } from './data.js';

const STORAGE_KEYS = {
  CURRENT_STUDENT: 'context_alchemy_student',
  PROGRESS_BY_GRADE: 'context_alchemy_progress',
  COLLECTED_CARDS: 'context_alchemy_cards',
  UNLOCKED_DICTIONARY: 'context_alchemy_dictionary',
  CLASSROOM_RECORDS: 'context_alchemy_classroom',
  CRAFTED_POTIONS: 'context_alchemy_crafted_potions',
  ACTIVE_BUFF: 'context_alchemy_active_buff',
  CUSTOM_QUESTIONS: 'context_alchemy_custom_questions'
};

const storage = typeof localStorage !== 'undefined' ? localStorage : {
  _data: {},
  getItem(k) { return this._data[k] || null; },
  setItem(k, v) { this._data[k] = String(v); },
  removeItem(k) { delete this._data[k]; },
  clear() { this._data = {}; }
};

class StateManager {
  constructor() {
    this.listeners = [];
    this.init();
  }

  init() {
    // 1. 현재 접속 학생
    const savedStudent = storage.getItem(STORAGE_KEYS.CURRENT_STUDENT);
    this.currentStudent = savedStudent ? JSON.parse(savedStudent) : null;

    // 2. 학년군별 진행 상태
    const savedProgress = storage.getItem(STORAGE_KEYS.PROGRESS_BY_GRADE);
    this.progressByGrade = savedProgress ? JSON.parse(savedProgress) : {
      '3-4': { currentIndex: 0, completedIds: [], attemptLogs: [] },
      '5-6': { currentIndex: 0, completedIds: [], attemptLogs: [] }
    };

    // 3. 수집한 단어 카드 인벤토리 (공방 연성 재료로 소모 가능)
    const savedCards = storage.getItem(STORAGE_KEYS.COLLECTED_CARDS);
    this.collectedCards = savedCards ? JSON.parse(savedCards) : [];

    // 4. 단어 사전 도감 (카드를 공방에서 소모해도 영구 보존되는 학습 기록)
    const savedDict = storage.getItem(STORAGE_KEYS.UNLOCKED_DICTIONARY);
    this.unlockedDictionary = savedDict ? JSON.parse(savedDict) : {};

    // 기존 collectedCards가 있다면 도감 초기 마이그레이션
    if (Object.keys(this.unlockedDictionary).length === 0 && this.collectedCards.length > 0) {
      this.collectedCards.forEach(c => {
        if (c.questionId) {
          this.unlockedDictionary[c.questionId] = { ...c };
        }
      });
      storage.setItem(STORAGE_KEYS.UNLOCKED_DICTIONARY, JSON.stringify(this.unlockedDictionary));
    }

    // 5. 연금술 공방 제작 완료 물약
    const savedPotions = storage.getItem(STORAGE_KEYS.CRAFTED_POTIONS);
    this.craftedPotions = savedPotions ? JSON.parse(savedPotions) : [];

    // 6. 활성화된 문해력 물약 버프
    const savedBuff = storage.getItem(STORAGE_KEYS.ACTIVE_BUFF);
    this.activeBuff = savedBuff ? JSON.parse(savedBuff) : null;

    // 7. 학급 데이터
    const savedClassroom = storage.getItem(STORAGE_KEYS.CLASSROOM_RECORDS);
    if (!savedClassroom) {
      storage.setItem(STORAGE_KEYS.CLASSROOM_RECORDS, JSON.stringify(INITIAL_CLASSROOM_DUMMY));
    }

    // 8. 교사 출제 커스텀 문제
    const savedCustom = storage.getItem(STORAGE_KEYS.CUSTOM_QUESTIONS);
    this.customQuestions = savedCustom ? JSON.parse(savedCustom) : { '3-4': [], '5-6': [] };
  }

  subscribe(listener) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  notify(event, data) {
    this.listeners.forEach(fn => fn(event, data));
  }

  // 학생 세션 시작 또는 업데이트
  setStudent(name, gradeGroup) {
    const trimmedName = (name || '').trim() || '지혜로운 연금술사';
    const id = this.currentStudent?.name === trimmedName ? this.currentStudent.id : 'student_' + Date.now();
    
    this.currentStudent = {
      id,
      name: trimmedName,
      gradeGroup: gradeGroup || '3-4',
      lastActive: new Date().toISOString()
    };

    storage.setItem(STORAGE_KEYS.CURRENT_STUDENT, JSON.stringify(this.currentStudent));
    this.syncCurrentStudentToClassroom();
    this.notify('student:changed', this.currentStudent);
    return this.currentStudent;
  }

  // 학년군 변경
  changeGradeGroup(gradeGroup) {
    if (!this.currentStudent) return;
    this.currentStudent.gradeGroup = gradeGroup;
    storage.setItem(STORAGE_KEYS.CURRENT_STUDENT, JSON.stringify(this.currentStudent));
    this.syncCurrentStudentToClassroom();
    this.notify('grade:changed', gradeGroup);
  }

  // 전체 문제 목록 가져오기 (기본 문제 + 교사 출제 커스텀 문제)
  getQuestions(gradeGroup) {
    if (gradeGroup === 'all') {
      const g34 = [...(QUIZ_DATA['3-4'] || []), ...((this.customQuestions && this.customQuestions['3-4']) || [])].map(q => ({ ...q, gradeGroup: q.gradeGroup || '3-4' }));
      const g56 = [...(QUIZ_DATA['5-6'] || []), ...((this.customQuestions && this.customQuestions['5-6']) || [])].map(q => ({ ...q, gradeGroup: q.gradeGroup || '5-6' }));
      return [...g34, ...g56];
    }
    const grade = gradeGroup || (this.currentStudent?.gradeGroup || '3-4');
    const defaults = QUIZ_DATA[grade] || [];
    const customs = (this.customQuestions && this.customQuestions[grade]) || [];
    return [...defaults, ...customs].map(q => ({ ...q, gradeGroup: q.gradeGroup || grade }));
  }

  // 학생용 퀴즈 풀이 순서 (🎲 무작위 셔플된 문제 목록)
  getQuizQuestions(gradeGroup) {
    const grade = gradeGroup || (this.currentStudent?.gradeGroup || '3-4');
    const all = this.getQuestions(grade);

    if (!this.progressByGrade[grade]) {
      this.progressByGrade[grade] = { currentIndex: 0, completedIds: [], attemptLogs: [], shuffledOrderIds: [] };
    }

    let orderIds = this.progressByGrade[grade].shuffledOrderIds || [];
    const allIds = all.map(q => q.id);
    const allIdSet = new Set(allIds);

    // ID 목록이 일치하지 않거나 비어있으면 랜덤 셔플
    const isMatching = orderIds.length === allIds.length && orderIds.every(id => allIdSet.has(id));
    if (!isMatching) {
      orderIds = [...allIds].sort(() => 0.5 - Math.random());
      this.progressByGrade[grade].shuffledOrderIds = orderIds;
      storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
    }

    const qMap = new Map(all.map(q => [q.id, q]));
    return orderIds.map(id => qMap.get(id)).filter(Boolean);
  }

  // 퀴즈 문제 순서 무작위 재배치
  shuffleQuizQuestions(gradeGroup, resetCompleted = false) {
    const grade = gradeGroup || (this.currentStudent?.gradeGroup || '3-4');
    const all = this.getQuestions(grade);
    const shuffledIds = [...all.map(q => q.id)].sort(() => 0.5 - Math.random());
    if (!this.progressByGrade[grade]) {
      this.progressByGrade[grade] = { currentIndex: 0, completedIds: [], attemptLogs: [] };
    }
    this.progressByGrade[grade].shuffledOrderIds = shuffledIds;
    this.progressByGrade[grade].currentIndex = 0;
    if (resetCompleted || (this.progressByGrade[grade].completedIds && this.progressByGrade[grade].completedIds.length >= all.length)) {
      this.progressByGrade[grade].completedIds = [];
    }
    storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
    this.notify('questions:shuffled', shuffledIds);
    return this.getQuizQuestions(grade);
  }

  // 교사 출제 커스텀 문제 추가
  addCustomQuestion(gradeGroup, questionData) {
    if (!this.customQuestions) {
      this.customQuestions = { '3-4': [], '5-6': [] };
    }
    if (!this.customQuestions[gradeGroup]) {
      this.customQuestions[gradeGroup] = [];
    }

    const newQuestion = {
      ...questionData,
      id: questionData.id || `custom_${Date.now()}`,
      gradeGroup,
      isCustom: true,
      createdAt: new Date().toISOString()
    };

    this.customQuestions[gradeGroup].push(newQuestion);
    storage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(this.customQuestions));

    // 셔플 순서에 새 문제 랜덤 위치 삽입
    if (this.progressByGrade[gradeGroup]?.shuffledOrderIds) {
      const idx = Math.floor(Math.random() * (this.progressByGrade[gradeGroup].shuffledOrderIds.length + 1));
      this.progressByGrade[gradeGroup].shuffledOrderIds.splice(idx, 0, newQuestion.id);
      storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
    }

    this.notify('questions:updated', { gradeGroup, question: newQuestion });
    return newQuestion;
  }

  // 교사 출제 커스텀 문제 삭제
  deleteCustomQuestion(gradeGroup, questionId) {
    if (!this.customQuestions || !this.customQuestions[gradeGroup]) return false;
    this.customQuestions[gradeGroup] = this.customQuestions[gradeGroup].filter(q => q.id !== questionId);
    storage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(this.customQuestions));

    if (this.progressByGrade[gradeGroup]?.shuffledOrderIds) {
      this.progressByGrade[gradeGroup].shuffledOrderIds = this.progressByGrade[gradeGroup].shuffledOrderIds.filter(id => id !== questionId);
      storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
    }

    this.notify('questions:updated', { gradeGroup, questionId });
    return true;
  }

  // 현재 문제 가져오기 (랜덤 셔플 순서 적용)
  getCurrentQuestion() {
    if (!this.currentStudent) return null;
    const grade = this.currentStudent.gradeGroup;
    const questions = this.getQuizQuestions(grade);
    const progress = this.progressByGrade[grade] || { currentIndex: 0, completedIds: [], attemptLogs: [] };
    
    const isAllCompleted = questions.length === 0 || 
                           progress.completedIds.length >= questions.length || 
                           progress.currentIndex >= questions.length;

    const index = Math.min(progress.currentIndex, Math.max(0, questions.length - 1));
    const question = (!isAllCompleted && questions[index]) ? questions[index] : null;

    return {
      question,
      index,
      total: questions.length,
      isAllCompleted,
      isCurrentCompleted: question ? progress.completedIds.includes(question.id) : false
    };
  }

  // 문제 인덱스 직접 이동 (복습 또는 선택)
  setCurrentQuestionIndex(index) {
    if (!this.currentStudent) return;
    const grade = this.currentStudent.gradeGroup;
    const questions = this.getQuizQuestions(grade);
    if (index >= 0 && index < questions.length) {
      this.progressByGrade[grade].currentIndex = index;
      storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
      this.notify('question:changed', index);
    }
  }

  // 다음 문제로 이동
  nextQuestion() {
    if (!this.currentStudent) return;
    const grade = this.currentStudent.gradeGroup;
    const questions = this.getQuizQuestions(grade);
    const current = this.progressByGrade[grade].currentIndex;
    
    if (current + 1 < questions.length) {
      this.progressByGrade[grade].currentIndex = current + 1;
    } else {
      // 마지막 문제 완료 상태
      this.progressByGrade[grade].currentIndex = questions.length;
    }
    
    storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
    this.notify('question:next', this.progressByGrade[grade].currentIndex);
  }

  // 문제 풀이 완료 및 결과 저장
  saveAttempt({ questionId, word, meaning, example, stage1Wrongs, stage2Wrongs, earnedGrade, earnedElement }) {
    if (!this.currentStudent) return;
    const grade = this.currentStudent.gradeGroup;
    const totalWrongs = stage1Wrongs + stage2Wrongs;
    const isFirstTrySuccess = totalWrongs === 0;
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newLog = {
      questionId,
      word,
      stage1Wrongs,
      stage2Wrongs,
      totalWrongs,
      isFirstTrySuccess,
      earnedGrade,
      earnedElement,
      completedAt: dateStr
    };

    // 1. 진행 상태 업데이트
    const progress = this.progressByGrade[grade];
    if (!progress.completedIds.includes(questionId)) {
      progress.completedIds.push(questionId);
    }
    
    // 이전 기록이 있다면 덮어쓰거나 추가 (재풀이 시 최신 기록 유지)
    const existingLogIdx = progress.attemptLogs.findIndex(l => l.questionId === questionId);
    if (existingLogIdx >= 0) {
      progress.attemptLogs[existingLogIdx] = newLog;
    } else {
      progress.attemptLogs.push(newLog);
    }
    storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));

    // 2. 단어 사전 도감 등록 및 승급 (영구 보존)
    const gradeHierarchy = { 'S': 3, 'A': 2, 'C': 1 };
    const existingDict = this.unlockedDictionary[questionId];
    if (!existingDict || (gradeHierarchy[earnedGrade] > (gradeHierarchy[existingDict.grade] || 0))) {
      this.unlockedDictionary[questionId] = {
        questionId,
        word,
        meaning,
        example,
        element: earnedElement,
        grade: earnedGrade,
        gradeGroup: grade,
        completedAt: dateStr
      };
      storage.setItem(STORAGE_KEYS.UNLOCKED_DICTIONARY, JSON.stringify(this.unlockedDictionary));
    }

    // 3. 인벤토리 카드 추가 (공방 연성 재료)
    this.collectedCards.push({
      id: `card_${questionId}_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      questionId,
      word,
      meaning,
      example,
      element: earnedElement,
      grade: earnedGrade,
      gradeGroup: grade,
      completedAt: dateStr
    });
    storage.setItem(STORAGE_KEYS.COLLECTED_CARDS, JSON.stringify(this.collectedCards));
    this.notify('cards:changed', this.collectedCards);

    // 3. 발동 중인 물약 버프 효력 차감 (문제 풀이 시마다 1회 차감, 0회 시 만료)
    if (this.activeBuff) {
      this.activeBuff.remainingUses = (this.activeBuff.remainingUses || 3) - 1;
      if (this.activeBuff.remainingUses <= 0) {
        const expiredName = this.activeBuff.name;
        this.activeBuff = null;
        storage.removeItem(STORAGE_KEYS.ACTIVE_BUFF);
        this.notify('buff:expired', { name: expiredName });
        this.notify('buff:changed', null);
      } else {
        storage.setItem(STORAGE_KEYS.ACTIVE_BUFF, JSON.stringify(this.activeBuff));
        this.notify('buff:changed', this.activeBuff);
      }
    }

    // 4. 선생님 모드 실시간 학급 데이터 동기화
    this.syncCurrentStudentToClassroom();

    this.notify('attempt:saved', { newLog, student: this.currentStudent });
  }

  // 실시간 학생 데이터를 학급 레코드에 동기화
  syncCurrentStudentToClassroom() {
    if (!this.currentStudent) return;
    
    const savedClassroom = storage.getItem(STORAGE_KEYS.CLASSROOM_RECORDS);
    let classroom = savedClassroom ? JSON.parse(savedClassroom) : [...INITIAL_CLASSROOM_DUMMY];

    const currentGrade = this.currentStudent.gradeGroup;
    const progress = this.progressByGrade[currentGrade] || { completedIds: [], attemptLogs: [] };
    const logs = progress.attemptLogs || [];

    const solvedCount = logs.length;
    const firstTrySuccessCount = logs.filter(l => l.isFirstTrySuccess).length;
    const firstTryRate = solvedCount > 0 ? Math.round((firstTrySuccessCount / solvedCount) * 100) : 0;

    let statusBadge = '💡 문맥 지도 필요';
    let statusClass = 'status-warning';
    if (firstTryRate >= 80) {
      statusBadge = '🌟 자기주도 몰입';
      statusClass = 'status-excellent';
    } else if (firstTryRate >= 50) {
      statusBadge = '👍 양호';
      statusClass = 'status-good';
    }

    // 카드 등급별 개수
    const cards = { S: 0, A: 0, C: 0 };
    logs.forEach(l => {
      if (cards[l.earnedGrade] !== undefined) {
        cards[l.earnedGrade]++;
      }
    });

    const studentRecord = {
      id: this.currentStudent.id,
      name: this.currentStudent.name + ' (나)',
      gradeGroup: currentGrade,
      isCurrentUser: true,
      solvedCount,
      firstTrySuccessCount,
      firstTryRate,
      statusBadge,
      statusClass,
      cards,
      logs
    };

    // 기존 현재 사용자 레코드 교체 또는 추가
    const existingIndex = classroom.findIndex(s => s.id === this.currentStudent.id || s.isCurrentUser);
    if (existingIndex >= 0) {
      classroom[existingIndex] = studentRecord;
    } else {
      classroom.unshift(studentRecord);
    }

    storage.setItem(STORAGE_KEYS.CLASSROOM_RECORDS, JSON.stringify(classroom));
  }

  // 학급 전체 데이터 가져오기
  getClassroomRecords() {
    this.syncCurrentStudentToClassroom();
    const saved = storage.getItem(STORAGE_KEYS.CLASSROOM_RECORDS);
    return saved ? JSON.parse(saved) : INITIAL_CLASSROOM_DUMMY;
  }

  // 수집한 카드 통계 (원소별, 등급별)
  getCardStats() {
    const stats = {
      total: this.collectedCards.length,
      byGrade: { S: 0, A: 0, C: 0 },
      byElement: { fire: 0, water: 0, wind: 0, earth: 0 }
    };

    this.collectedCards.forEach(card => {
      if (stats.byGrade[card.grade] !== undefined) {
        stats.byGrade[card.grade]++;
      }
      if (stats.byElement[card.element] !== undefined) {
        stats.byElement[card.element]++;
      }
    });

    return stats;
  }

  // 학생 누적 학습 통계
  getStudentStats() {
    if (!this.currentStudent) return null;
    const grade = this.currentStudent.gradeGroup;
    const progress = this.progressByGrade[grade] || { completedIds: [], attemptLogs: [] };
    const logs = progress.attemptLogs || [];
    const totalQuestions = this.getQuestions(grade).length;
    const solvedCount = logs.length;
    const firstTryCount = logs.filter(l => l.isFirstTrySuccess).length;
    const firstTryRate = solvedCount > 0 ? Math.round((firstTryCount / solvedCount) * 100) : 0;
    
    return {
      studentName: this.currentStudent.name,
      gradeGroup: grade,
      solvedCount,
      totalQuestions,
      progressPercent: totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0,
      firstTryCount,
      firstTryRate,
      cardStats: this.getCardStats(),
      craftedPotionCount: this.craftedPotions.length,
      activeBuff: this.activeBuff
    };
  }

  // 레시피 재료 충족도, 원소 순도 및 성공 확률 분석
  analyzeRecipeMaterials(recipe) {
    if (!recipe || !recipe.required) return null;

    let canCraft = true;
    let elementDetails = [];
    let allSGrades = true;

    recipe.required.forEach(req => {
      const elemCards = this.collectedCards.filter(c => c.element === req.element);
      const totalCount = elemCards.length;
      
      const sCards = elemCards.filter(c => c.grade === 'S');
      const aCards = elemCards.filter(c => c.grade === 'A');
      const cCards = elemCards.filter(c => c.grade === 'C');

      // 최고 보유 등급 판정
      const bestGrade = sCards.length > 0 ? 'S' : aCards.length > 0 ? 'A' : cCards.length > 0 ? 'C' : null;
      
      // 등급에 따른 필요 카드 개수:
      // S급 or A급 카드가 있으면 1장으로 충족
      // C급(희미한 원소)만 있으면 2장이 필요함!
      let requiredCards = req.count;
      if (bestGrade === 'C') {
        requiredCards = req.count * 2; // C급은 순도가 낮아 2장 필요!
      }

      const isSatisfied = totalCount >= requiredCards;
      if (!isSatisfied) canCraft = false;

      if (bestGrade !== 'S') allSGrades = false;

      let gradePurityLabel = '미보유';
      if (bestGrade === 'S') {
        gradePurityLabel = '온전한 S급 (순도 100%, 1장으로 충분)';
      } else if (bestGrade === 'A') {
        gradePurityLabel = '선명한 A급 (순도 80%, 1장 필요)';
      } else if (bestGrade === 'C') {
        gradePurityLabel = '희미한 C급 (순도 50%, 2장 필요)';
      }

      elementDetails.push({
        element: req.element,
        name: req.name,
        baseCount: req.count,
        requiredCards,
        ownedCount: totalCount,
        isSatisfied,
        bestGrade,
        gradePurityLabel,
        sCount: sCards.length,
        aCount: aCards.length,
        cCount: cCards.length
      });
    });

    // 성공 확률 계산 (S급: 100%, A급 혼합: 90%, C급 불순물: 원소당 -25%)
    let successRate = 100;
    if (allSGrades) {
      successRate = 100; // 전부 S급: 100% 대성공 확정
    } else {
      let penalty = 0;
      elementDetails.forEach(d => {
        if (d.bestGrade === 'A') penalty += 5;
        else if (d.bestGrade === 'C') penalty += 25; // C급 불순물당 25% 감점
      });
      successRate = Math.max(50, 100 - penalty);
    }

    let stabilityLabel = '안정적 융합';
    let stabilityColor = '#10B981';
    if (successRate === 100) {
      stabilityLabel = '🌟 완벽한 S급 순도 (100% 대성공 확정)';
      stabilityColor = '#F59E0B';
    } else if (successRate >= 80) {
      stabilityLabel = '✨ 안정적 융합 (성공률 ' + successRate + '%)';
      stabilityColor = '#10B981';
    } else {
      stabilityLabel = '⚠️ 불안정한 융합 (폭발 위험! 성공률 ' + successRate + '%)';
      stabilityColor = '#EF4444';
    }

    return {
      canCraft,
      successRate,
      allSGrades,
      stabilityLabel,
      stabilityColor,
      elementDetails
    };
  }

  // 연금술 물약 제작 (Craft Potion)
  craftPotion(recipe) {
    if (!recipe) return { success: false, message: '유효하지 않은 레시피입니다.' };

    const analysis = this.analyzeRecipeMaterials(recipe);
    if (!analysis.canCraft) {
      return { 
        success: false, 
        message: '원소 재료 또는 순도가 부족합니다. (희미한 C급 원소는 2장이 필요합니다)' 
      };
    }

    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    // ⚠️ 사용자 요청: "카드를 사용했으면 갯수가 줄어야하는데 안줄어서 무한으로 물약이 생성돼 오류 수정"
    // 연성에 사용된 원소 카드를 인벤토리(collectedCards)에서 실제 차감(소모)합니다!
    const cardsToConsumeIndices = new Set();
    for (const d of analysis.elementDetails) {
      let needed = d.requiredCards;
      // 1순위: 해당 원소의 최고 등급(bestGrade) 카드부터 차감
      for (let i = 0; i < this.collectedCards.length && needed > 0; i++) {
        if (cardsToConsumeIndices.has(i)) continue;
        const card = this.collectedCards[i];
        if (card.element === d.element && card.grade === d.bestGrade) {
          cardsToConsumeIndices.add(i);
          needed--;
        }
      }
      // 2순위: 혹시 부족하면 동일 원소 다른 등급 카드에서 차감
      for (let i = 0; i < this.collectedCards.length && needed > 0; i++) {
        if (cardsToConsumeIndices.has(i)) continue;
        const card = this.collectedCards[i];
        if (card.element === d.element) {
          cardsToConsumeIndices.add(i);
          needed--;
        }
      }
    }

    // 카드 차감 실행 및 저장
    this.collectedCards = this.collectedCards.filter((_, idx) => !cardsToConsumeIndices.has(idx));
    storage.setItem(STORAGE_KEYS.COLLECTED_CARDS, JSON.stringify(this.collectedCards));
    this.notify('cards:changed', this.collectedCards);

    // 연성 성공 여부 확률 추첨!
    const roll = Math.random() * 100;
    const isSuccess = roll < analysis.successRate;

    if (!isSuccess) {
      // 💥 연성 실패! (가마솥 폭발 이벤트)
      this.notify('potion:failure', {
        recipe,
        successRate: analysis.successRate,
        reason: '희미한 C급 원소의 불안정한 불순물로 인해 마법 융합 반응이 폭발했습니다.'
      });
      return {
        success: false,
        isFailureEvent: true,
        recipe,
        successRate: analysis.successRate,
        message: '💥 융합 실패! 원소 순도가 낮아 가마솥이 폭발했습니다. 퀴즈를 다시 풀어 S급 카드로 순도를 높여보세요!'
      };
    }

    // 🎉 연성 성공!
    const existingIdx = this.craftedPotions.findIndex(p => p.id === recipe.id);
    const bonusDuration = analysis.allSGrades ? 5 : 3;

    const potionEntry = {
      id: recipe.id,
      name: recipe.name,
      icon: recipe.icon,
      grade: recipe.grade,
      description: recipe.description,
      effect: recipe.effect,
      buffCode: recipe.buffCode,
      stock: existingIdx >= 0 ? (this.craftedPotions[existingIdx].stock || 0) + 1 : 1,
      durationQuestions: bonusDuration,
      isAllSGrade: analysis.allSGrades,
      craftedAt: dateStr
    };

    if (existingIdx >= 0) {
      this.craftedPotions[existingIdx] = potionEntry;
    } else {
      this.craftedPotions.push(potionEntry);
    }

    // ⚠️ 사용자 요청: "처음 만들면 수집은 되지만 계속 활성화는 안되도록"
    // 제작 시 자동으로 activeBuff에 켜지지 않고, 물약 보관함에 안전하게 수집됨!
    storage.setItem(STORAGE_KEYS.CRAFTED_POTIONS, JSON.stringify(this.craftedPotions));

    this.notify('potion:crafted', potionEntry);

    return { 
      success: true, 
      potion: potionEntry, 
      stock: potionEntry.stock,
      successRate: analysis.successRate,
      isAllSGrade: analysis.allSGrades,
      durationQuestions: bonusDuration
    };
  }

  // 물약 보유 여부
  isPotionCrafted(potionId) {
    return this.craftedPotions.some(p => p.id === potionId);
  }

  // 물약 버프 활성화 (마시기: 보유 수량 1병 소모, 지속 횟수 차감 버프 발동)
  activateBuff(potionOrId) {
    let potion = null;
    if (typeof potionOrId === 'object' && potionOrId !== null) {
      potion = this.craftedPotions.find(p => p.id === potionOrId.id) || potionOrId;
    } else {
      potion = this.craftedPotions.find(p => p.id === potionOrId);
    }
    if (!potion) return false;

    // 수량 확인 및 차감 (최소 1병 소모)
    if (potion.stock !== undefined && potion.stock <= 0) {
      return false;
    }
    if (potion.stock !== undefined) {
      potion.stock = Math.max(0, potion.stock - 1);
      storage.setItem(STORAGE_KEYS.CRAFTED_POTIONS, JSON.stringify(this.craftedPotions));
    }

    const duration = potion.durationQuestions || (potion.isAllSGrade ? 5 : 3);
    this.activeBuff = {
      ...potion,
      remainingUses: duration,
      totalUses: duration
    };

    storage.setItem(STORAGE_KEYS.ACTIVE_BUFF, JSON.stringify(this.activeBuff));
    this.notify('buff:changed', this.activeBuff);
    return true;
  }

  // 물약 버프 해제
  clearActiveBuff() {
    this.activeBuff = null;
    storage.removeItem(STORAGE_KEYS.ACTIVE_BUFF);
    this.notify('buff:changed', null);
  }

  // 학습 기록 전체 초기화
  resetAllProgress() {
    this.progressByGrade = {
      '3-4': { currentIndex: 0, completedIds: [], attemptLogs: [] },
      '5-6': { currentIndex: 0, completedIds: [], attemptLogs: [] }
    };
    this.collectedCards = [];
    this.unlockedDictionary = {};
    this.craftedPotions = [];
    this.activeBuff = null;

    storage.setItem(STORAGE_KEYS.PROGRESS_BY_GRADE, JSON.stringify(this.progressByGrade));
    storage.setItem(STORAGE_KEYS.COLLECTED_CARDS, JSON.stringify(this.collectedCards));
    storage.removeItem(STORAGE_KEYS.UNLOCKED_DICTIONARY);
    storage.setItem(STORAGE_KEYS.CRAFTED_POTIONS, JSON.stringify(this.craftedPotions));
    storage.removeItem(STORAGE_KEYS.ACTIVE_BUFF);
    storage.setItem(STORAGE_KEYS.CLASSROOM_RECORDS, JSON.stringify(INITIAL_CLASSROOM_DUMMY));
    this.syncCurrentStudentToClassroom();
    this.notify('data:reset');
  }
}

export const state = new StateManager();
