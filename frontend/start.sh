#!/bin/bash
echo "🏆 تحدي الإنجاز - Frontend"
echo "==========================="
cd "$(dirname "$0")"
npm install
echo "🚀 Starting Vite on http://localhost:5173"
npm run dev
