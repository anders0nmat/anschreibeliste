#!/bin/bash

# Exit on error, exit on uninitialized variable
set -eu

# Systemd service name
SERVICE=anschreibeliste

# Service directory
LOCALDIR=$(pwd)
PROJDIR=/opt/anschreibeliste

# Database creds
DATABASE=anschreibeliste-prod
USER=$DATABASE
HOST=cobalt.csn.network
PORT=5432

cd "$PROJDIR"

if [[ $EUID > 0 ]] then
    echo "$(basename $0) must be run as root"
    exit
fi

echo "Stopping service $SERVICE"
systemctl stop $SERVICE
echo "  Stopped"

# Create snapshot folder
snapshot="$LOCALDIR/update-$(date --iso-8601)"
echo "Creating snapshot folder $snapshot"
mkdir $snapshot

# Save git hash
hash_file=$snapshot/commit-hash.txt
echo "Saving current git hash of $PROJDIR to $hash_file"
git rev-parse HEAD > $hash_file
echo "  $(basename "$hash_file") : $(cat $hash_file)"

# Save database dump
dump_file=$snapshot/database-dump.sql
echo "Saving database dump to $dump_file"
pg_dump -h "$HOST" -p "$PORT" -d "$DATABASE" -U "$USER" > $dump_file
echo "  $(basename "$dump_file") : $(wc -l "$dump_file") lines"

# Update server
echo "Pulling latest version"
git pull
echo "  Done"

# Apply all the django stuff
echo "Activating venv"
source .venv/bin/activate

# packages
echo "Installing python requirements"
pip install -r requirements.txt

# migrations
echo "Migrating database"
python manage.py migrate

# static files
echo "Collecting static files"
python manage.py collectstatic --no-input

deactivate

echo "Starting service $SERVICE"
systemctl start $SERVICE
echo "  Done"

