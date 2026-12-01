#!/bin/sh
# caffeinate.sh status|on|off — prints "on" or "off" (the resulting state).
# The pid lives in a file so the state survives Herdr restarts and reloads.
PIDFILE="${XDG_STATE_HOME:-$HOME/.local/state}/herdr-caffeinate.pid"

running() {
  pid=$(cat "$PIDFILE" 2>/dev/null) || return 1
  [ -n "$pid" ] && [ "$(ps -p "$pid" -o comm= 2>/dev/null | sed 's|.*/||')" = "caffeinate" ]
}

case "${1:-status}" in
  on)
    if ! running; then
      mkdir -p "$(dirname "$PIDFILE")"
      # -d display, -i idle, -m disk, -s system sleep (on AC power).
      nohup caffeinate -dims >/dev/null 2>&1 &
      echo $! > "$PIDFILE"
    fi ;;
  off)
    if running; then kill "$pid" 2>/dev/null; fi
    rm -f "$PIDFILE" ;;
esac

if running; then echo on; else echo off; fi
