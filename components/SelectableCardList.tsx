import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { action, relationship } from '../persistence/schema';
import { relationshipStyles as styles } from '../pages/relationshipStyles';
import { MAX_RELATIONSHIP_SCORE } from '../services/relationshipService';

type Relationship = typeof relationship.$inferSelect;
type Action = typeof action.$inferSelect;

type CommonProps<T> = {
  items: T[];
  selectionMode?: boolean;
  onItemPress?: (item: T) => void;
  onItemLongPress?: (item: T) => void;
  onSelectionModeChange?: (selectionMode: boolean) => void;
  onSelectionChange?: (selectedItems: T[]) => void;
  onSelectionStart?: (item: T) => void;
  onSelectionEnd?: () => void;
  longPressDelayMs?: number;
};

type SelectableRelationshipListProps = CommonProps<Relationship>;
type SelectableActionListProps = CommonProps<Action>;

function SelectableCardList<T>({
  items,
  getItemKey,
  renderCard,
  selectionMode: controlledSelectionMode,
  onItemPress,
  onItemLongPress,
  onSelectionModeChange,
  onSelectionChange,
  onSelectionStart,
  onSelectionEnd,
  longPressDelayMs = 1000,
}: CommonProps<T> & {
  getItemKey: (item: T) => string | number;
  renderCard: (item: T, isSelected: boolean) => React.ReactNode;
}) {
  const [selectionMode, setSelectionMode] = useState(
    controlledSelectionMode ?? false,
  );
  const [selectedKeys, setSelectedKeys] = useState<Set<string | number>>(new Set());
  const pressedKeyRef = useRef<string | number | null>(null);
  const hasScrolledRef = useRef(false);
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedKeys.has(getItemKey(item))),
    [items, selectedKeys],
  );

  useEffect(() => {
    if (controlledSelectionMode !== undefined) {
      setSelectionMode(controlledSelectionMode);
      if (!controlledSelectionMode) {
        setSelectedKeys(new Set());
      }
    }
  }, [controlledSelectionMode]);

  useEffect(() => {
    onSelectionModeChange?.(selectionMode);
  }, [selectionMode, onSelectionModeChange]);

  useEffect(() => {
    onSelectionChange?.(selectedItems);
  }, [onSelectionChange, selectedItems]);

  useEffect(() => () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
    }
  }, []);

  const clearLongPressTimer = useCallback(() => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  }, []);

  const startSelection = useCallback((item: T) => {
    const key = getItemKey(item);
    setSelectionMode(true);
    setSelectedKeys(new Set([key]));
    onSelectionStart?.(item);
  }, [getItemKey, onSelectionStart]);

  const toggleSelection = useCallback((item: T) => {
    const key = getItemKey(item);
    setSelectedKeys((previous) => {
      const next = new Set(previous);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      if (next.size === 0) {
        setSelectionMode(false);
        onSelectionEnd?.();
      }
      return next;
    });
  }, [getItemKey, onSelectionEnd]);

  const renderSelectableItem = ({ item }: { item: T }) => {
    const key = getItemKey(item);
    const isSelected = selectedKeys.has(key);

    return (
      <Pressable
        onPressIn={() => {
          pressedKeyRef.current = key;
          clearLongPressTimer();
          if (!selectionMode) {
            longPressTimerRef.current = setTimeout(() => {
              if (!hasScrolledRef.current && pressedKeyRef.current === key) {
                startSelection(item);
              }
            }, longPressDelayMs);
          }
        }}
        onPressOut={clearLongPressTimer}
        onPress={() => {
          if (selectionMode) {
            toggleSelection(item);
          } else {
            onItemPress?.(item);
          }
        }}
        onLongPress={() => {
          onItemLongPress?.(item);
          startSelection(item);
        }}
        delayLongPress={longPressDelayMs}
      >
        {renderCard(item, isSelected)}
      </Pressable>
    );
  };

  return (
    <FlatList
      data={items}
      keyExtractor={(item) => String(getItemKey(item))}
      renderItem={renderSelectableItem}
      contentContainerStyle={styles.listContainer}
      showsVerticalScrollIndicator={false}
      onScrollBeginDrag={() => {
        hasScrolledRef.current = true;
        clearLongPressTimer();
      }}
      onScrollEndDrag={() => {
        hasScrolledRef.current = false;
      }}
    />
  );
}

export function SelectableRelationshipList({
  items,
  ...props
}: SelectableRelationshipListProps) {
  return (
    <SelectableCardList
      {...props}
      items={items}
      getItemKey={(item) => item.id}
      renderCard={(item, isSelected) => (
        <View style={isSelected ? styles.cardMarkedForDeletion : styles.card}>
          <View style={styles.headerRow}>
            <Text style={styles.name}>{item.name}</Text>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreText}>⭐ {item.score}/{MAX_RELATIONSHIP_SCORE}</Text>
            </View>
          </View>
          <View style={styles.footerRow}>
            <Text style={styles.typeTag}>{item.type.toUpperCase()}</Text>
          </View>
        </View>
      )}
    />
  );
}

export function SelectableActionList({
  items,
  ...props
}: SelectableActionListProps) {
  return (
    <SelectableCardList
      {...props}
      items={items}
      getItemKey={(item) => item.id}
      renderCard={(item, isSelected) => (
        <View style={isSelected ? styles.cardMarkedForDeletion : styles.card}>
          <View style={styles.headerRow}>
            <Text style={[styles.name, styles.actionName]}>{item.name}</Text>
            <View style={styles.scoreBadge}>
              <Text style={styles.scoreText}>+{item.reward}</Text>
            </View>
          </View>
          <View style={styles.footerRow}>
            <Text style={styles.typeTag}>
              {item.expirationDate
                ? item.expirationDate.toLocaleDateString()
                : 'No expiration date'}
            </Text>
            {!isSelected ? (
              <Text style={styles.actionPerformHint}>Tap to perform</Text>
            ) : null}
          </View>
        </View>
      )}
    />
  );
}
