# ============================================================
# LinguaQuest — Python Server Launcher (run.py)
# Launches database initialization and starts Python server on http://localhost:8000
# ============================================================

import sys
import os

print("=" * 60)
print("🌍 LinguaQuest — Python Application Server Setup")
print("=" * 60)

try:
    import database
    database.init_db()
    print("✅ SQLite Database (linguaquest.db) successfully connected and verified.")
except Exception as e:
    print(f"❌ Database error: {e}")

try:
    import app
    print("🚀 Starting LinguaQuest Python Web Server...")
    app.run_server()
except Exception as e:
    print(f"❌ Server error: {e}")
