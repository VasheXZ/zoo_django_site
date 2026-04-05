import json
import random
import re
from datetime import date, datetime
from decimal import Decimal

from django.conf import settings
from django.db import transaction

from .models import (
    Animal,
    Excursion,
    ExcursionCatalog,
    PromoCode,
    PurchaseHistory,
    Review,
    Ticket,
    TicketType,
    User,
    UserPreference,
)

PAGE_TITLES = {
    'home': 'Главная - Зоопарк',
    'auth': 'Вход и регистрация - Зоопарк',
    'animals': 'Животные - Зоопарк',
    'tickets': 'Билеты - Зоопарк',
    'excursions': 'Экскурсии - Зоопарк',
    'excursion': 'Подробнее об экскурсии - Зоопарк',
    'feedback': 'Обратная связь - Зоопарк',
    'contacts': 'Контакты - Зоопарк',
    'profile': 'Личный кабинет - Зоопарк',
    'game': 'Мини-игра - Зоопарк',
}

PAGE_HEADERS = {
    'home': 'Добро пожаловать в наш Зоопарк!',
    'auth': 'Вход и регистрация',
    'animals': 'Наши животные',
    'tickets': 'Билеты',
    'excursions': 'Экскурсии',
    'excursion': 'Подробнее об экскурсии',
    'feedback': 'Обратная связь',
    'contacts': 'Наши контакты',
    'profile': 'Личный кабинет',
    'game': 'Мини-игра: Кликер животных',
}

BAD_WORDS = [
    'хуйня', 'хуй', 'хуи', 'хуё', 'хуе', 'пизда', 'пиздец', 'пизд',
    'блядь', 'бля', 'блять', 'ебать', 'ёбать', 'ебучий', 'ёбучий',
    'залупа', 'мудак', 'мудачь', 'гандон', 'гондон', 'пидор',
    'пидорас', 'сучка', 'сука', 'нахер', 'нафиг', 'долбоёб', 'долбоеб',
]

EMOJIS = ['😊', '🌟', '✨', '🎉', '💫', '⭐', '🌈', '🦊', '🐼', '🐨',
          '🌸', '🌺', '🌻', '🌼', '🍀', '🦋', '🐝', '🐞', '🦄', '🐣']


def static_image_url(path):
    if not path:
        return settings.STATIC_URL + 'img/logo.png'
    return settings.STATIC_URL + str(path).lstrip('/')


def sanitize_user_for_session(user):
    return {
        'id': int(user.id),
        'name': user.name,
        'email': user.email,
        'phone': user.phone or '',
        'balance': float(user.balance),
        'token': f'user_{user.id}',
    }


def get_current_user(request, refresh=True):
    session_user = request.session.get('user')
    if not session_user:
        return None
    if not refresh:
        return session_user
    try:
        user = User.objects.get(pk=session_user['id'])
    except User.DoesNotExist:
        request.session.pop('user', None)
        return None
    request.session['user'] = sanitize_user_for_session(user)
    return request.session['user']


def is_logged(request):
    return bool(get_current_user(request, refresh=False))


def login_user(request, email, password):
    if not email or not password:
        return {'error': 'Email и пароль обязательны'}
    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return {'error': 'Неверный email или пароль'}
    if user.password != password:
        return {'error': 'Неверный email или пароль'}
    request.session['user'] = sanitize_user_for_session(user)
    return {'success': True, 'user': request.session['user']}


def register_user(request, data):
    name = (data.get('name') or '').strip()
    email = (data.get('email') or '').strip()
    phone = (data.get('phone') or '').strip()
    password = data.get('password') or ''
    confirm_password = data.get('confirmPassword') or ''

    if not name or not email or not password:
        return {'error': 'Заполните все поля'}
    if password != confirm_password:
        return {'error': 'Пароли не совпадают'}
    if len(password) < 6:
        return {'error': 'Пароль должен быть минимум 6 символов'}
    if User.objects.filter(email=email).exists():
        return {'error': 'Пользователь с таким email уже существует'}

    user = User(name=name, email=email, phone=phone, password=password, balance=Decimal('0.00'), created_at=datetime.now())
    user.save(force_insert=True)
    request.session['user'] = sanitize_user_for_session(user)
    return {'success': True, 'user': request.session['user']}


def get_animals():
    result = []
    for animal in Animal.objects.all().order_by('id'):
        result.append({
            'id': animal.id,
            'name': animal.name,
            'image': static_image_url(animal.image),
            'category': animal.category,
        })
    return result


def get_default_animals_order():
    return [animal['id'] for animal in get_animals()]


def get_animals_order(user_id):
    default_order = get_default_animals_order()
    try:
        pref = UserPreference.objects.get(user_id=user_id)
    except UserPreference.DoesNotExist:
        return default_order

    saved_order = pref.animal_order or []
    if isinstance(saved_order, str):
        try:
            saved_order = json.loads(saved_order)
        except Exception:
            saved_order = []

    if isinstance(saved_order, list):
        normalized = []
        for item in saved_order:
            try:
                item_id = int(item)
            except Exception:
                continue
            if item_id in default_order and item_id not in normalized:
                normalized.append(item_id)
        missing = [item for item in default_order if item not in normalized]
        return normalized + missing
    return default_order


