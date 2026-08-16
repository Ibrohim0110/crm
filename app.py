# ============================================================
# LinguaQuest — Python Application Server (app.py)
# Built using Python Standard Library + SQLite3 (No pip dependencies required!)
# Supports REST API and Static File Serving
# ============================================================

import http.server
import socketserver
import json
import urllib.parse
import os
import sqlite3
import database

PORT = 8000
HOST = '0.0.0.0'

# Ensure database is initialized
database.init_db()

class LinguaQuestHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # Allow CORS and JSON headers
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        super().end_headers()

    def do_OPTIONS(self):
        self.send_response(200)
        self.end_headers()

    def do_GET(self):
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path

        # REST API Routes
        if path == '/api/users':
            self.get_users()
        elif path == '/api/languages':
            self.get_languages()
        elif path == '/api/leaderboard':
            self.get_leaderboard()
        elif path.startswith('/api/progress/'):
            user_id = path.split('/api/progress/')[1]
            self.get_user_progress(user_id)
        elif path.startswith('/api/custom-topics/'):
            lang_id = path.split('/api/custom-topics/')[1]
            self.get_custom_topics(lang_id)
        elif path == '/' or path == '/index.html':
            self.serve_file('index.html', 'text/html')
        elif path.endswith('.js'):
            self.serve_file(path.lstrip('/'), 'application/javascript')
        elif path.endswith('.css'):
            self.serve_file(path.lstrip('/'), 'text/css')
        else:
            super().do_GET()

    def do_POST(self):
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path
        content_length = int(self.headers.get('Content-Length', 0))
        body_bytes = self.rfile.read(content_length)
        body = json.loads(body_bytes.decode('utf-8')) if body_bytes else {}

        if path == '/api/auth/login':
            self.handle_login(body)
        elif path == '/api/auth/register':
            self.handle_register(body)
        elif path == '/api/progress/update':
            self.handle_update_progress(body)
        elif path == '/api/teacher/add-topic':
            self.handle_add_topic(body)
        else:
            self.send_json({'error': 'Not Found'}, 404)

    def do_DELETE(self):
        parsed_path = urllib.parse.urlparse(self.path)
        path = parsed_path.path

        if path.startswith('/api/teacher/delete-topic/'):
            topic_id = path.split('/api/teacher/delete-topic/')[1]
            self.handle_delete_topic(topic_id)
        else:
            self.send_json({'error': 'Not Found'}, 404)

    # ── API Handlers ──
    def send_json(self, data, status=200):
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.end_headers()
        self.wfile.write(json.dumps(data, ensure_ascii=False).encode('utf-8'))

    def serve_file(self, relative_path, content_type):
        filepath = os.path.join(os.path.dirname(__file__), relative_path)
        if os.path.exists(filepath):
            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.end_headers()
            with open(filepath, 'rb') as f:
                self.wfile.write(f.read())
        else:
            self.send_json({'error': 'File not found'}, 404)

    def get_users(self):
        conn = database.get_db_connection()
        users = conn.execute("SELECT id, name, email, role, language FROM users").fetchall()
        conn.close()
        self.send_json([dict(u) for u in users])

    def handle_login(self, body):
        email = body.get('email')
        password = body.get('password')

        conn = database.get_db_connection()
        user = conn.execute("SELECT * FROM users WHERE email = ? AND password = ?", (email, password)).fetchone()
        conn.close()

        if user:
            u_dict = dict(user)
            del u_dict['password']
            self.send_json({'success': True, 'user': u_dict})
        else:
            self.send_json({'success': False, 'message': 'Email yoki parol xato!'}, 401)

    def handle_register(self, body):
        name = body.get('name')
        email = body.get('email')
        password = body.get('password')
        role = body.get('role', 'student')
        language = body.get('language')

        conn = database.get_db_connection()
        existing = conn.execute("SELECT id FROM users WHERE email = ?", (email,)).fetchone()

        if existing:
            conn.close()
            self.send_json({'success': False, 'message': 'Bu email allaqachon ro\'yxatdan o\'tgan!'}, 400)
            return

        user_id = f"user_{int(os.urandom(4).hex(), 16)}"
        conn.execute("INSERT INTO users (id, name, email, password, role, language) VALUES (?, ?, ?, ?, ?, ?)",
                     (user_id, name, email, password, role, language))
        
        # Init progress for student
        conn.execute("INSERT INTO user_progress (user_id, xp, level, streak) VALUES (?, 0, 1, 1)", (user_id,))
        conn.commit()

        user = conn.execute("SELECT id, name, email, role, language FROM users WHERE id = ?", (user_id,)).fetchone()
        conn.close()

        self.send_json({'success': True, 'user': dict(user)})

    def get_user_progress(self, user_id):
        conn = database.get_db_connection()
        row = conn.execute("SELECT * FROM user_progress WHERE user_id = ?", (user_id,)).fetchone()
        conn.close()

        if row:
            p = dict(row)
            p['completed_topics'] = json.loads(p.get('completed_topics_json') or '{}')
            self.send_json(p)
        else:
            self.send_json({'xp': 0, 'level': 1, 'streak': 1, 'completed_topics': {}})

    def handle_update_progress(self, body):
        user_id = body.get('user_id')
        xp = body.get('xp', 0)
        level = body.get('level', 1)
        streak = body.get('streak', 1)
        completed_topics = body.get('completed_topics', {})

        conn = database.get_db_connection()
        conn.execute('''
            INSERT INTO user_progress (user_id, xp, level, streak, completed_topics_json)
            VALUES (?, ?, ?, ?, ?)
            ON CONFLICT(user_id) DO UPDATE SET
                xp = excluded.xp,
                level = excluded.level,
                streak = excluded.streak,
                completed_topics_json = excluded.completed_topics_json
        ''', (user_id, xp, level, streak, json.dumps(completed_topics)))

        conn.commit()
        conn.close()
        self.send_json({'success': True})

    def get_custom_topics(self, lang_id):
        conn = database.get_db_connection()
        rows = conn.execute("SELECT * FROM custom_topics WHERE language = ?", (lang_id,)).fetchall()
        conn.close()

        topics = []
        for r in rows:
            t = dict(r)
            t['content'] = json.loads(t['content_json'])
            # Expand content structure
            content = t['content']
            t['flashcards'] = content.get('flashcards', [])
            t['dialog'] = content.get('dialog', {})
            t['quiz'] = content.get('quiz', [])
            t['speedWords'] = content.get('speedWords', [])
            del t['content_json']
            topics.append(t)

        self.send_json(topics)

    def handle_add_topic(self, body):
        teacher_id = body.get('teacher_id')
        language = body.get('language')
        level = body.get('level')
        title = body.get('title')
        description = body.get('description', '')
        icon = body.get('icon', '📖')
        content = body.get('content', {})

        # Verify teacher role and language permission in Python!
        conn = database.get_db_connection()
        teacher = conn.execute("SELECT role, language FROM users WHERE id = ?", (teacher_id,)).fetchone()

        if not teacher or teacher['role'] != 'teacher' or teacher['language'] != language:
            conn.close()
            self.send_json({'success': False, 'message': 'Faqat biriktirilgan til ustozigina dars qo\'sha oladi!'}, 403)
            return

        topic_id = f"custom_{int(os.urandom(4).hex(), 16)}"
        conn.execute('''
            INSERT INTO custom_topics (id, language, level, title, description, icon, teacher_id, content_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', (topic_id, language, level, title, description, icon, teacher_id, json.dumps(content)))

        conn.commit()
        conn.close()
        self.send_json({'success': True, 'topic_id': topic_id})

    def handle_delete_topic(self, topic_id):
        conn = database.get_db_connection()
        conn.execute("DELETE FROM custom_topics WHERE id = ?", (topic_id,))
        conn.commit()
        conn.close()
        self.send_json({'success': True})

    def get_leaderboard(self):
        conn = database.get_db_connection()
        rows = conn.execute('''
            SELECT u.name, p.xp, p.level 
            FROM user_progress p 
            JOIN users u ON p.user_id = u.id 
            ORDER BY p.xp DESC LIMIT 10
        ''').fetchall()
        conn.close()

        lb = [dict(r) for r in rows]
        self.send_json(lb)

def run_server():
    os.chdir(os.path.dirname(__file__))
    with socketserver.TCPServer((HOST, PORT), LinguaQuestHandler) as httpd:
        print(f"🚀 Python LinguaQuest Backend Server is running at http://localhost:{PORT}")
        print(f"📂 Connected to SQLite Database at: {database.DB_PATH}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n🛑 Server stopped.")

if __name__ == '__main__':
    run_server()
