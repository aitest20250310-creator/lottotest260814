// src/components/LottoBall.jsx
// 실제 로또 공 모양과 공식 색상을 표현하는 컴포넌트

import React from 'react';
import { getBallColorClass } from '../utils/lottoGenerator';

/**
 * @param {Object} props
 * @param {number} props.number - 1 ~ 45 로또 번호
 * @param {'sm'|'md'|'lg'} [props.size='md'] - 공 크기 (sm: 작음, md: 기본, lg: 큼)
 * @param {boolean} [props.animate=false] - 팝업 애니메이션 적용 여부
 */
export default function LottoBall({ number, size = 'md', animate = false }) {
  // 공 색상에 따른 CSS 클래스 구하기 (노란색, 파란색, 빨간색, 회색, 초록색)
  const colorClass = getBallColorClass(number);

  // 크기별 수치 설정
  const sizeClasses = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-10 h-10 text-base font-bold',
    lg: 'w-12 h-12 text-lg font-extrabold'
  };

  const currentSizeClass = sizeClasses[size] || sizeClasses.md;
  const animationClass = animate ? 'animate-bounce' : '';

  return (
    <span
      className={`lotto-ball ${colorClass} ${currentSizeClass} ${animationClass} shadow-md inline-flex items-center justify-center select-none`}
      title={`${number}번 공`}
    >
      {number}
    </span>
  );
}
