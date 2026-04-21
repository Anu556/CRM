from django.contrib import admin
from django.urls import path, include
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    # JWT Auth
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # App URLs
    path('api/', include('apps.leads.urls')),
    path('api/', include('apps.opportunities.urls')),
    path('api/', include('apps.students.urls')),
    path('api/analytics/', include('apps.analytics.urls')),
]
