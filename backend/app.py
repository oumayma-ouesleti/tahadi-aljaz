"""
تحدي الإنجاز - Backend Application
Flask REST API with SQLAlchemy and Flask-Login
"""

from flask import Flask, jsonify, request
from flask_sqlalchemy import SQLAlchemy
from flask_login import LoginManager, UserMixin, login_user, logout_user, login_required, current_user
from flask_cors import CORS
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, date, timedelta
import hashlib

app = Flask(__name__)
app.config['SECRET_KEY'] = 'tahadi-secret-key-2024-very-secure'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///tahadi.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SESSION_COOKIE_SAMESITE'] = 'Lax'
app.config['SESSION_COOKIE_SECURE'] = False

db = SQLAlchemy(app)
login_manager = LoginManager(app)
CORS(app, supports_credentials=True, origins=['http://localhost:5173', 'http://127.0.0.1:5173'])

# ─────────────────────────────────────────────
# MODELS
# ─────────────────────────────────────────────

class User(UserMixin, db.Model):
    __tablename__ = 'users'
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(256), nullable=False)
    avatar = db.Column(db.String(10), default='🍓')
    level = db.Column(db.Integer, default=1)
    xp = db.Column(db.Integer, default=0)
    wins = db.Column(db.Integer, default=0)
    streak = db.Column(db.Integer, default=0)
    last_completed_date = db.Column(db.Date, nullable=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def set_password(self, password):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'username': self.username,
            'avatar': self.avatar,
            'level': self.level,
            'xp': self.xp,
            'wins': self.wins,
            'streak': self.streak,
            'created_at': self.created_at.isoformat()
        }

    def xp_progress(self):
        base = (self.level - 1) * 100
        needed = self.level * 100
        current_xp = self.xp - base
        return min(100, int((current_xp / (needed - base)) * 100))


class Task(db.Model):
    """Tasks are persistent — no task_date. They stay until manually deleted."""
    __tablename__ = 'tasks'
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    xp_reward = db.Column(db.Integer, default=10)
    created_by = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'category': self.category,
            'xp_reward': self.xp_reward,
            'created_by': self.created_by,
            'created_at': self.created_at.isoformat(),
        }


class TaskStatus(db.Model):
    __tablename__ = 'task_status'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    task_id = db.Column(db.Integer, db.ForeignKey('tasks.id'), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    completed_at = db.Column(db.DateTime, nullable=True)

    __table_args__ = (db.UniqueConstraint('user_id', 'task_id'),)


class DailyWinner(db.Model):
    __tablename__ = 'daily_winners'
    id = db.Column(db.Integer, primary_key=True)
    win_date = db.Column(db.Date, nullable=False, unique=True)
    winner_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    recorded_at = db.Column(db.DateTime, default=datetime.utcnow)


class Notification(db.Model):
    __tablename__ = 'notifications'
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    message = db.Column(db.String(300), nullable=False)
    read = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'message': self.message,
            'read': self.read,
            'created_at': self.created_at.isoformat()
        }


# ─────────────────────────────────────────────
# LOGIN MANAGER
# ─────────────────────────────────────────────

@login_manager.user_loader
def load_user(user_id):
    return User.query.get(int(user_id))


# ─────────────────────────────────────────────
# HELPERS
# ─────────────────────────────────────────────

CATEGORY_XP = {
    'دراسة': 10, 'مشروع': 20, 'رياضة': 15,
    'عبادات': 5,  'صحة': 12,  'قرآن': 8,
    'تطوير الذات': 18, 'أخرى': 10
}

def add_notification(user_id, message):
    db.session.add(Notification(user_id=user_id, message=message))

def check_level_up(user):
    while user.xp >= user.level * 100:
        user.xp -= user.level * 100
        user.level += 1

def check_and_record_winner(today):
    """Record today's winner if the current user just completed ALL tasks first."""
    if DailyWinner.query.filter_by(win_date=today).first():
        return None  # Already won today

    tasks = Task.query.all()
    if not tasks:
        return None

    task_ids = [t.id for t in tasks]
    done = TaskStatus.query.filter(
        TaskStatus.user_id == current_user.id,
        TaskStatus.task_id.in_(task_ids),
        TaskStatus.completed == True
    ).count()

    if done == len(tasks):
        db.session.add(DailyWinner(win_date=today, winner_id=current_user.id))
        current_user.wins += 1
        add_notification(current_user.id, '🏆 لقد فزت بتحدي اليوم! ألف مبروك!')

        users = User.query.all()
        opponent = next((u for u in users if u.id != current_user.id), None)
        if opponent:
            add_notification(opponent.id, f'🏆 {current_user.username} أنهى جميع المهام أولاً اليوم!')

        yesterday = today - timedelta(days=1)
        if current_user.last_completed_date == yesterday:
            current_user.streak += 1
        else:
            current_user.streak = 1
        current_user.last_completed_date = today

        return current_user.id

    return None


