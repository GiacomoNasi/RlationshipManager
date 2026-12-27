import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { actionPerformance } from '../../persistence/schema';
import { getActionPerformancesByRelationship } from '../../services/actionPerformanceService';
import { relationshipStyles as styles } from '../relationshipStyles';
import ScoreHistoryChart from '../../components/ScoreHistoryChart';

type ActionPerformance = typeof actionPerformance.$inferSelect;

type ListActionPerformancesProps = {
  relationshipId: number;
  relationshipName: string;
  refreshKey?: number;
};

export default function ListActionPerformances({
  relationshipId,
  refreshKey = 0,
}: ListActionPerformancesProps) {
  const [performances, setPerformances] = useState<ActionPerformance[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPerformances = useCallback(async () => {
    setLoading(true);
    try {
      setPerformances(await getActionPerformancesByRelationship(relationshipId));
    } catch (error) {
      console.error('Errore nel recupero dello storico azioni:', error);
    } finally {
      setLoading(false);
    }
  }, [relationshipId]);

  useEffect(() => {
    fetchPerformances();
  }, [fetchPerformances, refreshKey]);

  useFocusEffect(
    useCallback(() => {
      fetchPerformances();
    }, [fetchPerformances]),
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  if (performances.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No performed actions.</Text>
        <Text style={styles.emptySubText}>Confirm an action to start the history.</Text>
      </View>
    );
  }

  return (
    <FlatList
      data={performances}
      keyExtractor={(item) => String(item.id)}
      ListHeaderComponent={<ScoreHistoryChart performances={performances} />}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      renderItem={({ item }) => {
        const deltaPrefix = item.scoreDelta > 0 ? '+' : '';
        return (
          <View style={styles.historyCard}>
            <View style={styles.historyHeader}>
              <Text style={styles.historyActionName}>{item.actionName}</Text>
              <Text
                style={
                  item.scoreDelta >= 0
                    ? styles.historyDeltaPositive
                    : styles.historyDeltaNegative
                }
              >
                {deltaPrefix}{item.scoreDelta}
              </Text>
            </View>
            <Text style={styles.historyMeta}>
              {item.performedAt.toLocaleString()}
            </Text>
            <Text style={styles.historyMeta}>
              Score: {item.scoreBefore} → {item.scoreAfter}
            </Text>
          </View>
        );
      }}
    />
  );
}
