import React, { useState } from "react";
import { Text, View, TextInput, TouchableOpacity, ScrollView, StatusBar } from "react-native";
import { addRelationship } from "../../services/relationship_service";
import { useNavigation } from "@react-navigation/native";
import { relationshipStyles as styles } from "../relationshipStyles";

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
        <ScrollView contentContainerStyle={styles.formContainer}>
            <StatusBar barStyle="dark-content" />
            
            <View style={styles.formCard}>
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