// 문맥 연금술사 - 기본 문제 데이터, 학급 더미 데이터, 연금술 레시피 데이터

export const ELEMENT_TYPES = {
  fire: { name: '불', icon: '🔥', color: '#EF4444', bg: '#FEE2E2', border: '#FCA5A5', desc: '열정과 확신의 불꽃 원소' },
  water: { name: '물', icon: '💧', color: '#0284C7', bg: '#E0F2FE', border: '#7DD3FC', desc: '유연하고 맑은 통찰의 물 원소' },
  wind: { name: '바람', icon: '🍃', color: '#10B981', bg: '#D1FAE5', border: '#6EE7B7', desc: '자유롭고 빠른 직관의 바람 원소' },
  earth: { name: '땅', icon: '🪨', color: '#D97706', bg: '#FEF3C7', border: '#FCD34D', desc: '단단하고 묵직한 근거의 땅 원소' }
};

export const CARD_GRADES = {
  S: { code: 'S', name: '온전한 원소 카드', badge: 'S급', subtitle: '오답 0회 단번에 달성', color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.4)' },
  A: { code: 'A', name: '선명한 원소 카드', badge: 'A급', subtitle: '오답 1~2회로 해결', color: '#6366F1', glow: 'rgba(99, 102, 241, 0.3)' },
  C: { code: 'C', name: '희미한 원소 카드', badge: '희미한 원소', subtitle: '오답 3회 이상 분발', color: '#94A3B8', glow: 'rgba(148, 163, 184, 0.2)' }
};

