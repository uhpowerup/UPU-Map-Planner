#!/bin/sh
cd "$(dirname "$0")" || exit 1
exec python3 UPU_Map_Planner.py
