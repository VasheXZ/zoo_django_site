from django.conf import settings
from django.conf.urls.static import static
from django.urls import path
from django.views.generic import RedirectView
from zooapp import views

urlpatterns = [
    path('', RedirectView.as_view(url='/index.php?page=home', permanent=False)),
    path('index.php', views.legacy_index, name='legacy_index'),
    path('api.php', views.legacy_api, name='legacy_api'),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATICFILES_DIRS[0])
