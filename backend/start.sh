#!/bin/bash
echo "🏆 تحدي الإنجاز - Backend"
echo "=========================="
cd "$(dirname "$0")"
pip install -r requirements.txt -q
echo "✅ Dependencies installed"
echo "🚀 Starting Flask server on http://localhost:5000"
python app.py
