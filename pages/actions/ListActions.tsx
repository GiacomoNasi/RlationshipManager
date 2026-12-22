import React, { useCallback, useEffect, useState } from 'react';
import { Button, Pressable, StatusBar, Text, View } from 'react-native';
import { StaticScreenProps, useFocusEffect, useNavigation } from '@react-navigation/native';
import { action } from '../../persistence/schema';
import { deleteAction, getActionsByRelationship } from '../../services/relationship_service';
import { relationshipStyles as styles } from '../relationshipStyles';
import { SelectableActionList } from '../../components/SelectableCardList';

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
  const navigation = useNavigation();
  const { relationshipId, relationshipName } = route.params;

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

      {selectionMode ? (
        <View style={styles.selectionActions}>
          <Button title="Exit selection mode" onPress={() => setSelectionMode(false)} />
          <Pressable
            accessibilityRole="button"
            style={styles.deleteButton}
            onPress={async () => {
              await Promise.all(Array.from(selectedActions).map((item) => deleteAction(item.id)));
              setSelectionMode(false);
              fetchActions();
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
        />
      )}
    </View>
  );
}