# ─────────────────────────────────────────────
# AUTH ROUTES
# ─────────────────────────────────────────────

@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '')
    avatar = data.get('avatar', '🍓')

    if not username or not password:
        return jsonify({'error': 'اسم المستخدم وكلمة المرور مطلوبان'}), 400

    user_count = User.query.count()
    if user_count >= 2:
        return jsonify({'error': 'اكتمل عدد اللاعبين. لا يمكن التسجيل.'}), 403

    if User.query.filter_by(username=username).first():
        return jsonify({'error': 'اسم المستخدم موجود بالفعل'}), 409

    user = User(username=username, avatar=avatar)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    msg = 'تم إنشاء حسابك! انتظر انضمام صديقك.' if user_count == 0 else 'مرحباً! لقد انضممت للتحدي!'
    return jsonify({'message': msg, 'user': user.to_dict()}), 201


@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.get_json()
    username = data.get('username', '').strip()
    password = data.get('password', '')

    user = User.query.filter_by(username=username).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'اسم المستخدم أو كلمة المرور غير صحيحة'}), 401

    login_user(user, remember=data.get('remember', False))
    return jsonify({'message': 'تم تسجيل الدخول بنجاح', 'user': user.to_dict()}), 200


@app.route('/api/auth/logout', methods=['POST'])
@login_required
def logout():
    logout_user()
    return jsonify({'message': 'تم تسجيل الخروج'}), 200


@app.route('/api/auth/me', methods=['GET'])
def me():
    if not current_user.is_authenticated:
        return jsonify({'error': 'غير مسجل الدخول'}), 401
    return jsonify({'user': current_user.to_dict()}), 200


@app.route('/api/auth/status', methods=['GET'])
def auth_status():
    user_count = User.query.count()
    return jsonify({'user_count': user_count, 'registration_open': user_count < 2}), 200


# ─────────────────────────────────────────────
# TASK ROUTES  (tasks are persistent — no date filter)
# ─────────────────────────────────────────────

@app.route('/api/tasks', methods=['GET'])
@login_required
def get_tasks():
    tasks = Task.query.order_by(Task.created_at.asc()).all()
    users = User.query.all()

    result = []
    for task in tasks:
        task_data = task.to_dict()
        statuses = {}
        for user in users:
            status = TaskStatus.query.filter_by(user_id=user.id, task_id=task.id).first()
            statuses[str(user.id)] = {
                'completed': status.completed if status else False,
                'completed_at': status.completed_at.isoformat() if (status and status.completed_at) else None
            }
        task_data['statuses'] = statuses
        result.append(task_data)

    return jsonify({'tasks': result}), 200


@app.route('/api/tasks', methods=['POST'])
@login_required
def create_task():
    data = request.get_json()
    title = data.get('title', '').strip()
    category = data.get('category', 'أخرى')

    if not title:
        return jsonify({'error': 'عنوان المهمة مطلوب'}), 400

    xp_reward = CATEGORY_XP.get(category, 10)
    task = Task(title=title, category=category, xp_reward=xp_reward, created_by=current_user.id)
    db.session.add(task)
    db.session.flush()

    # Create TaskStatus for every existing user
    users = User.query.all()
    for user in users:
        db.session.add(TaskStatus(user_id=user.id, task_id=task.id))

    opponent = next((u for u in users if u.id != current_user.id), None)
    if opponent:
        add_notification(opponent.id, f'🎯 {current_user.username} أضاف مهمة جديدة: {title}')

    db.session.commit()
    return jsonify({'task': task.to_dict(), 'message': 'تمت إضافة المهمة'}), 201


@app.route('/api/tasks/<int:task_id>/complete', methods=['POST'])
@login_required
def complete_task(task_id):
    task = Task.query.get_or_404(task_id)
    status = TaskStatus.query.filter_by(user_id=current_user.id, task_id=task_id).first()
    if not status:
        return jsonify({'error': 'المهمة غير موجودة'}), 404

    today = date.today()
    was_completed = status.completed
    status.completed = not status.completed

    winner_id = None
    if status.completed and not was_completed:
        status.completed_at = datetime.utcnow()
        current_user.xp += task.xp_reward
        check_level_up(current_user)

        users = User.query.all()
        opponent = next((u for u in users if u.id != current_user.id), None)
        if opponent:
            add_notification(opponent.id, f'🎉 {current_user.username} أكمل مهمة: {task.title}')

        winner_id = check_and_record_winner(today)

    elif not status.completed and was_completed:
        status.completed_at = None
        current_user.xp = max(0, current_user.xp - task.xp_reward)

    db.session.commit()
    return jsonify({
        'completed': status.completed,
        'xp': current_user.xp,
        'level': current_user.level,
        'winner_id': winner_id,
        'message': 'تم تحديث المهمة'
    }), 200


