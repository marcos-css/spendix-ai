from rest_framework import viewsets, permissions, generics, status, filters
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.authentication import TokenAuthentication
from rest_framework.permissions import AllowAny
from rest_framework.parsers import MultiPartParser, FormParser
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiTypes
from .models import Transaccion, Usuario
from .serializers import TransaccionSerializer, UsuarioSerializer, RegistroSerializer, FileUploadSerializer
from .services import TransactionService
from rest_framework.decorators import action
from .filters import TransaccionFilter
from django_filters.rest_framework import DjangoFilterBackend
import csv
import io
from django.http import HttpResponse
from openpyxl import Workbook




class TransaccionViewSet(viewsets.ModelViewSet):
    """
    CRUD completo para Transacciones.
    Solo permite ver y editar las transacciones del usuario autenticado.
    """
    serializer_class = TransaccionSerializer 
    permission_classes = [permissions.IsAuthenticated]

    filter_backends = [
        DjangoFilterBackend, 
        filters.SearchFilter, 
        filters.OrderingFilter
    ]
    filterset_class = TransaccionFilter
    search_fields = ['titulo', 'negocio', 'descripcion', 'categoria']
    ordering_fields = ['fecha', 'monto']
    ordering = ['-fecha']

    def get_queryset(self):
        # Solo muestra mis propias transacciones
        return Transaccion.objects.filter(usuario=self.request.user).order_by('-created_at', '-fecha')

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    @action(detail=False, methods=['get'], url_path='categorias')
    def categorias(self, request):
        categorias = (
            self.get_queryset()
            .values_list('categoria', flat=True)
            .distinct()
            .order_by('categoria')
        )
        return Response(list(categorias))

    @extend_schema( #descripcion en swagger
        request=OpenApiTypes.OBJECT,
        responses={200: OpenApiTypes.OBJECT},
        summary="Eliminar múltiples transacciones",
        description="Recibe una lista de IDs ['id1', 'id2'] y las elimina si pertenecen al usuario."
    )
    @action(detail=False, methods=['post'], url_path='bulk-delete')
    def bulk_delete(self, request):
        select_all = request.data.get('selectAll', False)
        if select_all:
            ids = self.get_queryset().values_list('id', flat=True)
        else:
            ids = request.data.get('ids', [])
            if not ids:
                return Response({'error': 'No se proporcionaron IDs'}, status=status.HTTP_400_BAD_REQUEST)
        
        queryset = self.get_queryset().filter(id__in=ids) #se filtran las transacciones para que solo se eliminen las del usuario autenticado
        deleted_count, _ = queryset.delete()

        return Response({'mensaje': f'Se eliminaron {deleted_count} transacciones.'}, status=status.HTTP_200_OK)
    
    @extend_schema(
        request=OpenApiTypes.OBJECT,
        responses={200: OpenApiTypes.OBJECT},
        summary="Exportar transacciones a CSV o Excel",
        description="Exporta las transacciones del usuario. Usa ?format=excel para Excel, por defecto CSV."
    )
    @action(detail=False, methods=['get'], url_path='export')
    def export_transactions(self, request):
        transacciones = self.filter_queryset(self.get_queryset())
        export_format = request.query_params.get('file_format', 'csv').lower()

        # Construir nombre del archivo basado en filtros activos
        parts = ['transacciones']

        if(request.query_params.get('fecha_inicio')):
            parts.append(f"fecha_inicio={request.query_params.get('fecha_inicio')}")
        if(request.query_params.get('fecha_fin')):
            parts.append(f"fecha_fin={request.query_params.get('fecha_fin')}")
        if(request.query_params.get('monto_min')):
            parts.append(f"monto_min={request.query_params.get('monto_min')}")
        if(request.query_params.get('monto_max')):
            parts.append(f"monto_max={request.query_params.get('monto_max')}")
        if(request.query_params.get('tipo')):
            parts.append(f"tipo={request.query_params.get('tipo')}")
        if(request.query_params.get('categoria')):
            parts.append(f"categoria={request.query_params.get('categoria')}")
        if(request.query_params.get('es_recurrente')):
            parts.append(f"es_recurrente={request.query_params.get('es_recurrente')}")

        headers = ['Título', 'Negocio', 'Monto', 'Categoría', 'Tipo', 'Fecha', 'Descripcion', 'Es recurrente']
        rows = [[t.titulo, t.negocio, t.monto, t.categoria, t.tipo, t.fecha, t.descripcion, t.es_recurrente] for t in transacciones]

        if export_format == 'excel':
            filename = "_".join(parts) + ".xlsx"

            wb = Workbook()
            ws = wb.active
            ws.title = "Transacciones"
            ws.append(headers)
            for row in rows:
                ws.append([str(cell) for cell in row])

            buffer = io.BytesIO()
            wb.save(buffer)
            buffer.seek(0)

            response = HttpResponse(buffer.read(), content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')
            response['Content-Disposition'] = f'attachment; filename="{filename}"'
            return response
        else:
            filename = "_".join(parts) + ".csv"

            response = HttpResponse(content_type='text/csv; charset=utf-8-sig')
            response['Content-Disposition'] = f'attachment; filename="{filename}"'
            writer = csv.writer(response)
            writer.writerow(headers)
            for row in rows:
                writer.writerow(row)
            return response

class PerfilUsuarioView(APIView):
    """
    Endpoint para obtener los datos del usuario actual (incluyendo balance).
    """
    authentication_classes = [TokenAuthentication]
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(responses=UsuarioSerializer) #descripcion en swagger
    def get(self, request):
        serializer = UsuarioSerializer(request.user)
        return Response(serializer.data)
    
class RegistroUsuarioView(generics.CreateAPIView):
    """
    Endpoint público para registrar nuevos usuarios.
    """
    queryset = Usuario.objects.all()
    permission_classes = [AllowAny] 
    serializer_class = RegistroSerializer

class UploadTransaccionesView(APIView):
    """
    Endpoint para subir estados de cuenta (PDF).
    Usa IA para extraer transacciones automáticamente.
    """
    authentication_classes = [TokenAuthentication] 
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser) # Necesario para subir archivos en Swagger
    
    @extend_schema(
        request=FileUploadSerializer,
        responses={201: TransaccionSerializer(many=True)},
        summary="Sube un PDF y detecta transacciones con IA"
    )
    def post(self, request):
        # 1. Validar entrada con Serializer
        serializer = FileUploadSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        archivo = serializer.validated_data['archivo']

        # 2. Delegar lógica al Servicio
        try:
            resultado = TransactionService.procesar_archivo_transacciones(request.user, archivo)
            return Response(resultado, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response(
                {'error': str(e), 'mensaje': 'Error procesando el archivo.'}, 
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )

class DashboardStatsView(APIView):
    """
    Endpoint para obtener datos estadísticos para gráficos.
    """
    permission_classes = [permissions.IsAuthenticated]

    @extend_schema(
        responses={200: OpenApiTypes.OBJECT},
        summary="Obtener estadísticas para la gráfica de dona"
    )
    def get(self, request):
        data = TransactionService.obtener_stats_gastos(request.user)
        return Response(data)