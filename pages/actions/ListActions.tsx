import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Button,
  LayoutChangeEvent,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  View,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { StaticScreenProps, useFocusEffect, useNavigation } from '@react-navigation/native';
import { action } from '../../persistence/schema';
import { deleteAction, getActionsByRelationship } from '../../services/actionService';
import { performAction } from '../../services/actionPerformanceService';
import { refreshDailyReminder } from '../../services/dailyReminderService';
import { relationshipStyles as styles } from '../relationshipStyles';
import { SelectableActionList } from '../../components/SelectableCardList';
import ListActionPerformances from './ListActionPerformances';

type Action = typeof action.$inferSelect;

type ListActionsParams = {
  relationshipId: number;
  relationshipName: string;
};

export default function ListActionsPage({
  route,
}: StaticScreenProps<ListActionsParams>) {
  const [actions, setActions] = useState<Action[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedActions, setSelectedActions] = useState<Set<Action>>(new Set());
  const [activeTab, setActiveTab] = useState<0 | 1>(0);
  const [tabWidth, setTabWidth] = useState(0);
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0);
  const swipeRef = useRef<ScrollViewInstance>(null);
  const navigation = useNavigation();
  const { relationshipId, relationshipName } = route.params;

  const switchTab = useCallback((tab: 0 | 1) => {
    setActiveTab(tab);
    if (tabWidth > 0) {
      swipeRef.current?.scrollTo({ x: tab * tabWidth, animated: true });
    }
  }, [tabWidth]);

  const handleTabLayout = useCallback((event: LayoutChangeEvent) => {
    setTabWidth(event.nativeEvent.layout.width);
  }, []);

  const fetchActions = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getActionsByRelationship(relationshipId);
      setActions(data);
    } catch (error) {
      console.error('Errore nel recupero delle azioni:', error);
    } finally {
      setLoading(false);
    }
  }, [relationshipId]);

  const handlePerformAction = useCallback((item: Action) => {
    Alert.alert(
      'Perform action?',
      `Have you completed "${item.name}"? This will add ${item.reward} points.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Confirm',
          onPress: async () => {
            try {
              await performAction(item.id);
              void refreshDailyReminder().catch((error) => {
                console.error('Failed to refresh the daily reminder:', error);
              });
              await fetchActions();
              setHistoryRefreshKey((key) => key + 1);
            } catch (error) {
              console.error('Failed to perform action:', error);
              Alert.alert('Unable to perform action', 'Please try again.');
            }
          },
        },
      ],
    );
  }, [fetchActions]);

  useEffect(() => {
    fetchActions();
  }, [fetchActions]);

  useFocusEffect(
    useCallback(() => {
      fetchActions();
    }, [fetchActions]),
  );

  const handleSelectionChange = useCallback(
    (items: Action[]) => setSelectedActions(new Set(items)),
    [],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading actions...</Text>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.screenTitle}>{relationshipName}</Text>

      <View style={styles.tabHeader}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 0 }}
          style={[styles.tabButton, activeTab === 0 && styles.tabButtonActive]}
          onPress={() => switchTab(0)}
        >
          <Text style={[styles.tabButtonText, activeTab === 0 && styles.tabButtonTextActive]}>
            Actions
          </Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 1 }}
          style={[styles.tabButton, activeTab === 1 && styles.tabButtonActive]}
          onPress={() => switchTab(1)}
        >
          <Text style={[styles.tabButtonText, activeTab === 1 && styles.tabButtonTextActive]}>
            History
          </Text>
        </Pressable>
      </View>

      <ScrollView
        ref={swipeRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onLayout={handleTabLayout}
        onMomentumScrollEnd={(event) => {
          if (tabWidth > 0) {
            setActiveTab(event.nativeEvent.contentOffset.x >= tabWidth / 2 ? 1 : 0);
          }
        }}
        style={{ flex: 1 }}
      >
        <View style={[styles.tabPage, tabWidth > 0 ? { width: tabWidth } : null]}>
          {selectionMode ? (
            <View style={styles.selectionActions}>
              <Button title="Exit selection mode" onPress={() => setSelectionMode(false)} />
              <Pressable
                accessibilityRole="button"
                style={styles.deleteButton}
                onPress={async () => {
                  try {
                    await Promise.all(Array.from(selectedActions).map((item) => deleteAction(item.id)));
                    void refreshDailyReminder().catch((error) => {
                      console.error('Failed to refresh the daily reminder:', error);
                    });
                    setSelectionMode(false);
                    await fetchActions();
                  } catch (error) {
                    console.error('Failed to delete selected actions:', error);
                    Alert.alert('Unable to delete actions', 'Please try again.');
                  }
                }}
              >
                <Text style={styles.deleteButtonText}>
                  Delete selected ({selectedActions.size})
                </Text>
              </Pressable>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              style={styles.addButton}
              onPress={() => navigation.navigate('AddAction', {
                relationshipId,
                relationshipName,
              })}
            >
              <Text style={styles.addButtonIcon}>+</Text>
              <Text style={styles.addButtonText}>Add Action</Text>
              <Text style={styles.addButtonArrow}>›</Text>
            </Pressable>
          )}

          {actions.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No actions found.</Text>
              <Text style={styles.emptySubText}>Add a new action!</Text>
            </View>
          ) : (
            <SelectableActionList
              items={actions}
              selectionMode={selectionMode}
              onSelectionModeChange={setSelectionMode}
              onSelectionChange={handleSelectionChange}
              onItemPress={handlePerformAction}
            />
          )}
        </View>

        <View style={[styles.tabPage, tabWidth > 0 ? { width: tabWidth } : null]}>
          <ListActionPerformances
            relationshipId={relationshipId}
            relationshipName={relationshipName}
            refreshKey={historyRefreshKey}
          />
        </View>
      </ScrollView>
    </View>
  );
}