@app.route('/api/tasks/<int:task_id>', methods=['DELETE'])
@login_required
def delete_task(task_id):
    task = Task.query.get_or_404(task_id)
    if task.created_by != current_user.id:
        return jsonify({'error': 'لا يمكنك حذف مهام الآخرين'}), 403

    TaskStatus.query.filter_by(task_id=task_id).delete()
    db.session.delete(task)
    db.session.commit()
    return jsonify({'message': 'تم حذف المهمة'}), 200


# ─────────────────────────────────────────────
# DASHBOARD
# ─────────────────────────────────────────────

@app.route('/api/dashboard', methods=['GET'])
@login_required
def dashboard():
    today = date.today()
    users = User.query.all()
    tasks = Task.query.all()
    task_ids = [t.id for t in tasks]

    players = []
    for user in users:
        completed_count = TaskStatus.query.filter(
            TaskStatus.user_id == user.id,
            TaskStatus.task_id.in_(task_ids),
            TaskStatus.completed == True
        ).count() if task_ids else 0

        players.append({
            'user': user.to_dict(),
            'completed_tasks': completed_count,
            'total_tasks': len(tasks),
            'progress': int((completed_count / len(tasks)) * 100) if tasks else 0,
            'xp_progress': user.xp_progress()
        })

    daily_winner = DailyWinner.query.filter_by(win_date=today).first()

    quotes = [
        'وقل اعملوا فسيرى الله عملكم',
        'النجاح يبدأ بخطوة واحدة',
        'كل إنجاز صغير يقربك من هدفك',
        'من جدَّ وجد، ومن زرع حصد',
        'الوقت كالسيف إن لم تقطعه قطعك',
        'اجعل من نفسك أفضل شخص تعرفه',
        'لا تؤجل عمل اليوم إلى الغد',
        'العلم نور والجهل ظلام'
    ]
    day_hash = int(hashlib.md5(today.isoformat().encode()).hexdigest(), 16)
    quote = quotes[day_hash % len(quotes)]

    return jsonify({
        'players': players,
        'daily_winner_id': daily_winner.winner_id if daily_winner else None,
        'today': today.isoformat(),
        'quote': quote
    }), 200


@app.route('/api/leaderboard', methods=['GET'])
@login_required
def leaderboard():
    users = User.query.order_by(User.wins.desc(), User.xp.desc()).all()
    return jsonify({'leaderboard': [u.to_dict() for u in users]}), 200


# ─────────────────────────────────────────────
# STATISTICS
# ─────────────────────────────────────────────

@app.route('/api/stats', methods=['GET'])
@login_required
def get_stats():
    user_id = current_user.id

    completed_by_category = db.session.query(
        Task.category, db.func.count(TaskStatus.id)
    ).join(TaskStatus, Task.id == TaskStatus.task_id).filter(
        TaskStatus.user_id == user_id,
        TaskStatus.completed == True
    ).group_by(Task.category).all()

    total_completed = TaskStatus.query.filter_by(user_id=user_id, completed=True).count()
    total_tasks = TaskStatus.query.filter_by(user_id=user_id).count()

    # Daily completion history (last 30 days) based on completed_at timestamps
    today = date.today()
    daily_completions = []
    for i in range(29, -1, -1):
        day = today - timedelta(days=i)
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())
        done = TaskStatus.query.filter(
            TaskStatus.user_id == user_id,
            TaskStatus.completed == True,
            TaskStatus.completed_at >= day_start,
            TaskStatus.completed_at <= day_end
        ).count()
        daily_completions.append({'date': day.isoformat(), 'completed': done, 'total': total_tasks, 'rate': int((done / total_tasks) * 100) if total_tasks else 0})

    return jsonify({
        'by_category': [{'category': c, 'count': n} for c, n in completed_by_category],
        'daily': daily_completions,
        'total_completed': total_completed,
        'total_tasks': total_tasks,
        'completion_rate': int((total_completed / total_tasks) * 100) if total_tasks else 0,
        'wins': current_user.wins,
        'streak': current_user.streak,
        'level': current_user.level,
        'xp': current_user.xp
    }), 200


@app.route('/api/calendar', methods=['GET'])
@login_required
def calendar_data():
    user_id = current_user.id
    today = date.today()
    total_tasks = Task.query.count()
    result = {}

    if total_tasks == 0:
        return jsonify({'calendar': result}), 200

    for i in range(89, -1, -1):
        day = today - timedelta(days=i)
        day_start = datetime.combine(day, datetime.min.time())
        day_end = datetime.combine(day, datetime.max.time())

        done = TaskStatus.query.filter(
            TaskStatus.user_id == user_id,
            TaskStatus.completed == True,
            TaskStatus.completed_at >= day_start,
            TaskStatus.completed_at <= day_end
        ).count()

        if done == 0:
            continue

        if done >= total_tasks:
            status = 'completed'
        else:
            status = 'partial'

        result[day.isoformat()] = {'status': status, 'completed': done, 'total': total_tasks}

    return jsonify({'calendar': result}), 200


