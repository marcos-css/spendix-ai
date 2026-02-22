from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import Usuario, Transaccion

@admin.register(Usuario)
class UsuarioAdmin(UserAdmin):
    list_display = ('email', 'first_name', 'last_name', 'is_staff')
    ordering = ('email',)
    search_fields = ('email', 'first_name', 'last_name')
    
@admin.register(Transaccion)
class TransaccionAdmin(admin.ModelAdmin):
    list_display = ('titulo', 'monto', 'usuario')