export const QUIZ_DATA = {
  '3-4': [
    {
      id: 'q34_1',
      title: '달리기 대회와 다람쥐',
      category: '인성·생활',
      sentences: [
        '숲속 달리기 대회에서 날쌘 다람쥐가 1등을 차지했습니다.',
        '친구들이 다람쥐를 둘러싸고 환호하며 칭찬을 쏟아냈습니다.',
        '하지만 다람쥐는 우쭐대거나 뽐내지 않고, 모두가 열심히 응원해 준 덕분이라며 고개를 숙였습니다.',
        '다람쥐의 [ 빈칸 ]한 태도에 숲속 동물들은 더욱 큰 감동을 받았습니다.'
      ],
      targetWord: '겸손',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '1등을 한 다람쥐가 칭찬을 들었을 때 우쭐대지 않고 어떤 행동과 말을 했는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '겸손', isCorrect: true, meaning: '남을 존중하고 자기를 내세우거나 뽐내지 않는 태도' },
        { word: '교만', isCorrect: false, meaning: '잘난 체하며 남을 업신여김' },
        { word: '침묵', isCorrect: false, meaning: '아무 말도 하지 않고 조용히 있음' },
        { word: '대담', isCorrect: false, meaning: '겁이 없고 행동이 매우 용감함' }
      ],
      contextSentence: '다람쥐는 1등을 하고도 뽐내지 않고 겸손한 태도로 감사 인사를 전했습니다.',
      dailyExample: '칭찬을 받았을 때 "친구들이 도와준 덕분이야"라고 겸손하게 말하면 친구들이 더 좋아해요.'
    },
    {
      id: 'q34_2',
      title: '용돈 기입장 쓰기',
      category: '경제·습관',
      sentences: [
        '민우는 이번 달부터 매일 용돈 기입장을 꼼꼼히 쓰기 시작했습니다.',
        '당장 갖고 싶은 군것질거리나 장난감이 있어도 꼭 필요한 물건인지 한 번 더 생각하고 사지 않았습니다.',
        '그렇게 아낀 돈을 돼지 저금통에 차곡차곡 모았더니 꽤 큰돈이 되었습니다.',
        '어머니께서는 돈을 함부로 쓰지 않고 [ 빈칸 ]하는 민우의 알뜰한 습관을 크게 칭찬해 주셨습니다.'
      ],
      targetWord: '절약',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '민우가 사고 싶은 장난감을 만났을 때 돈을 함부로 쓰지 않고 어떻게 행동했는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '낭비', isCorrect: false, meaning: '돈이나 물건을 헛되이 헤프게 씀' },
        { word: '절약', isCorrect: true, meaning: '돈이나 물건을 아껴서 꼭 필요한 곳에만 씀' },
        { word: '기부', isCorrect: false, meaning: '남을 돕기 위해 돈이나 물건을 대가 없이 내놓음' },
        { word: '소비', isCorrect: false, meaning: '돈이나 물건을 써서 없앰' }
      ],
      contextSentence: '민우는 불필요한 장난감을 사지 않고 용돈을 절약하여 저축했습니다.',
      dailyExample: '수도꼭지를 꼭 잠그고 이면지를 다시 쓰는 것도 자원을 절약하는 훌륭한 방법이에요.'
    },
    {
      id: 'q34_3',
      title: '강낭콩의 싹',
      category: '과학·탐구',
      sentences: [
        '서연이는 화분에 강낭콩을 심고 매일 아침 햇살이 비칠 때마다 다가갔습니다.',
        '돋보기로 흙 사이를 자세히 들여다보며 떡잎의 색깔과 줄기의 길이를 자로 재어 기록했습니다.',
        '며칠 뒤 꼬투리가 맺히자 식물 일기장에 그림까지 정성껏 그렸습니다.',
        '식물의 변화를 끈기 있게 [ 빈칸 ]한 덕분에 서연이는 과학 시간에 발표를 멋지게 마쳤습니다.'
      ],
      targetWord: '관찰',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '서연이가 돋보기와 자를 가지고 강낭콩의 자라는 모습을 어떻게 살폈는지 설명한 문장을 찾아보세요.',
      choices: [
        { word: '상상', isCorrect: false, meaning: '실제로 없는 것을 머릿속으로 그려 봄' },
        { word: '모방', isCorrect: false, meaning: '다른 사람의 행동이나 모양을 흉내 내어 따름' },
        { word: '실험', isCorrect: false, meaning: '어떤 현상이나 가설을 증명하기 위해 여러 조건을 시험해 봄' },
        { word: '관찰', isCorrect: true, meaning: '사물이나 현상을 주의 깊게 자세히 살펴봄' }
      ],
      contextSentence: '서연이는 강낭콩의 싹이 트는 과정을 돋보기로 매일 세밀하게 관찰했습니다.',
      dailyExample: '날씨의 변화나 개미의 움직임을 눈여겨 관찰하면 새로운 사실을 많이 알게 됩니다.'
    },
    {
      id: 'q34_4',
      title: '무거운 책장 옮기기',
      category: '협력·우정',
      sentences: [
        '교실 대청소 날, 무거운 도서관 책장을 교실 뒤편으로 옮겨야 했습니다.',
        '한 사람의 힘으로는 도저히 꿈쩍도 하지 않아서 모두 난감해했습니다.',
        '그때 반장과 친구들이 "하나, 둘, 셋!" 구호를 맞추며 손을 맞잡고 동시에 힘을 모았습니다.',
        '서로 힘을 합쳐 [ 빈칸 ]하자 무거웠던 책장이 마침내 미끄러지듯 제자리를 찾아갔습니다.'
      ],
      targetWord: '협동',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '혼자서는 움직이지 않던 무거운 책장을 친구들이 다 같이 어떻게 움직였는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '협동', isCorrect: true, meaning: '서로 마음과 힘을 하나로 합쳐 함께 일함' },
        { word: '경쟁', isCorrect: false, meaning: '같은 목표를 두고 서로 이기려고 다툼' },
        { word: '갈등', isCorrect: false, meaning: '서로 생각이 달라 부딪치거나 대립함' },
        { word: '독점', isCorrect: false, meaning: '혼자서 이익이나 권리를 모두 차지함' }
      ],
      contextSentence: '친구들과 구호를 맞추며 협동하여 무거운 책장을 가뿐하게 옮겼습니다.',
      dailyExample: '줄다리기나 모둠 과제를 할 때 힘과 지혜를 모아 협동하면 큰 힘을 발휘해요.'
    },
    {
      id: 'q34_5',
      title: '도자기 빚는 장인',
      category: '예술·인내',
      sentences: [
        '도예 마을의 장인은 물레를 천천히 돌려 흙으로 찻잔을 정성껏 빚었습니다.',
        '가마 속의 뜨거운 불길 앞에서도 땀을 뻘뻘 흘리며 며칠 밤낮을 묵묵히 견뎌 냈습니다.',
        '마침내 가마 문을 열었을 때 은은한 옥빛을 띤 아름다운 도자기가 모습을 드러냈습니다.',
        '힘든 시간과 고통을 꾹 참아 낸 [ 빈칸 ]이 없었다면 이런 명작은 탄생할 수 없었을 것입니다.'
      ],
      targetWord: '인내',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '도예가가 뜨거운 불가마 앞에서 어떤 태도로 오랜 시간 힘든 과정을 버텼는지 보여주는 문장을 찾아보세요.',
      choices: [
        { word: '포기', isCorrect: false, meaning: '하던 일을 도중에 그만두어 버림' },
        { word: '인내', isCorrect: true, meaning: '괴로움이나 어려움을 참고 견딤' },
        { word: '분노', isCorrect: false, meaning: '몹시 화를 내거나 억울해함' },
        { word: '호기심', isCorrect: false, meaning: '새롭고 신기한 것을 알고 싶어 하는 마음' }
      ],
      contextSentence: '장인은 뜨거운 가마의 열기를 묵묵히 참아 내는 인내 끝에 명작을 빚었습니다.',
      dailyExample: '어려운 수학 문제를 풀 때 포기하지 않고 끝까지 고민하는 인내가 필요합니다.'
    },
    {
      id: 'q34_6',
      title: '모둠 토의와 민재',
      category: '소통·대화',
      sentences: [
        '국어 시간, 네 명의 친구가 모여 환경 보호 포스터 주제를 정하는 모둠 토의를 시작했습니다.',
        '민재는 자신의 생각만 고집하지 않고, 친구들이 의견을 낼 때마다 눈을 맞추며 끝까지 고개를 끄덕여 주었습니다.',
        '중간에 다른 사람의 말을 자르지 않고 귀를 기울여 준 민재 덕분에 친구들은 더욱 자신 있게 좋은 아이디어를 냈습니다.',
        '상대방의 말에 온 마음으로 [ 빈칸 ]하는 태도는 원활한 대화를 이끄는 가장 중요한 밑거름입니다.'
      ],
      targetWord: '경청',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '민재가 친구들이 의견을 이야기할 때 어떻게 반응하며 말을 들었는지 묘사한 문장을 찾아보세요.',
      choices: [
        { word: '경청', isCorrect: true, meaning: '다른 사람의 말에 귀를 기울여 조심스럽고 주의 깊게 들음' },
        { word: '무시', isCorrect: false, meaning: '사물이나 사람을 대수롭지 않게 여기거나 알아주지 않음' },
        { word: '방해', isCorrect: false, meaning: '남의 일을 간섭하여 잘되지 못하게 막음' },
        { word: '침묵', isCorrect: false, meaning: '아무 말도 하지 않고 조용히 있음' }
      ],
      contextSentence: '민재는 친구들의 사소한 생각도 놓치지 않고 경청하는 훌륭한 듣기 태도를 지녔습니다.',
      dailyExample: '선생님이나 부모님이 말씀하실 때 딴짓을 하지 않고 경청하면 오해를 줄일 수 있어요.'
    },
    {
      id: 'q34_7',
      title: '다리를 다친 짝꿍',
      category: '인성·우정',
      sentences: [
        '체육 시간에 축구를 하다가 발목을 삐끗한 준우는 깁스를 하고 목발을 짚은 채 등교했습니다.',
        '짝꿍 지호는 준우가 불편해하지 않도록 무거운 책가방을 대신 들어주고 계단 앞에서 보폭을 맞추어 천천히 걸었습니다.',
        '급식실에 갈 때도 미리 문을 잡아주고 물컵을 가져다주며 하루 종일 친구 곁을 살뜰히 지켜주었습니다.',
        '도움이 필요한 친구의 어려움을 헤아려 따뜻하게 [ 빈칸 ]하는 지호의 모습에 반 친구들 모두 박수를 보냈습니다.'
      ],
      targetWord: '배려',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '지호가 목발을 짚은 준우를 돕기 위해 어떤 친절한 행동을 했는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '외면', isCorrect: false, meaning: '쳐다보지 않고 얼굴을 돌려버리거나 상관하지 않음' },
        { word: '배려', isCorrect: true, meaning: '도와주거나 보살펴 주려고 이리저리 마음을 씀' },
        { word: '경쟁', isCorrect: false, meaning: '이익이나 승리를 얻기 위해 서로 다툼' },
        { word: '원망', isCorrect: false, meaning: '못마땅하게 여겨 탓하거나 밉게 여김' }
      ],
      contextSentence: '지호는 다친 친구의 입장을 먼저 생각하는 따뜻한 배려를 보여주었습니다.',
      dailyExample: '엘리베이터에서 뒤따라오는 사람을 위해 열림 버튼을 눌러주는 것도 작은 배려입니다.'
    },
    {
      id: 'q34_8',
      title: '별밤의 우주 탐험가',
      category: '과학·탐구',
      sentences: [
        '천문대 캠프에 참가한 도윤이는 마당에 설치된 거대한 천체 망원경을 올려다보았습니다.',
        '반짝이는 토성의 고리와 달 표면의 크레이터를 직접 눈으로 확인하자 심장이 쿵쾅거리기 시작했습니다.',
        '도윤이는 "우주 끝에는 무엇이 있을까?"라며 끊임없이 신기한 점을 묻고 알고 싶어 눈을 반짝였습니다.',
        '자연과 세계의 신비를 알고자 하는 순수한 [ 빈칸 ]이야말로 위대한 과학자로 이끄는 첫걸음입니다.'
      ],
      targetWord: '호기심',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '도윤이가 신기한 별들을 보고 새로운 사실을 알고 싶어 어떤 마음을 품었는지 표현한 문장을 찾아보세요.',
      choices: [
        { word: '지루함', isCorrect: false, meaning: '시간이 지리하게 느껴져 싫증이 남' },
        { word: '자만심', isCorrect: false, meaning: '스스로 자신을 대단하게 여겨 뽐내는 마음' },
        { word: '호기심', isCorrect: true, meaning: '새롭고 신기한 것을 알고 싶어 하거나 궁금해하는 마음' },
        { word: '의구심', isCorrect: false, meaning: '믿지 못하고 의심하는 마음' }
      ],
      contextSentence: '도윤이는 미지의 우주를 향한 불타는 호기심으로 밤하늘을 관측했습니다.',
      dailyExample: '사소한 일상 속 현상에도 "왜 그럴까?"라는 호기심을 가지면 훌륭한 발명을 할 수 있어요.'
    },
    {
      id: 'q34_9',
      title: '어지러운 미술실 청소',
      category: '모범·실천',
      sentences: [
        '신나는 미술 시간이 끝나고 교실 바닥에는 색종이 조각과 찰흙 찌꺼기가 잔뜩 흩어져 있었습니다.',
        '모두가 종이 치자마자 쉬는 시간 놀러 가기 바빴지만, 반장 하은이는 묵묵히 빗자루를 먼저 들고 바닥을 쓸기 시작했습니다.',
        '하은이가 남에게 미루지 않고 스스로 앞장서서 청소하자, 교문을 나가려던 친구들도 하나둘 돌아와 쓰레기받기를 들었습니다.',
        '남보다 앞서 자신이 먼저 모범을 보이는 [ 빈칸 ]의 자세가 어지러웠던 교실을 순식간에 깨끗하게 바꾸어 놓았습니다.'
      ],
      targetWord: '솔선수범',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '하은이가 다른 친구들에게 시키기 전에 스스로 무엇을 먼저 행동했는지 서술한 문장을 찾아보세요.',
      choices: [
        { word: '수수방관', isCorrect: false, meaning: '팔짱을 끼고 바라만 보며 아무 일도 하지 않음' },
        { word: '솔선수범', isCorrect: true, meaning: '남보다 앞장서서 먼저 모범을 보임' },
        { word: '적반하장', isCorrect: false, meaning: '도둑이 도리어 매를 든다는 뜻으로, 잘못한 사람이 큰소리를 침' },
        { word: '임기응변', isCorrect: false, meaning: '그때그때 닥친 형편에 따라 즉흥적으로 일을 처리함' }
      ],
      contextSentence: '하은이가 청소에 솔선수범하자 친구들도 기쁜 마음으로 동참했습니다.',
      dailyExample: '식사 후 자신의 숟가락과 식판을 먼저 정리하는 것은 솔선수범의 좋은 예시입니다.'
    },
    {
      id: 'q34_10',
      title: '돌다리와 나룻배',
      category: '판단·지혜',
      sentences: [
        '갑작스러운 여름 소나기로 개울물이 불어나 징검다리가 물살에 위태롭게 흔들리고 있었습니다.',
        '성급한 마음으로 뛰어 건너려던 동생을 형이 급히 멈춰 세우며 긴 나뭇가지로 깊이를 꼼꼼히 재어보았습니다.',
        '발을 헛디디면 큰 사고가 날 수 있으므로, 형은 물살이 잔잔한 아래쪽 나룻배를 타기로 차분하게 결정했습니다.',
        '급할수록 앞뒤 사정을 두루 살피고 조심스럽게 행동하는 [ 빈칸 ]한 태도 덕분에 두 형제는 무사히 집에 도착했습니다.'
      ],
      targetWord: '신중',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '형이 위험한 물살 앞에서 서두르지 않고 나뭇가지로 깊이를 살피며 어떻게 행동했는지 찾아보세요.',
      choices: [
        { word: '경솔', isCorrect: false, meaning: '말이나 행동이 조심성이 없고 가벼움' },
        { word: '신중', isCorrect: true, meaning: '매우 조심스럽고 생각이 깊어 경솔하지 않음' },
        { word: '나태', isCorrect: false, meaning: '행동이나 성격이 게으르고 느림' },
        { word: '과시', isCorrect: false, meaning: '자신의 능력을 일부러 크게 드러내어 자랑함' }
      ],
      contextSentence: '위험한 상황일수록 서두르지 않고 신중하게 판단해야 사고를 막을 수 있습니다.',
      dailyExample: '인터넷에 글을 올리거나 중요한 시험 답안을 제출할 때는 신중하게 다시 검토해야 해요.'
    },
    {
      id: 'q34_11',
      title: '가을 들판의 기쁨',
      category: '노력·성취',
      sentences: [
        '봄날의 모내기부터 뜨거운 한여름 땡볕 아래서 김매기를 거듭하며 농부들은 정성을 쏟았습니다.',
        '가뭄과 거센 태풍의 위기 속에서도 포기하지 않고 밤낮으로 물길을 살피며 정성껏 논밭을 돌보았습니다.',
        '어느덧 서늘한 가을바람이 불어오자 들판은 황금빛 벼 이삭과 꿀맛 같은 과일로 탐스럽게 뒤덮였습니다.',
        '오랜 시간 정성을 다해 땀 흘려 가꾼 보람찬 [ 빈칸 ]을 거두며 마을 사람들은 풍년 축제를 열었습니다.'
      ],
      targetWord: '결실',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '농부들의 고된 땀방울 끝에 가을 들판에 어떤 풍성한 수확물이 맺혔는지 묘사한 문장을 찾아보세요.',
      choices: [
        { word: '좌절', isCorrect: false, meaning: '마음이 꺾이거나 일이 중도에 실패함' },
        { word: '결실', isCorrect: true, meaning: '식물이 열매를 맺거나, 일이나 노력의 보람으로 얻은 좋은 결과' },
        { word: '파산', isCorrect: false, meaning: '재산을 모두 잃고 빚을 갚지 못하게 됨' },
        { word: '환상', isCorrect: false, meaning: '현실에 없는 것을 생각하는 헛된 생각' }
      ],
      contextSentence: '꾸준한 노력 끝에 마침내 달콤한 결실을 거두게 되었습니다.',
      dailyExample: '매일 한 시간씩 꾸준히 연습한 피아노 곡을 연주회에서 멋지게 마쳤을 때 큰 결실을 느꼈어요.'
    },
    {
      id: 'q34_12',
      title: '산골 마을의 새 물길',
      category: '생활·환경',
      sentences: [
        '높은 산기슭에 자리한 우리 마을은 가뭄이 들 때마다 먼 개울까지 물동이를 이고 오가야만 했습니다.',
        '올해 봄, 면사무소와 마을 청년들이 힘을 모아 지하수를 끌어올리고 집집마다 맑은 수돗물 파이프를 연결했습니다.',
        '이제는 마당의 수도꼭지만 틀어도 시원한 물이 콸콸 쏟아져 나와 밥 짓기와 빨래가 거짓말처럼 수월해졌습니다.',
        '깨끗한 물이 넉넉해지자 산골 마을 사람들의 하루하루 살림이 한결 편안하고 [ 빈칸 ]해졌습니다.'
      ],
      targetWord: '윤택',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '수돗물이 들어온 뒤 마을 사람들의 살림살이가 얼마나 편리해졌는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '곤궁', isCorrect: false, meaning: '살림살이가 몹시 가난하고 어려움' },
        { word: '윤택', isCorrect: true, meaning: '살림이나 형편이 넉넉하고 물질적·정신적으로 풍요로움' },
        { word: '삭막', isCorrect: false, meaning: '메마르고 쓸쓸하여 정취가 없음' },
        { word: '불안', isCorrect: false, meaning: '마음이 편하지 않고 조마조마함' }
      ],
      contextSentence: '상하수도 시설의 정비로 주민들의 주거 환경이 윤택하게 변화했습니다.',
      dailyExample: '도서관에 유익한 책이 많아질수록 우리들의 지식과 마음도 한결 윤택해집니다.'
    }
  ],
  '5-6': [
    {
      id: 'q56_1',
      title: '미래의 에너지 위기',
      category: '환경·사회',
      sentences: [
        '오늘날 인류는 석유와 석탄 같은 화석 연료에 크게 의존하여 문명을 눈부시게 발전시켜 왔습니다.',
        '하지만 땅속에 묻힌 자원은 한정되어 있으며, 오랜 세월 무분별하게 퍼 올린 탓에 바닥을 드러내고 있습니다.',
        '과학자들은 지금 추세라면 수십 년 안에 지하 저장량이 완전히 소진될 수 있다고 경고합니다.',
        '이처럼 에너지 자원의 [ 빈칸 ]에 대비하기 위해 친환경 대체 에너지 개발이 시급한 과제로 떠올랐습니다.'
      ],
      targetWord: '고갈',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '화석 연료의 남은 양이 계속 줄어들어 어떤 상태에 이르고 있는지 직접적으로 설명하는 문장을 찾아보세요.',
      choices: [
        { word: '보존', isCorrect: false, meaning: '잘 보호하고 유지하여 잃거나 상하지 않게 함' },
        { word: '축적', isCorrect: false, meaning: '물건이나 지식, 재물 따위를 모아서 쌓음' },
        { word: '고갈', isCorrect: true, meaning: '물이나 자원 따위가 다 써서 완전히 없어지거나 말라 버림' },
        { word: '풍요', isCorrect: false, meaning: '사물이나 물자가 아주 넉넉하고 많음' }
      ],
      contextSentence: '지하 자원의 무분별한 사용으로 화석 연료의 고갈 위험이 현실로 다가왔습니다.',
      dailyExample: '지하수를 너무 많이 뽑아 쓰면 가뭄 때 우물이 고갈될 수 있습니다.'
    },
    {
      id: 'q56_2',
      title: '사실과 가짜 뉴스',
      category: '미디어·비판',
      sentences: [
        '인터넷과 소셜 미디어가 발달하면서 정보가 전 세계로 순식간에 퍼져나갑니다.',
        '그런데 일부 사람들은 관심을 끌기 위해 원래 사건의 진실을 악의적으로 비틀어 사실과 전혀 다르게 꾸며냅니다.',
        '이러한 거짓 정보는 순식간에 번져 피해자에게 씻을 수 없는 큰 상처를 남깁니다.',
        '진실을 제멋대로 [ 빈칸 ]한 정보를 가려내기 위해서는 비판적이고 꼼꼼한 미디어 읽기 태도가 필요합니다.'
      ],
      targetWord: '왜곡',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '일부 사람들이 사람들의 관심을 끌기 위해 진실을 어떻게 바꾸어 놓는지 서술한 문장을 찾아보세요.',
      choices: [
        { word: '왜곡', isCorrect: true, meaning: '사실과 다르게 사물이나 현상을 그릇되게 바꾸거나 진실을 비틀어 꾸밈' },
        { word: '증명', isCorrect: false, meaning: '어떤 사실이나 주장이 참인지 거짓인지를 근거를 대어 밝힘' },
        { word: '전달', isCorrect: false, meaning: '내용이나 물건을 전하여 다른 사람에게 건넴' },
        { word: '수용', isCorrect: false, meaning: '어떤 사물이나 의견을 받아들임' }
      ],
      contextSentence: '진실을 비틀어 왜곡한 가짜 뉴스는 사람들에게 큰 혼란을 줍니다.',
      dailyExample: '역사적 사실을 자기 입맛대로 왜곡해서 전달하면 올바른 교훈을 얻을 수 없어요.'
    },
    {
      id: 'q56_3',
      title: '학급 회의의 지혜',
      category: '소통·토론',
      sentences: [
        '이번 주 학급 회의에서는 쉬는 시간 체육관 사용 순서를 두고 남학생과 여학생의 의견이 팽팽히 맞섰습니다.',
        '서로 자기주장만 옳다고 우기며 목소리를 높이자 회의는 한 걸음도 나아가지 못했습니다.',
        '그때 담임 선생님께서 "상대방의 입장에 서서 그 친구가 왜 그렇게 생각했을지 먼저 헤아려 보자"고 조언하셨습니다.',
        '학생들이 [ 빈칸 ]의 태도로 상대의 처지를 공감하자, 양쪽 모두가 만족하는 양보의 규칙이 마련되었습니다.'
      ],
      targetWord: '역지사지',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '선생님께서 갈등을 지혜롭게 풀기 위해 누구의 입장에 서서 생각하라고 권하셨는지 찾아보세요.',
      choices: [
        { word: '아전인수', isCorrect: false, meaning: '제 논에 물 대기라는 뜻으로, 자기에게만 이롭게 생각하거나 행동함' },
        { word: '고립무원', isCorrect: false, meaning: '홀로 떨어져 아무런 도움이나 구원을 받을 데가 없음' },
        { word: '역지사지', isCorrect: true, meaning: '처지를 서로 바꾸어 생각한다는 뜻으로, 상대방의 입장에서 생각해 봄' },
        { word: '적반하장', isCorrect: false, meaning: '잘못한 사람이 도리어 성을 내며 큰소리를 침' }
      ],
      contextSentence: '친구와 다투었을 때 역지사지의 마음으로 먼저 친구의 상황을 이해해 보았습니다.',
      dailyExample: '친구의 입장을 먼저 생각하는 역지사지의 자세는 갈등을 평화롭게 푸는 열쇠입니다.'
    },
    {
      id: 'q56_4',
      title: '습관 형성의 비밀',
      category: '성장·자기계발',
      sentences: [
        '새해가 되면 많은 사람이 거창한 목표를 세우지만 며칠 못 가 실패하곤 합니다.',
        '뇌 과학자들은 단번에 인생을 바꾸려 하지 말고, 매일 1%씩 부담 없는 작은 단위로 천천히 변화를 쌓아가라고 권합니다.',
        '계단을 하나씩 오르듯 꾸준함이 누적되면 몇 달 뒤에는 스스로도 놀랄 만큼 큰 변화가 일어납니다.',
        '급격한 충격 대신 차근차근 나아가는 [ 빈칸 ]인 변화야말로 오랫동안 지속되는 성공의 비결입니다.'
      ],
      targetWord: '점진적',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '변화를 이끌어낼 때 단번에 무리하게 하지 않고 어떤 속도로 천천히 쌓아야 하는지 설명한 문장을 찾아보세요.',
      choices: [
        { word: '즉각적', isCorrect: false, meaning: '어떤 일이 일어난 바로 그 자리에서 지체 없이 나타나는' },
        { word: '돌발적', isCorrect: false, meaning: '뜻밖에 갑작스럽게 일어나는' },
        { word: '점진적', isCorrect: true, meaning: '조금씩 차례를 따라 점점 앞으로 나아가는' },
        { word: '파괴적', isCorrect: false, meaning: '조직, 질서, 물건 등을 깨뜨려 망가뜨리는' }
      ],
      contextSentence: '급격한 다이어트보다 식단을 점진적으로 개선하는 것이 건강에 훨씬 좋습니다.',
      dailyExample: '독서 시간을 매일 5분씩 늘려가는 점진적인 실천이 훌륭한 독서 습관을 만듭니다.'
    },
    {
      id: 'q56_5',
      title: '도시 속 야생 동물',
      category: '생태·공존',
      sentences: [
        '도시가 끊임없이 확장되면서 숲과 습지가 사라져 야생 동물의 보금자리가 위협받고 있습니다.',
        '그러나 최근에는 빌딩 옥상에 생태 정원을 가꾸고 도로에 생태 통로를 만들어 인간과 동물이 한 공간에서 조화롭게 살아가려는 노력이 이어지고 있습니다.',
        '새와 곤충이 찾아오는 도시는 인간에게도 맑은 공기와 마음의 안식을 돌려줍니다.',
        '자연을 정복의 대상이 아니라 함께 살아가는 동반자로 여기는 [ 빈칸 ]의 지혜가 절실히 요구됩니다.'
      ],
      targetWord: '공존',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 1,
      hintStage1: '인간과 야생 동물이 도심 속에서 어떻게 조화롭게 어우러져 살아가려 노력하는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '배척', isCorrect: false, meaning: '싫어하여 거부하거나 물리쳐 밀어냄' },
        { word: '공존', isCorrect: true, meaning: '두 가지 이상의 존재가 서로 해치지 않고 함께 조화롭게 존재함' },
        { word: '포식', isCorrect: false, meaning: '다른 동물을 잡아먹음' },
        { word: '지배', isCorrect: false, meaning: '어떤 사람이나 집단을 자기 뜻대로 다스리거나 억누름' }
      ],
      contextSentence: '인간과 야생 동물이 도심에서 공존할 수 있도록 친환경 생태 통로를 설치했습니다.',
      dailyExample: '다문화 사회에서는 다양한 문화적 배경을 가진 사람들이 서로 존중하며 공존해야 합니다.'
    },
    {
      id: 'q56_6',
      title: '이웃 나라의 무너진 성곽',
      category: '역사·지혜',
      sentences: [
        '고대 역사책을 살펴보면 지나친 사치와 무리한 토목 공사로 국고를 탕진하여 하루아침에 멸망한 왕조의 기록이 많습니다.',
        '어느 현명한 임금은 신하들과 함께 이웃 나라가 겪은 참담한 실패의 원인을 낱낱이 분석하고 토론했습니다.',
        '"남의 잘못과 쓰라린 패배일지라도 거울로 삼아 우리 정책의 부실함을 바로잡는 계기로 삼겠다"고 천명했습니다.',
        '다른 사람의 하찮은 결점이나 실패조차 자신의 덕을 닦는 밑거름으로 삼는 [ 빈칸 ]의 교훈을 국가 경영에 실천한 것입니다.'
      ],
      targetWord: '타산지석',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '임금이 이웃 나라의 쓰라린 실패를 거울삼아 무엇을 바로잡으려 했는지 밝힌 문장을 찾아보세요.',
      choices: [
        { word: '타산지석', isCorrect: true, meaning: '다른 산의 돌이라는 뜻으로, 다른 사람의 하찮은 말이나 행동, 실수도 자신의 인격을 닦는 데 도움이 됨' },
        { word: '적반하장', isCorrect: false, meaning: '잘못한 사람이 도리어 성을 내며 큰소리를 침' },
        { word: '견물생심', isCorrect: false, meaning: '물건을 보면 그것을 가지고 싶은 욕심이 생김' },
        { word: '배은망덕', isCorrect: false, meaning: '입은 은혜를 잊고 도리어 배신함' }
      ],
      contextSentence: '친구의 실수를 비웃지 않고 타산지석으로 삼아 나 역시 같은 잘못을 반복하지 않도록 주의했습니다.',
      dailyExample: '선배들의 실패 사례를 타산지석으로 삼으면 프로젝트의 시행착오를 크게 줄일 수 있습니다.'
    },
    {
      id: 'q56_7',
      title: '케이블카 설치 논쟁',
      category: '사회·갈등',
      sentences: [
        '아름다운 설악산 능선에 관광객 유치를 위한 대형 케이블카를 설치하자는 사업 계획이 발표되었습니다.',
        '지역 상인들은 관광 수입 증가와 지역 경제 활성화를 주장한 반면, 환경 단체는 천연기념물 산양의 서식지 파괴를 우려했습니다.',
        '경제적 발전이라는 실용적 가치와 생태계 보존이라는 윤리적 가치가 첨예하게 맞부딪치며 팽팽한 대립이 이어졌습니다.',
        '두 가지 이상의 목표나 주장이 서로 조화를 이루지 못하고 [ 빈칸 ]할 때는 공론화를 통한 합리적 타협이 필수적입니다.'
      ],
      targetWord: '상충',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '경제적 이익과 환경 보존이라는 두 목표가 어떤 양상으로 부딪치고 있는지 묘사한 문장을 찾아보세요.',
      choices: [
        { word: '상충', isCorrect: true, meaning: '서로 맞지 않고 부딪치거나 어긋남' },
        { word: '일치', isCorrect: false, meaning: '의견이나 모양이 서로 꼭 들어맞음' },
        { word: '양보', isCorrect: false, meaning: '자기의 이익이나 주장을 미루어 남을 위함' },
        { word: '융합', isCorrect: false, meaning: '다른 종류의 것들이 녹아서 하나로 합쳐짐' }
      ],
      contextSentence: '사생활 보호의 권리와 알 권리가 서로 상충할 때는 법적인 균형이 필요합니다.',
      dailyExample: '학원 숙제 시간과 축구 연습 일정이 상충하여 우선순위를 신중하게 결정해야 했습니다.'
    },
    {
      id: 'q56_8',
      title: '강물을 삼킨 외래 어종',
      category: '생태·보호',
      sentences: [
        '1970년대에 식용 목적으로 외국에서 들여온 큰입배스와 블루길이 하천으로 방류되었습니다.',
        '토종 물고기와 붕어 알을 닥치는 대로 집어삼킨 이들은 엄청난 번식력으로 토종 서식지를 거침없이 밀어냈습니다.',
        '처음에는 일부 저수지에 불과했으나, 오랜 세월이 흐르는 동안 토종 생태계의 영역을 야금야금 빼앗아 갔습니다.',
        '마치 누에가 뽕잎을 갉아 먹듯 고유 생태계의 기반을 점차 [ 빈칸 ]해 들어가는 침략종에 맞서 퇴치 작업이 펼쳐지고 있습니다.'
      ],
      targetWord: '잠식',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '외래 어종이 시간이 지나면서 토종 물고기 서식지의 영역을 어떻게 빼앗아 갔는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '보호', isCorrect: false, meaning: '위험이나 피해를 입지 않도록 잘 보살핌' },
        { word: '잠식', isCorrect: true, meaning: '누에가 뽕잎을 먹어 들어가듯, 점차 조금씩 침략하여 차지해 들어감' },
        { word: '환원', isCorrect: false, meaning: '본래의 상태로 다시 돌려보냄' },
        { word: '정체', isCorrect: false, meaning: '발전하지 못하고 한곳에 머물러 있음' }
      ],
      contextSentence: '대형 마트의 무분별한 입점이 전통 골목상권의 생계를 서서히 잠식해 들어갔습니다.',
      dailyExample: '스마트폰 중독은 학생들의 수면 시간과 독서 습관을 조용히 잠식하는 무서운 유혹입니다.'
    },
    {
      id: 'q56_9',
      title: '레오나르도 다빈치의 수첩',
      category: '융합·학문',
      sentences: [
        '르네상스를 대표하는 거장 레오나르도 다빈치는 불후의 명작 \'모나리자\'를 그린 화가로 널리 알려져 있습니다.',
        '하지만 그의 노트를 들여다보면 인체 해부도, 새의 비행 궤적, 물의 소용돌이를 수식으로 분석한 방대한 과학 연구로 가득 차 있습니다.',
        '그는 미술의 섬세한 관찰력을 과학 실험에 접목하고, 과학의 기하학적 법칙을 예술 작품의 구도에 능수능란하게 결합했습니다.',
        '인문학과 자연과학의 경계를 허물고 지식을 하나로 아우르는 이러한 [ 빈칸 ]적 사고는 현대 창의성의 핵심 원천입니다.'
      ],
      targetWord: '통섭',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '다빈치가 미술과 과학이라는 전혀 다른 학문의 지식을 어떻게 연결하고 융합했는지 설명한 문장을 찾아보세요.',
      choices: [
        { word: '분리', isCorrect: false, meaning: '서로 갈라져 떨어지게 함' },
        { word: '통섭', isCorrect: true, meaning: '서로 다른 학문이나 분야를 하나로 꿰뚫어 아우르고 연결함' },
        { word: '단절', isCorrect: false, meaning: '유대나 관계를 끊어 통하지 않게 함' },
        { word: '모방', isCorrect: false, meaning: '다른 사람의 것을 흉내 내어 똑같이 만듦' }
      ],
      contextSentence: '인공지능 기술과 인문학 철학의 통섭을 통해 인간 중심의 따뜻한 기술을 설계했습니다.',
      dailyExample: '음악의 박자 감각과 수학의 분수 개념을 함께 배우는 수업은 훌륭한 통섭 교육입니다.'
    },
    {
      id: 'q56_10',
      title: '빛 좋은 개살구',
      category: '문화·가치',
      sentences: [
        'SNS에서 유행하는 짧은 영상들은 화려한 명품과 값비싼 외제 차로 사람들의 시선을 현혹하곤 합니다.',
        '그 결과 인격이나 지혜보다 오직 겉모습과 재력으로 사람의 가치를 줄 세우는 물질만능주의가 만연해졌습니다.',
        '청소년 전문가들은 내면의 성숙 대신 껍데기만 좇는 얕은 태도는 사회를 병들게 하므로 반드시 피해야 한다고 경고합니다.',
        '외모와 유행에만 집착하는 왜곡된 풍조는 단호히 [ 빈칸 ]하고, 참된 인성의 가치를 되살려야 합니다.'
      ],
      targetWord: '지양',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '전문가들이 겉모습만 좇는 얕은 태도에 대해 어떤 행동을 취하라고 경고했는지 나타낸 문장을 찾아보세요.',
      choices: [
        { word: '지향', isCorrect: false, meaning: '어떤 목표나 방향으로 뜻이 쏠리어 나아감' },
        { word: '지양', isCorrect: true, meaning: '더 높은 단계로 나아가기 위해 부정적인 요소나 태도를 피하고 하지 않음' },
        { word: '권장', isCorrect: false, meaning: '어떤 일을 권하여 장려함' },
        { word: '선호', isCorrect: false, meaning: '여럿 가운데서 특별히 좋아함' }
      ],
      contextSentence: '소모적인 말다툼을 지양하고 서로의 대안을 건설적으로 검토합시다.',
      dailyExample: '시험 전날 밤샘 벼락치기는 건강을 해치므로 지양하고, 평소 매일 복습하는 습관을 들여야 합니다.'
    },
    {
      id: 'q56_11',
      title: '비밀 독립운동 단체',
      category: '역사·공동체',
      sentences: [
        '일제의 삼엄한 감시 속에서 비밀리에 결성된 독립 투사들의 결사대는 오랫동안 철통같은 보안을 유지했습니다.',
        '그러나 일제 경찰의 잔혹한 고문과 간첩의 이간질로 인해 단원들 사이에 의심과 불신의 암운이 드리우기 시작했습니다.',
        '서로를 향한 믿음이 깨지자 수년간 목숨을 걸고 쌓아 올렸던 비밀 연락망과 지휘 체계가 모래성처럼 허물어졌습니다.',
        '내부의 신뢰가 무너진 조직은 외침을 받기도 전에 걷잡을 수 없이 [ 빈칸 ]되어 뿔뿔이 흩어지고 말았습니다.'
      ],
      targetWord: '와해',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '단원들 사이의 신뢰가 깨지자 수년간 구축했던 조직 체계가 어떻게 허물어졌는지 묘사한 문장을 찾아보세요.',
      choices: [
        { word: '결속', isCorrect: false, meaning: '뜻이나 마음이 하나로 굳게 뭉침' },
        { word: '와해', isCorrect: true, meaning: '기와가 깨져 흩어지듯, 조직이나 세력이 완전히 무너져 흩어짐' },
        { word: '보강', isCorrect: false, meaning: '보태거나 채워 더욱 튼튼하게 함' },
        { word: '창립', isCorrect: false, meaning: '기관이나 단체 따위를 처음으로 세움' }
      ],
      contextSentence: '내부 분열로 인해 한때 막강했던 제국이 순식간에 와해되었습니다.',
      dailyExample: '팀원 간의 험담과 불신은 어렵게 결성된 축구팀을 와해시키는 가장 위험한 독소입니다.'
    },
    {
      id: 'q56_12',
      title: '바둑 기사의 평정심',
      category: '마음가짐·성숙',
      sentences: [
        '세계 바둑 최강자전에 출전한 소년 기사는 결승 5번기 중 1국에서 뼈아픈 역전패를 당했습니다.',
        '주변에서는 어린 나이에 큰 충격을 받고 흔들릴 것이라 걱정했지만, 기사는 미동조차 없이 돌을 정리했습니다.',
        '한 판의 승리에 우쭐대거나 단 한 번의 패배에 낙담하지 않고, 오직 바둑판 전체의 맥락을 냉정하게 바라보았습니다.',
        '눈앞의 작은 득실에 [ 빈칸 ]하지 않는 단단한 마음가짐 덕분에 그는 마침내 역전 우승 트로피를 들어 올렸습니다.'
      ],
      targetWord: '일희일비',
      blankSentenceIndex: 3,
      evidenceSentenceIndex: 2,
      hintStage1: '바둑 기사가 승리와 패배 앞에서 감정을 어떻게 다스리고 냉정함을 유지했는지 서술한 문장을 찾아보세요.',
      choices: [
        { word: '일희일비', isCorrect: true, meaning: '기쁜 일과 슬픈 일이 번갈아 일어남, 또는 한 번 기뻐했다가 한 번 슬퍼하는 등 작은 변화에 감정이 흔들림' },
        { word: '유비무환', isCorrect: false, meaning: '미리 준비해 두면 근심할 것이 없음' },
        { word: '동병상련', isCorrect: false, meaning: '같은 처지의 사람끼리 서로 가엾게 여김' },
        { word: '골육상쟁', isCorrect: false, meaning: '뼈와 살이 서로 싸운다는 뜻으로, 같은 핏줄끼리 다툼' }
      ],
      contextSentence: '모의고사 점수가 조금 올랐다고 자만하거나 떨어졌다고 일희일비해서는 장기전에 성공할 수 없습니다.',
      dailyExample: '작은 칭찬이나 질책에 일희일비하지 않고 자신의 페이스를 지키는 태도가 중요합니다.'
    }
  ]
};