def save_animals_order(user_id, order):
    default_order = get_default_animals_order()
    normalized = []
    for item in list(order or []):
        try:
            item_id = int(item)
        except Exception:
            continue
        if item_id in default_order and item_id not in normalized:
            normalized.append(item_id)
    missing = [item for item in default_order if item not in normalized]
    final_order = normalized + missing
    UserPreference.objects.update_or_create(user_id=user_id, defaults={'animal_order': final_order})
    return {'success': True, 'order': final_order}


def get_ticket_catalog():
    result = {}
    for row in TicketType.objects.all().order_by('code'):
        result[row.code] = {
            'code': row.code,
            'name': row.name,
            'price': int(row.price),
            'description': row.description,
        }
    return result


def get_tickets(user_id):
    return Ticket.objects.filter(user_id=user_id).order_by('-purchase_date')


def add_purchase(user_id, type_text, amount):
    purchase = PurchaseHistory(user_id=user_id, type=type_text, amount=Decimal(str(amount)), status='completed', purchase_date=datetime.now())
    purchase.save(force_insert=True)
    return True


@transaction.atomic
def top_up_balance(request, user_id, amount):
    amount = Decimal(str(amount))
    if amount < 100:
        return {'error': 'Минимальная сумма пополнения: 100 руб.'}
    user = User.objects.select_for_update().get(pk=user_id)
    user.balance = Decimal(user.balance) + amount
    user.save(update_fields=['balance'])
    add_purchase(user_id, 'Пополнение баланса', amount)
    request.session['user'] = sanitize_user_for_session(user)
    return {'success': True, 'balance': float(user.balance)}


@transaction.atomic
def buy_tickets(request, user_id, data):
    user = User.objects.select_for_update().get(pk=user_id)
    total = Decimal(str(int(data.get('total') or 0)))
    use_bonuses = Decimal(str(int(data.get('useBonuses') or 0)))
    bonuses_to_use = min(use_bonuses, Decimal(user.balance), total)
    real_money_to_pay = total - bonuses_to_use

    if bonuses_to_use > Decimal(user.balance):
        return {'error': 'Недостаточно бонусов на счете'}
    if real_money_to_pay > Decimal(user.balance):
        return {'error': 'Недостаточно средств на балансе'}

    total_to_debit = bonuses_to_use + real_money_to_pay
    new_balance = Decimal(user.balance) - total_to_debit
    bonus_earned = Decimal(round(float(total * Decimal('0.1'))))
    new_balance += bonus_earned

    ticket = Ticket(user_id=user_id, type='Билеты в зоопарк', price=total, purchase_date=datetime.now(), visit_date=date.today())
    ticket.save(force_insert=True)

    user.balance = new_balance
    user.save(update_fields=['balance'])

    description = 'Билеты в зоопарк'
    if bonuses_to_use > 0:
        description += f' (списано бонусов: {int(bonuses_to_use)})'
    if bonus_earned > 0:
        description += f' (начислено бонусов: {int(bonus_earned)})'
    add_purchase(user_id, description, total)

    request.session['user'] = sanitize_user_for_session(user)
    return {
        'success': True,
        'id': ticket.id,
        'newBalance': float(new_balance),
        'bonusesUsed': int(bonuses_to_use),
        'bonusEarned': int(bonus_earned),
        'realPaid': float(real_money_to_pay),
        'message': f'Покупка совершена! Списано: {int(bonuses_to_use)} бонусов, начислено: {int(bonus_earned)} бонусов',
    }


def serialize_excursion(excursion):
    return {
        'id': excursion.id,
        'name': excursion.name,
        'price': int(excursion.price),
        'duration': excursion.duration,
        'image': static_image_url(excursion.image),
        'maxPeople': int(excursion.max_people),
        'description': excursion.description,
    }


def get_excursions_list():
    return [serialize_excursion(item) for item in ExcursionCatalog.objects.all().order_by('id')]


def get_excursion_by_id(excursion_id):
    try:
        excursion = ExcursionCatalog.objects.get(pk=str(excursion_id))
    except ExcursionCatalog.DoesNotExist:
        return None
    return serialize_excursion(excursion)


def get_user_excursions(user_id):
    return Excursion.objects.filter(user_id=user_id).order_by('-excursion_date')


