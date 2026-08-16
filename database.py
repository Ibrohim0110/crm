# ============================================================
# LinguaQuest — SQLite3 Database Setup & Seeder (Python)
# Handles SQLite database tables, users, languages, topics & stats
# ============================================================

import sqlite3
import json
import os

DB_PATH = os.path.join(os.path.dirname(__file__), 'linguaquest.db')

def get_db_connection():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()

    # Users Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT NOT NULL CHECK(role IN ('student', 'teacher')),
            language TEXT
        )
    ''')

    # Progress Table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS user_progress (
            user_id TEXT PRIMARY KEY,
            xp INTEGER DEFAULT 0,
            level INTEGER DEFAULT 1,
            streak INTEGER DEFAULT 1,
            last_active TEXT,
            daily_completed INTEGER DEFAULT 0,
            daily_date TEXT,
            completed_topics_json TEXT DEFAULT '{}',
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    # Custom Topics Table (created by teachers)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS custom_topics (
            id TEXT PRIMARY KEY,
            language TEXT NOT NULL,
            level TEXT NOT NULL,
            title TEXT NOT NULL,
            description TEXT,
            icon TEXT DEFAULT '📖',
            teacher_id TEXT,
            content_json TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
        )
    ''')

    conn.commit()
    seed_default_data(conn)
    conn.close()

def seed_default_data(conn):
    cursor = conn.cursor()

    # Seed Default Users if empty
    cursor.execute("SELECT COUNT(*) FROM users")
    if cursor.fetchone()[0] == 0:
        default_users = [
            ('demo_student', 'Demo Talaba', 'demo@student.com', 'demo123', 'student', None),
            ('student_jasur', 'Jasur Mirzayev', 'jasur@student.com', 'student123', 'student', None),
            ('student_dilnoza', 'Dilnoza Karimova', 'dilnoza@student.com', 'student123', 'student', None),
            
            # English Teachers
            ('teacher_eng', 'Mr. Johnson (Ingliz tili)', 'teacher.eng@gmail.com', 'teacher123', 'teacher', 'english'),
            ('teacher_eng_old', 'Mr. Johnson (Ingliz tili)', 'eng@teacher.com', 'teach123', 'teacher', 'english'),
            
            # Russian Teachers
            ('teacher_rus', 'Елена Смирнова (Rus tili)', 'teacher.rus@gmail.com', 'teacher123', 'teacher', 'russian'),
            ('teacher_rus_old', 'Иванова А.П. (Rus tili)', 'rus@teacher.com', 'teach123', 'teacher', 'russian'),

            # Korean Teachers
            ('teacher_kor', '김선생님 (Koreys tili)', 'teacher.kor@gmail.com', 'teacher123', 'teacher', 'korean'),
            ('teacher_kor_old', 'Park Teacher (Koreys tili)', 'kor@teacher.com', 'teach123', 'teacher', 'korean'),

            # Uzbek Teachers
            ('teacher_uzb', 'Anvar Karimov (O\'zbek tili)', 'teacher.uzb@gmail.com', 'teacher123', 'teacher', 'uzbek'),
            ('teacher_uzb_old', 'Anvar Ustoz (O\'zbek tili)', 'uzb@teacher.com', 'teach123', 'teacher', 'uzbek')
        ]
        cursor.executemany(
            "INSERT INTO users (id, name, email, password, role, language) VALUES (?, ?, ?, ?, ?, ?)",
            default_users
        )


        # Seed initial user progress
        default_progress = [
            ('demo_student', 1850, 18, 5, '2026-08-16', 2, '2026-08-16', json.dumps({'eng_b_greetings': {'flashcards': True, 'quiz': True}})),
            ('student_jasur', 3450, 35, 12, '2026-08-16', 3, '2026-08-16', json.dumps({})),
            ('student_dilnoza', 2890, 28, 8, '2026-08-16', 1, '2026-08-16', json.dumps({}))
        ]
        cursor.executemany(
            "INSERT INTO user_progress (user_id, xp, level, streak, last_active, daily_completed, daily_date, completed_topics_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            default_progress
        )

    # Seed Default Custom Topics if empty
    cursor.execute("SELECT COUNT(*) FROM custom_topics")
    if cursor.fetchone()[0] == 0:
        sample_topic = {
            'flashcards': [
                {'front': 'Food', 'back': 'Nutritious substance eaten to sustain life.', 'example': 'We ordered fresh food.'},
                {'front': 'Restaurant', 'back': 'A place where meal is served to customers.', 'example': 'Let\'s meet at the restaurant.'}
            ],
            'dialog': {
                'title': 'At the Cafe',
                'lines': [
                  {'speaker': 'A', 'name': 'Waiter', 'text': 'May I take your order?'},
                  {'speaker': 'B', 'name': 'Customer', 'text': 'Yes, please bring me coffee and cake.'}
                ],
                'questions': [
                  {'question': 'What did the customer order?', 'options': ['Coffee and cake', 'Tea and bread', 'Water', 'Soup'], 'correct': 0}
                ]
            },
            'quiz': [
              {'question': 'Where do you eat dinner out?', 'options': ['Restaurant', 'Library', 'Hospital', 'Bank'], 'correct': 0}
            ],
            'speedWords': ['food', 'cafe', 'coffee', 'cake', 'bill', 'table', 'menu', 'waiter']
        }

        cursor.execute(
            "INSERT INTO custom_topics (id, language, level, title, description, icon, teacher_id, content_json) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            ('custom_eng_food', 'english', 'beginner', 'Food & Dining Out', 'Vocabulary for ordering food and cafes.', '🍕', 'teacher_eng', json.dumps(sample_topic))
        )

    conn.commit()

if __name__ == '__main__':
    init_db()
    print("✅ SQLite Database initialized successfully!")
