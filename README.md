# Locosm

**Offline-first social discovery app** - Meet friends of friends and venue regulars through Bluetooth sync.

## Features

- **Peer-to-peer sync** via Bluetooth Low Energy
- **Friends of friends** discovery
- **Venue regulars** - discover people who frequent the same places
- **100% offline** - no internet or servers required
- **Privacy first** - all data stays on your device
- **Data expiration** - synced data expires after 100 days
- **Dark mode** support

## Tech Stack

- React Native 0.78+
- TypeScript
- Redux Toolkit with redux-persist
- React Navigation 7
- react-native-ble-plx for Bluetooth

## Getting Started

### Prerequisites

- Node.js 18+
- React Native CLI
- Xcode 15+ (for iOS)
- Android Studio (for Android)
- CocoaPods (for iOS)

### Installation

```bash
# Install dependencies
npm install

# iOS only - install pods
cd ios && pod install && cd ..
```

### Running the App

```bash
# Start Metro bundler
npm start

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Project Structure

```
src/
├── app/              # Redux store setup
├── components/       # Shared UI components
│   └── ui/          # Reusable UI kit
├── config/          # App configuration
├── constants/       # BLE UUIDs, expiration days
├── contexts/        # React contexts (Theme)
├── dev/             # Development utilities
├── features/        # Feature modules
│   ├── connections/ # Connections management
│   ├── profile/     # User profile
│   ├── settings/    # App settings
│   ├── sync/        # BLE sync functionality
│   └── venues/      # Venue features
├── navigation/      # React Navigation setup
├── services/        # Core services
│   ├── ble/         # Bluetooth services
│   ├── expiration/  # Data expiration
│   └── storage/     # AsyncStorage wrapper
├── types/           # TypeScript types
└── utils/           # Utility functions
```

## Building for Production

### iOS

1. Open `ios/Locosm.xcworkspace` in Xcode
2. Select "Any iOS Device" as the build target
3. Product → Archive
4. Distribute to App Store or export IPA

### Android

```bash
# Generate release keystore (first time only)
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore locosm-release.keystore -alias locosm -keyalg RSA -keysize 2048 -validity 10000

# Build release APK
cd android && ./gradlew assembleRelease

# Build release AAB (for Play Store)
cd android && ./gradlew bundleRelease
```

See `android/RELEASE_SIGNING.md` for detailed signing instructions.

## App Icons

1. Create a 1024x1024 PNG icon at `assets/icons/icon-1024.png`
2. Run the icon generator:
   ```bash
   chmod +x scripts/generate-icons.sh
   ./scripts/generate-icons.sh
   ```

Or use an online tool like [AppIcon.co](https://appicon.co) and replace the generated files.

## Configuration

### Feature Flags

Edit `src/config/app.ts`:

```typescript
features: {
  realBluetooth: true,  // Enable real BLE in production
  devTools: false,      // Hide dev tools in production
}
```

### BLE Settings

Edit `src/constants/ble.ts` for Bluetooth configuration:
- Service UUID
- Characteristic UUIDs
- Scan/connection timeouts

## Testing

### Development Mode

The app includes a simulation mode for testing without real Bluetooth:

1. Go to Settings → Developer Tools
2. Tap "Seed Mock Data" to add test data
3. The Sync screen will show simulated nearby devices

### Real Device Testing

1. Set `realBluetooth: true` in config
2. Build and install on two physical devices
3. Both devices open the Sync screen
4. Tap on a discovered device to initiate sync

## Privacy

- No user accounts required
- No data sent to servers
- All data stored locally with encryption
- Synced data expires after 100 days
- Users can delete all data at any time

## License

MIT

## Links

- [Privacy Policy](assets/store/PRIVACY_POLICY.md)
- [App Store Listing](assets/store/APP_STORE_LISTING.md)
