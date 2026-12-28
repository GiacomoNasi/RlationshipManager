import React, { useState } from "react";
import {
    Alert,
    Text,
    View,
    TextInput,
    TouchableOpacity,
    ScrollView,
    StatusBar,
} from "react-native";
import { addRelationship } from "../../services/relationshipService";
import { refreshDailyReminder } from "../../services/dailyReminderService";
import { useNavigation } from "@react-navigation/native";
import { relationshipStyles as styles } from "../relationshipStyles";
import { RELATIONSHIP_TYPES, RelationshipType } from "../../domain/relationshipTypes";

export default function AddRelationshipPage() {
    const [name, setName] = useState('');
    const [type, setType] = useState<RelationshipType>(RelationshipType.Friend);
    const [score, setScore] = useState('70');
    const navigation = useNavigation();

    const handleSave = async () => {
        const parsedScore = Number(score);
        if (!name.trim()) {
            Alert.alert("Name required", "Enter a name for this relationship.");
            return;
        }
        if (!Number.isInteger(parsedScore) || parsedScore < 0 || parsedScore > 100) {
            Alert.alert("Invalid score", "Enter a whole number between 0 and 100.");
            return;
        }

        try {
            await addRelationship(name.trim(), type, parsedScore);
            void refreshDailyReminder().catch((error) => {
                console.error("[AddRelationship] Failed to refresh the daily reminder.", error);
            });
            navigation.navigate('ListRelationships');
        } catch (error) {
            console.error("[AddRelationship] Failed to create relationship.", error);
            Alert.alert("Unable to save relationship", "Please try again.");
        }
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
                    {RELATIONSHIP_TYPES.map((t) => (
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
                <Text style={styles.label}>Current Score (0-100)</Text>
                <TextInput
                    style={styles.input}
                    placeholder="70"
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