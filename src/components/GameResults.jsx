// src/components/GameResults.jsx
// 생성된 A~E 5개 로또 게임 출력 및 클립보드 전체 복사 컴포넌트

import React, { useState } from 'react';
import { Copy, Check, Dices, Sparkles, Share2 } from 'lucide-react';
import LottoBall from './LottoBall';

/**
 * @param {Object} props
 * @param {Array<{label: string, numbers: number[]}>} props.games - A~E 5개 게임 객체 배열
 * @param {Function} props.onGenerate - 5게임 다시 생성 함수
 * @param {boolean} props.isGenerating - 번호 생성 중 애니메이션 상태
 */
export default function GameResults({ games, onGenerate, isGenerating }) {
  // 클립보드 복사 성공 토스트 표시 상태 ('all' 또는 게임 라벨 'A', 'B' 등)
  const [copiedState, setCopiedState] = useState(null);

  // 숫자를 2자리 0 채움 형식으로 포맷팅 (예: 3 -> '03')
  const formatNum = (n) => String(n).padStart(2, '0');

  // 개별 게임 번호 복사
  const copySingleGame = (game) => {
    const text = `${game.label}게임: ${game.numbers.map(formatNum).join(', ')}`;
    navigator.clipboard.writeText(text);
    setCopiedState(game.label);
    setTimeout(() => setCopiedState(null), 2000);
  };

  // 전체 5개 게임 한 번에 클립보드 복사
  const copyAllGames = () => {
    if (!games || games.length === 0) return;

    const formattedLines = games.map(
      g => `${g.label}게임: ${g.numbers.map(formatNum).join(', ')}`
    );
    const fullText = `[가중치 로또 5게임 조합]\n` + formattedLines.join('\n');

    navigator.clipboard.writeText(fullText);
    setCopiedState('all');
    setTimeout(() => setCopiedState(null), 2000);
  };

  return (
    <div className="bg-slate-900/90 rounded-2xl border border-slate-800 p-5 shadow-xl backdrop-blur-md flex flex-col justify-between">
      
      {/* 카드의 상단 헤더 */}
      <div>
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-yellow-400" />
            <h2 className="text-lg font-bold text-white">
              추첨 조합 결과 (5게임)
            </h2>
          </div>

          {/* 전체 복사 버튼 */}
          {games && games.length > 0 && (
            <button
              onClick={copyAllGames}
              className="flex items-center gap-1.5 text-xs font-semibold bg-indigo-600/80 hover:bg-indigo-500 text-white px-3 py-1.5 rounded-lg border border-indigo-400/40 shadow-sm transition-all active:scale-95"
            >
              {copiedState === 'all' ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-300" />
                  <span className="text-emerald-200">복사 완료!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>전체 5게임 복사</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* 5개 게임 세트 결과 리스트 */}
        {games && games.length > 0 ? (
          <div className="space-y-3">
            {games.map((game, idx) => (
              <div
                key={`game-card-${game.label}`}
                className="bg-slate-950/80 rounded-xl p-3.5 border border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:border-slate-700 transition-all shadow-inner"
              >
                {/* 게임 알파벳 라벨 (A, B, C, D, E) */}
                <div className="flex items-center gap-2 shrink-0">
                  <span className="w-8 h-8 rounded-lg bg-indigo-950 text-indigo-300 border border-indigo-700/60 font-black text-sm flex items-center justify-center shadow-inner">
                    {game.label}
                  </span>
                  <span className="text-xs text-slate-400 font-medium sm:hidden">
                    게임 조합
                  </span>
                </div>

                {/* 6개 로또 공 나열 */}
                <div className="flex items-center justify-between sm:justify-center gap-1.5 sm:gap-2 flex-wrap">
                  {game.numbers.map((num, nIdx) => (
                    <LottoBall
                      key={`game-${game.label}-ball-${num}-${nIdx}`}
                      number={num}
                      size="md"
                    />
                  ))}
                </div>

                {/* 개별 게임 복사 버튼 */}
                <button
                  onClick={() => copySingleGame(game)}
                  className="self-end sm:self-auto text-xs text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800 border border-transparent hover:border-slate-700 transition-all flex items-center gap-1"
                  title={`${game.label}게임 번호 복사`}
                >
                  {copiedState === game.label ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-950/30">
            <Dices className="w-12 h-12 text-slate-600 mx-auto mb-2 opacity-50" />
            <p className="text-sm font-medium">아래 버튼을 눌러 통계 기반 로또 5게임을 생성하세요!</p>
          </div>
        )}
      </div>

      {/* 하단 메인 생성 버튼 */}
      <div className="mt-6 pt-4 border-t border-slate-800">
        <button
          onClick={onGenerate}
          disabled={isGenerating}
          className="w-full py-4 px-6 rounded-xl font-extrabold text-lg bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-slate-950 shadow-xl shadow-amber-950/40 hover:shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
        >
          <Dices className={`w-6 h-6 text-slate-950 ${isGenerating ? 'animate-spin' : ''}`} />
          <span>{isGenerating ? '가중치 무작위 추첨 중...' : '로또 5게임 생성하기'}</span>
        </button>
      </div>

    </div>
  );
}
