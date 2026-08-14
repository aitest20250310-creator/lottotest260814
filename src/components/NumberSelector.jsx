// src/components/NumberSelector.jsx
// 고정 번호 (최대 5개) 및 제외 번호 (최대 10개) 설정 UI 컴포넌트

import React, { useState } from 'react';
import { Pin, Slash, RotateCcw, Info, Check } from 'lucide-react';
import LottoBall from './LottoBall';

/**
 * @param {Object} props
 * @param {number[]} props.fixedNumbers - 선택된 고정 번호 배열
 * @param {Function} props.setFixedNumbers - 고정 번호 변경 함수
 * @param {number[]} props.excludedNumbers - 선택된 제외 번호 배열
 * @param {Function} props.setExcludedNumbers - 제외 번호 변경 함수
 */
export default function NumberSelector({
  fixedNumbers,
  setFixedNumbers,
  excludedNumbers,
  setExcludedNumbers
}) {
  // 현재 활성화된 설정 모드 ('fixed': 고정 번호 선택, 'excluded': 제외 번호 선택)
  const [activeTab, setActiveTab] = useState('fixed');

  // 고정 번호 토글 함수 (최대 5개 제한)
  const toggleFixedNumber = (num) => {
    // 이미 제외 번호에 등록된 경우 예외 처리
    if (excludedNumbers.includes(num)) {
      alert(`[${num}번]은(는) 이미 '제외 번호'로 설정되어 있습니다. 고정 번호로 선택하려면 먼저 제외 번호에서 해제해주세요.`);
      return;
    }

    if (fixedNumbers.includes(num)) {
      // 이미 선택된 경우 제거
      setFixedNumbers(fixedNumbers.filter(n => n !== num));
    } else {
      // 신규 선택 시 최대 5개 제한 검사
      if (fixedNumbers.length >= 5) {
        alert('고정 번호는 최대 5개까지 선택할 수 있습니다.');
        return;
      }
      setFixedNumbers([...fixedNumbers, num].sort((a, b) => a - b));
    }
  };

  // 제외 번호 토글 함수 (최대 10개 제한)
  const toggleExcludedNumber = (num) => {
    // 이미 고정 번호에 등록된 경우 예외 처리
    if (fixedNumbers.includes(num)) {
      alert(`[${num}번]은(는) 이미 '고정 번호'로 설정되어 있습니다. 제외 번호로 선택하려면 먼저 고정 번호에서 해제해주세요.`);
      return;
    }

    if (excludedNumbers.includes(num)) {
      // 이미 선택된 경우 제거
      setExcludedNumbers(excludedNumbers.filter(n => n !== num));
    } else {
      // 신규 선택 시 최대 10개 제한 검사
      if (excludedNumbers.length >= 10) {
        alert('제외 번호는 최대 10개까지 선택할 수 있습니다.');
        return;
      }
      setExcludedNumbers([...excludedNumbers, num].sort((a, b) => a - b));
    }
  };

  // 1~45 번호 클릭 시 실행되는 범용 핸들러
  const handleNumberClick = (num) => {
    if (activeTab === 'fixed') {
      toggleFixedNumber(num);
    } else {
      toggleExcludedNumber(num);
    }
  };

  // 초기화 함수
  const resetAll = () => {
    setFixedNumbers([]);
    setExcludedNumbers([]);
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-xl backdrop-blur-md">
      
      {/* 카드 상단 타이틀 및 초기화 버튼 */}
      <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            번호 조건 설정
          </h2>
          <span className="text-xs bg-indigo-900/60 text-indigo-300 border border-indigo-700/50 px-2 py-0.5 rounded-full font-medium">
            맞춤 옵션
          </span>
        </div>

        {(fixedNumbers.length > 0 || excludedNumbers.length > 0) && (
          <button
            onClick={resetAll}
            className="flex items-center gap-1.5 text-xs text-rose-400 hover:text-rose-300 bg-rose-950/40 hover:bg-rose-900/50 px-2.5 py-1 rounded-lg border border-rose-800/40 transition-all"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            조건 초기화
          </button>
        )}
      </div>

      {/* 설정 탭 버튼 (고정 번호 vs 제외 번호) */}
      <div className="grid grid-cols-2 gap-2 mb-4 p-1 bg-slate-950/80 rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveTab('fixed')}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'fixed'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Pin className="w-4 h-4 text-amber-400" />
          <span>고정 번호 ({fixedNumbers.length}/5)</span>
        </button>

        <button
          onClick={() => setActiveTab('excluded')}
          className={`flex items-center justify-center gap-2 py-2.5 rounded-lg font-medium text-sm transition-all ${
            activeTab === 'excluded'
              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm font-semibold'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Slash className="w-4 h-4 text-rose-400" />
          <span>제외 번호 ({excludedNumbers.length}/10)</span>
        </button>
      </div>

      {/* 탭 안내 가이드 텍스트 */}
      <div className="text-xs text-slate-400 mb-4 flex items-start gap-1.5 bg-slate-800/40 p-2.5 rounded-lg border border-slate-700/30">
        <Info className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
        <div>
          {activeTab === 'fixed' ? (
            <p>
              <strong className="text-amber-300">고정 번호:</strong> 생성되는 모든 게임에 반드시 포함할 번호를 최대 <span className="text-white font-semibold">5개</span>까지 지정합니다.
            </p>
          ) : (
            <p>
              <strong className="text-rose-300">제외 번호:</strong> 추첨 번호 조합에서 완전히 제외할 번호를 최대 <span className="text-white font-semibold">10개</span>까지 지정합니다.
            </p>
          )}
        </div>
      </div>

      {/* 선택된 고정 / 제외 번호 배지 현황 */}
      <div className="space-y-3 mb-5">
        {/* 고정 번호 목록 태그 */}
        <div className="flex items-center gap-2 flex-wrap min-h-[36px] bg-slate-950/40 p-2 rounded-lg border border-slate-800/80">
          <span className="text-xs font-semibold text-amber-400 shrink-0 flex items-center gap-1">
            <Pin className="w-3 h-3" /> 고정 ({fixedNumbers.length}):
          </span>
          {fixedNumbers.length === 0 ? (
            <span className="text-xs text-slate-500 italic">설정된 고정 번호 없음</span>
          ) : (
            fixedNumbers.map(num => (
              <span
                key={`fixed-tag-${num}`}
                onClick={() => toggleFixedNumber(num)}
                className="inline-flex items-center gap-1 bg-amber-500/20 text-amber-200 border border-amber-500/30 px-2 py-0.5 rounded-full text-xs cursor-pointer hover:bg-amber-500/30 transition-all"
                title="클릭하여 해제"
              >
                <LottoBall number={num} size="sm" />
                <span className="font-bold">{num}</span>
                <span className="text-amber-400 text-xs ml-0.5">×</span>
              </span>
            ))
          )}
        </div>

        {/* 제외 번호 목록 태그 */}
        <div className="flex items-center gap-2 flex-wrap min-h-[36px] bg-slate-950/40 p-2 rounded-lg border border-slate-800/80">
          <span className="text-xs font-semibold text-rose-400 shrink-0 flex items-center gap-1">
            <Slash className="w-3 h-3" /> 제외 ({excludedNumbers.length}):
          </span>
          {excludedNumbers.length === 0 ? (
            <span className="text-xs text-slate-500 italic">설정된 제외 번호 없음</span>
          ) : (
            excludedNumbers.map(num => (
              <span
                key={`excluded-tag-${num}`}
                onClick={() => toggleExcludedNumber(num)}
                className="inline-flex items-center gap-1 bg-rose-500/20 text-rose-200 border border-rose-500/30 px-2 py-0.5 rounded-full text-xs cursor-pointer hover:bg-rose-500/30 transition-all"
                title="클릭하여 해제"
              >
                <LottoBall number={num} size="sm" />
                <span className="font-bold">{num}</span>
                <span className="text-rose-400 text-xs ml-0.5">×</span>
              </span>
            ))
          )}
        </div>
      </div>

      {/* 1 ~ 45 선택 번호 버튼 그리드 */}
      <div className="grid grid-cols-7 sm:grid-cols-9 gap-1.5">
        {Array.from({ length: 45 }, (_, i) => i + 1).map(num => {
          const isFixed = fixedNumbers.includes(num);
          const isExcluded = excludedNumbers.includes(num);

          let buttonStyle = 'bg-slate-800/80 text-slate-300 hover:bg-slate-700 border-slate-700/60';
          let badge = null;

          if (isFixed) {
            buttonStyle = 'bg-amber-500/30 text-amber-200 border-amber-500/80 font-bold shadow-md shadow-amber-900/30 ring-2 ring-amber-400/50';
            badge = <Pin className="w-2.5 h-2.5 text-amber-300 absolute top-0.5 right-0.5" />;
          } else if (isExcluded) {
            buttonStyle = 'bg-rose-500/20 text-rose-300 border-rose-500/60 font-bold opacity-75 line-through ring-1 ring-rose-500/40';
            badge = <Slash className="w-2.5 h-2.5 text-rose-400 absolute top-0.5 right-0.5" />;
          }

          return (
            <button
              key={`num-btn-${num}`}
              onClick={() => handleNumberClick(num)}
              className={`relative h-10 rounded-lg border flex items-center justify-center text-sm font-semibold transition-all hover:scale-105 active:scale-95 ${buttonStyle}`}
            >
              {num}
              {badge}
            </button>
          );
        })}
      </div>

    </div>
  );
}
