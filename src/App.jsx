// src/App.jsx
// 로또 5게임 생성기 메인 앱 컴포넌트

import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

import Header from './components/Header';
import NumberSelector from './components/NumberSelector';
import GameResults from './components/GameResults';
import StatsHeatmap from './components/StatsHeatmap';

import { generateLottoGames } from './utils/lottoGenerator';

export default function App() {
  // 백엔드 통계 데이터 상태
  const [statsMap, setStatsMap] = useState({});
  const [latestDrwNo, setLatestDrwNo] = useState(null);
  const [analyzedCount, setAnalyzedCount] = useState(30);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  // 고정 번호 (최대 5개) & 제외 번호 (최대 10개) 상태
  const [fixedNumbers, setFixedNumbers] = useState([]);
  const [excludedNumbers, setExcludedNumbers] = useState([]);

  // 생성된 5개 로또 게임 세트 (A~E)
  const [games, setGames] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // 백엔드 API로부터 최근 회차 통계 수집 함수
  const fetchLottoStats = useCallback(async () => {
    setIsLoadingStats(true);
    try {
      // Node.js Express 백엔드 서버 호출 (기본 포트: 5000)
      const response = await axios.get('http://localhost:5000/api/lotto/stats?count=30', {
        timeout: 7000
      });

      if (response.data && response.data.success) {
        setStatsMap(response.data.stats || {});
        setLatestDrwNo(response.data.latestDrwNo || 1130);
        setAnalyzedCount(response.data.totalAnalyzed || 30);
      }
    } catch (error) {
      console.warn('[알림] 백엔드 API 연동 불가 또는 연결 대기 중, 기본 통계 fallback 모드를 활성화합니다.');
      // 백엔드가 아직 안 켜져 있거나 오프라인일 때 기본 1~45 시뮬레이션 가중치 생성
      const mockStats = {};
      for (let i = 1; i <= 45; i++) {
        mockStats[i] = Math.floor(Math.random() * 8) + 2;
      }
      setStatsMap(mockStats);
      setLatestDrwNo(1130);
    } finally {
      setIsLoadingStats(false);
    }
  }, []);

  // 5게임 자동 생성 핸들러
  const handleGenerateGames = useCallback(() => {
    setIsGenerating(true);
    
    // 생동감을 주기 위한 미세 타임아웃
    setTimeout(() => {
      const generated = generateLottoGames({
        fixedNumbers: fixedNumbers,
        excludedNumbers: excludedNumbers,
        statsMap: statsMap
      });

      setGames(generated);
      setIsGenerating(false);
    }, 250);
  }, [fixedNumbers, excludedNumbers, statsMap]);

  // 최초 컴포넌트 마운트 시 통계 수집 및 첫 5게임 자동 생성
  useEffect(() => {
    fetchLottoStats();
  }, [fetchLottoStats]);

  // 통계 데이터 준비 완료 시 첫 게임 자동 생성
  useEffect(() => {
    if (Object.keys(statsMap).length > 0 && games.length === 0) {
      handleGenerateGames();
    }
  }, [statsMap, games.length, handleGenerateGames]);

  // 통계 히트맵에서 특정 번호 클릭 시 고정 번호 모드로 자동 토글 추가
  const handleSelectNumberFromStats = (num) => {
    if (fixedNumbers.includes(num)) {
      setFixedNumbers(fixedNumbers.filter(n => n !== num));
    } else if (excludedNumbers.includes(num)) {
      setExcludedNumbers(excludedNumbers.filter(n => n !== num));
    } else {
      if (fixedNumbers.length < 5) {
        setFixedNumbers([...fixedNumbers, num].sort((a, b) => a - b));
      } else {
        alert('고정 번호는 최대 5개까지 선택할 수 있습니다.');
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans selection:bg-yellow-500 selection:text-slate-950">
      
      {/* 상단 헤더 */}
      <Header
        latestDrwNo={latestDrwNo}
        analyzedCount={analyzedCount}
        isLoading={isLoadingStats}
        onRefresh={fetchLottoStats}
      />

      {/* 메인 콘텐츠 메인 레이아웃 */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8">
        
        {/* 상단 2열 그리드: 번호 선택기 & 5게임 추첨 결과 카드 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* 1. 고정 / 제외 번호 선택 UI */}
          <NumberSelector
            fixedNumbers={fixedNumbers}
            setFixedNumbers={setFixedNumbers}
            excludedNumbers={excludedNumbers}
            setExcludedNumbers={setExcludedNumbers}
          />

          {/* 2. 5게임 추첨 결과 및 복사 UI */}
          <GameResults
            games={games}
            onGenerate={handleGenerateGames}
            isGenerating={isGenerating}
          />

        </div>

        {/* 하단 1열: 출현 빈도 히트맵 및 Hot/Cold 분석 차트 */}
        <StatsHeatmap
          statsMap={statsMap}
          totalAnalyzed={analyzedCount}
          onSelectNumber={handleSelectNumberFromStats}
        />

      </main>

      {/* 푸터 */}
      <footer className="border-t border-slate-800 bg-slate-900/60 py-6 text-center text-xs text-slate-500">
        <p>© 2026 로또 5게임 가중치 생성기 | 동행복권 OpenAPI 당첨 데이터 기반</p>
      </footer>

    </div>
  );
}
