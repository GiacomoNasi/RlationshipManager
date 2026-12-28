import React, { useCallback, useEffect, useState } from 'react';
import { Alert, AppState, Text, View, StatusBar, Button, Pressable } from 'react-native';
import { relationship } from '../../persistence/schema';
import { deleteRelationship, getRelationships } from '../../services/relationshipService';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { relationshipStyles as styles } from '../relationshipStyles';
import { SelectableRelationshipList } from '../../components/SelectableCardList';
import { refreshDailyReminder } from '../../services/dailyReminderService';

// Estrae automaticamente il tipo TypeScript dalla tabella Drizzle
type Relationship = typeof relationship.$inferSelect;

export default function RelationshipListPage() {
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();


  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedRelationships, setSelectedRelationships] = useState<Set<Relationship>>(new Set());


  // Funzione per recuperare i dati dal database
  const fetchRelationships = useCallback(async () => {
    try {
      const data = await getRelationships(); // Assicurati di avere una funzione getRelationships() nel tuo servizio
      setRelationships(data);
    } catch (error) {
      console.error("Errore nel recupero delle relazioni:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
    fetchRelationships();
    }, [fetchRelationships]),
  );

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      fetchRelationships();
    }
    });

    return () => subscription.remove();
  }, [fetchRelationships]);

  const handleSelectionChange = useCallback(
    (items: Relationship[]) => setSelectedRelationships(new Set(items)),
    [],
  );

  useEffect(() => {
    console.log("Selected relationships changed: ", Array.from(selectedRelationships).map(r => r.name));
    if (selectedRelationships.size == 0) {
      setSelectionMode(false);
    }
  }, [selectedRelationships]);

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading relationships...</Text>
      </View>
    );
  }

  return (
    <View style={styles.pageContainer}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.screenTitle}>Your Relationships</Text>

      {selectionMode ? (
        <View style={styles.selectionActions}>
          <Button title="Exit selection mode" onPress={() => setSelectionMode(false)} />
          <Pressable
            accessibilityRole="button"
            style={styles.deleteButton}
            onPress={async () => {
              try {
                await Promise.all(
                  Array.from(selectedRelationships).map((relationship) =>
                    deleteRelationship(relationship.id),
                  ),
                );
                void refreshDailyReminder().catch((error) => {
                  console.error('Failed to refresh the daily reminder:', error);
                });
                setSelectionMode(false);
                await fetchRelationships();
              } catch (error) {
                console.error('Failed to delete selected relationships:', error);
                Alert.alert('Unable to delete relationships', 'Please try again.');
              }
            }}
          >
            <Text style={styles.deleteButtonText}>
              Delete selected ({selectedRelationships.size})
            </Text>
          </Pressable>
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          style={styles.addButton}
          onPress={() => navigation.navigate('AddRelationship')}
        >
          <Text style={styles.addButtonIcon}>+</Text>
          <Text style={styles.addButtonText}>Add Relationship</Text>
          <Text style={styles.addButtonArrow}>›</Text>
        </Pressable>
      )}

      {relationships.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No relationships found.</Text>
          <Text style={styles.emptySubText}>Add a new relationship!</Text>
        </View>
      ) : (
        <SelectableRelationshipList
          items={relationships}
          selectionMode={selectionMode}
          onItemPress={(item) => navigation.navigate('ListActions', {
            relationshipId: item.id,
            relationshipName: item.name,
          })}
          onSelectionModeChange={setSelectionMode}
          onSelectionChange={handleSelectionChange}
        />
      )}
    </View>
  );
}