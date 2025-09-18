import React, { useMemo } from 'react';
import { Dimensions } from 'react-native';
import Svg, { Path, Rect, Line, Text as SvgText } from 'react-native-svg';
import { useTelemetry } from '../context/TelemetryContext';

interface HeartRateChartProps {
  height?: number;
}

const HeartRateChart: React.FC<HeartRateChartProps> = ({ height = 160 }) => {
  const { samples } = useTelemetry();
  const width = Dimensions.get('window').width - 32; // assuming 16 px horizontal padding in Screen

  const { path, min, max } = useMemo(() => {
    if (!samples.length) return { path: '', min: 0, max: 0 };
    const mins = samples.map(s => s.bpm);
    const minVal = Math.min(...mins);
    const maxVal = Math.max(...mins);
    const range = maxVal - minVal || 1;
    const points = samples.map((s, i) => {
      const x = (i / (samples.length - 1)) * width;
      const y = height - ((s.bpm - minVal) / range) * height;
      return { x, y };
    });
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      d += ` L ${points[i].x} ${points[i].y}`;
    }
    return { path: d, min: minVal, max: maxVal };
  }, [samples, width, height]);

  if (!path) {
    return null;
  }

  return (
    <Svg width={width} height={height}>
      <Rect x={0} y={0} width={width} height={height} fill="none" />
      {/* grid line every 20 bpm */}
      {Array.from({ length: 5 }).map((_, idx) => {
        const y = (idx / 4) * height;
        return (
          <Line key={idx} x1={0} y1={y} x2={width} y2={y} stroke="#eee" strokeWidth={1} />
        );
      })}
      <Path d={path} stroke="#e91e63" strokeWidth={2} fill="none" />
      {/* labels */}
      <SvgText
        x={4}
        y={12}
        fill="#666"
        fontSize="10"
      >{`max ${max.toFixed(0)} bpm`}</SvgText>
      <SvgText
        x={4}
        y={height - 4}
        fill="#666"
        fontSize="10"
      >{`min ${min.toFixed(0)} bpm`}</SvgText>
    </Svg>
  );
};

export default HeartRateChart;
