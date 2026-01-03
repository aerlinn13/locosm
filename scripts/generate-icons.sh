#!/bin/bash

# App Icon Generator for Locosm
# Requires: ImageMagick (brew install imagemagick)

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
SOURCE_ICON="$PROJECT_DIR/assets/icons/icon-1024.png"

# Check if source icon exists
if [ ! -f "$SOURCE_ICON" ]; then
    echo "Error: Source icon not found at $SOURCE_ICON"
    echo "Please create a 1024x1024 PNG icon first."
    echo ""
    echo "You can convert the SVG to PNG using:"
    echo "  brew install librsvg"
    echo "  rsvg-convert -w 1024 -h 1024 assets/icons/icon-source.svg > assets/icons/icon-1024.png"
    exit 1
fi

# Check for ImageMagick
if ! command -v convert &> /dev/null; then
    echo "Error: ImageMagick is required but not installed."
    echo "Install with: brew install imagemagick"
    exit 1
fi

echo "Generating iOS icons..."

IOS_ICON_DIR="$PROJECT_DIR/ios/Locosm/Images.xcassets/AppIcon.appiconset"
mkdir -p "$IOS_ICON_DIR"

# iOS icon sizes
declare -a IOS_SIZES=(
    "20:1"
    "20:2"
    "20:3"
    "29:1"
    "29:2"
    "29:3"
    "40:1"
    "40:2"
    "40:3"
    "60:2"
    "60:3"
    "76:1"
    "76:2"
    "83.5:2"
    "1024:1"
)

for SIZE_SCALE in "${IOS_SIZES[@]}"; do
    SIZE="${SIZE_SCALE%%:*}"
    SCALE="${SIZE_SCALE##*:}"

    # Calculate actual pixel size
    PIXELS=$(echo "$SIZE * $SCALE" | bc)
    PIXELS=${PIXELS%.*}  # Remove decimal if any

    FILENAME="Icon-${SIZE}@${SCALE}x.png"
    if [ "$SCALE" = "1" ]; then
        FILENAME="Icon-${SIZE}.png"
    fi

    echo "  Creating $FILENAME (${PIXELS}x${PIXELS})"
    convert "$SOURCE_ICON" -resize "${PIXELS}x${PIXELS}" "$IOS_ICON_DIR/$FILENAME"
done

# Create Contents.json for iOS
cat > "$IOS_ICON_DIR/Contents.json" << 'EOF'
{
  "images": [
    {"size": "20x20", "idiom": "iphone", "filename": "Icon-20@2x.png", "scale": "2x"},
    {"size": "20x20", "idiom": "iphone", "filename": "Icon-20@3x.png", "scale": "3x"},
    {"size": "29x29", "idiom": "iphone", "filename": "Icon-29@2x.png", "scale": "2x"},
    {"size": "29x29", "idiom": "iphone", "filename": "Icon-29@3x.png", "scale": "3x"},
    {"size": "40x40", "idiom": "iphone", "filename": "Icon-40@2x.png", "scale": "2x"},
    {"size": "40x40", "idiom": "iphone", "filename": "Icon-40@3x.png", "scale": "3x"},
    {"size": "60x60", "idiom": "iphone", "filename": "Icon-60@2x.png", "scale": "2x"},
    {"size": "60x60", "idiom": "iphone", "filename": "Icon-60@3x.png", "scale": "3x"},
    {"size": "20x20", "idiom": "ipad", "filename": "Icon-20.png", "scale": "1x"},
    {"size": "20x20", "idiom": "ipad", "filename": "Icon-20@2x.png", "scale": "2x"},
    {"size": "29x29", "idiom": "ipad", "filename": "Icon-29.png", "scale": "1x"},
    {"size": "29x29", "idiom": "ipad", "filename": "Icon-29@2x.png", "scale": "2x"},
    {"size": "40x40", "idiom": "ipad", "filename": "Icon-40.png", "scale": "1x"},
    {"size": "40x40", "idiom": "ipad", "filename": "Icon-40@2x.png", "scale": "2x"},
    {"size": "76x76", "idiom": "ipad", "filename": "Icon-76.png", "scale": "1x"},
    {"size": "76x76", "idiom": "ipad", "filename": "Icon-76@2x.png", "scale": "2x"},
    {"size": "83.5x83.5", "idiom": "ipad", "filename": "Icon-83.5@2x.png", "scale": "2x"},
    {"size": "1024x1024", "idiom": "ios-marketing", "filename": "Icon-1024.png", "scale": "1x"}
  ],
  "info": {"version": 1, "author": "xcode"}
}
EOF

echo "Generating Android icons..."

# Android icon sizes
declare -A ANDROID_SIZES=(
    ["mdpi"]=48
    ["hdpi"]=72
    ["xhdpi"]=96
    ["xxhdpi"]=144
    ["xxxhdpi"]=192
)

for DENSITY in "${!ANDROID_SIZES[@]}"; do
    SIZE=${ANDROID_SIZES[$DENSITY]}
    DIR="$PROJECT_DIR/android/app/src/main/res/mipmap-$DENSITY"
    mkdir -p "$DIR"

    echo "  Creating mipmap-$DENSITY (${SIZE}x${SIZE})"
    convert "$SOURCE_ICON" -resize "${SIZE}x${SIZE}" "$DIR/ic_launcher.png"

    # Create round icon (with circular mask)
    convert "$SOURCE_ICON" -resize "${SIZE}x${SIZE}" \
        \( +clone -threshold -1 -negate -fill white -draw "circle $((SIZE/2)),$((SIZE/2)) $((SIZE/2)),0" \) \
        -alpha off -compose copy_opacity -composite \
        "$DIR/ic_launcher_round.png"
done

# Play Store icon (512x512)
mkdir -p "$PROJECT_DIR/assets/store"
convert "$SOURCE_ICON" -resize "512x512" "$PROJECT_DIR/assets/store/play-store-icon.png"

echo ""
echo "✅ Icons generated successfully!"
echo ""
echo "iOS icons: $IOS_ICON_DIR"
echo "Android icons: android/app/src/main/res/mipmap-*/"
echo "Play Store: assets/store/play-store-icon.png"
