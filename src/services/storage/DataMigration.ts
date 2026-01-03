import AsyncStorage from '@react-native-async-storage/async-storage';

const MIGRATION_VERSION_KEY = '@locosm/migration_version';
const CURRENT_VERSION = 1;

interface Migration {
  version: number;
  migrate: () => Promise<void>;
}

const migrations: Migration[] = [
  // Example migration for future use:
  // {
  //   version: 2,
  //   migrate: async () => {
  //     // Migration logic here
  //   },
  // },
];

export class DataMigration {
  static async runMigrations(): Promise<void> {
    try {
      const versionStr = await AsyncStorage.getItem(MIGRATION_VERSION_KEY);
      const currentVersion = versionStr ? parseInt(versionStr, 10) : 0;

      const pendingMigrations = migrations.filter(
        m => m.version > currentVersion,
      );

      for (const migration of pendingMigrations) {
        console.log(`Running migration v${migration.version}`);
        await migration.migrate();
        await AsyncStorage.setItem(
          MIGRATION_VERSION_KEY,
          migration.version.toString(),
        );
      }

      if (currentVersion < CURRENT_VERSION) {
        await AsyncStorage.setItem(
          MIGRATION_VERSION_KEY,
          CURRENT_VERSION.toString(),
        );
      }
    } catch (error) {
      console.error('Migration error:', error);
    }
  }

  static async getCurrentVersion(): Promise<number> {
    try {
      const versionStr = await AsyncStorage.getItem(MIGRATION_VERSION_KEY);
      return versionStr ? parseInt(versionStr, 10) : 0;
    } catch {
      return 0;
    }
  }
}

export default DataMigration;
