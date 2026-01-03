# Splash Screen

## Design

The Locosm splash screen features:
- Brand color background (#007AFF)
- Centered app logo (white version)
- Clean, minimal design

## Required Assets

### iOS (LaunchScreen.storyboard)
- Logo image: 200x200 @1x, @2x, @3x
- Background: Solid color or image

### Android (launch_screen.xml)
- Logo image: Multiple densities
- Background: Solid color via themes

## Setup Instructions

### Option 1: Using react-native-bootsplash (Recommended)
```bash
npm install react-native-bootsplash
npx react-native-bootsplash generate assets/splash/logo.png \
  --platforms=android,ios \
  --background=#007AFF \
  --logo-width=150
```

### Option 2: Manual Configuration

#### iOS
1. Open `ios/Locosm.xcworkspace` in Xcode
2. Navigate to LaunchScreen.storyboard
3. Customize the view with logo and background color

#### Android
1. Edit `android/app/src/main/res/values/styles.xml`
2. Create `android/app/src/main/res/drawable/launch_screen.xml`
3. Add logo to drawable folders

## Files
- `logo.svg` - Source logo for splash screen
- `logo-white.png` - White version for dark backgrounds
- `background.png` - Optional background image
