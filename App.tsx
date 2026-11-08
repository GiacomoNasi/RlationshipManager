import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from './drizzle/migrations';
import * as schema from './persistence/schema';

// Importa le tue pagine (verifica che i percorsi corrispondano alla struttura delle tue cartelle)
import AddRelationshipPage from './pages/AddRelationship';
import RelationshipListPage from './pages/ListRelationshipsPage';

const expoDb = openDatabaseSync('my_database.db');
export const db = drizzle(expoDb, { schema });

export default function App() {
  const { success, error } = useMigrations(db, migrations);
  
  // Stato per gestire la tab attiva ('list' o 'add')
  const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');

  // Gestione sicura dei log tramite useEffect (evita loop infiniti di render)
  useEffect(() => {
    if (success) {
      console.log("Migrazione completata con successo!");
    }
    if (error) {
      console.error("Errore durante la migrazione:", error);
    }
  }, [success, error]);

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={{ color: 'red', textAlign: 'center', padding: 20 }}>
          Errore di migrazione: {error.message}
        </Text>
      </View>
    );
  }

  if (!success) {
    return (
      <View style={styles.center}>
        <Text style={styles.loadingText}>Caricamento del database in corso...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      
      {/* Contenuto della pagina attiva */}
      <View style={styles.content}>
        {activeTab === 'list' ? <RelationshipListPage /> : <AddRelationshipPage />}
      </View>

      {/* Footer di navigazione stile Instagram */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.tabButton} 
          onPress={() => setActiveTab('list')}
          activeOpacity={0.7}
        >
          
          <Text style={[styles.tabText, activeTab === 'list' && styles.tabTextActive]}>
            Contatti
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.tabButton} 
          onPress={() => setActiveTab('add')}
          activeOpacity={0.7}
        >
          
          <Text style={[styles.tabText, activeTab === 'add' && styles.tabTextActive]}>
            Aggiungi
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  content: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  loadingText: {
    fontSize: 16,
    color: '#666',
  },
  footer: {
    height: 60,
    borderTopWidth: 1,
    borderTopColor: '#dbdbdb',
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: 5,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 11,
    color: '#8e8e93',
    marginTop: 2,
  },
  tabTextActive: {
    color: '#007AFF',
    fontWeight: '600',
  },
});