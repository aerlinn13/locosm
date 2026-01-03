import React, {useState, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  RefreshControl,
} from 'react-native';
import {FriendsStackScreenProps} from '../../navigation/types';
import {useAppSelector, useAppDispatch} from '../../app/hooks';
import {useTheme} from '../../contexts/ThemeContext';
import {
  selectActiveConnections,
  selectExpiringSoonConnections,
} from './connectionsSlice';
import {Connection} from '../../types';
import ConnectionCard from './components/ConnectionCard';
import {EmptyConnections, AnimatedListItem} from '../../components/ui';

type Props = FriendsStackScreenProps<'ConnectionsList'>;

export default function ConnectionsListScreen({navigation}: Props) {
  const {theme} = useTheme();
  const dispatch = useAppDispatch();
  const connections = useAppSelector(selectActiveConnections);
  const expiringSoon = useAppSelector(selectExpiringSoonConnections);
  const [refreshing, setRefreshing] = useState(false);

  const handleConnectionPress = useCallback((connection: Connection) => {
    navigation.navigate('ConnectionDetail', {connectionId: connection.id});
  }, [navigation]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    // Simulate a brief refresh delay
    await new Promise<void>(resolve => setTimeout(resolve, 500));
    setRefreshing(false);
  }, []);

  const handleSyncPress = useCallback(() => {
    navigation.getParent()?.navigate('Sync');
  }, [navigation]);

  const sections = React.useMemo(() => {
    const expiringSoonIds = new Set(expiringSoon.map(c => c.id));
    const active = connections.filter(c => !expiringSoonIds.has(c.id));

    const result: {title: string; data: Connection[]}[] = [];

    if (active.length > 0) {
      result.push({
        title: 'Active',
        data: active.sort((a, b) => b.syncedAt - a.syncedAt),
      });
    }

    if (expiringSoon.length > 0) {
      result.push({
        title: 'Expiring Soon',
        data: expiringSoon.sort((a, b) => a.expiresAt - b.expiresAt),
      });
    }

    return result;
  }, [connections, expiringSoon]);

  if (connections.length === 0) {
    return (
      <SafeAreaView
        style={[styles.container, {backgroundColor: theme.colors.surface}]}
        accessibilityRole="none"
        accessibilityLabel="Connections screen, no connections yet">
        <EmptyConnections onSync={handleSyncPress} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView
      style={[styles.container, {backgroundColor: theme.colors.surface}]}
      accessibilityRole="none"
      accessibilityLabel={`Connections screen, ${connections.length} connections`}>
      <FlatList
        data={sections}
        keyExtractor={item => item.title}
        renderItem={({item: section, index: sectionIndex}) => (
          <AnimatedListItem index={sectionIndex}>
            <View style={styles.section}>
              <Text
                style={[styles.sectionTitle, {color: theme.colors.textSecondary}]}
                accessibilityRole="header">
                {section.title}
              </Text>
              {section.data.map((connection, index) => (
                <AnimatedListItem key={connection.id} index={index}>
                  <ConnectionCard
                    connection={connection}
                    onPress={() => handleConnectionPress(connection)}
                  />
                </AnimatedListItem>
              ))}
            </View>
          </AnimatedListItem>
        )}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            tintColor={theme.colors.primary}
            colors={[theme.colors.primary]}
          />
        }
        accessibilityLabel={`${connections.length} connections`}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  list: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
});
