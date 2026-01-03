import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {useAppSelector} from '../../app/hooks';
import {useBleSync, useSimulatedDeviceDiscovery} from './useBleSync';
import {useTheme} from '../../contexts/ThemeContext';
import NearbyDeviceCard from './components/NearbyDeviceCard';
import SyncRequestModal from './components/SyncRequestModal';
import SyncProgressModal from './components/SyncProgressModal';
import SyncResultModal from './components/SyncResultModal';
import {
  PulseAnimation,
  EmptyNearby,
  ErrorMessage,
  getErrorMessage,
  AnimatedFlatList,
} from '../../components/ui';

function getPhaseLabel(phase: string): string {
  switch (phase) {
    case 'requesting_permissions':
      return 'Checking permissions...';
    case 'scanning':
      return 'Scanning';
    case 'connecting':
      return 'Connecting...';
    case 'handshake':
      return 'Handshaking...';
    case 'transferring':
      return 'Transferring data...';
    case 'complete':
      return 'Complete!';
    case 'error':
      return 'Error';
    default:
      return 'Ready';
  }
}

export default function SyncScreen() {
  const {theme} = useTheme();
  const profile = useAppSelector(state => state.profile.data);
  const {
    isScanning,
    isAdvertising,
    nearbyDevices,
    pendingSync,
    error,
    syncPhase,
    startSync,
    stopSync,
    initiateSync,
    acceptSync,
    rejectSync,
  } = useBleSync();

  // Enable simulated device discovery for development
  useSimulatedDeviceDiscovery();

  const [showResult, setShowResult] = useState(false);
  const [lastSyncResult, setLastSyncResult] = useState<{
    success: boolean;
    itemsReceived: number;
  } | null>(null);

  const handleStartSync = useCallback(async () => {
    await startSync();
  }, [startSync]);

  const handleStopSync = useCallback(() => {
    stopSync();
  }, [stopSync]);

  const handleDevicePress = useCallback(async (deviceId: string) => {
    await initiateSync(deviceId);
  }, [initiateSync]);

  const handleAcceptSync = useCallback(async () => {
    await acceptSync();
    setLastSyncResult({success: true, itemsReceived: 0});
    setShowResult(true);
  }, [acceptSync]);

  const handleRejectSync = useCallback(() => {
    rejectSync();
  }, [rejectSync]);

  const handleResultClose = useCallback(() => {
    setShowResult(false);
    setLastSyncResult(null);
  }, []);

  const handleDismissError = useCallback(() => {
    // Error will be cleared on next sync attempt
  }, []);

  if (!profile) {
    return (
      <SafeAreaView
        style={[styles.container, {backgroundColor: theme.colors.background}]}
        accessibilityRole="none"
        accessibilityLabel="Sync screen">
        <Text style={[styles.errorText, {color: theme.colors.textSecondary}]}>
          Please complete onboarding first
        </Text>
      </SafeAreaView>
    );
  }

  const isActive = isScanning || isAdvertising;

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.colors.background}]}
      accessibilityRole="none"
      accessibilityLabel="Sync screen">
      <View style={styles.header}>
        <Text
          style={[styles.title, {color: theme.colors.text}]}
          accessibilityRole="header">
          Sync
        </Text>
        <Text
          style={[styles.subtitle, {color: theme.colors.textSecondary}]}
          accessibilityLiveRegion="polite">
          {isActive
            ? 'Looking for nearby Locosm users...'
            : 'Tap below to discover nearby users'}
        </Text>
        {isActive && syncPhase !== 'idle' && (
          <View style={[styles.phaseBadge, {backgroundColor: theme.colors.primaryLight}]}>
            <Text
              style={[styles.phaseText, {color: theme.colors.primary}]}
              accessibilityLiveRegion="polite">
              {getPhaseLabel(syncPhase)}
            </Text>
          </View>
        )}
        {error && (
          <ErrorMessage
            message={getErrorMessage(error)}
            severity="error"
            onDismiss={handleDismissError}
            style={styles.errorMessage}
          />
        )}
      </View>

      {isActive ? (
        <>
          <View
            style={styles.scanAnimation}
            accessibilityLabel={`Scanning for nearby users. ${nearbyDevices.length} devices found.`}>
            <PulseAnimation
              size={120}
              color={theme.colors.primary}
              isActive={isActive}>
              <Text style={styles.scanIcon}>
                {profile.type === 'individual' ? '👤' : '🏪'}
              </Text>
            </PulseAnimation>
          </View>

          {nearbyDevices.length > 0 ? (
            <AnimatedFlatList
              data={nearbyDevices}
              keyExtractor={item => item.id}
              renderItem={({item}) => (
                <NearbyDeviceCard
                  device={item}
                  onPress={() => handleDevicePress(item.id)}
                />
              )}
              contentContainerStyle={styles.deviceList}
              ListHeaderComponent={
                <Text style={[styles.listHeader, {color: theme.colors.textSecondary}]}>
                  Nearby ({nearbyDevices.length})
                </Text>
              }
              accessibilityLabel={`${nearbyDevices.length} nearby devices`}
            />
          ) : (
            <EmptyNearby />
          )}

          <View style={styles.footer}>
            <TouchableOpacity
              style={[
                styles.stopButton,
                {
                  backgroundColor: theme.colors.surface,
                  borderColor: theme.colors.border,
                },
              ]}
              onPress={handleStopSync}
              accessibilityRole="button"
              accessibilityLabel="Stop scanning for nearby users"
              accessibilityHint="Double tap to stop scanning">
              <Text style={[styles.stopText, {color: theme.colors.error}]}>
                Stop Scanning
              </Text>
            </TouchableOpacity>
          </View>
        </>
      ) : (
        <View style={styles.idle}>
          <View style={[styles.idleIcon, {backgroundColor: theme.colors.primaryLight}]}>
            <Text style={styles.idleEmoji} accessibilityLabel="Sync icon">
              🔄
            </Text>
          </View>
          <Text style={[styles.idleTitle, {color: theme.colors.text}]}>
            Ready to Sync
          </Text>
          <Text style={[styles.idleText, {color: theme.colors.textSecondary}]}>
            {profile.type === 'individual'
              ? 'Exchange profiles and discover friends of friends'
              : 'Help customers discover each other'}
          </Text>

          <TouchableOpacity
            style={[styles.startButton, {backgroundColor: theme.colors.primary}]}
            onPress={handleStartSync}
            accessibilityRole="button"
            accessibilityLabel="Start scanning for nearby users"
            accessibilityHint="Double tap to start scanning for nearby Locosm users">
            <Text style={[styles.startText, {color: theme.colors.textInverse}]}>
              Start Scanning
            </Text>
          </TouchableOpacity>

          <View
            style={[styles.infoBox, {backgroundColor: theme.colors.surface}]}
            accessibilityRole="text"
            accessibilityLabel="Information about what gets shared during sync">
            <Text style={[styles.infoTitle, {color: theme.colors.text}]}>
              What gets shared?
            </Text>
            {profile.type === 'individual' ? (
              <Text style={[styles.infoText, {color: theme.colors.textSecondary}]}>
                {'\u2022'} Your profile (name & social handles){'\n'}
                {'\u2022'} Your non-excluded connections{'\n'}
                {'\u2022'} You'll receive the same from them
              </Text>
            ) : (
              <Text style={[styles.infoText, {color: theme.colors.textSecondary}]}>
                {'\u2022'} Your venue profile{'\n'}
                {'\u2022'} List of recent regulars{'\n'}
                {'\u2022'} Customers share only their profile (not their friends)
              </Text>
            )}
          </View>
        </View>
      )}

      <SyncRequestModal
        visible={pendingSync?.status === 'awaiting_confirmation'}
        deviceName={pendingSync?.deviceName || ''}
        deviceType={pendingSync?.deviceType || 'individual'}
        onAccept={handleAcceptSync}
        onReject={handleRejectSync}
      />

      <SyncProgressModal
        visible={pendingSync?.status === 'transferring'}
        progress={pendingSync?.progress || 0}
        deviceName={pendingSync?.deviceName || ''}
      />

      <SyncResultModal
        visible={showResult}
        success={lastSyncResult?.success || false}
        itemsReceived={lastSyncResult?.itemsReceived || 0}
        onClose={handleResultClose}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    padding: 24,
    paddingBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
  },
  errorMessage: {
    marginTop: 12,
  },
  scanAnimation: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  scanIcon: {
    fontSize: 32,
  },
  deviceList: {
    paddingHorizontal: 16,
  },
  listHeader: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  footer: {
    padding: 24,
    paddingBottom: 40,
  },
  stopButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
  },
  stopText: {
    fontSize: 17,
    fontWeight: '600',
  },
  idle: {
    flex: 1,
    padding: 24,
    alignItems: 'center',
  },
  idleIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  idleEmoji: {
    fontSize: 48,
  },
  idleTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 8,
  },
  idleText: {
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 32,
  },
  startButton: {
    paddingHorizontal: 48,
    paddingVertical: 16,
    borderRadius: 12,
    marginBottom: 32,
  },
  startText: {
    fontSize: 17,
    fontWeight: '600',
  },
  infoBox: {
    padding: 16,
    borderRadius: 12,
    width: '100%',
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    lineHeight: 22,
  },
  errorText: {
    fontSize: 17,
    textAlign: 'center',
    marginTop: 40,
  },
  phaseBadge: {
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  phaseText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
