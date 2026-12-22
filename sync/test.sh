#!/bin/sh
# Runs test.sql in a throwaway PostgreSQL that is deleted afterwards. Needs the PostgreSQL server programs; never touches another database.
set -e
cd "$(dirname "$0")"; BIN=${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin | tail -1)}; D=$(mktemp -d); mkdir "$D/sql"; cp ./*.sql "$D/sql"
as() { if [ "$(id -u)" = 0 ]; then su postgres -s /bin/sh -c "$1"; else sh -c "$1"; fi; }
[ "$(id -u)" = 0 ] && chown -R postgres "$D"
trap 'as "$BIN/pg_ctl -D $D/db -m immediate stop >/dev/null 2>&1" || true; rm -rf "$D"' EXIT
as "$BIN/initdb -D $D/db -A trust >/dev/null && $BIN/pg_ctl -D $D/db -o \"-c listen_addresses='' -k $D\" -l $D/log -w start >/dev/null"
as "cd $D/sql && psql -h $D -d postgres -qAt -f test.sql" 2>&1 | grep -E "ok  |FAIL|ERROR"
