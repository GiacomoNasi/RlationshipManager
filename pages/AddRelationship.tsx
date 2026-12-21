import React, { useState } from "react";
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ScrollView, StatusBar } from "react-native";
import { addRelationship } from "../services/relationship_service";
import { useNavigation } from "@react-navigation/native";

enum RelationshipType {
    FRIEND = "friend",
    FAMILY = "family",
    COLLEAGUE = "colleague",
    OTHER = "other"
}

export default function AddRelationshipPage() {
    const [name, setName] = useState('');
    const [type, setType] = useState<RelationshipType>(RelationshipType.FRIEND);
    const [score, setScore] = useState('5');
    const navigation = useNavigation();

    const handleSave = async () => {
        console.log("Dati inseriti:", { name, type, score: Number(score) });
        const addResult = await addRelationship(name, type, Number(score));
        console.log("Inserted id: ", addResult.lastInsertRowId);
        navigation.navigate('ListRelationships')
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <StatusBar barStyle="dark-content" />
            
            <View style={styles.card}>
                <Text style={styles.title}>Add a new relationship 🤝</Text>

                {/* Name Field */}
                <Text style={styles.label}>Name</Text>
                <TextInput
                    style={styles.input}
                    placeholder="i.e. John Smith"
                    placeholderTextColor="#999"
                    value={name}
                    onChangeText={setName}
                />

                {/* Relationship type */}
                <Text style={styles.label}>Tipo di Relazione</Text>
                <View style={styles.typeContainer}>
                    {Object.values(RelationshipType).map((t) => (
                        <TouchableOpacity
                            key={t}
                            style={[styles.typeButton, type === t && styles.typeButtonActive]}
                            onPress={() => setType(t)}
                            activeOpacity={0.8}
                        >
                            <Text style={[styles.typeButtonText, type === t && styles.typeButtonTextActive]}>
                                {t.toUpperCase()}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Current score */}
                <Text style={styles.label}>Current Score (1-10)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="5"
                    placeholderTextColor="#999"
                    keyboardType="numeric"
                    value={score}
                    onChangeText={setScore}
                />

                {/* Pulsante di salvataggio */}
                <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
                    <Text style={styles.saveButtonText}>Save Relationship</Text>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        backgroundColor: '#f0f2f5',
        justifyContent: 'center',
        padding: 20,
    },
    card: {
        backgroundColor: '#ffffff',
        padding: 24,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 5,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1a1a1a',
        marginBottom: 20,
        textAlign: 'center',
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#333333',
        marginBottom: 6,
        marginTop: 14,
    },
    input: {
        backgroundColor: '#f9f9f9',
        borderWidth: 1,
        borderColor: '#ddd',
        borderRadius: 8,
        paddingHorizontal: 14,
        paddingVertical: 12,
        fontSize: 16,
        color: '#333',
    },
    typeContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginTop: 4,
    },
    typeButton: {
        flex: 1,
        minWidth: '45%',
        backgroundColor: '#f1f3f5',
        paddingVertical: 10,
        borderRadius: 8,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    typeButtonActive: {
        backgroundColor: '#007AFF',
        borderColor: '#007AFF',
    },
    typeButtonText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#495057',
    },
    typeButtonTextActive: {
        color: '#ffffff',
    },
    saveButton: {
        backgroundColor: '#34C759',
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 24,
    },
    saveButtonText: {
        color: '#ffffff',
        fontSize: 16,
        fontWeight: 'bold',
    },
});