#!/bin/bash

# PWA Icon Generator Script for SocialBoost
# This script generates all required PWA icons from a source image

echo "=== SocialBoost PWA Icon Generator ==="
echo ""

# Create icons directory if it doesn't exist
mkdir -p /app/frontend/public/icons
mkdir -p /app/frontend/public/screenshots

echo "✓ Directories created"

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    echo "⚠ ImageMagick not found. Installing..."
    apt-get update && apt-get install -y imagemagick
fi

# Create a simple SocialBoost logo using ImageMagick
# Purple background with white "SB" text

SIZES=(72 96 128 144 152 192 384 512)

for size in "${SIZES[@]}"; do
    convert -size ${size}x${size} \
        -gravity center \
        -background "#7C3AED" \
        -fill white \
        -pointsize $((size / 3)) \
        -font "DejaVu-Sans-Bold" \
        label:"SB" \
        /app/frontend/public/icons/icon-${size}x${size}.png
    
    echo "✓ Generated icon-${size}x${size}.png"
done

# Generate shortcut icons
convert -size 96x96 \
    -gravity center \
    -background "#10B981" \
    -fill white \
    -pointsize 32 \
    -font "DejaVu-Sans-Bold" \
    label:"E" \
    /app/frontend/public/icons/shortcut-earn.png

convert -size 96x96 \
    -gravity center \
    -background "#F59E0B" \
    -fill white \
    -pointsize 32 \
    -font "DejaVu-Sans-Bold" \
    label:"P" \
    /app/frontend/public/icons/shortcut-promote.png

convert -size 96x96 \
    -gravity center \
    -background "#3B82F6" \
    -fill white \
    -pointsize 32 \
    -font "DejaVu-Sans-Bold" \
    label:"L" \
    /app/frontend/public/icons/shortcut-leaderboard.png

echo "✓ Generated shortcut icons"

# Create placeholder screenshots
convert -size 540x720 \
    -gravity center \
    -background "#050505" \
    -fill "#7C3AED" \
    -pointsize 48 \
    -font "DejaVu-Sans-Bold" \
    label:"SocialBoost\nMobile" \
    /app/frontend/public/screenshots/screenshot1.png

convert -size 1280x720 \
    -gravity center \
    -background "#050505" \
    -fill "#7C3AED" \
    -pointsize 64 \
    -font "DejaVu-Sans-Bold" \
    label:"SocialBoost\nDesktop" \
    /app/frontend/public/screenshots/screenshot2.png

echo "✓ Generated screenshot placeholders"
echo ""
echo "=== All PWA icons generated successfully! ==="
echo ""
echo "Icons created:"
ls -lh /app/frontend/public/icons/
echo ""
echo "Screenshots created:"
ls -lh /app/frontend/public/screenshots/
