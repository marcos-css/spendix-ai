from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PerfilUsuarioView, TransaccionViewSet, RegistroUsuarioView, UploadTransaccionesView, DashboardStatsView  

router = DefaultRouter()
router.register(r'transacciones', TransaccionViewSet, basename='transaccion')

urlpatterns = [
    path('', include(router.urls)),
    path('perfil/', PerfilUsuarioView.as_view(), name='perfil-usuario'),
    path('registro/', RegistroUsuarioView.as_view(), name='registro-usuario'),
    path('upload/', UploadTransaccionesView.as_view(), name='upload-transacciones'),
    path('spendings-stats/', DashboardStatsView.as_view(), name='spendings-stats'),
]