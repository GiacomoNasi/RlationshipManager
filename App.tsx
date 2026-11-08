import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, FlatList, StatusBar } from 'react-native';
import * as SQLite from 'expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';
import { drizzle } from 'drizzle-orm/expo-sqlite';
import * as schema from './persistence/schema'; // Importa tutte le tabelle dal file schema.ts
import AddRelationshipPage from './pages/AddRelationship';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import migrations from './drizzle/migrations';

const expoDb = openDatabaseSync('my_database.db');
export const db = drizzle(expoDb, { schema });

export default function App() {

    // 2. Esegue automaticamente le migrazioni all'avvio
    const { success, error } = useMigrations(db, migrations);

    if (success) {
        console.log("Migrazione completata con successo!");
        alert("Migrazione completata con successo!");
    }

    if (error) {
        console.error("Errore durante la migrazione:", error);
        alert("Errore durante la migrazione: " + error.message);
    }



    return <>
        {error && <Text style={{ color: 'red' }}>Errore di migrazione: {error.message}</Text>}
        {!error && !success && <Text>Caricamento del database in corso...</Text>}
        {success && <Text>Database pronto all'uso!</Text>}
        <AddRelationshipPage />
    </>;
  
}

