import {createStaticNavigation} from '@react-navigation/native';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import ListRelationshipsPage from './pages/relationships/ListRelationshipsPage';
import React, { useEffect, useState } from 'react';
import { AppState, StyleSheet, Text, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import { ensureDatabaseReady } from './persistence/database';
import {
  activateDailyReminder,
  initializeDailyReminder,
} from './services/dailyReminderTask';

// Importa le tue pagine (verifica che i percorsi corrispondano alla struttura delle tue cartelle)
import AddRelationshipPage from './pages/relationships/AddRelationship';
import ListActionsPage from './pages/actions/ListActions';
import AddActionPage from './pages/actions/AddAction';
import {StaticParamList} from '@react-navigation/native';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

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
    const [migrationState, setMigrationState] = useState<{
      success: boolean;
      error: Error | null;
    }>({ success: false, error: null });
    const { success, error } = migrationState;
    
    // Stato per gestire la tab attiva ('list' o 'add')
    const [activeTab, setActiveTab] = useState<'list' | 'add'>('list');
  
    useEffect(() => {
      let isMounted = true;
      void ensureDatabaseReady().then(() => {
        if (isMounted) {
          setMigrationState({ success: true, error: null });
        }
      }).catch((migrationError: unknown) => {
        if (isMounted) {
          const error = migrationError instanceof Error
            ? migrationError
            : new Error(String(migrationError));
          setMigrationState({ success: false, error });
          console.error('[Database] Migration failed.', error);
        }
      });

      return () => {
        isMounted = false;
      };
    }, []);

    useEffect(() => {
      if (success) {
        console.log("Migrazione completata con successo!");
        void initializeDailyReminder().catch((taskError) => {
          console.error('[DailyReminder] Initialization failed.', taskError);
        });
      }
    }, [success]);

    useEffect(() => {
      if (!success) {
        return;
      }

      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') {
          void activateDailyReminder().catch((taskError) => {
            console.error('[DailyReminder] Refresh on app activation failed.', taskError);
          });
        }
      });

      return () => subscription.remove();
    }, [success]);
  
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