# ─────────────────────────────────────────────
# ACHIEVEMENTS
# ─────────────────────────────────────────────

ACHIEVEMENTS_DEF = [
    {'id': 'first_win',  'title': 'أول انتصار',        'icon': '🥇', 'desc': 'فز بأول تحدٍ يومي',              'condition': lambda u, s: u.wins >= 1},
    {'id': 'streak_7',   'title': '7 أيام متتالية',     'icon': '🔥', 'desc': 'أكمل المهام 7 أيام متتالية',    'condition': lambda u, s: u.streak >= 7},
    {'id': 'wins_25',    'title': 'بطل المنافسات',      'icon': '🏆', 'desc': 'فز 25 مرة',                      'condition': lambda u, s: u.wins >= 25},
    {'id': 'level_10',   'title': 'مستوى 10',           'icon': '⭐', 'desc': 'ابلغ المستوى العاشر',            'condition': lambda u, s: u.level >= 10},
    {'id': 'level_20',   'title': 'مستوى 20',           'icon': '💫', 'desc': 'ابلغ المستوى العشرين',           'condition': lambda u, s: u.level >= 20},
    {'id': 'tasks_100',  'title': '100 مهمة',           'icon': '💯', 'desc': 'أكمل 100 مهمة',                  'condition': lambda u, s: s.get('total_completed', 0) >= 100},
    {'id': 'study_10',   'title': 'طالب مجتهد',        'icon': '📚', 'desc': 'أكمل 10 مهام دراسة',            'condition': lambda u, s: s.get('study', 0) >= 10},
    {'id': 'sport_20',   'title': 'رياضي نشط',         'icon': '💪', 'desc': 'أكمل 20 مهمة رياضة',            'condition': lambda u, s: s.get('sport', 0) >= 20},
    {'id': 'prayer_30',  'title': 'مداوم على العبادة', 'icon': '🕌', 'desc': 'أكمل 30 مهمة عبادات',           'condition': lambda u, s: s.get('worship', 0) >= 30},
    {'id': 'streak_30',  'title': 'شهر كامل',          'icon': '🌙', 'desc': 'أكمل المهام 30 يوماً متتالية',  'condition': lambda u, s: u.streak >= 30},
]


@app.route('/api/achievements', methods=['GET'])
@login_required
def get_achievements():
    user = current_user
    total_completed = TaskStatus.query.filter_by(user_id=user.id, completed=True).count()
    by_cat = db.session.query(Task.category, db.func.count()).join(
        TaskStatus, Task.id == TaskStatus.task_id
    ).filter(TaskStatus.user_id == user.id, TaskStatus.completed == True).group_by(Task.category).all()
    cat_dict = {c: n for c, n in by_cat}
    stats = {'total_completed': total_completed, 'study': cat_dict.get('دراسة', 0), 'sport': cat_dict.get('رياضة', 0), 'worship': cat_dict.get('عبادات', 0)}

    return jsonify({'achievements': [
        {'id': a['id'], 'title': a['title'], 'icon': a['icon'], 'desc': a['desc'], 'unlocked': a['condition'](user, stats)}
        for a in ACHIEVEMENTS_DEF
    ]}), 200


# ─────────────────────────────────────────────
# NOTIFICATIONS
# ─────────────────────────────────────────────

@app.route('/api/notifications', methods=['GET'])
@login_required
def get_notifications():
    notifs = Notification.query.filter_by(user_id=current_user.id).order_by(Notification.created_at.desc()).limit(20).all()
    return jsonify({'notifications': [n.to_dict() for n in notifs]}), 200


@app.route('/api/notifications/read', methods=['POST'])
@login_required
def mark_notifications_read():
    Notification.query.filter_by(user_id=current_user.id, read=False).update({'read': True})
    db.session.commit()
    return jsonify({'message': 'تم تحديد الإشعارات كمقروءة'}), 200


# ─────────────────────────────────────────────
# PROFILE
# ─────────────────────────────────────────────

@app.route('/api/profile', methods=['PUT'])
@login_required
def update_profile():
    data = request.get_json()
    if 'avatar' in data:
        current_user.avatar = data['avatar']
    db.session.commit()
    return jsonify({'user': current_user.to_dict()}), 200


# ─────────────────────────────────────────────
# INIT
# ─────────────────────────────────────────────

with app.app_context():
    db.create_all()

if __name__ == '__main__':
    import os
    app.run(host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))
