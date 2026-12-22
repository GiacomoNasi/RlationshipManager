import {createStaticNavigation} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ListRelationshipsPage from './pages/relationships/ListRelationshipsPage';
import { openDatabaseSync } from 'expo-sqlite';

import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from './drizzle/migrations';
import * as schema from './persistence/schema';

// Importa le tue pagine (verifica che i percorsi corrispondano alla struttura delle tue cartelle)
import AddRelationshipPage from './pages/relationships/AddRelationship';
import ListActionsPage from './pages/actions/ListActions';
import AddActionPage from './pages/actions/AddAction';
import {StaticParamList} from '@react-navigation/native';


const expoDb = openDatabaseSync('my_database.db');
export const db = drizzle(expoDb, { schema });


type RootStackParamList = StaticParamList<typeof RootStack>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}

const RootStack = createNativeStackNavigator({
  screens: {
    
    ListRelationships: {
      screen: ListRelationshipsPage,
      options: {title: 'Profile'},
    },


    AddRelationship: {
      screen: AddRelationshipPage,
      options: {title: 'Welcome'},
    },

    ListActions: {
      screen: ListActionsPage,
      options: {title: 'Actions'},
      initialParams: {
        relationshipId: 0,
        relationshipName: '',
      },
    },

    AddAction: {
      screen: AddActionPage,
      options: {title: 'New Action'},
      initialParams: {
        relationshipId: 0,
        relationshipName: '',
      },
    },
    
  },
});

const Navigation = createStaticNavigation(RootStack);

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

  return <Navigation />;

  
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