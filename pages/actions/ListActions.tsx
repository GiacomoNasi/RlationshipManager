import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, StatusBar, Text, View } from 'react-native';
import { StaticScreenProps, useFocusEffect, useNavigation } from '@react-navigation/native';
import { action } from '../../persistence/schema';
import { getActionsByRelationship } from '../../services/relationship_service';
import { relationshipStyles as styles } from '../relationshipStyles';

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

  const renderItem = ({ item }: { item: Action }) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.name}>{item.name}</Text>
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
      </View>
    </View>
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

      {actions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No actions found.</Text>
          <Text style={styles.emptySubText}>Add a new action!</Text>
        </View>
      ) : (
        <FlatList
          data={actions}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}
