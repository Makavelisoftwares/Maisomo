#!/bin/sh
# Replaces the current database with a backup. Usage (from the project folder):
#   docker compose exec backup sh /scripts/restore.sh /backups/f2an-YYYYMMDD-HHMMSS.sql.gz
set -eu

[ -f "${1:-}" ] || { echo "Give the path of a backup file in /backups" >&2; exit 1; }
gzip -dc "$1" | mysql -h db -u root "$MYSQL_DATABASE"
echo "Restored $1"
