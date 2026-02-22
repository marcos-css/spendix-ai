from django.db import models
from django.contrib.auth.models import AbstractUser
from django.db.models import Sum
from datetime import date

class Usuario(AbstractUser):
    email = models.EmailField(unique=True)
    telefono = models.CharField(max_length=15, blank=True, null=True)
    first_name = models.CharField(max_length=30)
    last_name = models.CharField(max_length=30, blank=True)

    # Hacemos que el login sea por email, no por username (más moderno)
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username'] # Username sigue siendo requerido internamente por Django

    def __str__(self):
        return self.email
    
    @property
    def balance(self):
        ingresos = self.transaccion_set.filter(tipo='abono').aggregate(Sum('monto'))['monto__sum'] or 0
        gastos = self.transaccion_set.exclude(tipo='abono').aggregate(Sum('monto'))['monto__sum'] or 0
        return ingresos - gastos

class Transaccion(models.Model):
    TIPO_CHOICES = [
        ("abono", "Abono"),
        ("cargo", "Cargo"), 
    ]

    usuario = models.ForeignKey(Usuario, on_delete=models.CASCADE)
    fecha = models.DateField(default=date.today)
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    titulo = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, max_length=200)    
    tipo = models.CharField(max_length=10, choices=TIPO_CHOICES, default="cargo")
    categoria = models.CharField(max_length=50, default="Otros") 
    negocio = models.CharField(max_length=100, blank=True)
    es_recurrente = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.titulo} - ${self.monto} ({self.categoria})"