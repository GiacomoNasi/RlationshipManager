import React, { useState } from 'react';
import { LayoutChangeEvent, Text, View } from 'react-native';
import { actionPerformance } from '../persistence/schema';
import { MAX_RELATIONSHIP_SCORE } from '../services/relationshipService';
import { relationshipStyles as styles } from '../pages/relationshipStyles';

type ActionPerformance = typeof actionPerformance.$inferSelect;
type ScorePoint = {
  score: number;
  performedAt: Date;
};

type ScoreHistoryChartProps = {
  performances: ActionPerformance[];
};

const chartHeight = 176;
const chartTopInset = 12;
const chartBottomInset = 12;
const chartLeftInset = 34;
const chartRightInset = 8;
const chartLevels = [100, 75, 50, 25, 0];

export default function ScoreHistoryChart({
  performances,
}: ScoreHistoryChartProps) {
  const [chartWidth, setChartWidth] = useState(0);
  const chronological = [...performances].sort(
    (first, second) =>
      first.performedAt.getTime() - second.performedAt.getTime() ||
      first.id - second.id,
  );
  const points: ScorePoint[] = [
    {
      score: chronological[0].scoreBefore,
      performedAt: chronological[0].performedAt,
    },
    ...chronological.map((performance) => ({
      score: performance.scoreAfter,
      performedAt: performance.performedAt,
    })),
  ];
  const graphHeight = chartHeight - chartTopInset - chartBottomInset;
  const graphWidth = Math.max(0, chartWidth - chartLeftInset - chartRightInset);
  const coordinates = points.map((point, index) => ({
    x: chartLeftInset + (points.length > 1 ? (index / (points.length - 1)) * graphWidth : 0),
    y: chartTopInset
      + ((MAX_RELATIONSHIP_SCORE - point.score) / MAX_RELATIONSHIP_SCORE) * graphHeight,
  }));
  const onChartLayout = (event: LayoutChangeEvent) => {
    setChartWidth(event.nativeEvent.layout.width);
  };

  return (
    <View style={styles.scoreChartCard}>
      <Text style={styles.scoreChartTitle}>Score trend</Text>
      <View style={styles.scoreChartPlot} onLayout={onChartLayout}>
        {chartLevels.map((score) => {
          const y = chartTopInset
            + ((MAX_RELATIONSHIP_SCORE - score) / MAX_RELATIONSHIP_SCORE) * graphHeight;
          return (
            <React.Fragment key={score}>
              <Text style={[styles.scoreChartAxisLabel, { top: y - 7 }]}>
                {score}
              </Text>
              <View
                style={[
                  styles.scoreChartGridLine,
                  {
                    left: chartLeftInset,
                    top: y,
                    width: graphWidth,
                  },
                ]}
              />
            </React.Fragment>
          );
        })}
        {coordinates.slice(1).map((point, index) => {
          const previous = coordinates[index];
          const dx = point.x - previous.x;
          const dy = point.y - previous.y;
          const length = Math.sqrt(dx * dx + dy * dy);
          const angle = Math.atan2(dy, dx);
          return (
            <View
              key={`segment-${index}`}
              style={[
                styles.scoreChartSegment,
                {
                  left: (previous.x + point.x - length) / 2,
                  top: (previous.y + point.y) / 2,
                  width: length,
                  transform: [{ rotate: `${angle}rad` }],
                },
              ]}
            />
          );
        })}
        {coordinates.map((point, index) => (
          <View
            key={`point-${index}`}
            style={[
              styles.scoreChartPoint,
              { left: point.x - 4, top: point.y - 4 },
            ]}
          />
        ))}
      </View>
      <View style={styles.scoreChartFooter}>
        <Text style={styles.scoreChartDate}>
          {points[0].performedAt.toLocaleDateString()}
        </Text>
        <Text style={styles.scoreChartDate}>
          {points[points.length - 1].performedAt.toLocaleDateString()}
        </Text>
      </View>
    </View>
  );
}
