import React from 'react';

interface NahorWatermarkProps {
  theme?: 'light' | 'dark';
  size?: number;
  opacity?: number;
  style?: React.CSSProperties;
}

export const NahorWatermark: React.FC<NahorWatermarkProps> = ({
  theme = 'dark',
  size = 72,
  opacity = 1,
  style,
}) => {
  const isLight = theme === 'light';
  const fillColor = isLight ? '#FFFFFF' : '#0A0A0A';
  const layerOpacity = isLight ? 0.52 : 0.46;

  return (
    <svg
      viewBox="400 340 400 470"
      width={size}
      height={(size * 470) / 400}
      style={{ opacity, ...style }}
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Plate 1 (Offset Left/Top by 7px) */}
      <g fill={fillColor} opacity={layerOpacity}>
        <polygon points="593,363 523,458 663,458" />
        <rect x="553" y="458" width="80" height="329" />
        <polygon points="510.5,475 675.5,475 745.5,570 440.5,570" />
        <polygon points="483,587 703,587 768,682 418,682" />
      </g>

      {/* Plate 2 (Offset Right/Bottom by 7px) */}
      <g fill={fillColor} opacity={layerOpacity}>
        <polygon points="607,377 537,472 677,472" />
        <rect x="567" y="472" width="80" height="329" />
        <polygon points="524.5,489 689.5,489 759.5,584 454.5,584" />
        <polygon points="497,601 717,601 782,696 432,696" />
      </g>
    </svg>
  );
};