// 연금술 공방 제작 레시피 (모든 2원소 조합 10종 완비)
export const ALCHEMY_RECIPES = [
  {
    id: 'potion_1',
    name: '지혜의 영약',
    icon: '🧪',
    grade: '전설 등급',
    elements: ['fire', 'water'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'water', count: 1, name: '물 원소' }
    ],
    description: '뜨거운 열정과 맑은 이성이 조화를 이루어, 지문 속 숨은 단서를 한눈에 꿰뚫어 보는 지혜의 물약입니다.',
    effect: '1단계 근거 문맥 힌트 상시 개방',
    buffCode: 'hint_boost'
  },
  {
    id: 'potion_2',
    name: '통찰의 비약',
    icon: '🔮',
    grade: '전설 등급',
    elements: ['water', 'wind'].sort(),
    required: [
      { element: 'water', count: 1, name: '물 원소' },
      { element: 'wind', count: 1, name: '바람 원소' }
    ],
    description: '바람처럼 유연하고 물처럼 깊은 사고를 통해 어휘의 숨겨진 뉘앙스를 명쾌하게 밝혀냅니다.',
    effect: '2단계 사전 뜻 비교 힌트 강화',
    buffCode: 'dict_boost'
  },
  {
    id: 'potion_3',
    name: '용기의 비약',
    icon: '🏺',
    grade: '고급 등급',
    elements: ['earth', 'fire'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '낯선 한자어나 어려운 낱말 앞에서도 당황하지 않고 침착하게 근거를 찾는 든든한 용기를 줍니다.',
    effect: '생각 쿨타임 1초 단축 (4초 → 3초)',
    buffCode: 'cooldown_reduction'
  },
  {
    id: 'potion_4',
    name: '성장의 비약',
    icon: '✨',
    grade: '희귀 등급',
    elements: ['earth', 'wind'].sort(),
    required: [
      { element: 'wind', count: 1, name: '바람 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '매일 아침 쌓아 올린 어휘력을 단단한 지식의 뿌리로 굳혀 장기 기억을 돕는 연금술 물약입니다.',
    effect: '정답 통과 시 황금 연금술 오로라 연출',
    buffCode: 'golden_aura'
  },
  {
    id: 'potion_5',
    name: '번개의 묘약',
    icon: '⚡',
    grade: '희귀 등급',
    elements: ['fire', 'wind'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'wind', count: 1, name: '바람 원소' }
    ],
    description: '불꽃의 결단력과 바람의 순발력이 만나 글의 핵심을 번개처럼 빠르게 낚아채는 직관을 선사합니다.',
    effect: '문맥 추론 반응속도 감각 부스트',
    buffCode: 'speed_boost'
  },
  {
    id: 'potion_6',
    name: '생명의 정수',
    icon: '🌿',
    grade: '희귀 등급',
    elements: ['earth', 'water'].sort(),
    required: [
      { element: 'water', count: 1, name: '물 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '대지의 영양분과 맑은 물이 어우러져 풍성한 국어 어휘의 샘을 가슴속에 움트게 합니다.',
    effect: '독해 피로도 완화 및 마인드 안정',
    buffCode: 'calm_focus'
  },
  {
    id: 'potion_7',
    name: '태양의 결정',
    icon: '☀️',
    grade: '신화 등급',
    elements: ['fire', 'fire'].sort(),
    required: [
      { element: 'fire', count: 2, name: '불 원소' }
    ],
    description: '순수한 두 개의 불꽃 원소를 농축하여 어떤 어려운 글도 환하게 밝히는 태양의 결정체입니다.',
    effect: '열정의 불꽃 연금술 칭호 획득',
    buffCode: 'sun_title'
  },
  {
    id: 'potion_8',
    name: '심해의 구슬',
    icon: '🌊',
    grade: '신화 등급',
    elements: ['water', 'water'].sort(),
    required: [
      { element: 'water', count: 2, name: '물 원소' }
    ],
    description: '잔잔하고 깊은 두 개의 물 원소를 융합하여 서두르지 않는 깊은 사색의 힘을 부여합니다.',
    effect: '정독 몰입 집중 모드 활성화',
    buffCode: 'deep_water'
  },
  {
    id: 'potion_9',
    name: '질풍의 날개',
    icon: '🌪️',
    grade: '신화 등급',
    elements: ['wind', 'wind'].sort(),
    required: [
      { element: 'wind', count: 2, name: '바람 원소' }
    ],
    description: '가볍고 자유로운 두 바람 원소를 모아 글의 문맥 사이를 거침없이 날아다니는 날개를 얻습니다.',
    effect: '경쾌한 깃털 독해 아우라',
    buffCode: 'wind_wing'
  },
  {
    id: 'potion_10',
    name: '대지의 반석',
    icon: '⛰️',
    grade: '신화 등급',
    elements: ['earth', 'earth'].sort(),
    required: [
      { element: 'earth', count: 2, name: '땅 원소' }
    ],
    description: '단단하고 묵직한 두 땅 원소를 결속하여 찍기의 유혹에 절대 흔들리지 않는 굳건한 바위가 됩니다.',
    effect: '찍기 유혹 100% 철벽 방어',
    buffCode: 'rock_defense'
  },

  // ================= 3원소 삼위일체 레시피 8종 =================
  {
    id: 'potion_tri_1',
    name: '세계수의 영액',
    icon: '🌳',
    grade: '전설 등급',
    elementCount: 3,
    elements: ['earth', 'water', 'wind'].sort(),
    required: [
      { element: 'water', count: 1, name: '물 원소' },
      { element: 'wind', count: 1, name: '바람 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '대지의 흙과 맑은 물, 생명의 바람이 조화를 이루어 빚어낸 거대한 세계수의 신성한 수액입니다.',
    effect: '1단계 근거 힌트 + 2단계 사전 뜻 동시 강화',
    buffCode: 'world_tree'
  },
  {
    id: 'potion_tri_2',
    name: '폭풍의 불사조 깃털',
    icon: '🪶',
    grade: '전설 등급',
    elementCount: 3,
    elements: ['earth', 'fire', 'wind'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'wind', count: 1, name: '바람 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '대지의 화염 속에서 폭풍을 가르며 날아오르는 불사조의 꺼지지 않는 지적 탐구심입니다.',
    effect: '생각 쿨타임 1.5초 단축 (4초 → 2.5초)',
    buffCode: 'phoenix_feather'
  },
  {
    id: 'potion_tri_3',
    name: '뇌우의 에센스',
    icon: '⛈️',
    grade: '전설 등급',
    elementCount: 3,
    elements: ['fire', 'water', 'wind'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'water', count: 1, name: '물 원소' },
      { element: 'wind', count: 1, name: '바람 원소' }
    ],
    description: '열기와 수증기, 찬 바람이 격렬하게 소용돌이치며 터져 나오는 지적 번개의 정수입니다.',
    effect: '문맥 핵심 키워드 번개 하이라이트',
    buffCode: 'storm_essence'
  },
  {
    id: 'potion_tri_4',
    name: '화산의 루비 비약',
    icon: '💎',
    grade: '전설 등급',
    elementCount: 3,
    elements: ['earth', 'fire', 'water'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'water', count: 1, name: '물 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '지하 깊은 마그마의 열기와 차가운 암반수가 굳어 만들어진 눈부신 붉은 보석 비약입니다.',
    effect: '흔들리지 않는 초집중 정독 마인드',
    buffCode: 'volcano_ruby'
  },
  {
    id: 'potion_tri_5',
    name: '홍련의 태양핵',
    icon: '💥',
    grade: '신화 등급',
    elementCount: 3,
    elements: ['fire', 'fire', 'fire'].sort(),
    required: [
      { element: 'fire', count: 3, name: '불 원소' }
    ],
    description: '세 개의 불꽃 원소를 압축하여 만든 타오르는 태양핵입니다. 정답을 맞힐 때마다 폭발적 열정이 솟구칩니다.',
    effect: '불꽃의 3중 열정 칭호 & 정답 화려 연출',
    buffCode: 'sun_core'
  },
  {
    id: 'potion_tri_6',
    name: '영원의 빙하수',
    icon: '🧊',
    grade: '신화 등급',
    elementCount: 3,
    elements: ['water', 'water', 'water'].sort(),
    required: [
      { element: 'water', count: 3, name: '물 원소' }
    ],
    description: '세 개의 물 원소가 극한으로 냉각되어 절대 녹지 않는 얼음 수정수입니다. 서두르는 조급함을 차갑게 식혀줍니다.',
    effect: '냉철한 문맥 분석 & 차분한 평정심 유지',
    buffCode: 'eternal_ice'
  },
  {
    id: 'potion_tri_7',
    name: '초공간의 회오리',
    icon: '🌀',
    grade: '신화 등급',
    elementCount: 3,
    elements: ['wind', 'wind', 'wind'].sort(),
    required: [
      { element: 'wind', count: 3, name: '바람 원소' }
    ],
    description: '세 개의 바람 원소가 중첩되어 글의 전후 문맥 사이를 시공간을 넘나들듯 빠르게 잇습니다.',
    effect: '고속 문맥 단서 파악 감각 극대화',
    buffCode: 'vortex_wind'
  },
  {
    id: 'potion_tri_8',
    name: '아다만티움 금강석',
    icon: '🛡️',
    grade: '신화 등급',
    elementCount: 3,
    elements: ['earth', 'earth', 'earth'].sort(),
    required: [
      { element: 'earth', count: 3, name: '땅 원소' }
    ],
    description: '세 개의 대지 원소가 단련되어 다이아몬드보다 단단하게 응축된 전설의 방패석입니다.',
    effect: '오답 감점 없는 철벽 독해 방어력',
    buffCode: 'adamant_shield'
  },

  // ================= 4원소 궁극의 대연금술 레시피 =================
  {
    id: 'potion_ultimate_1',
    name: '현자의 돌 (Philosopher Stone)',
    icon: '🌟',
    grade: '초월 등급',
    elementCount: 4,
    elements: ['earth', 'fire', 'water', 'wind'].sort(),
    required: [
      { element: 'fire', count: 1, name: '불 원소' },
      { element: 'water', count: 1, name: '물 원소' },
      { element: 'wind', count: 1, name: '바람 원소' },
      { element: 'earth', count: 1, name: '땅 원소' }
    ],
    description: '불, 물, 바람, 땅의 4대 원소가 완전무결한 균형을 이루어 빚어낸 연금술의 궁극체! 모든 문맥의 진리를 꿰뚫어 봅니다.',
    effect: '문해력 마스터: 쿨타임 2초 단축 + 단서 상시 감지 + 무지개 오로라',
    buffCode: 'philosophers_stone'
  }
];

// 원소 배열로 레시피 검색 헬퍼 (2개, 3개, 4개 원소 모두 완벽 지원)
export function findRecipeByElements(...args) {
  let elems = [];
  if (args.length === 1 && Array.isArray(args[0])) {
    elems = args[0];
  } else {
    elems = args;
  }
  const filtered = elems.filter(Boolean);
  if (filtered.length < 2) return null;

  const sorted = [...filtered].sort();
  return ALCHEMY_RECIPES.find(r => {
    if (r.elements.length !== sorted.length) return false;
    return r.elements.every((elem, idx) => elem === sorted[idx]);
  });
}

// 초기 시연용 가상 학급 학생 더미 데이터 (선생님 모드에서 실시간 학생과 자동 병합)
export const INITIAL_CLASSROOM_DUMMY = [
  {
    id: 'dummy_1',
    name: '김하늘',
    gradeGroup: '3-4',
    solvedCount: 5,
    firstTrySuccessCount: 5,
    firstTryRate: 100,
    statusBadge: '🌟 자기주도 몰입',
    statusClass: 'status-excellent',
    cards: { S: 5, A: 0, C: 0 },
    logs: [
      { questionId: 'q34_1', word: '겸손', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'earth', completedAt: '2026-11-28 08:35' },
      { questionId: 'q34_2', word: '절약', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'water', completedAt: '2026-11-28 08:42' },
      { questionId: 'q34_3', word: '관찰', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'wind', completedAt: '2026-11-29 08:31' },
      { questionId: 'q34_4', word: '협동', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'fire', completedAt: '2026-11-29 08:38' },
      { questionId: 'q34_5', word: '인내', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'earth', completedAt: '2026-11-30 08:33' }
    ]
  },
  {
    id: 'dummy_2',
    name: '이준우',
    gradeGroup: '3-4',
    solvedCount: 4,
    firstTrySuccessCount: 3,
    firstTryRate: 75,
    statusBadge: '👍 양호',
    statusClass: 'status-good',
    cards: { S: 3, A: 1, C: 0 },
    logs: [
      { questionId: 'q34_1', word: '겸손', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'earth', completedAt: '2026-11-29 08:36' },
      { questionId: 'q34_2', word: '절약', stage1Wrongs: 1, stage2Wrongs: 0, isFirstTrySuccess: false, earnedGrade: 'A', earnedElement: 'water', completedAt: '2026-11-29 08:44' },
      { questionId: 'q34_3', word: '관찰', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'wind', completedAt: '2026-11-30 08:35' },
      { questionId: 'q34_4', word: '협동', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'fire', completedAt: '2026-11-30 08:41' }
    ]
  },
  {
    id: 'dummy_3',
    name: '박서아',
    gradeGroup: '3-4',
    solvedCount: 4,
    firstTrySuccessCount: 1,
    firstTryRate: 25,
    statusBadge: '💡 문맥 지도 필요',
    statusClass: 'status-warning',
    cards: { S: 1, A: 1, C: 2 },
    logs: [
      { questionId: 'q34_1', word: '겸손', stage1Wrongs: 2, stage2Wrongs: 1, isFirstTrySuccess: false, earnedGrade: 'C', earnedElement: 'earth', completedAt: '2026-11-29 08:40' },
      { questionId: 'q34_2', word: '절약', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'water', completedAt: '2026-11-29 08:48' },
      { questionId: 'q34_3', word: '관찰', stage1Wrongs: 3, stage2Wrongs: 1, isFirstTrySuccess: false, earnedGrade: 'C', earnedElement: 'wind', completedAt: '2026-11-30 08:39' },
      { questionId: 'q34_4', word: '협동', stage1Wrongs: 1, stage2Wrongs: 0, isFirstTrySuccess: false, earnedGrade: 'A', earnedElement: 'fire', completedAt: '2026-11-30 08:47' }
    ]
  },
  {
    id: 'dummy_4',
    name: '최도현',
    gradeGroup: '5-6',
    solvedCount: 5,
    firstTrySuccessCount: 4,
    firstTryRate: 80,
    statusBadge: '🌟 자기주도 몰입',
    statusClass: 'status-excellent',
    cards: { S: 4, A: 1, C: 0 },
    logs: [
      { questionId: 'q56_1', word: '고갈', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'fire', completedAt: '2026-11-28 08:30' },
      { questionId: 'q56_2', word: '왜곡', stage1Wrongs: 1, stage2Wrongs: 0, isFirstTrySuccess: false, earnedGrade: 'A', earnedElement: 'wind', completedAt: '2026-11-28 08:38' },
      { questionId: 'q56_3', word: '역지사지', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'water', completedAt: '2026-11-29 08:33' },
      { questionId: 'q56_4', word: '점진적', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'earth', completedAt: '2026-11-29 08:42' },
      { questionId: 'q56_5', word: '공존', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'water', completedAt: '2026-11-30 08:30' }
    ]
  },
  {
    id: 'dummy_5',
    name: '정유진',
    gradeGroup: '5-6',
    solvedCount: 3,
    firstTrySuccessCount: 2,
    firstTryRate: 67,
    statusBadge: '👍 양호',
    statusClass: 'status-good',
    cards: { S: 2, A: 1, C: 0 },
    logs: [
      { questionId: 'q56_1', word: '고갈', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'fire', completedAt: '2026-11-29 08:37' },
      { questionId: 'q56_2', word: '왜곡', stage1Wrongs: 0, stage2Wrongs: 1, isFirstTrySuccess: false, earnedGrade: 'A', earnedElement: 'wind', completedAt: '2026-11-30 08:34' },
      { questionId: 'q56_3', word: '역지사지', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'water', completedAt: '2026-11-30 08:45' }
    ]
  },
  {
    id: 'dummy_6',
    name: '강민재',
    gradeGroup: '5-6',
    solvedCount: 4,
    firstTrySuccessCount: 1,
    firstTryRate: 25,
    statusBadge: '💡 문맥 지도 필요',
    statusClass: 'status-warning',
    cards: { S: 1, A: 1, C: 2 },
    logs: [
      { questionId: 'q56_1', word: '고갈', stage1Wrongs: 2, stage2Wrongs: 1, isFirstTrySuccess: false, earnedGrade: 'C', earnedElement: 'fire', completedAt: '2026-11-29 08:40' },
      { questionId: 'q56_2', word: '왜곡', stage1Wrongs: 1, stage2Wrongs: 0, isFirstTrySuccess: false, earnedGrade: 'A', earnedElement: 'wind', completedAt: '2026-11-30 08:36' },
      { questionId: 'q56_3', word: '역지사지', stage1Wrongs: 2, stage2Wrongs: 2, isFirstTrySuccess: false, earnedGrade: 'C', earnedElement: 'water', completedAt: '2026-11-30 08:44' },
      { questionId: 'q56_4', word: '점진적', stage1Wrongs: 0, stage2Wrongs: 0, isFirstTrySuccess: true, earnedGrade: 'S', earnedElement: 'earth', completedAt: '2026-11-30 08:50' }
    ]
  }
];
