# Android Release Signing Setup

## Generate a Release Keystore

Before building a release APK, you need to generate a signing keystore:

```bash
keytool -genkeypair -v -storetype PKCS12 -keystore locosm-release.keystore -alias locosm -keyalg RSA -keysize 2048 -validity 10000
```

You will be prompted for:
- Keystore password
- Key password (can be same as keystore)
- Your name, organization, city, state, country

## Configure Gradle

1. Place `locosm-release.keystore` in `android/app/`

2. Create `android/gradle.properties` (or add to existing):

```properties
LOCOSM_RELEASE_STORE_FILE=locosm-release.keystore
LOCOSM_RELEASE_KEY_ALIAS=locosm
LOCOSM_RELEASE_STORE_PASSWORD=your_keystore_password
LOCOSM_RELEASE_KEY_PASSWORD=your_key_password
```

3. Update `android/app/build.gradle`:

```gradle
signingConfigs {
    release {
        if (project.hasProperty('LOCOSM_RELEASE_STORE_FILE')) {
            storeFile file(LOCOSM_RELEASE_STORE_FILE)
            storePassword LOCOSM_RELEASE_STORE_PASSWORD
            keyAlias LOCOSM_RELEASE_KEY_ALIAS
            keyPassword LOCOSM_RELEASE_KEY_PASSWORD
        }
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        // ... other config
    }
}
```

## Build Release APK

```bash
cd android
./gradlew assembleRelease
```

The signed APK will be at:
`android/app/build/outputs/apk/release/app-release.apk`

## Build Release AAB (for Play Store)

```bash
cd android
./gradlew bundleRelease
```

The AAB will be at:
`android/app/build/outputs/bundle/release/app-release.aab`

## Security Notes

- **NEVER** commit the keystore or passwords to version control
- Add to `.gitignore`:
  ```
  *.keystore
  *.jks
  gradle.properties
  ```
- Store the keystore securely - if lost, you cannot update your app
- Consider using environment variables for CI/CD
