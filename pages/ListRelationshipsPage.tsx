import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, StatusBar, Button } from 'react-native';
import { relationship } from '../persistence/schema';
import { getRelationships } from '../services/relationship_service';
import { useNavigation } from '@react-navigation/native';

// Estrae automaticamente il tipo TypeScript dalla tabella Drizzle
type Relationship = typeof relationship.$inferSelect;

export default function RelationshipListPage() {
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();

  const [selectionMode, setSelectionMode] = useState(false);

  // Funzione per recuperare i dati dal database
  const fetchRelationships = async () => {
    try {
      const data = await getRelationships(); // Assicurati di avere una funzione getRelationships() nel tuo servizio
      setRelationships(data);
    } catch (error) {
      console.error("Errore nel recupero delle relazioni:", error);
    } finally {
      setLoading(false);
    }
  };

  // Carica i dati all'avvio della schermata
  useEffect(() => {
    fetchRelationships();
  }, []);

  // Elemento della lista
  const renderItem = ({ item }: { item: Relationship }) => (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.name}>{item.name}</Text>
        <View style={styles.scoreBadge}>
          <Text style={styles.scoreText}>⭐ {item.score}/10</Text>
        </View>
      </View>
      
      <View style={styles.footerRow}>
        <Text style={styles.typeTag}>{item.type.toUpperCase()}</Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Loading relationships...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Text style={styles.screenTitle}>
        Your Relationships 
        <Button title="Add Relationship" onPress={() => {navigation.navigate('AddRelationship')}} />
      </Text>

      {relationships.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No relationships found.</Text>
          <Text style={styles.emptySubText}>Add a new relationship!</Text>
        </View>
      ) : (
        <FlatList
          data={relationships}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
    paddingTop: 50,
    paddingHorizontal: 16,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f0f2f5',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  screenTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#1a1a1a',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  listContainer: {
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
  },
  scoreBadge: {
    backgroundColor: '#fff3cd',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  scoreText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#856404',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeTag: {
    fontSize: 11,
    fontWeight: '700',
    color: '#007AFF',
    backgroundColor: '#e7f1ff',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    overflow: 'hidden',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#555',
  },
  emptySubText: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
});