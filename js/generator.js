// 문맥 연금술사 - 교사 출제 AI 연금술 문제 생성 엔진
// (단어 입력 기반 지문·근거 자동 생성 & 긴 글 본문 기반 퀴즈 변환 엔진)

import { ELEMENT_TYPES, CARD_GRADES } from './data.js';
import { getNiklDefinition, getNiklDistractors } from './niklDictionary.js';

// 초등 교육과정 빈출 핵심 어휘 및 검증된 문맥 지문 데이터베이스
export const ELEMENTARY_VOCAB_DB = {
  // 3~4학년군 핵심 어휘
  '협동': {
    title: '줄다리기 대회와 우리 반',
    category: '인성·생활',
    gradeGroup: '3-4',
    element: 'earth',
    sentences: [
      '가을 운동회 날, 우리 반은 가장 강력한 우승 후보인 백팀과 줄다리기 결승전을 치렀습니다.',
      '상대편의 힘이 워낙 거세어 첫 번째 판을 아쉽게 내주고 말았습니다.',
      '하지만 아이들은 기죽지 않고 "영차! 영차!" 신호에 맞춰 한마음으로 발을 디디며 온 힘을 하나로 모았습니다.',
      '서로를 굳게 믿고 [ 빈칸 ]한 덕분에 우리 반은 마침내 기적 같은 역전승을 거두었습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '첫 판을 진 뒤에 아이들이 기죽지 않고 신호에 맞춰 어떻게 힘을 모았는지 설명한 문장을 찾아보세요.',
    choices: [
      { word: '협동', isCorrect: true, meaning: '서로 마음과 힘을 하나로 합하여 일을 함께함' },
      { word: '경쟁', isCorrect: false, meaning: '이기거나 앞서려고 서로 겨룸' },
      { word: '방관', isCorrect: false, meaning: '어떤 일에 상관하지 않고 곁에서 보기만 함' },
      { word: '분열', isCorrect: false, meaning: '하나로 뭉치지 못하고 여러 갈래로 쪼개짐' }
    ],
    contextSentence: '친구들과 마음과 힘을 합쳐 협동하면 어떤 어려운 일도 해결할 수 있습니다.',
    dailyExample: '교실 대청소를 할 때 각자 역할을 나누어 협동하니 금방 깨끗해졌어요.'
  },
  '배려': {
    title: '비 오는 날의 노란 우산',
    category: '인성·생활',
    gradeGroup: '3-4',
    element: 'water',
    sentences: [
      '하교 시간, 갑자기 하늘이 어두워지더니 세찬 소나기가 쏟아지기 시작했습니다.',
      '교문 앞에는 우산이 없어 발만 동동 구르며 어쩔 줄 몰라 하는 1학년 동생이 서 있었습니다.',
      '수아는 주저 없이 다가가 자신의 노란 우산을 동생 쪽으로 쑥 기울여 주며 어깨가 젖는 것도 아랑곳하지 않았습니다.',
      '작은 [ 빈칸 ] 하나가 비 오는 날의 하굣길을 봄날처럼 따뜻하게 물들였습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '우산이 없는 동생을 보고 수아가 자신의 우산을 어떻게 나누어 주었는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '배려', isCorrect: true, meaning: '도와주거나 보살펴 주려고 이리저리 마음을 씀' },
      { word: '무관심', isCorrect: false, meaning: '어떤 것에 아무런 관심이나 생각이 없음' },
      { word: '욕심', isCorrect: false, meaning: '자기 혼자만 차지하려는 지나친 마음' },
      { word: '시기', isCorrect: false, meaning: '남이 잘되는 것을 샘내고 미워함' }
    ],
    contextSentence: '수아는 비에 젖는 동생을 배려하여 우산을 기꺼이 나누어 썼습니다.',
    dailyExample: '엘리베이터에서 문이 닫히지 않게 열림 버튼을 눌러주는 것은 따뜻한 배려입니다.'
  },
  '성실': {
    title: '초록 화분의 기적',
    category: '인성·생활',
    gradeGroup: '3-4',
    element: 'earth',
    sentences: [
      '봄철 학급 텃밭 가꾸기 활동에서 지훈이는 토마토 화분 관리 당번을 맡았습니다.',
      '다른 아이들은 며칠 지나자 지루해하며 물주기를 잊어버리곤 했습니다.',
      '하지만 지훈이는 비가 오나 바람이 부나 매일 아침 일찍 등교하여 흙을 고르고 잎사귀의 먼지를 닦아 주었습니다.',
      '선생님께서는 [ 빈칸 ]하게 화분을 돌본 지훈이의 화분에서 가장 탐스러운 열매가 열렸다고 칭찬하셨습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '다른 아이들과 달리 지훈이가 매일 아침 등교해서 어떻게 화분을 돌보았는지 묘사한 문장을 찾아보세요.',
    choices: [
      { word: '성실', isCorrect: true, meaning: '정성스럽고 참되어 거짓이나 게으름이 없음' },
      { word: '태만', isCorrect: false, meaning: '게으르고 빈둥거리며 일을 게을리함' },
      { word: '변덕', isCorrect: false, meaning: '말이나 행동, 마음이 이랬다저랬다 자꾸 바뀜' },
      { word: '요령', isCorrect: false, meaning: '정당한 노력 대신 꾀를 부려 일을 대충 넘김' }
    ],
    contextSentence: '지훈이는 매일매일 성실한 태도로 식물 화분을 정성껏 가꾸었습니다.',
    dailyExample: '매일 정해진 시간에 스스로 숙제와 독서를 하는 성실한 습관이 중요합니다.'
  },
  '호기심': {
    title: '숲속 탐정 유나',
    category: '과학·탐구',
    gradeGroup: '3-4',
    element: 'wind',
    sentences: [
      '가을 숲 체험 학습 날, 아이들은 밤송이와 예쁜 낙엽을 줍느라 신이 났습니다.',
      '유나는 나뭇가지 위에 지어진 작은 새 둥지를 발견하고 발걸음을 멈추었습니다.',
      '유나는 돋보기를 들고 나뭇가지의 엮인 모양을 관찰하며 새가 어떤 재료로 집을 지었는지 꼬치꼬치 탐구했습니다.',
      '숲 해설사 선생님께서는 사소한 자연 현상도 놓치지 않는 유나의 넘치는 [ 빈칸 ]을 크게 칭찬해 주셨습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '유나가 새 둥지를 발견했을 때 돋보기를 들고 어떻게 파고들어 질문하고 관찰했는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '호기심', isCorrect: true, meaning: '새롭고 신기한 것을 탐구하고 알고 싶어 하는 마음' },
      { word: '지루함', isCorrect: false, meaning: '재미가 없어 지겹고 답답한 느낌' },
      { word: '무감각', isCorrect: false, meaning: '어떤 자극이나 대상에 아무런 느낌을 받지 못함' },
      { word: '체념', isCorrect: false, meaning: '바라던 것을 완전히 단념하고 단념함' }
    ],
    contextSentence: '유나는 새로운 동식물을 보면 언제나 반짝이는 호기심으로 탐구합니다.',
    dailyExample: '주변의 사물에 "왜 그럴까?"라는 호기심을 가지면 창의적인 생각이 자라납니다.'
  },
  '관찰': {
    title: '작은 양파 세포 속 세상',
    category: '과학·탐구',
    gradeGroup: '3-4',
    element: 'water',
    sentences: [
      '과학 시간, 모둠원들과 함께 현미경으로 식물 세포를 들여다보는 실험을 진행했습니다.',
      '배율을 맞추는 일이 까다로워 대충 보고 끝내려는 친구들도 있었습니다.',
      '하지만 민우는 한쪽 눈을 감고 미동나사를 미세하게 조절하며 세포벽과 핵의 형태를 꼼꼼하게 살피고 스케치북에 기록했습니다.',
      '사물의 모습을 자세하고 끈기 있게 [ 빈칸 ]하는 태도가 훌륭한 탐구 보고서를 완성해 냈습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '민우가 현미경을 볼 때 세포벽과 핵의 형태를 어떻게 주의 깊게 살폈는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '관찰', isCorrect: true, meaning: '사물이나 현상을 주의 깊게 자세히 살펴봄' },
      { word: '상상', isCorrect: false, meaning: '실제로 없는 것을 머릿속으로 그려 봄' },
      { word: '방치', isCorrect: false, meaning: '관심을 두지 않고 그대로 내버려 둠' },
      { word: '짐작', isCorrect: false, meaning: '미루어 생각하여 대략 어림잡음' }
    ],
    contextSentence: '현미경으로 세포의 미세한 구조를 꼼꼼하게 관찰했습니다.',
    dailyExample: '식물이 자라는 과정을 매일 관찰하여 일기장에 그림으로 그렸어요.'
  },
  '우정': {
    title: '새 친구 민호의 첫날',
    category: '인성·생활',
    gradeGroup: '3-4',
    element: 'fire',
    sentences: [
      '멀리 떨어진 도시에서 전학 온 민호는 교실 문 앞에서 쭈뼛거리며 들어오지 못했습니다.',
      '낯선 교실 풍경에 긴장한 민호의 이마에는 땀방울이 송글송글 맺혀 있었습니다.',
      '지우는 먼저 다가가 "우리 짝꿍 하자!"라며 손을 잡고 학교 도서관과 운동장을 다정하게 안내해 주었습니다.',
      '따뜻한 손길로 건넨 진실한 [ 빈칸 ] 덕분에 민호는 첫날부터 환하게 웃을 수 있었습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '긴장한 민호에게 지우가 먼저 다가가 어떻게 손을 내밀고 안내해 주었는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '우정', isCorrect: true, meaning: '친구 사이에 나누는 따뜻하고 깊은 정' },
      { word: '적대', isCorrect: false, meaning: '적처럼 대하거나 맞서 싸우려는 태도' },
      { word: '냉담', isCorrect: false, meaning: '태도나 마음이 차갑고 매정함' },
      { word: '경계', isCorrect: false, meaning: '뜻밖의 사고나 위험에 대비해 살피며 멀리함' }
    ],
    contextSentence: '서로를 아끼고 이해하는 진실한 우정은 평생의 보물이 됩니다.',
    dailyExample: '힘들어하는 친구의 손을 잡아주고 함께 걷는 것이 진정한 우정입니다.'
  },
  '경청': {
    title: '학급 자치 회의 시간',
    category: '사회·문화',
    gradeGroup: '3-4',
    element: 'water',
    sentences: [
      '우리 반은 점심시간 축구장 사용 규칙을 정하기 위해 학급 자치 회의를 열었습니다.',
      '찬반 의견이 팽팽하게 맞서면서 교실 안이 시끌벅적해졌습니다.',
      '서진이는 자기 의견과 달라도 말을 가로채지 않고, 발표자의 눈을 바라보며 고개를 끄덕이며 끝까지 주의 깊게 들었습니다.',
      '상대방의 말을 귀담아듣는 [ 빈칸 ]의 태도 덕분에 갈등을 평화롭게 풀 수 있었습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '시끄러운 회의 속에서 서진이가 발표자의 말을 끊지 않고 어떻게 끝까지 들었는지 묘사한 문장을 찾아보세요.',
    choices: [
      { word: '경청', isCorrect: true, meaning: '남의 말을 귀 기울여 정성스럽게 들음' },
      { word: '참견', isCorrect: false, meaning: '남의 일에 부당하게 끼어들어 간섭함' },
      { word: '딴청', isCorrect: false, meaning: '어떤 일에 상관없는 척 엉뚱한 행동을 함' },
      { word: '무시', isCorrect: false, meaning: '남을 깔보거나 귀담아듣지 않고 넘김' }
    ],
    contextSentence: '친구의 고민을 진심으로 경청해 주니 서로에 대한 신뢰가 깊어졌습니다.',
    dailyExample: '선생님과 부모님이 말씀하실 때 눈을 마주치며 경청하는 것은 올바른 예절입니다.'
  },
  '용기': {
    title: '자전거 바퀴를 굴리며',
    category: '인성·생활',
    gradeGroup: '3-4',
    element: 'fire',
    sentences: [
      '준서는 보조 바퀴를 뗀 두 바퀴 자전거를 처음으로 연습하던 날이었습니다.',
      '출발하자마자 비틀거리더니 그만 흙바닥에 세게 넘어지고 말았습니다.',
      '무릎에서 피가 찔끔 났지만 준서는 털썩 털고 일어나 "다시 탈 수 있어!"라고 외치며 핸들을 굳게 잡았습니다.',
      '실패를 두려워하지 않는 당당한 [ 빈칸 ]가 마침내 준서를 시원한 바람 속으로 달리게 했습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '넘어져 무릎을 다쳤는데도 준서가 주저앉지 않고 어떻게 다시 자전거에 올라탔는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '용기', isCorrect: true, meaning: '씩씩하고 굳센 기운, 또는 사물을 두려워하지 않는 마음' },
      { word: '비겁', isCorrect: false, meaning: '어려움 앞에서 떳떳하지 못하고 비열하게 굶' },
      { word: '낙담', isCorrect: false, meaning: '바라던 일이 이루어지지 않아 마음이 꺾임' },
      { word: '비탄', isCorrect: false, meaning: '슬픔에 겨워 몹시 애달파함' }
    ],
    contextSentence: '두려움에 맞서 도전하는 용기가 준서를 성장시켰습니다.',
    dailyExample: '잘못을 저질렀을 때 솔직하게 인정하고 사과하는 것도 큰 용기입니다.'
  },
  '정직': {
    title: '복도에서 주운 지갑',
    category: '인성·생활',
    gradeGroup: '3-4',
    element: 'earth',
    sentences: [
      '방과 후 텅 빈 복도를 걸어가던 태호의 발끝에 두툼한 가죽 지갑 하나가 툭 채였습니다.',
      '지갑 안에는 잃어버린 사람의 학생증과 적지 않은 용돈이 들어 있었습니다.',
      '주변에 아무도 보는 사람이 없었지만 태호는 1초도 망설이지 않고 교무실로 뛰어가 선생님께 지갑을 건넸습니다.',
      '자신의 양심을 속이지 않는 태호의 올곧은 [ 빈칸 ]함에 선생님과 전교생이 박수를 보냈습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '주변에 아무도 없는데도 태호가 지갑을 보자마자 어떻게 교무실로 달려갔는지 설명한 문장을 찾아보세요.',
    choices: [
      { word: '정직', isCorrect: true, meaning: '마음에 거짓이나 꾸밈이 없이 바르고 곧음' },
      { word: '위선', isCorrect: false, meaning: '겉으로만 착한 척하고 속은 그렇지 않음' },
      { word: '기만', isCorrect: false, meaning: '남을 속여 넘기거나 속임' },
      { word: '은폐', isCorrect: false, meaning: '어떤 일이나 물건을 남이 모르게 가려 숨김' }
    ],
    contextSentence: '아무도 보지 않을 때에도 양심에 따라 정직하게 행동해야 합니다.',
    dailyExample: '시험을 볼 때 짝꿍의 시험지를 훔쳐보지 않는 것은 정직한 마음입니다.'
  },

  // 5~6학년군 핵심 어휘
  '성찰': {
    title: '경기 후의 오답 노트',
    category: '인성·성찰',
    gradeGroup: '5-6',
    element: 'water',
    sentences: [
      '학급 토론 대회 결승전에서 승리할 줄 알았던 우리 모둠은 아쉽게 준우승에 머물렀습니다.',
      '몇몇 친구들은 상대편의 트집 때문이라며 남을 탓하고 억울해했습니다.',
      '하지만 예린이는 자신의 발언 녹음 파일을 재생하며 논리의 비약이나 감정적인 표현은 없었는지 차분히 기록했습니다.',
      '자신의 부족한 점을 겸허하게 되돌아보고 점검하는 [ 빈칸 ]의 자세가 더 큰 도약의 밑거름이 되었습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '남을 탓하는 대신 예린이가 자신의 발언 녹음을 들으며 스스로의 허점을 어떻게 되짚어보았는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '성찰', isCorrect: true, meaning: '자기 자신의 마음가짐이나 행동을 깊이 되돌아봄' },
      { word: '자만', isCorrect: false, meaning: '스스로 자신이나 자신의 일에 대하여 뽐냄' },
      { word: '남탓', isCorrect: false, meaning: '잘못된 일의 책임을 다른 사람에게 돌림' },
      { word: '체념', isCorrect: false, meaning: '희망을 버리고 아주 단념해 버림' }
    ],
    contextSentence: '과거의 실수를 성찰하여 더 성숙한 사람이 될 수 있었습니다.',
    dailyExample: '하루를 마무리하며 일기장에 나의 언행을 성찰해보는 시간을 가졌어요.'
  },
  '다양성': {
    title: '무지개 오케스트라',
    category: '사회·문화',
    gradeGroup: '5-6',
    element: 'wind',
    sentences: [
      '오케스트라에는 날카로운 바이올린부터 묵직한 튜바, 맑은 플루트까지 온갖 악기가 모여 있습니다.',
      '만약 모든 악기가 똑같은 음색과 크기로만 소리를 낸다면 감동적인 교향곡은 탄생할 수 없을 것입니다.',
      '악기마다 음높이와 음색이 전혀 다르지만, 서로의 차이를 인정하고 화음을 이룰 때 웅장한 음악이 완성됩니다.',
      '우리 사회 역시 서로 다른 배경과 개성을 가진 사람들의 [ 빈칸 ]이 존중받을 때 더욱 아름다워집니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '서로 다른 음색의 악기들이 그 차이를 인정하며 어우러져 화음을 만들어낸다고 한 문장을 찾아보세요.',
    choices: [
      { word: '다양성', isCorrect: true, meaning: '모양, 빛깔, 형태, 성격 따위가 여러 가지로 많은 특성' },
      { word: '획일성', isCorrect: false, meaning: '모두가 한결같아서 개별적인 특징이 없음' },
      { word: '폐쇄성', isCorrect: false, meaning: '외부와 교류하지 않고 문을 닫아거는 성질' },
      { word: '배타성', isCorrect: false, meaning: '남을 배척하고 받아들이지 않는 성질' }
    ],
    contextSentence: '다양성을 인정할 때 새로운 창의성과 따뜻한 공동체가 만들어집니다.',
    dailyExample: '친구마다 서로 다른 생각과 취향을 존중하는 것은 다양성의 시작입니다.'
  },
  '헌신': {
    title: '칠흑 같은 어둠 속 등대',
    category: '사회·역사',
    gradeGroup: '5-6',
    element: 'fire',
    sentences: [
      '거센 풍랑이 몰아치는 야간 항로에서 수많은 선박이 암초를 피해 바다를 건넙니다.',
      '거센 폭풍우 속에서도 등대지기 할아버지는 따뜻한 방에서 쉬지 않고 홀로 등대 꼭대기에 올랐습니다.',
      '비바람에 살을 에는 추위 속에서도 배들의 안전을 위해 밤을 꼬박 새우며 불빛을 지켜냈습니다.',
      '자신의 안락함보다 타인의 생명을 먼저 생각한 숭고한 [ 빈칸 ]이 수많은 뱃길을 안전하게 비추었습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '폭풍우가 치는 밤에 등대지기 할아버지가 배들의 안전을 위해 밤을 새우며 무엇을 희생했는지 나타낸 문장을 찾아보세요.',
    choices: [
      { word: '헌신', isCorrect: true, meaning: '몸과 마음을 다 바쳐 있는 힘을 다함' },
      { word: '방임', isCorrect: false, meaning: '간섭하지 않고 그대로 내버려 둠' },
      { word: '이기', isCorrect: false, meaning: '자기 자신의 이익만을 꾀함' },
      { word: '보신', isCorrect: false, meaning: '자신의 지위나 신체의 안전만을 꾀함' }
    ],
    contextSentence: '소방관들의 헌신 덕분에 시민들은 위험 속에서도 구조될 수 있었습니다.',
    dailyExample: '학급을 위해 묵묵히 궂은일을 도맡아 해 준 임원들의 헌신에 감사했습니다.'
  },
  '비판': {
    title: '인터넷 가짜 뉴스와 정보 판별',
    category: '미디어·논리',
    gradeGroup: '5-6',
    element: 'water',
    sentences: [
      '스마트폰과 인터넷의 발달로 우리는 매일 수만 가지 자극적인 정보와 기사를 접합니다.',
      '조회수를 올리기 위해 그럴듯하게 조작된 소문이나 가짜 뉴스도 빠르게 확산되곤 합니다.',
      '현명한 독자는 화면에 뜬 글을 맹목적으로 믿지 않고 출처가 명확한지, 사실과 주장이 일치하는지 꼼꼼히 검증합니다.',
      '정보의 옳고 그름을 이성적으로 따져보는 [ 빈칸 ]적 사고가 건강한 정보 사회의 방패가 됩니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '현명한 독자가 기사를 무작정 믿지 않고 출처와 사실을 꼼꼼하게 검증한다고 한 문장을 찾아보세요.',
    choices: [
      { word: '비판', isCorrect: true, meaning: '사물의 옳고 그름이나 좋고 나쁨을 이치에 따라 따져 밝힘' },
      { word: '맹신', isCorrect: false, meaning: '옳고 그름을 가리지 않고 덮어놓고 믿음' },
      { word: '추종', isCorrect: false, meaning: '남의 뒤를 따르거나 남의 의견에 무조건 따름' },
      { word: '방관', isCorrect: false, meaning: '어떤 일에 상관하지 않고 곁에서 보기만 함' }
    ],
    contextSentence: '글쓴이의 주장이 타당한지 비판적으로 읽는 능력을 길러야 합니다.',
    dailyExample: '광고 문구를 그대로 믿기보다 비판적인 눈으로 상품 정보를 꼼꼼히 살폈습니다.'
  },
  '자립': {
    title: '어린 새의 첫 비행',
    category: '과학·자연',
    gradeGroup: '5-6',
    element: 'wind',
    sentences: [
      '절벽 틈새 둥지에서 어미 새가 물어다 주는 먹이를 받아먹던 어린 매가 어느덧 깃털을 갖추었습니다.',
      '거센 골짜기 바람이 불어오자 아기 새는 낭떠러지를 내려다보며 두려움에 몸을 떨었습니다.',
      '하지만 더는 어미의 품에만 기댈 수 없다는 것을 깨닫고 스스로 둥지 끝을 박차며 힘차게 날개를 펼쳤습니다.',
      '남의 도움에 의존하지 않고 제 힘으로 우뚝 서는 [ 빈칸 ]의 순간, 새는 비로소 하늘의 주인이 되었습니다.'
    ],
    blankSentenceIndex: 3,
    evidenceSentenceIndex: 2,
    hintStage1: '아기 새가 두려움을 이기고 어미 품에서 벗어나 스스로 둥지를 박차고 날아오른 문장을 찾아보세요.',
    choices: [
      { word: '자립', isCorrect: true, meaning: '남에게 예속되거나 의지하지 아니하고 스스로 섬' },
      { word: '의존', isCorrect: false, meaning: '다른 것에 의지하여 기대어 살아감' },
      { word: '방종', isCorrect: false, meaning: '멋대로 행동하여 거리낌이 없음' },
      { word: '굴종', isCorrect: false, meaning: '남의 뜻에 굽혀 맹목적으로 복종함' }
    ],
    contextSentence: '성인이 되면 경제적, 정신적으로 부모로부터 자립해야 합니다.',
    dailyExample: '스스로 계획을 세워 공부하고 주변을 정리하는 것은 자립의 첫걸음입니다.'
  }
};

// 범용 오답 단어 및 국어사전 풀이 사전 풀
const DISTRACTOR_POOL = [
  { word: '무관심', meaning: '어떤 대상에 아무런 관심이나 생각이 없음' },
  { word: '이기심', meaning: '자기 자신의 이익만을 꾀하려는 마음' },
  { word: '조급함', meaning: '마음이 급하여 참을성 없이 서두름' },
  { word: '태만함', meaning: '게으르고 빈둥거리며 해야 할 일을 게을리함' },
  { word: '맹신', meaning: '옳고 그름을 분별하지 않고 덮어놓고 믿음' },
  { word: '독단', meaning: '남의 의견을 듣지 않고 혼자서 멋대로 판단함' },
  { word: '체념', meaning: '바라던 일을 이루지 못할 것으로 여겨 단념함' },
  { word: '시기심', meaning: '남이 잘되는 것을 샘내고 미워하는 마음' },
  { word: '방관', meaning: '어떤 일에 상관하지 않고 곁에서 보기만 함' },
  { word: '경쟁심', meaning: '남을 이기거나 앞서려고 기를 쓰는 마음' },
  { word: '위선', meaning: '겉으로만 착한 척하고 속은 그렇지 아니함' },
  { word: '낭비', meaning: '시간, 돈, 물건 등을 헛되이 헤프게 씀' }
];

/**
 * 1. 단어(어휘) 입력 기반 문맥 퀴즈 자동 생성
 * @param {string} rawWord - 교사가 입력한 어휘
 * @param {string} gradeGroup - '3-4' | '5-6'
 * @param {string} category - 카테고리
 */
export function generateQuestionFromWord(rawWord, gradeGroup = '3-4', category = '인성·생활', customDefinition = '') {
  const word = (rawWord || '').trim();
  if (!word) throw new Error('단어를 입력해주세요.');

  // 1) 고품질 초등 데이터베이스에 일치하는 어휘가 있는 경우
  if (ELEMENTARY_VOCAB_DB[word]) {
    const base = ELEMENTARY_VOCAB_DB[word];
    // 정답 및 오답의 뜻을 국립국어원 표준 정의로 보강
    const targetNikl = getNiklDefinition(word);
    const correctMeaning = (customDefinition && customDefinition.trim()) || targetNikl.definition || '';
    const enrichedChoices = base.choices.map(c => {
      if (c.isCorrect) {
        return { ...c, meaning: correctMeaning || c.meaning };
      }
      const distNikl = getNiklDefinition(c.word);
      return { ...c, meaning: distNikl.definition || c.meaning };
    });

    return {
      ...base,
      id: `custom_${Date.now()}`,
      targetWord: word,
      choices: enrichedChoices,
      gradeGroup: gradeGroup || base.gradeGroup,
      category: category || base.category,
      isCustom: true
    };
  }

// 하다 동사/형용사 가능 여부 판별 (e.g. 협동하다 O, 배려하다 O vs 인성하다 X, 우정하다 X, 지혜하다 X)
const PURE_NOUN_WORDS = new Set([
  '인성', '우정', '용기', '지혜', '양심', '호기심', '다양성', '문해력', '자존감', 
  '책임감', '어휘', '문맥', '독해', '평화', '자유', '정의', '원칙', '본성', '품성', 
  '개성', '감성', '이성', '진실', '거짓', '우애', '자존', '문해', '지식', '덕목', '가치', '적성'
]);

function canBeHadaVerb(word) {
  if (!word) return false;
  if (PURE_NOUN_WORDS.has(word)) return false;
  if (word.endsWith('감') || word.endsWith('력') || word.endsWith('성') || word.endsWith('심')) return false;
  const hadaAllowed = ['협동', '배려', '성실', '노력', '도전', '양보', '존중', '인내', '절제', '소통', '봉사', '협력', '성찰', '비판', '공감', '관찰', '탐구', '실천', '경청', '화합', '정직'];
  return hadaAllowed.includes(word);
}

function getKoreanParticle(word, type = '을/를') {
  if (!word) return type === '을/를' ? '을' : '이';
  const lastChar = word.charCodeAt(word.length - 1);
  const hasJongseong = (lastChar - 0xAC00) % 28 > 0;
  if (type === '을/를') return hasJongseong ? '을' : '를';
  if (type === '이/가') return hasJongseong ? '이' : '가';
  if (type === '은/는') return hasJongseong ? '은' : '는';
  if (type === '과/와') return hasJongseong ? '과' : '와';
  return '';
}

  // 2) 데이터베이스에 없는 임의의 새 단어인 경우 -> 국립국어원 표준사전 기반 정규 정의 및 오답 매칭
  const elementKeys = ['fire', 'water', 'wind', 'earth'];
  const assignedElement = elementKeys[Math.floor(Math.random() * elementKeys.length)];

  const isHada = canBeHadaVerb(word);
  const particleUl = getKoreanParticle(word, '을/를');
  const particleGwa = getKoreanParticle(word, '과/와');

  // 문장 템플릿 조합 (단어 품사/문맥 어법 완전 대응)
  let title = `${word}${particleGwa} 우리들의 이야기`;
  let sentences = [];
  let evidenceSentenceIndex = 1;
  let blankSentenceIndex = 3;

  if (gradeGroup === '3-4') {
    const blankExpr = isHada ? `[ 빈칸 ]하는 태도` : `올바른 [ 빈칸 ]${particleUl} 가꾸어 나가는 태도`;
    sentences = [
      `우리 반은 지난주부터 새로운 모둠 탐구 활동을 시작했습니다.`,
      `친구들은 어려운 상황 속에서도 포기하거나 다투지 않고, 서로를 따뜻하게 북돋우며 끝까지 맡은 일에 최선을 다했습니다.`,
      `선생님께서는 이러한 모둠원들의 진심 어린 행동을 지켜보시며 흐뭇한 미소를 지으셨습니다.`,
      `서로를 신뢰하며 ${blankExpr}가 우리 교실을 더욱 빛나고 아름답게 만들었습니다.`
    ];
  } else {
    const blankExpr = isHada ? `스스로 [ 빈칸 ]하는 자세` : `자신의 올곧은 [ 빈칸 ]${particleUl} 지키고 실천하는 자세`;
    sentences = [
      `현대 사회를 살아가는 우리는 크고 작은 선택과 갈등의 기로에 자주 서게 됩니다.`,
      `눈앞의 사소한 이익이나 편안함에 안주하지 않고, 원칙을 지키며 공동체의 발전과 성장을 위해 묵묵히 땀 흘리는 노력이 필요합니다.`,
      `이러한 태도는 보이지 않는 곳에서도 스스로의 가치를 지키고 다른 사람을 존중하는 데서 출발합니다.`,
      `어려운 상황 속에서도 ${blankExpr}가 더 큰 성장을 이끄는 밑거름이 됩니다.`
    ];
  }

  // 국립국어원 표준국어대사전 공식 뜻 조회
  const targetNikl = getNiklDefinition(word);
  const correctMeaning = (customDefinition && customDefinition.trim()) || targetNikl.definition;

  // 국립국어원 표준사전 기반 반의어/유의어 대조 오답 보기 3종 선별
  const distractors = getNiklDistractors(word, 3);

  const choices = [
    { word, isCorrect: true, meaning: correctMeaning },
    ...distractors
  ].sort(() => 0.5 - Math.random()); // 선택지 셔플

  return {
    id: `custom_${Date.now()}`,
    title,
    category: category || '교사 출제',
    gradeGroup,
    element: assignedElement,
    sentences,
    targetWord: word,
    blankSentenceIndex,
    evidenceSentenceIndex,
    hintStage1: `어려운 상황 속에서도 친구들이 서로를 북돋우며 어떻게 행동했는지 묘사한 문장을 찾아보세요.`,
    choices,
    contextSentence: `우리는 생활 속에서 ${word}${particleUl} 소중히 여기며 바르게 실천합니다.`,
    dailyExample: isHada
      ? `친구들과 함께 ${word}하는 마음가짐을 가지면 더 즐거운 학교생활이 됩니다.`
      : `일상 속에서 올바른 ${word}${particleUl} 바르게 가꾸는 마음가짐을 가지면 좋습니다.`,
    isCustom: true
  };
}

/**
 * 2. 긴 글(지문) 입력 기반 문맥 퀴즈 자동 변환
 * @param {string} rawText - 교사가 입력/붙여넣은 글
 * @param {string} rawTargetWord - 빈칸으로 만들 단어
 * @param {string} gradeGroup - '3-4' | '5-6'
 * @param {string} category - 카테고리
 * @param {string} [customDefinition] - 사용자 직접 지정/사전 뜻
 */
export function generateQuestionFromText(rawText, rawTargetWord, gradeGroup = '3-4', category = '독해·탐구', customDefinition = '') {
  const text = (rawText || '').trim();
  const targetWord = (rawTargetWord || '').trim();

  if (!text) throw new Error('지문 글을 입력해주세요.');

  // 문장 분리 (마침표, 물음표, 느낌표, 줄바꿈 기준)
  let rawSentences = text
    .split(/(?<=[.?!])\s+|\n+/)
    .map(s => s.trim())
    .filter(s => s.length > 5);

  if (rawSentences.length < 2) {
    throw new Error('지문은 최소 2개 이상의 문장으로 구성되어야 합니다.');
  }

  // 지문이 너무 길면 핵심 4~5문장으로 조정
  if (rawSentences.length > 5) {
    // targetWord가 포함된 문장 주변으로 4문장 추출
    let targetIdx = rawSentences.findIndex(s => s.includes(targetWord));
    if (targetIdx === -1) targetIdx = rawSentences.length - 1;
    let start = Math.max(0, targetIdx - 2);
    let end = Math.min(rawSentences.length, start + 4);
    if (end - start < 4) start = Math.max(0, end - 4);
    rawSentences = rawSentences.slice(start, end);
  }

  // 빈칸 문장 지정 (단어가 포함된 문장 탐색)
  let blankSentenceIndex = rawSentences.findIndex(s => targetWord && s.includes(targetWord));
  if (blankSentenceIndex === -1) {
    blankSentenceIndex = rawSentences.length - 1; // 마지막 문장을 빈칸으로
  }

  // 근거 문장 지정 (빈칸 바로 앞 문장 또는 첫 문장)
  let evidenceSentenceIndex = blankSentenceIndex > 0 ? blankSentenceIndex - 1 : 1;

  // 빈칸 치환
  const processedSentences = rawSentences.map((sentence, idx) => {
    if (idx === blankSentenceIndex) {
      if (targetWord && sentence.includes(targetWord)) {
        return sentence.replace(targetWord, '[ 빈칸 ]');
      }
      return `${sentence} [ 빈칸 ]`;
    }
    return sentence;
  });

  const finalWord = targetWord || '지혜';
  const elementKeys = ['fire', 'water', 'wind', 'earth'];
  const assignedElement = elementKeys[Math.floor(Math.random() * elementKeys.length)];

  // 국립국어원 표준국어대사전 공식 뜻 조회
  const targetNikl = getNiklDefinition(finalWord);
  const correctMeaning = (customDefinition && customDefinition.trim()) || targetNikl.definition;

  // 국립국어원 표준사전 기반 반의어/유의어 대조 오답 보기 3종 선별
  const distractors = getNiklDistractors(finalWord, 3);

  const choices = [
    { word: finalWord, isCorrect: true, meaning: correctMeaning },
    ...distractors
  ].sort(() => 0.5 - Math.random());

  return {
    id: `custom_${Date.now()}`,
    title: `${finalWord} 추론 탐구`,
    category: category || '선생님 출제',
    gradeGroup,
    element: assignedElement,
    sentences: processedSentences,
    targetWord: finalWord,
    blankSentenceIndex,
    evidenceSentenceIndex,
    hintStage1: `지문 속에서 빈칸에 들어갈 '${finalWord}'의 단서가 되는 결정적인 설명이나 행동이 담긴 문장을 찾아보세요.`,
    choices,
    contextSentence: rawSentences[blankSentenceIndex],
    dailyExample: `일상 속에서 '${finalWord}'의 참된 의미를 생각하며 행동해 보세요.`,
    isCustom: true
  };
}

// 교사용 1클릭 추천 단어 프리셋
export const RECOMMENDED_TEACHER_WORDS = {
  '3-4': [
    { word: '협동', icon: '🤝', category: '인성·생활' },
    { word: '배려', icon: '💛', category: '인성·생활' },
    { word: '성실', icon: '🌱', category: '인성·생활' },
    { word: '호기심', icon: '🔍', category: '과학·탐구' },
    { word: '관찰', icon: '🔬', category: '과학·탐구' },
    { word: '우정', icon: '👫', category: '인성·생활' },
    { word: '경청', icon: '👂', category: '사회·소통' },
    { word: '용기', icon: '🦁', category: '인성·생활' },
    { word: '정직', icon: '⚖️', category: '인성·생활' }
  ],
  '5-6': [
    { word: '성찰', icon: '🪞', category: '인성·성찰' },
    { word: '다양성', icon: '🌈', category: '사회·문화' },
    { word: '헌신', icon: '🕯️', category: '사회·역사' },
    { word: '비판', icon: '🧠', category: '미디어·논리' },
    { word: '자립', icon: '🦅', category: '인성·자연' },
    { word: '공감', icon: '💖', category: '사회·소통' },
    { word: '책임', icon: '🛡️', category: '인성·생활' },
    { word: '창의', icon: '💡', category: '과학·예술' },
    { word: '화합', icon: '🕊️', category: '사회·평화' }
  ]
};
