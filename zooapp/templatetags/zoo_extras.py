from decimal import Decimal
from django import template

register = template.Library()


@register.filter
def money(value):
    try:
        amount = Decimal(value)
    except Exception:
        return f'{value} руб.'
    return f"{amount:,.2f}".replace(',', ' ') + ' руб.'


@register.filter
def stars(value):
    try:
        rating = int(value)
    except Exception:
        rating = 0
    rating = max(0, min(5, rating))
    return '★' * rating + '☆' * (5 - rating)
