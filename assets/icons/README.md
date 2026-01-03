# App Icons

## Icon Design

The Locosm app icon represents connection and local discovery:
- A stylized "L" formed by connecting dots/nodes
- Primary brand color: #007AFF (iOS blue)
- Clean, modern design that works at all sizes

## Required Sizes

### iOS (AppIcon.appiconset)
- 20x20 @1x, @2x, @3x (Notification)
- 29x29 @1x, @2x, @3x (Settings)
- 40x40 @1x, @2x, @3x (Spotlight)
- 60x60 @2x, @3x (App Icon)
- 76x76 @1x, @2x (iPad)
- 83.5x83.5 @2x (iPad Pro)
- 1024x1024 (App Store)

### Android (mipmap folders)
- mdpi: 48x48
- hdpi: 72x72
- xhdpi: 96x96
- xxhdpi: 144x144
- xxxhdpi: 192x192
- Play Store: 512x512

## Generating Icons

### Option 1: Online Tool
Use https://www.appicon.co/ or https://icon.kitchen/
1. Upload a 1024x1024 PNG icon
2. Download iOS and Android assets
3. Replace files in respective folders

### Option 2: Using the generate script
```bash
# Requires ImageMagick
npm run generate-icons
```

## Icon Placement

### iOS
Copy generated icons to:
`ios/Locosm/Images.xcassets/AppIcon.appiconset/`

### Android
Copy generated icons to:
`android/app/src/main/res/mipmap-*/`

## Brand Colors
- Primary: #007AFF
- Background: #FFFFFF (light) / #000000 (dark)
- Accent: #34C759 (success green)
