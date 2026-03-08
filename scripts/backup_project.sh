#!/bin/bash

# SocialBoost Backup Script
# Creates a complete backup of your project

echo "=== SocialBoost Backup Creator ==="
echo ""

BACKUP_NAME="socialboost-backup-$(date +%Y%m%d-%H%M%S).zip"
BACKUP_DIR="/tmp"

echo "Creating backup: $BACKUP_NAME"
echo ""

# Create backup excluding unnecessary files
cd /app
zip -r "$BACKUP_DIR/$BACKUP_NAME" . \
  -x "*/node_modules/*" \
  -x "*/__pycache__/*" \
  -x "*/.venv/*" \
  -x "*/build/*" \
  -x "*/.git/*" \
  -x "*/dist/*"

echo ""
echo "✅ Backup created successfully!"
echo ""
echo "File location: $BACKUP_DIR/$BACKUP_NAME"
echo "File size:"
ls -lh "$BACKUP_DIR/$BACKUP_NAME"
echo ""
echo "To download, use this command on your local machine:"
echo "scp user@server:$BACKUP_DIR/$BACKUP_NAME ."
echo ""
echo "Or copy to a location you can access."
