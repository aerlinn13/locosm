import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  SafeAreaView,
  Alert,
} from 'react-native';
import {SettingsStackScreenProps} from '../../navigation/types';
import {useAppSelector, useAppDispatch} from '../../app/hooks';
import {
  addSocialHandle,
  removeSocialHandle,
  updateSocialHandle,
} from '../profile/profileSlice';
import {SocialHandle} from '../../types';
import {SOCIAL_PLATFORMS} from '../../constants/social';
import {validateSocialHandle} from '../../utils/validation';

type Props = SettingsStackScreenProps<'SocialHandles'>;

const COMMON_PLATFORMS = Object.keys(SOCIAL_PLATFORMS);

export default function SocialHandlesScreen({}: Props) {
  const dispatch = useAppDispatch();
  const profile = useAppSelector(state => state.profile.data);

  const [newPlatform, setNewPlatform] = useState(COMMON_PLATFORMS[0]);
  const [newHandle, setNewHandle] = useState('');

  if (!profile) {
    return null;
  }

  const handleAdd = () => {
    const error = validateSocialHandle(newHandle);
    if (error) {
      Alert.alert('Invalid Handle', error);
      return;
    }

    dispatch(
      addSocialHandle({
        platform: newPlatform,
        handle: newHandle.trim().replace(/^[@+]/, ''),
      }),
    );
    setNewHandle('');
  };

  const handleRemove = (index: number) => {
    if (profile.socialHandles.length <= 1) {
      Alert.alert(
        'Cannot Remove',
        'You must have at least one social handle.',
      );
      return;
    }

    Alert.alert('Remove Handle', 'Are you sure you want to remove this handle?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => dispatch(removeSocialHandle(index)),
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Handles</Text>
          {profile.socialHandles.map((handle, index) => (
            <View key={index} style={styles.handleRow}>
              <View style={styles.handleInfo}>
                <Text style={styles.platform}>
                  {SOCIAL_PLATFORMS[handle.platform]?.name || handle.platform}
                </Text>
                <Text style={styles.handle}>
                  {SOCIAL_PLATFORMS[handle.platform]?.prefix || ''}
                  {handle.handle}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.removeButton}
                onPress={() => handleRemove(index)}>
                <Text style={styles.removeText}>Remove</Text>
              </TouchableOpacity>
            </View>
          ))}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Add New Handle</Text>

          <View style={styles.addForm}>
            <TouchableOpacity
              style={styles.platformPicker}
              onPress={() => {
                const currentIndex = COMMON_PLATFORMS.indexOf(newPlatform);
                const nextIndex = (currentIndex + 1) % COMMON_PLATFORMS.length;
                setNewPlatform(COMMON_PLATFORMS[nextIndex]);
              }}>
              <Text style={styles.platformPickerText}>
                {SOCIAL_PLATFORMS[newPlatform]?.name || newPlatform}
              </Text>
            </TouchableOpacity>

            <TextInput
              style={styles.handleInput}
              value={newHandle}
              onChangeText={setNewHandle}
              placeholder="username"
              placeholderTextColor="#999"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <TouchableOpacity
            style={[styles.addButton, !newHandle.trim() && styles.addButtonDisabled]}
            onPress={handleAdd}
            disabled={!newHandle.trim()}>
            <Text style={styles.addButtonText}>Add Handle</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
    textTransform: 'uppercase',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  handleInfo: {
    flex: 1,
  },
  platform: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
  },
  handle: {
    fontSize: 17,
    fontWeight: '500',
    color: '#000',
  },
  removeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  removeText: {
    color: '#ff3b30',
    fontSize: 14,
    fontWeight: '500',
  },
  addForm: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 16,
  },
  platformPicker: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 110,
  },
  platformPickerText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  handleInput: {
    flex: 1,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  addButtonDisabled: {
    opacity: 0.5,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
