import React, { useEffect, useState } from 'react';
import { Text, View, FlatList, StatusBar, Button, Pressable } from 'react-native';
import { relationship } from '../../persistence/schema';
import { deleteRelationship, getRelationships } from '../../services/relationship_service';
import { useNavigation } from '@react-navigation/native';
import { relationshipStyles as styles } from '../relationshipStyles';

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
        } else {
          navigation.navigate('ListActions', {
            relationshipId: item.id,
            relationshipName: item.name,
          });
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
    <View style={styles.pageContainer}>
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