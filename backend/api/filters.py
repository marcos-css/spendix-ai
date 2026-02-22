import django_filters
from .models import Transaccion


class MultiValueCharFilter(django_filters.CharFilter):
    """Acepta valores separados por coma: ?tipo=cargo,abono"""
    def filter(self, qs, value):
        if not value:
            return qs
        values = [v.strip() for v in value.split(',') if v.strip()]
        return qs.filter(**{f'{self.field_name}__in': values})


class TransaccionFilter(django_filters.FilterSet):
    fecha_inicio = django_filters.DateFilter(field_name='fecha', lookup_expr='gte')
    fecha_fin = django_filters.DateFilter(field_name='fecha', lookup_expr='lte')

    monto_min = django_filters.NumberFilter(field_name='monto', lookup_expr='gte')
    monto_max = django_filters.NumberFilter(field_name='monto', lookup_expr='lte')

    tipo = MultiValueCharFilter(field_name='tipo')
    categoria = MultiValueCharFilter(field_name='categoria')

    class Meta:
        model = Transaccion
        fields = ['tipo', 'categoria']
