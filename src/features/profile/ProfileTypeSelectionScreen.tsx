import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {OnboardingScreenProps} from '../../navigation/types';

type Props = OnboardingScreenProps<'ProfileTypeSelection'>;

export default function ProfileTypeSelectionScreen({navigation}: Props) {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>Who are you?</Text>
        <Text style={styles.subtitle}>
          Choose how you want to use Locosm
        </Text>

        <View style={styles.options}>
          <TouchableOpacity
            style={styles.option}
            onPress={() =>
              navigation.navigate('ProfileSetup', {type: 'individual'})
            }>
            <Text style={styles.optionIcon}>👤</Text>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Individual</Text>
              <Text style={styles.optionDescription}>
                Meet friends of friends and discover regulars at your favorite
                venues
              </Text>
            </View>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.option}
            onPress={() =>
              navigation.navigate('ProfileSetup', {type: 'venue'})
            }>
            <Text style={styles.optionIcon}>🏪</Text>
            <View style={styles.optionContent}>
              <Text style={styles.optionTitle}>Venue</Text>
              <Text style={styles.optionDescription}>
                Help your customers discover each other and build community
              </Text>
            </View>
            <Text style={styles.optionArrow}>›</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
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
    marginBottom: 40,
  },
  options: {
    gap: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    padding: 20,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  optionIcon: {
    fontSize: 40,
    marginRight: 16,
  },
  optionContent: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 4,
  },
  optionDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  optionArrow: {
    fontSize: 24,
    color: '#999',
    marginLeft: 8,
  },
});
