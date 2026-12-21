import React, { useState } from 'react';
import {
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { addAction } from '../services/relationship_service';
import { relationshipStyles as styles } from './relationshipStyles';

type AddActionParams = {
  relationshipId: number;
  relationshipName: string;
};

export default function AddActionPage({
  route,
}: StaticScreenProps<AddActionParams>) {
  const [name, setName] = useState('');
  const [reward, setReward] = useState('1');
  const [expirationDate, setExpirationDate] = useState('');
  const navigation = useNavigation();
  const { relationshipId, relationshipName } = route.params;

  const handleSave = async () => {
    if (!name.trim()) {
      return;
    }

    const parsedExpirationDate = new Date(`${expirationDate}T23:59:59`);
    if (!expirationDate || Number.isNaN(parsedExpirationDate.getTime())) {
      return;
    }

    await addAction(
      name.trim(),
      relationshipId,
      Number(reward),
      parsedExpirationDate,
    );

    navigation.navigate('ListActions', {
      relationshipId,
      relationshipName,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.formContainer}>
      <StatusBar barStyle="dark-content" />

      <View style={styles.formCard}>
        <Text style={styles.title}>Add a new action</Text>

        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          placeholder="i.e. Meet for coffee"
          placeholderTextColor="#999"
          value={name}
          onChangeText={setName}
        />

        <Text style={styles.label}>Reward</Text>
        <TextInput
          style={styles.input}
          placeholder="1"
          placeholderTextColor="#999"
          keyboardType="numeric"
          value={reward}
          onChangeText={setReward}
        />

        <Text style={styles.label}>Expiration date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          placeholder="2026-12-31"
          placeholderTextColor="#999"
          value={expirationDate}
          onChangeText={setExpirationDate}
        />

        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Save Action</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}
