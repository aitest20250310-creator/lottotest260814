// src/components/Header.jsx
// 상단 헤더 컴포넌트 (서비스 제목 및 최신 당첨 회차 정보 표시)

import React from 'react';
import { Sparkles, RefreshCw, BarChart2 } from 'lucide-react';

/**
 * @param {Object} props
 * @param {number|null} props.latestDrwNo - 백엔드에서 조회한 최신 회차 번호
 * @param {number} props.analyzedCount - 분석된 최근 회차 수 (예: 30)
 * @param {boolean} props.isLoading - 통계 수집 중 여부
 * @param {Function} props.onRefresh - 통계 다시 불러오기 함수
 */
export default function Header({ latestDrwNo, analyzedCount = 30, isLoading, onRefresh }) {
  return (
    <header className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white border-b border-indigo-800/40 shadow-lg">
      <div className="max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* 타이틀 및 브랜드 소개 */}
          <div className="flex items-center gap-3">
            <div className="p-3 bg-indigo-600/30 rounded-2xl border border-indigo-500/30 backdrop-blur-md shadow-inner">
              <Sparkles className="w-8 h-8 text-yellow-400 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-amber-200 to-white">
                통계 기반 로또 5게임 생성기
              </h1>
              <p className="text-sm text-indigo-200/80 mt-0.5">
                과거 회차 출현 빈도 가중치 분석 알고리즘 & 고정/제외 번호 맞춤 설정
              </p>
            </div>
          </div>

          {/* 회차 통계 안내 배지 및 새로고침 버튼 */}
          <div className="flex items-center gap-3 self-start md:self-auto bg-slate-800/60 p-2.5 rounded-xl border border-slate-700/50 backdrop-blur-sm">
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <BarChart2 className="w-4 h-4 text-emerald-400" />
              <span className="text-slate-300">
                {latestDrwNo ? (
                  <>
                    최근 <strong className="text-yellow-400 font-semibold">{analyzedCount}회차</strong> 데이터 분석 (최신: <span className="text-indigo-300 font-medium">{latestDrwNo}회</span>)
                  </>
                ) : (
                  '최신 당첨 통계 수집 중...'
                )}
              </span>
            </div>

            <button
              onClick={onRefresh}
              disabled={isLoading}
              className="p-1.5 rounded-lg bg-indigo-600/40 hover:bg-indigo-600/80 text-indigo-200 hover:text-white transition-all disabled:opacity-50"
              title="최신 통계 다시 불러오기"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
