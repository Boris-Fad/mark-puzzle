#!/bin/bash
# Sync /workspace/mark-v2/app to the linked Railway dir and deploy. Needs RAILWAY_API_TOKEN in env.
set -e
export RAILWAY_API_TOKEN="${RAILWAY_API_TOKEN:-$RAILWAY_TOKEN}"; unset RAILWAY_TOKEN
SRC=/workspace/mark-v2/app; DST=/workspace/mark-puzzle-railway/app
cd $SRC && tar --exclude=node_modules --exclude=dist --exclude=shots --exclude=.git -cf - . | (cd $DST && tar -xf -)
cd $DST && railway up --detach 2>&1 | tail -3
