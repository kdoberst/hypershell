import {
  ChartArea,
  ChartGroup,
  ChartThemeColor,
  ChartVoronoiContainer,
} from "../patternfly/victory-charts";
import { useEffect, useRef, useState } from "react";

import type { OperationalMetricTrend } from "../application/dashboard-types";

interface SparklineDatum {
  name: string;
  x: string;
  y: number;
}

export function TrendSparklineChart({
  trend,
}: {
  trend: OperationalMetricTrend;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(220);

  useEffect(() => {
    const node = containerRef.current;
    if (!node) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width;
      if (nextWidth && nextWidth > 0) {
        setWidth(nextWidth);
      }
    });
    observer.observe(node);

    return () => {
      observer.disconnect();
    };
  }, []);

  if (trend.points.length < 2) {
    return null;
  }

  const chartData: SparklineDatum[] = trend.points.map((point) => ({
    name: trend.yAxisLabel,
    x: point.label,
    y: point.value,
  }));

  const formatTooltip = (datum: SparklineDatum) =>
    `${datum.x}: ${String(datum.y)} ${trend.yAxisLabel.toLowerCase()}`;

  return (
    <div ref={containerRef} style={{ height: 88, width: "100%" }}>
      <ChartGroup
        ariaDesc={trend.label}
        ariaTitle={trend.label}
        containerComponent={
          <ChartVoronoiContainer
            constrainToVisibleArea
            labels={({ datum }) => formatTooltip(datum as SparklineDatum)}
          />
        }
        height={88}
        padding={{ bottom: 4, left: 4, right: 4, top: 4 }}
        themeColor={ChartThemeColor.blue}
        width={width}
      >
        <ChartArea data={chartData} />
      </ChartGroup>
    </div>
  );
}
