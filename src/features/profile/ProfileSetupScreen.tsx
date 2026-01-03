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
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {OnboardingScreenProps} from '../../navigation/types';
import {useAppDispatch} from '../../app/hooks';
import {setProfile} from './profileSlice';
import {Profile, SocialHandle} from '../../types';
import {generateUUID} from '../../utils/uuid';
import {validateDisplayName, validateSocialHandle} from '../../utils/validation';
import {SOCIAL_PLATFORMS} from '../../constants/social';

type Props = OnboardingScreenProps<'ProfileSetup'>;

const COMMON_PLATFORMS = ['instagram', 'telegram', 'twitter'];

export default function ProfileSetupScreen({navigation, route}: Props) {
  const {type} = route.params;
  const dispatch = useAppDispatch();

  const [displayName, setDisplayName] = useState('');
  const [socialHandles, setSocialHandles] = useState<SocialHandle[]>([
    {platform: 'instagram', handle: ''},
  ]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const addSocialHandle = () => {
    const usedPlatforms = socialHandles.map(h => h.platform);
    const nextPlatform =
      COMMON_PLATFORMS.find(p => !usedPlatforms.includes(p)) || 'custom';
    setSocialHandles([...socialHandles, {platform: nextPlatform, handle: ''}]);
  };

  const removeSocialHandle = (index: number) => {
    if (socialHandles.length > 1) {
      setSocialHandles(socialHandles.filter((_, i) => i !== index));
    }
  };

  const updateSocialHandle = (
    index: number,
    field: 'platform' | 'handle',
    value: string,
  ) => {
    const updated = [...socialHandles];
    updated[index] = {...updated[index], [field]: value};
    setSocialHandles(updated);
  };

  const handleSubmit = async () => {
    const nameError = validateDisplayName(displayName);
    if (nameError) {
      Alert.alert('Invalid Name', nameError);
      return;
    }

    const validHandles = socialHandles.filter(h => h.handle.trim().length > 0);
    if (validHandles.length === 0) {
      Alert.alert(
        'Social Handle Required',
        'Please add at least one social handle so people can reach you.',
      );
      return;
    }

    for (const handle of validHandles) {
      const handleError = validateSocialHandle(handle.handle);
      if (handleError) {
        Alert.alert('Invalid Handle', handleError);
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const profile: Profile = {
        id: generateUUID(),
        type,
        displayName: displayName.trim(),
        socialHandles: validHandles.map(h => ({
          platform: h.platform,
          handle: h.handle.trim().replace(/^[@+]/, ''),
        })),
        createdAt: Date.now(),
        settings: {
          autoShareNewConnections: true,
          ...(type === 'venue' && {venueVisibilityDays: 30}),
        },
      };

      dispatch(setProfile(profile));
    } catch (error) {
      Alert.alert('Error', 'Failed to create profile. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}>
            <Text style={styles.backText}>Back</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>
            {type === 'individual' ? 'Create Profile' : 'Set Up Venue'}
          </Text>
          <Text style={styles.subtitle}>
            {type === 'individual'
              ? 'How should people find you?'
              : 'Help customers discover your venue'}
          </Text>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {type === 'individual' ? 'Display Name' : 'Venue Name'}
              </Text>
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder={
                  type === 'individual' ? 'Your name' : 'e.g., The Coffee Shop'
                }
                placeholderTextColor="#999"
                autoCapitalize="words"
                maxLength={50}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Social Handles</Text>
              <Text style={styles.hint}>
                Add at least one way for people to reach you
              </Text>

              {socialHandles.map((handle, index) => (
                <View key={index} style={styles.handleRow}>
                  <TouchableOpacity
                    style={styles.platformPicker}
                    onPress={() => {
                      const platforms = Object.keys(SOCIAL_PLATFORMS);
                      const currentIndex = platforms.indexOf(handle.platform);
                      const nextIndex = (currentIndex + 1) % platforms.length;
                      updateSocialHandle(index, 'platform', platforms[nextIndex]);
                    }}>
                    <Text style={styles.platformText}>
                      {SOCIAL_PLATFORMS[handle.platform]?.name ||
                        handle.platform}
                    </Text>
                  </TouchableOpacity>
                  <TextInput
                    style={styles.handleInput}
                    value={handle.handle}
                    onChangeText={value =>
                      updateSocialHandle(index, 'handle', value)
                    }
                    placeholder="username"
                    placeholderTextColor="#999"
                    autoCapitalize="none"
                    autoCorrect={false}
                  />
                  {socialHandles.length > 1 && (
                    <TouchableOpacity
                      style={styles.removeButton}
                      onPress={() => removeSocialHandle(index)}>
                      <Text style={styles.removeText}>×</Text>
                    </TouchableOpacity>
                  )}
                </View>
              ))}

              {socialHandles.length < 5 && (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={addSocialHandle}>
                  <Text style={styles.addButtonText}>+ Add another</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.submitButton, isSubmitting && styles.submitDisabled]}
            onPress={handleSubmit}
            disabled={isSubmitting}>
            <Text style={styles.submitText}>
              {isSubmitting ? 'Creating...' : 'Create Profile'}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    padding: 16,
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backText: {
    fontSize: 17,
    color: '#007AFF',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 17,
    color: '#666',
    marginBottom: 32,
  },
  form: {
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
  hint: {
    fontSize: 13,
    color: '#666',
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
  handleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
  },
  platformPicker: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
    minWidth: 100,
  },
  platformText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  handleInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 17,
    backgroundColor: '#f8f9fa',
  },
  removeButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    fontSize: 24,
    color: '#ff3b30',
  },
  addButton: {
    marginTop: 8,
    paddingVertical: 12,
  },
  addButtonText: {
    color: '#007AFF',
    fontSize: 15,
    fontWeight: '500',
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitDisabled: {
    opacity: 0.6,
  },
  submitText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '600',
  },
});
