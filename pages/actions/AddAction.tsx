import React, { useState } from 'react';
import {
  ScrollView,
  Alert,
  StatusBar,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { StaticScreenProps, useNavigation } from '@react-navigation/native';
import { addAction } from '../../services/actionService';
import { refreshDailyReminder } from '../../services/dailyReminderService';
import { relationshipStyles as styles } from '../relationshipStyles';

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
      Alert.alert('Name required', 'Enter a name for this action.');
      return;
    }

    let parsedExpirationDate: Date | null = null;
    if (expirationDate.trim()) {
      parsedExpirationDate = new Date(`${expirationDate}T23:59:59`);
      if (Number.isNaN(parsedExpirationDate.getTime())) {
        Alert.alert(
          'Invalid expiration date',
          'Enter a valid date in YYYY-MM-DD format, or leave it blank.',
        );
        return;
      }
    }

    const parsedReward = Number(reward);
    if (!Number.isInteger(parsedReward)) {
      Alert.alert('Invalid reward', 'Enter a whole number for the reward.');
      return;
    }

    try {
      const result = await addAction(
        name.trim(),
        relationshipId,
        parsedReward,
        parsedExpirationDate,
      );
      console.log('[AddAction] Action created successfully.', result);
      void refreshDailyReminder().catch((error) => {
        console.error('[AddAction] Failed to refresh the daily reminder.', error);
      });
      navigation.navigate('ListActions', {
        relationshipId,
        relationshipName,
      });
    } catch (error) {
      console.error('[AddAction] Failed to create action.', error);
      Alert.alert('Unable to save action', 'Please try again.');
    }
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

        <Text style={styles.label}>Expiration date (YYYY-MM-DD, optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="Leave blank or enter 2026-12-31"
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
