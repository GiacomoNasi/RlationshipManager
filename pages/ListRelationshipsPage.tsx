import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, FlatList, StatusBar, Button, Pressable } from 'react-native';
import { relationship } from '../persistence/schema';
import { deleteRelationship, getRelationships } from '../services/relationship_service';
import { useNavigation } from '@react-navigation/native';

// Estrae automaticamente il tipo TypeScript dalla tabella Drizzle
type Relationship = typeof relationship.$inferSelect;

export default function RelationshipListPage() {
  const [relationships, setRelationships] = useState<Relationship[]>([]);
  const [loading, setLoading] = useState(true);
  const navigation = useNavigation();


  const [selectionMode, setSelectionMode] = useState(false);
  const [pressedRelationship, setPressedRelationship] = useState<Relationship | null>(null);
  const [selectedRelationships, setSelectedRelationships] = useState<Set<Relationship>>(new Set());
  const [hasScrolled, setHasScrolled] = useState(false);
  const hasScrolledRef = React.useRef(hasScrolled);
  const [firstLongPressedRelationship, setFirstLongPressedRelationship] = useState<Relationship | null>(null);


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

  useEffect(() => {
    console.log("hasScrolled changed: ", hasScrolled);
    hasScrolledRef.current = hasScrolled; 
  }, [hasScrolled]);

  useEffect(() => {
    console.log("Selected relationships changed: ", Array.from(selectedRelationships).map(r => r.name));
    if (selectedRelationships.size == 0) {
      setSelectionMode(false);
    }
  }, [selectedRelationships]);

  useEffect(() => { // Reset states when exiting selectionMode
    if (!selectionMode) {
      setSelectedRelationships(new Set()); 
      setHasScrolled(false);
    }
  }, [selectionMode]);

  // Elemento della lista
  const renderItem = ({ item }: { item: Relationship }) => (
    <Pressable 

      onPress={() => {
        if (selectionMode) {
          if (selectedRelationships.has(item) && firstLongPressedRelationship?.id !== item.id) {
            setSelectedRelationships(prev => new Set([...prev].filter(r => r.id !== item.id)));
          } else{
            setSelectedRelationships(prev => new Set(prev).add(item));
          }
        }
      }}

      onPressOut={() => {
        console.log("PRESS-OUT hasScrolled: ", hasScrolledRef.current);
        if (firstLongPressedRelationship && selectionMode && !hasScrolledRef.current) {
          if (selectedRelationships.has(item) && firstLongPressedRelationship?.id !== item.id) {
            setSelectedRelationships(prev => new Set([...prev].filter(r => r.id !== item.id)));
          } else{
            setSelectedRelationships(prev => new Set(prev).add(item));
          }
          setFirstLongPressedRelationship(null);
        }
      }}  

      onPressIn={() => {
        setPressedRelationship(item);
        if (!selectionMode) { // Enter in selectionMode after a long press and add current
        
          setTimeout(() => {
            console.log("TIMEOUT END - hasScrolled: ", hasScrolledRef.current);
            if (!hasScrolledRef.current && pressedRelationship?.id === item.id) {
              setSelectionMode(true);
              setSelectedRelationships(new Set([item]));
              setFirstLongPressedRelationship(item);
            }
          }, 1000);
        }

      }}
>
      <View style={selectedRelationships.has(item) ? styles.cardMarkedForDeletion : styles.card}>     
        <View style={styles.headerRow}>
          <Text style={styles.name}>{item.name} </Text>
          <View style={styles.scoreBadge}>
            <Text style={styles.scoreText}>⭐ {item.score}/10</Text>
          </View>
        </View>
        
        <View style={styles.footerRow}>
          <Text style={styles.typeTag}>{item.type.toUpperCase()}</Text>
        </View>
      </View>
    </Pressable>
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
      <Text style={styles.screenTitle}>Your Relationships</Text>

      {selectionMode ? (
        <View style={styles.selectionActions}>
          <Button title="Exit selection mode" onPress={() => setSelectionMode(false)} />
          <Pressable
            accessibilityRole="button"
            style={styles.deleteButton}
            onPress={() => {
              selectedRelationships.forEach(async (relationship) => {
                await deleteRelationship(relationship.id);
              });
              setSelectionMode(false);
              fetchRelationships();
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
        <FlatList
          data={relationships}
          keyExtractor={(item) => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          onScrollBeginDrag={() => {
            console.log("Scroll start");
            setHasScrolled(true);
          }}
          onScrollEndDrag={() => {
            console.log("Scroll end");
            setHasScrolled(false);
          }}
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
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  addButton: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007AFF',
    borderRadius: 14,
    paddingHorizontal: 16,
    marginBottom: 18,
    shadowColor: '#007AFF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  addButtonIcon: {
    width: 32,
    height: 32,
    lineHeight: 30,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    color: '#ffffff',
    fontSize: 25,
    fontWeight: '500',
    textAlign: 'center',
    marginRight: 12,
    overflow: 'hidden',
  },
  addButtonText: {
    flex: 1,
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  addButtonArrow: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '300',
    marginLeft: 8,
  },
  selectionActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
    gap: 8,
  },
  deleteButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#D92D20',
    borderRadius: 10,
    paddingHorizontal: 12,
    shadowColor: '#D92D20',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
  },
  deleteButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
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
cardMarkedForDeletion: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ef4444',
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