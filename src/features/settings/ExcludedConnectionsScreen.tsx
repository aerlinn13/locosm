import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import {SettingsStackScreenProps} from '../../navigation/types';
import {useAppSelector, useAppDispatch} from '../../app/hooks';
import {selectActiveConnections, setExcluded} from '../connections/connectionsSlice';
import EmptyState from '../../components/EmptyState';

type Props = SettingsStackScreenProps<'ExcludedConnections'>;

export default function ExcludedConnectionsScreen({}: Props) {
  const dispatch = useAppDispatch();
  const connections = useAppSelector(selectActiveConnections);
  const excludedConnections = connections.filter(c => c.isExcluded);

  const handleInclude = (id: string) => {
    dispatch(setExcluded({id, excluded: false}));
  };

  if (excludedConnections.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <EmptyState
          icon="👁️"
          title="No Excluded Connections"
          message="All your connections will be shared when you sync with others"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={excludedConnections}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.list}
        ListHeaderComponent={
          <Text style={styles.hint}>
            Excluded connections are hidden when you sync with others. They can
            still see your profile if you already synced with them.
          </Text>
        }
        renderItem={({item}) => (
          <View style={styles.row}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {item.profile.displayName.charAt(0).toUpperCase()}
              </Text>
            </View>
            <View style={styles.info}>
              <Text style={styles.name}>{item.profile.displayName}</Text>
            </View>
            <TouchableOpacity
              style={styles.includeButton}
              onPress={() => handleInclude(item.id)}>
              <Text style={styles.includeText}>Include</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  list: {
    padding: 16,
  },
  hint: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#999',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  includeButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  includeText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
});
