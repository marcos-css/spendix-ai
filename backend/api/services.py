from datetime import datetime
import os
import tempfile
from django.db.models import Sum
from .models import Transaccion
from .serializers import TransaccionSerializer
from .ai_processor import extraer_texto_pdf, procesar_texto_gemini, procesar_vision_gemini
import traceback

class TransactionService:

    @staticmethod
    def procesar_archivo_transacciones(usuario, archivo):
        temp_path = None
        try:
            # guardamos el archivo de forma temporal
            temp_path = TransactionService._guardar_archivo_temporal(archivo)

            # extraemos datos con IA
            lista_cruda = TransactionService._extraer_datos_ia(temp_path)

            if not lista_cruda:
                return {'transacciones_detectadas': [], 'mensaje': 'La IA no encontró transacciones.'}

            # normalizamos los datos de la lista 
            nuevas_transacciones = TransactionService._normalizar_transacciones(usuario, lista_cruda)

            # guardamos en base de datos
            return TransactionService._guardar_en_db(nuevas_transacciones)

        except Exception as e:
            print(f"Error: {e}")
            traceback.print_exc()
            raise e
        finally:
            # eliminamos el archivo temporal
            if temp_path and os.path.exists(temp_path):
                os.unlink(temp_path)

    @staticmethod
    def _guardar_archivo_temporal(archivo):
        with tempfile.NamedTemporaryFile(delete=False, suffix='.pdf') as temp_file:
            for chunk in archivo.chunks(): # procesamos el archivo en chunks para evitar problemas de memoria
                temp_file.write(chunk) # escribimos el chunk en el archivo temporal
            return temp_file.name 

    @staticmethod
    def _extraer_datos_ia(temp_path):
        texto = extraer_texto_pdf(temp_path)
        if len(texto) > 50: # si el texto es mayor a 50 caracteres, usamos el modo texto
            print("Modo Texto detectado.")
            return procesar_texto_gemini(texto)
        else: # si el texto es menor a 50 caracteres, usamos el modo visión
            print("Modo Visión detectado.")
            return procesar_vision_gemini(temp_path)

    @staticmethod
    def _normalizar_transacciones(usuario, lista_cruda):
        objetos_transaccion = []
        
        for item in lista_cruda:
            try:
                # normalizamos las claves a minúsculas
                item = {k.lower(): v for k, v in item.items()}

                # limpiamos el monto quitando comas y signos de moneda, solo dejamos el número
                monto_limpio = str(item.get('monto', 0)).replace(',', '').replace('$', '')
                
                # creamos el objeto transacción sin guardar aun
                transaccion = Transaccion(
                    usuario=usuario,
                    fecha=item.get('fecha'), # asumimos que el formato es ISO YYYY-MM-DD
                    titulo=item.get('titulo', 'Sin título')[:100], # asignamos el titulo o 'Sin título' si no hay y limitamos a 100 caracteres
                    descripcion=item.get('descripcion', '')[:100],
                    negocio=item.get('negocio', 'Desconocido')[:100],
                    monto=float(monto_limpio),
                    tipo=item.get('tipo', 'cargo').lower(),
                    categoria=item.get('categoria', 'Otros')
                )
                objetos_transaccion.append(transaccion) # agregamos el objeto a la lista
            except Exception as e:
                print(f"Saltando dato inválido: {item} | Error: {e}")
                continue
        
        return objetos_transaccion

    @staticmethod
    def _guardar_en_db(nuevas_transacciones):  
        if not nuevas_transacciones: # si no hay transacciones, retornamos un mensaje
            return {
                'transacciones_detectadas': [], 
                'mensaje': 'Datos procesados pero ninguno válido para guardar.'
            } 

        Transaccion.objects.bulk_create(nuevas_transacciones) # guardamos las transacciones en la base de datos
        
        data = TransaccionSerializer(nuevas_transacciones, many=True).data # serializamos las transacciones para que el frontend pueda mostrarlas
        return {
            'transacciones_detectadas': data,
            'mensaje': f'¡Éxito! {len(nuevas_transacciones)} transacciones guardadas.'
        }

    @staticmethod
    def obtener_stats_gastos(usuario):
        # La consulta es lo suficientemente compleja para merecer su propio espacio,
        # pero lo suficientemente simple para no necesitar sub-métodos por ahora.
        gastos = (
            Transaccion.objects.filter(usuario=usuario, tipo='cargo')
            .exclude(categoria__in=['Transferencias', 'Ingresos']) # Forma más corta de excluir múltiples
            .values('categoria')
            .annotate(total=Sum('monto'))
            .order_by('-total')
        )

        return {
            "grafica_dona": {
                "labels": [item['categoria'] for item in gastos], # obtenemos las categorías
                "series": [float(item['total']) for item in gastos] # obtenemos los totales
            }
        }