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
  darkColor = '#111318',
  className = '',
}) => {
  const matrix = useMemo(() => generateQrMatrix(code), [code]);
  const n = matrix.length;

  return (
    <div
      className={`inline-flex flex-col items-center justify-center rounded-2xl bg-white p-3.5 shadow-sm border border-[#111318]/12 ${className}`}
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
      <span className="mt-2 rounded-lg bg-[#FEF9C3] px-2.5 py-0.5 font-mono text-xs font-extrabold tracking-wider text-[#111318]">
        {code}
      </span>
    </div>
  );
};
