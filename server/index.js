// server/index.js
// 동행복권 API 프록시 및 최근 회차 당첨 통계 집계 백엔드 서버

import express from 'express';
import cors from 'cors';
import axios from 'axios';

const app = express();
const PORT = process.env.PORT || 5000;

// CORS 설정: 프론트엔드(Vite 개발 서버 등)에서 접속 허용
app.use(cors());
app.use(express.json());

// 인메모리 캐시: 회차별 당첨 데이터 저장을 위한 객체
// 예: lottoCache[1100] = { drwtNo1: 3, drwtNo2: 12, ... }
const lottoCache = {};

/**
 * 2002년 12월 7일(1회차 추첨일) 기준 최신 예상 회차를 계산하는 함수
 */
function getEstimatedLatestDrwNo() {
  const firstDrawDate = new Date('2002-12-07T20:45:00+09:00');
  const now = new Date();
  const diffInMs = now - firstDrawDate;
  const diffInWeeks = Math.floor(diffInMs / (1000 * 60 * 60 * 24 * 7));
  // 1회차부터 시작하므로 +1
  return 1 + diffInWeeks;
}

/**
 * 특정 회차의 당첨 데이터를 가져오는 함수 (캐시 적용)
 * @param {number} drwNo - 조회할 회차 번호
 */
async function fetchLottoData(drwNo) {
  // 1. 이미 캐시에 존재하는 경우 즉시 반환
  if (lottoCache[drwNo]) {
    return lottoCache[drwNo];
  }

  try {
    // 2. 동행복권 공식 OpenAPI 호출
    const url = `https://www.dhlottery.co.kr/common.do?method=getLottoNumber&drwNo=${drwNo}`;
    const response = await axios.get(url, {
      timeout: 5000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    });

    if (response.data && response.data.returnValue === 'success') {
      const data = {
        drwNo: response.data.drwNo,
        drwNoDate: response.data.drwNoDate,
        numbers: [
          response.data.drwtNo1,
          response.data.drwtNo2,
          response.data.drwtNo3,
          response.data.drwtNo4,
          response.data.drwtNo5,
          response.data.drwtNo6
        ],
        bonusNo: response.data.bnusNo,
        firstWinamnt: response.data.firstWinamnt,
        firstPrzwnerCo: response.data.firstPrzwnerCo
      };

      // 캐시에 저장
      lottoCache[drwNo] = data;
      return data;
    }
    return null;
  } catch (error) {
    console.error(`[오류] ${drwNo}회차 데이터 수집 실패:`, error.message);
    return null;
  }
}

/**
 * GET /api/lotto/stats
 * 최근 N회차(기본 30회) 당첨 데이터 및 번호별 출현 빈도수 집계 API
 */
app.get('/api/lotto/stats', async (req, res) => {
  try {
    const requestedCount = parseInt(req.query.count, 10) || 30; // 기본 30회차
    const estimatedLatest = getEstimatedLatestDrwNo();

    // 실제 최신 회차 검증 (예상 회차부터 내려가며 최신 성공 회차 찾기)
    let latestDrwNo = estimatedLatest;
    let latestData = await fetchLottoData(latestDrwNo);

    // 미래 회차로 계산된 경우 이전 회차로 탐색
    let attempts = 0;
    while (!latestData && attempts < 5 && latestDrwNo > 1) {
      latestDrwNo -= 1;
      latestData = await fetchLottoData(latestDrwNo);
      attempts += 1;
    }

    if (!latestData) {
      // API 응답 불가 시 시뮬레이션 기반 fallback 데이터 제공
      return res.json({
        success: true,
        isFallback: true,
        latestDrwNo: 1130,
        count: requestedCount,
        stats: generateFallbackStats()
      });
    }

    // 최근 requestedCount개 회차 목록 생성
    const fetchPromises = [];
    const targetDrwNos = [];
    for (let i = 0; i < requestedCount; i++) {
      const drwNo = latestDrwNo - i;
      if (drwNo >= 1) {
        targetDrwNos.push(drwNo);
        fetchPromises.push(fetchLottoData(drwNo));
      }
    }

    // 최근 회차 데이터 병렬 수집
    const results = await Promise.all(fetchPromises);
    const validResults = results.filter(item => item !== null);

    // 1~45 출현 빈도수 초기화
    const statsMap = {};
    for (let i = 1; i <= 45; i++) {
      statsMap[i] = 0;
    }

    // 출현 빈도 집계
    validResults.forEach(item => {
      item.numbers.forEach(num => {
        if (statsMap[num] !== undefined) {
          statsMap[num] += 1;
        }
      });
    });

    res.json({
      success: true,
      isFallback: false,
      latestDrwNo: latestDrwNo,
      totalAnalyzed: validResults.length,
      stats: statsMap,
      recentDraws: validResults.slice(0, 5) // 최근 5회차 데이터 참고용 제공
    });
  } catch (err) {
    console.error('[서버 오류] 통계 데이터 처리 중 오류 발생:', err);
    res.status(500).json({
      success: false,
      message: '로또 통계 데이터를 불러오는 중 오류가 발생했습니다.'
    });
  }
});

/**
 * 동행복권 API 접근 불가 시 제공할 기본 렌덤 통계 (Fallback)
 */
function generateFallbackStats() {
  const fallback = {};
  for (let i = 1; i <= 45; i++) {
    // 1~10 사이의 무작위 출현 횟수 부여
    fallback[i] = Math.floor(Math.random() * 8) + 2;
  }
  return fallback;
}

// 백엔드 서버 시작
app.listen(PORT, () => {
  console.log(`[로또 백엔드 서버] http://localhost:${PORT} 에서 실행 중입니다.`);
});
