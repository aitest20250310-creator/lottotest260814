// src/components/StatsHeatmap.jsx
// 최근 회차 당첨 데이터의 1~45 번호별 출현 빈도수 히트맵 및 Hot/Cold 번호 분석 컴포넌트

import React, { useMemo } from 'react';
import { Flame, Snowflake, BarChart3, TrendingUp, Info } from 'lucide-react';
import LottoBall from './LottoBall';

/**
 * @param {Object} props
 * @param {Object} props.statsMap - 1~45 번호별 출현 횟수 매핑 객체 { 1: 4, 2: 7, ... }
 * @param {number} props.totalAnalyzed - 분석된 총 회차 수 (예: 30)
 * @param {Function} props.onSelectNumber - 번호 클릭 시 고정/제외 등록을 안내하는 콜백
 */
export default function StatsHeatmap({ statsMap = {}, totalAnalyzed = 30, onSelectNumber }) {
  
  // 1~45 출현 통계 데이터를 배열 형태로 변환 및 최대/최소값 계산
  const statsList = useMemo(() => {
    const list = [];
    let max = 0;
    let min = 999;

    for (let i = 1; i <= 45; i++) {
      const count = statsMap[i] || 0;
      if (count > max) max = count;
      if (count < min) min = count;
      list.push({ number: i, count: count });
    }

    return { list, max: max || 1, min: min === 999 ? 0 : min };
  }, [statsMap]);

  // Hot Numbers (출현 빈도 상위 5개)
  const hotNumbers = useMemo(() => {
    return [...statsList.list]
      .sort((a, b) => b.count - a.count || a.number - b.number)
      .slice(0, 5);
  }, [statsList]);

  // Cold Numbers (출현 빈도 하위 5개)
  const coldNumbers = useMemo(() => {
    return [...statsList.list]
      .sort((a, b) => a.count - b.count || a.number - b.number)
      .slice(0, 5);
  }, [statsList]);

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-xl backdrop-blur-md">
      
      {/* 타이틀 및 분석 헤더 */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-indigo-400" />
          <h2 className="text-lg font-bold text-white">
            최근 {totalAnalyzed}회차 번호별 출현 빈도 (Hot & Cold)
          </h2>
        </div>
        <span className="text-xs text-slate-400 bg-slate-800 px-2.5 py-1 rounded-md border border-slate-700">
          가중치 가산점 적용
        </span>
      </div>

      {/* Hot & Cold 요약 카드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        
        {/* Hot Numbers 카드 */}
        <div className="bg-rose-950/30 border border-rose-800/40 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-rose-300 flex items-center gap-1">
              <Flame className="w-4 h-4 text-rose-400 animate-bounce" /> Hot 번호 (자주 등장 TOP 5)
            </span>
            <span className="text-[10px] text-rose-400/80">가중치 높은 번호</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {hotNumbers.map(item => (
              <div
                key={`hot-${item.number}`}
                onClick={() => onSelectNumber && onSelectNumber(item.number)}
                className="flex items-center gap-1 bg-slate-950/80 px-2 py-1 rounded-lg border border-rose-900/50 cursor-pointer hover:border-rose-500 transition-all"
                title={`${item.number}번 (${item.count}회 출현) - 클릭하여 조건 설정`}
              >
                <LottoBall number={item.number} size="sm" />
                <span className="text-xs font-extrabold text-rose-300">{item.count}회</span>
              </div>
            ))}
          </div>
        </div>

        {/* Cold Numbers 카드 */}
        <div className="bg-sky-950/30 border border-sky-800/40 rounded-xl p-3.5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-sky-300 flex items-center gap-1">
              <Snowflake className="w-4 h-4 text-sky-400" /> Cold 번호 (최저 등장 TOP 5)
            </span>
            <span className="text-[10px] text-sky-400/80">반등 기대 또는 제외 고려</span>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {coldNumbers.map(item => (
              <div
                key={`cold-${item.number}`}
                onClick={() => onSelectNumber && onSelectNumber(item.number)}
                className="flex items-center gap-1 bg-slate-950/80 px-2 py-1 rounded-lg border border-sky-900/50 cursor-pointer hover:border-sky-500 transition-all"
                title={`${item.number}번 (${item.count}회 출현) - 클릭하여 조건 설정`}
              >
                <LottoBall number={item.number} size="sm" />
                <span className="text-xs font-extrabold text-sky-300">{item.count}회</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* 1 ~ 45 전체 번호별 빈도수 막대 차트 (그리드 뷰) */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
          <span>1~45번 출현 빈도수 그래프 (막대 높이 = 등장 횟수)</span>
          <span className="flex items-center gap-1 text-indigo-300">
            <Info className="w-3.5 h-3.5" /> 번호 클릭 시 조건 선택 가능
          </span>
        </div>

        <div className="grid grid-cols-5 sm:grid-cols-9 md:grid-cols-15 gap-1.5 pt-4 pb-2 bg-slate-950/60 p-3 rounded-xl border border-slate-800">
          {statsList.list.map(item => {
            // 막대 비율 계산 (0 ~ 100%)
            const percent = Math.max(15, Math.round((item.count / statsList.max) * 100));

            return (
              <div
                key={`heatmap-bar-${item.number}`}
                onClick={() => onSelectNumber && onSelectNumber(item.number)}
                className="flex flex-col items-center gap-1.5 cursor-pointer group"
                title={`${item.number}번: ${item.count}회 출현 (클릭 시 조건 설정)`}
              >
                {/* 횟수 텍스트 */}
                <span className="text-[10px] text-slate-400 group-hover:text-amber-300 font-semibold">
                  {item.count}
                </span>

                {/* 게이지 바 영역 */}
                <div className="w-full h-16 bg-slate-900 rounded-md p-0.5 flex items-end border border-slate-800 group-hover:border-indigo-500 transition-all">
                  <div
                    style={{ height: `${percent}%` }}
                    className="w-full rounded-sm bg-gradient-to-t from-indigo-600 via-indigo-400 to-amber-400 group-hover:from-indigo-500 group-hover:to-yellow-300 transition-all"
                  />
                </div>

                {/* 로또 공 단일 표시 */}
                <LottoBall number={item.number} size="sm" />
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
