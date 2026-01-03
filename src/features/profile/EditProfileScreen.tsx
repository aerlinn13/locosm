import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import {SettingsStackScreenProps} from '../../navigation/types';
import {useAppDispatch, useAppSelector} from '../../app/hooks';
import {updateDisplayName} from './profileSlice';
import {validateDisplayName} from '../../utils/validation';

type Props = SettingsStackScreenProps<'EditProfile'>;

export default function EditProfileScreen({navigation}: Props) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile.data);

  const [displayName, setDisplayName] = useState(profile?.displayName || '');

  const handleSave = () => {
    const error = validateDisplayName(displayName);
    if (error) {
      Alert.alert('Invalid Name', error);
      return;
    }

    dispatch(updateDisplayName(displayName.trim()));
    navigation.goBack();
  };

  if (!profile) {
    return null;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            style={styles.input}
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            placeholderTextColor="#999"
            autoCapitalize="words"
            maxLength={50}
          />
        </View>

        <View style={styles.info}>
          <Text style={styles.infoTitle}>Profile ID</Text>
          <Text style={styles.infoValue}>{profile.id.slice(0, 8)}...</Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.infoTitle}>Account Type</Text>
          <Text style={styles.infoValue}>
            {profile.type === 'individual' ? 'Individual' : 'Venue'}
          </Text>
        </View>

        <View style={styles.info}>
          <Text style={styles.infoTitle}>Created</Text>
          <Text style={styles.infoValue}>
            {new Date(profile.createdAt).toLocaleDateString()}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveText}>Save Changes</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    gap: 24,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    backgroundColor: '#f8f9fa',
  },
  info: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  infoTitle: {
    fontSize: 15,
    color: '#666',
  },
  infoValue: {
    fontSize: 15,
    color: '#333',
    fontWeight: '500',
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  saveText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
