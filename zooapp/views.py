import json

from django.http import HttpResponseRedirect, JsonResponse
from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt

from .utils import (
    PAGE_HEADERS,
    PAGE_TITLES,
    apply_promo_code,
    book_excursion,
    buy_tickets,
    generate_captcha,
    get_animals,
    get_animals_order,
    get_current_user,
    get_excursion_by_id,
    get_excursions_list,
    get_promo_codes,
    get_purchases,
    get_reviews,
    get_ticket_catalog,
    get_tickets,
    get_user_excursions,
    is_logged,
    login_user,
    register_user,
    save_animals_order,
    serialize_review,
    submit_review,
    top_up_balance,
)


def _page_context(request, page_key):
    session_user = get_current_user(request) if is_logged(request) else None
    return {
        'page_key': page_key,
        'page_title': PAGE_TITLES.get(page_key, 'Зоопарк'),
        'page_header': PAGE_HEADERS.get(page_key, 'Зоопарк'),
        'is_logged': bool(session_user),
        'session_user': session_user,
    }


def legacy_index(request):
    page = request.GET.get('page', 'home') or 'home'
    if page == 'profile' and not is_logged(request):
        return HttpResponseRedirect('/index.php?page=auth')

    context = _page_context(request, 'excursion' if page == 'excursion' else page)

    if page == 'home':
        context.update({
            'reviews': [serialize_review(r) for r in get_reviews()[:6]],
            'home_excursions_json': json.dumps(get_excursions_list(), ensure_ascii=False),
        })
        template = 'pages/index.html'
    elif page == 'auth':
        template = 'pages/auth.html'
    elif page == 'animals':
        saved_order = []
        is_server_save = False
        if context['is_logged']:
            saved_order = get_animals_order(context['session_user']['id'])
            is_server_save = True
        context.update({
            'animals_json': json.dumps(get_animals(), ensure_ascii=False),
            'saved_animals_order_json': json.dumps(saved_order, ensure_ascii=False),
            'is_animals_order_server_save': 'true' if is_server_save else 'false',
        })
        template = 'pages/animals.html'
    elif page == 'tickets':
        ticket_catalog = get_ticket_catalog()
        family_defaults = {'adult': 2, 'child': 1, 'pensioner': 0}
        ticket_types = []
        base_total = 0
        for code, item in ticket_catalog.items():
            default_count = family_defaults.get(code, 0)
            row_total = default_count * int(item['price'])
            base_total += row_total
            ticket_types.append({
                'code': code,
                'name': item['name'],
                'price': int(item['price']),
                'description': item['description'],
                'default_count': default_count,
                'row_total': row_total,
            })
        context.update({
            'ticket_types': ticket_types,
            'base_total': base_total,
            'ticket_types_json': json.dumps(ticket_catalog, ensure_ascii=False),
        })
        template = 'pages/tickets.html'
    elif page == 'excursions':
        context.update({
            'excursions_json': json.dumps(get_excursions_list(), ensure_ascii=False),
        })
        template = 'pages/excursions.html'
    elif page == 'excursion':
        excursion_id = (request.GET.get('id') or '').strip()
        context.update({'excursion': get_excursion_by_id(excursion_id) if excursion_id else None})
        template = 'pages/excursion.html'
    elif page == 'feedback':
        template = 'pages/feedback.html'
    elif page == 'contacts':
        template = 'pages/contacts.html'
    elif page == 'profile':
        user_id = context['session_user']['id']
        context.update({
            'user_tickets': get_tickets(user_id),
            'user_bookings': get_user_excursions(user_id),
            'user_purchases': get_purchases(user_id),
            'promo_codes': get_promo_codes(),
        })
        template = 'pages/profile.html'
    elif page == 'game':
        template = 'pages/game.html'
    else:
        return HttpResponseRedirect('/index.php?page=home')

    return render(request, template, context)


@csrf_exempt
def legacy_api(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Метод не разрешен'}, status=405)

    action = request.GET.get('action', '')

    try:
        data = json.loads(request.body.decode('utf-8') or '{}')
    except Exception:
        data = request.POST.dict()

    try:
        if action == 'login':
            return JsonResponse(login_user(request, data.get('email', ''), data.get('password', '')))
        if action == 'register':
            return JsonResponse(register_user(request, data))
        if action == 'logout':
            request.session.flush()
            return JsonResponse({'success': True})
        if action == 'getReviews':
            return JsonResponse([serialize_review(r) for r in get_reviews()], safe=False)
        if action == 'refreshCaptcha':
            return JsonResponse(generate_captcha(request))

        session_user = get_current_user(request)
        if not session_user:
            return JsonResponse({'error': 'Требуется авторизация'}, status=403)

        user_id = session_user['id']

        if action == 'saveAnimalsOrder':
            return JsonResponse(save_animals_order(user_id, data.get('order') or []))
        if action == 'buyTickets':
            return JsonResponse(buy_tickets(request, user_id, data))
        if action == 'bookExcursion':
            return JsonResponse(book_excursion(request, user_id, data))
        if action == 'submitReview':
            return JsonResponse(submit_review(user_id, data))
        if action == 'topUpBalance':
            return JsonResponse(top_up_balance(request, user_id, data.get('amount') or 0))
        if action == 'applyPromoCode':
            return JsonResponse(apply_promo_code(request, user_id, data.get('code') or ''))

        return JsonResponse({'error': 'Неизвестное действие'}, status=404)
    except Exception as exc:
        return JsonResponse({'error': str(exc)}, status=500)
