// src/utils/lottoGenerator.js
// 로또 번호 공 색상 결정 및 통계 기반 가중치 추첨 알고리즘 구현 파일

/**
 * 1 ~ 45 로또 번호에 따라 공식 색상 스타일 클래스를 반환하는 함수
 * - 1 ~ 10: 노란색
 * - 11 ~ 20: 파란색
 * - 21 ~ 30: 빨간색
 * - 31 ~ 40: 회색
 * - 41 ~ 45: 초록색
 * @param {number} number - 로또 번호 (1 ~ 45)
 * @returns {string} 해당 번호의 CSS 클래스명
 */
export function getBallColorClass(number) {
  if (number >= 1 && number <= 10) return 'ball-yellow';
  if (number >= 11 && number <= 20) return 'ball-blue';
  if (number >= 21 && number <= 30) return 'ball-red';
  if (number >= 31 && number <= 40) return 'ball-gray';
  if (number >= 41 && number <= 45) return 'ball-green';
  return 'ball-gray';
}

/**
 * 통계 기반 가중치 랜덤 추첨 (Weighted Random Sampling Without Replacement) 알고리즘
 * 
 * @param {Object} options
 * @param {number[]} options.fixedNumbers - 반드시 포함할 고정 번호 (최대 5개)
 * @param {number[]} options.excludedNumbers - 추첨에서 제외할 번호 (최대 10개)
 * @param {Object} options.statsMap - 번호별 출현 빈도수 매핑 객체 { 1: 5, 2: 8, ... }
 * @returns {number[]} 6개의 오름차순 정렬된 로또 번호 배열
 */
export function generateOneGame({ fixedNumbers = [], excludedNumbers = [], statsMap = {} }) {
  // 1. 고정 번호를 결과 배열에 미리 배치 (복사본 생성)
  const selected = [...fixedNumbers];
  
  // 2. 고정 번호와 제외 번호의 집합(Set)을 생성하여 빠른 중복 검사에 활용
  const fixedSet = new Set(fixedNumbers);
  const excludedSet = new Set(excludedNumbers);

  // 3. 1~45 중에서 고정 번호와 제외 번호를 제외한 후보 번호 목록 생성
  const candidates = [];
  for (let num = 1; num <= 45; num++) {
    if (!fixedSet.has(num) && !excludedSet.has(num)) {
      // 가중치 계산: Weight(n) = Count(n) + Base Weight (기본 가중치 1 부여)
      const count = statsMap[num] || 0;
      const weight = count + 1; // Base Weight = 1
      candidates.push({ number: num, weight: weight });
    }
  }

  // 4. 남은 자리 (6 - 고정번호 개수) 만큼 가중치 무작위 추첨 수행
  const targetCount = 6;
  
  while (selected.length < targetCount && candidates.length > 0) {
    // 4-1. 현재 후보군 전체 가중치의 합 계산
    const totalWeight = candidates.reduce((sum, item) => sum + item.weight, 0);

    if (totalWeight <= 0) {
      // 더 이상 가중치가 없으면 단순 무작위 선택
      const randomIndex = Math.floor(Math.random() * candidates.length);
      selected.push(candidates[randomIndex].number);
      candidates.splice(randomIndex, 1);
      continue;
    }

    // 4-2. 0 이상 totalWeight 미만의 무작위 실구간 지점 선택 (룰렛 휠 알고리즘)
    let randomPoint = Math.random() * totalWeight;

    // 4-3. 누적 가중치 구간 탐색을 통해 당첨된 번호 찾기
    for (let i = 0; i < candidates.length; i++) {
      randomPoint -= candidates[i].weight;
      if (randomPoint <= 0) {
        // 해당 번호 당첨!
        selected.push(candidates[i].number);
        // 추첨된 번호는 중복 추출을 방지하기 위해 후보군에서 제거 (비복원 추출)
        candidates.splice(i, 1);
        break;
      }
    }
  }

  // 5. 번호를 오름차순 정렬하여 반환
  return selected.sort((a, b) => a - b);
}

/**
 * 5세트 (A, B, C, D, E) 로또 게임 생성 함수
 * 
 * @param {Object} options
 * @param {number[]} options.fixedNumbers - 고정 번호 목록
 * @param {number[]} options.excludedNumbers - 제외 번호 목록
 * @param {Object} options.statsMap - 백엔드에서 수집한 번호별 출현 빈도수
 * @returns {Array<{label: string, numbers: number[]}>} A~E 5개 게임 객체 배열
 */
export function generateLottoGames({ fixedNumbers = [], excludedNumbers = [], statsMap = {} }) {
  const gameLabels = ['A', 'B', 'C', 'D', 'E'];
  
  return gameLabels.map(label => {
    const numbers = generateOneGame({ fixedNumbers, excludedNumbers, statsMap });
    return {
      label: label,
      numbers: numbers
    };
  });
}
