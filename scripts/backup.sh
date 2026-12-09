#!/bin/sh
# Runs in the "backup" service. One dump now, then one every 24 hours.
set -u

while true; do
  file="/backups/f2an-$(date +%Y%m%d-%H%M%S).sql.gz"
  # Written under a temporary name, so a failed dump never looks like a good backup
  if mysqldump -h db -u root --single-transaction --routines --no-tablespaces \
       --result-file="$file.sql" "$MYSQL_DATABASE" && gzip -c "$file.sql" > "$file"; then
    echo "Backup written: $file"
    find /backups -name 'f2an-*.sql.gz' -mtime "+$BACKUP_KEEP_DAYS" -delete
  else
    echo "BACKUP FAILED" >&2
    rm -f "$file"
  fi
  rm -f "$file.sql"

  mysql -h db -u root "$MYSQL_DATABASE" -e "
    DELETE FROM ActivityEvent WHERE createdAt < NOW() - INTERVAL $LOG_RETENTION_DAYS DAY;
    DELETE FROM EmailLog WHERE createdAt < NOW() - INTERVAL $LOG_RETENTION_DAYS DAY;
    DELETE FROM PasswordResetToken WHERE expiresAt < NOW();"

  sleep 86400
done
