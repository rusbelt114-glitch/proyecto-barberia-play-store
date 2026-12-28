import React, { useMemo } from 'react';
import { generateQrMatrix } from '../utils/qrUtils';

interface QrCodeSvgProps {
  code: string;
  size?: number;
  darkColor?: string;
  className?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  code,
  size = 136,
  darkColor = '#20232D',
  className = '',
}) => {
  const matrix = useMemo(() => generateQrMatrix(code), [code]);
  const n = matrix.length;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded-2xl bg-white p-3 shadow-sm border border-[#20232D]/10 ${className}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${n} ${n}`}
        shapeRendering="crispEdges"
        aria-label={`Código QR ${code}`}
      >
        <rect width={n} height={n} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={1}
                height={1}
                fill={darkColor}
              />
            ) : null
          )
        )}
      </svg>
      <span className="mt-2 font-mono text-[11px] font-semibold tracking-wider text-[#303D83]">
        {code}
      </span>
    </div>
  );
};