@transaction.atomic
def book_excursion(request, user_id, data):
    user = User.objects.select_for_update().get(pk=user_id)
    total = Decimal(str(int(data.get('total') or 0)))
    use_bonuses = Decimal(str(int(data.get('useBonuses') or 0)))
    bonuses_to_use = min(use_bonuses, Decimal(user.balance), total)
    real_money_to_pay = total - bonuses_to_use

    if bonuses_to_use > Decimal(user.balance):
        return {'error': 'Недостаточно бонусов на счете'}
    if real_money_to_pay > Decimal(user.balance):
        return {'error': 'Недостаточно средств на балансе'}

    total_to_debit = bonuses_to_use + real_money_to_pay
    new_balance = Decimal(user.balance) - total_to_debit
    bonus_earned = Decimal(round(float(total * Decimal('0.1'))))
    new_balance += bonus_earned

    booking = Excursion(
        user_id=user_id,
        excursion_type=data.get('excursionName') or '',
        participants_count=int(data.get('participants') or 1),
        total_price=total,
        excursion_date=data.get('date') or date.today(),
        status='booked',
    )
    booking.save(force_insert=True)

    user.balance = new_balance
    user.save(update_fields=['balance'])

    description = 'Экскурсия: ' + (data.get('excursionName') or '')
    if bonuses_to_use > 0:
        description += f' (списано бонусов: {int(bonuses_to_use)})'
    if bonus_earned > 0:
        description += f' (начислено бонусов: {int(bonus_earned)})'
    add_purchase(user_id, description, total)

    request.session['user'] = sanitize_user_for_session(user)
    return {
        'success': True,
        'id': booking.id,
        'newBalance': float(new_balance),
        'bonusesUsed': int(bonuses_to_use),
        'bonusEarned': int(bonus_earned),
        'realPaid': float(real_money_to_pay),
        'message': f'Экскурсия забронирована! Списано: {int(bonuses_to_use)} бонусов, начислено: {int(bonus_earned)} бонусов',
    }


def filter_profanity(text):
    words = text.split()
    filtered = []
    for word in words:
        clean_word = ''.join(ch for ch in word.lower() if ch.isalpha())
        is_bad = any(bad in clean_word for bad in BAD_WORDS)
        filtered.append(random.choice(EMOJIS) if is_bad else word)
    return ' '.join(filtered)


def filter_links(text):
    return re.sub(r'(?:https?:\/\/|www\.)[^\s]+', '🔗', text, flags=re.IGNORECASE)


def filter_emails(text):
    return re.sub(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', '📧', text, flags=re.IGNORECASE)


def get_reviews():
    return Review.objects.select_related('user').filter(is_approved=True).order_by('-created_at')[:20]


def serialize_review(review):
    return {
        'id': review.id,
        'userName': getattr(review.user, 'name', 'Аноним'),
        'rating': int(review.rating),
        'subject': review.subject,
        'message': review.message,
        'created_at': review.created_at.strftime('%Y-%m-%d %H:%M:%S'),
    }


def submit_review(user_id, data):
    message = (data.get('message') or '').strip()
    rating = int(data.get('rating') or 0)
    subject = data.get('subject') or 'feedback'

    if rating < 1 or rating > 5:
        return {'error': 'Некорректная оценка'}
    if not message:
        return {'error': 'Сообщение не может быть пустым'}

    latest_ticket = Ticket.objects.filter(user_id=user_id).order_by('-purchase_date').first()
    if not latest_ticket:
        return {'error': 'Чтобы оставить отзыв, сначала нужно купить билет'}

    message = filter_emails(filter_links(filter_profanity(message)))

    review = Review(
        user_id=user_id,
        ticket_id=latest_ticket.id,
        rating=rating,
        subject=subject,
        message=message,
        is_approved=True,
        created_at=datetime.now(),
    )
    review.save(force_insert=True)
    return {'success': True, 'id': review.id}


def get_purchases(user_id):
    return PurchaseHistory.objects.filter(user_id=user_id).order_by('-purchase_date')


def get_promo_codes():
    return [
        {
            'code': row.code,
            'bonus': int(row.bonus),
            'description': row.description,
            'active': bool(row.active),
        }
        for row in PromoCode.objects.all().order_by('code')
    ]


@transaction.atomic
def apply_promo_code(request, user_id, code):
    code = (code or '').strip().upper()
    try:
        promo = PromoCode.objects.get(code=code, active=True)
    except PromoCode.DoesNotExist:
        return {'error': 'Промокод недействителен'}

    already_used = PurchaseHistory.objects.filter(
        user_id=user_id,
        type__startswith=f'Промокод {code}',
        status='completed',
    ).exists()
    if already_used:
        return {'error': 'Вы уже использовали этот промокод'}

    user = User.objects.select_for_update().get(pk=user_id)
    user.balance = Decimal(user.balance) + Decimal(promo.bonus)
    user.save(update_fields=['balance'])
    add_purchase(user_id, f'Промокод {code} ({int(promo.bonus)} бонусов)', promo.bonus)
    request.session['user'] = sanitize_user_for_session(user)
    return {
        'success': True,
        'balance': float(user.balance),
        'bonus': int(promo.bonus),
        'message': f'Промокод активирован! Начислено {int(promo.bonus)} бонусов',
    }


def generate_captcha(request):
    chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
    text = ''.join(random.choice(chars) for _ in range(6))
    request.session['captcha'] = text
    return {'success': True, 'text': text}
