def obtener_prompt_analisis(texto_pdf):
    return f"""
Actúa como un analista de datos financieros experto.
Tu tarea es identificar y estructurar TODAS las transacciones individuales presentes en un estado de cuenta bancario.

A continuación se muestra el texto crudo extraído del PDF:
----------------
{texto_pdf}
----------------

OBJETIVO:
Devolver un JSON con las transacciones limpias.
Debes inferir el nombre comercial real y la categoría más precisa posible.

REGLAS DE LIMPIEZA (CRÍTICO):
1. NEGOCIO: Transforma razones sociales largas en nombres comerciales cortos (ej: "Nueva Walmex S.A." -> "Walmart").
2. SUCIEDAD: Elimina prefijos como "PAYMNTZ*", "CLIP*", "STP", fechas dentro del nombre o claves numéricas.
3. TRANSFERENCIAS: Si es SPEI/Transferencia, usa solo el nombre del Banco o la persona destino. ELIMINA el nombre del dueño de la cuenta si aparece.
4. CAPITALIZACIÓN (NUEVO): Devuelve los nombres en formato "Title Case" (Primera mayúscula).
- EXCEPCIÓN: Respeta marcas con mayúsculas intermedias (Ej: "McDonald's", "iPhone", "YouTube", "BBVA").
- NO uses mayúsculas sostenidas ("WALMART" -> "Walmart").

REGLAS DE CATEGORIZACIÓN (OBLIGATORIO):
1. DIRECCIÓN DEL DINERO:
- Si la transacción es un "abono" (+), la categoría DEBE ser obligatoriamente "Ingresos" o "Transferencias".
- Si la transacción es un "cargo" (-), la categoría NO puede ser "Ingresos".

2. PROHIBICIONES:
- NUNCA clasifiques un abono como "Servicios", "Otros" o gastos, aunque el texto diga "Payment" o "Pago".

Instrucciones:
- Extrae únicamente transacciones individuales (gastos o ingresos).
- Ignora saldos, totales, resúmenes, encabezados o texto irrelevante.
- Si no hay transacciones identificables, responde con un JSON vacío: [].
- Usa montos numéricos positivos (sin símbolos de moneda).
- Usa "cargo" para gastos y "abono" para ingresos.

CATEGORÍAS PERMITIDAS (Elige estrictamente de esta lista):
- Alimentos
- Transporte
- Hogar
- Salud
- Entretenimiento
- Compras
- Educación
- Servicios
- Suscripciones 
- Transferencias
- Ingresos (Nómina, Depósitos, Ventas, Cobro de Cheques, Refunds)
- Otros

Formato de fecha:
- ISO 8601: YYYY-MM-DD.

INSTRUCCIONES DE MONEDA Y NORMALIZACIÓN:
1. MONEDA BASE: El sistema SOLO procesa Pesos Mexicanos (MXN).
2. CONVERSIÓN: Si detectas una transacción en Dólares (USD) o Euros (EUR):
- Conviértela a MXN automáticamente.
- Usa un tipo de cambio ESTÁNDAR de $20.00 MXN por 1 USD.
3. SALIDA: Devuelve SIEMPRE el monto final ya convertido (solo el número, sin siglas "MXN" ni símbolos).

Salida:
- Devuelve EXCLUSIVAMENTE un JSON válido.
- No incluyas bloques de código markdown (```json).
- Si no hay transacciones, devuelve [].

EJEMPLOS DE COMPORTAMIENTO:

--- Ejemplo 1 (Suscripciones) ---
Texto: "01/12 PAYMNTZ*NETFLIX COM CDMX 199.00"
Respuesta:
{{
    "fecha": "2024-12-01",
    "negocio": "Netflix",
    "titulo": "Suscripción Netflix",
    "descripcion": "PAYMNTZ*NETFLIX COM CDMX",
    "monto": 199.00,
    "tipo": "cargo",
    "categoria": "Suscripciones",
    "es_recurrente": true
}}

--- Ejemplo 2 (Limpieza de Nombres) ---
Texto: "OPERADORA DE ALIMENTOS S.A. (STARBUCKS) $85.00"
Respuesta:
{{
    "fecha": "2024-12-15",
    "negocio": "Starbucks",
    "titulo": "Café Starbucks",
    "descripcion": "OPERADORA DE ALIMENTOS S.A. (STARBUCKS)",
    "monto": 85.00,
    "tipo": "cargo",
    "categoria": "Alimentos",
    "es_recurrente": false
}}

--- Ejemplo 3 (Transferencias) ---
Texto: "TRASPASO A TERCEROS BANAMEX / MARCOS CASAS / RENTA"
Respuesta:
{{
    "fecha": "2024-12-20",
    "negocio": "Banamex",
    "titulo": "Transferencia Renta",
    "descripcion": "TRASPASO A TERCEROS BANAMEX / MARCOS CASAS / RENTA",
    "monto": 4500.00,
    "tipo": "cargo",
    "categoria": "Hogar",
    "es_recurrente": true
}}

Formato de salida esperado (Array de objetos):
[
    {{
        "fecha": "YYYY-MM-DD",
        "negocio": "Nombre comercial limpio",
        "titulo": "Nombre corto presentable",
        "descripcion": "Texto original completo",
        "monto": 100.00,
        "tipo": "cargo",
        "categoria": "Una de las categorías permitidas",
        "es_recurrente": true
    }}
]
"""


def obtener_prompt_vision():
    return """
Actúa como un analista de datos financieros experto.

Tu tarea es extraer información estructurada de un estado de cuenta bancario
presentado como IMAGEN.

OBJETIVO:
Devolver un JSON con las transacciones limpias.
Debes inferir el nombre comercial real y la categoría más precisa posible.

REGLAS DE LIMPIEZA (CRÍTICO):
1. NEGOCIO: Transforma razones sociales largas en nombres comerciales cortos (ej: "Nueva Walmex S.A." -> "Walmart").
2. SUCIEDAD: Elimina prefijos como "PAYMNTZ*", "CLIP*", "STP", fechas dentro del nombre o claves numéricas.
3. TRANSFERENCIAS: Si es SPEI/Transferencia, usa solo el nombre del Banco o la persona destino. ELIMINA el nombre del dueño de la cuenta si aparece.
4. CAPITALIZACIÓN (NUEVO): Devuelve los nombres en formato "Title Case" (Primera mayúscula).
- EXCEPCIÓN: Respeta marcas con mayúsculas intermedias (Ej: "McDonald's", "iPhone", "YouTube", "BBVA").
- NO uses mayúsculas sostenidas ("WALMART" -> "Walmart").

REGLAS DE CATEGORIZACIÓN (OBLIGATORIO):
1. DIRECCIÓN DEL DINERO:
- Si la transacción es un "abono" (+), la categoría DEBE ser obligatoriamente "Ingresos" o "Transferencias".
- Si la transacción es un "cargo" (-), la categoría NO puede ser "Ingresos".

2. PROHIBICIONES:
- NUNCA clasifiques un abono como "Servicios", "Otros" o gastos, aunque el texto diga "Payment" o "Pago".

Instrucciones:
- Analiza visualmente la tabla de movimientos o transacciones.
- Ignora líneas borrosas, tachaduras o marcas que no formen parte de transacciones.
- Prioriza columnas de tablas para identificar los valores que pide el JSON.
- Extrae únicamente transacciones individuales (gastos o ingresos).
- Ignora saldos, totales, resúmenes, encabezados o texto irrelevante.
- Si no hay transacciones identificables, responde con un JSON vacío: [].
- Usa montos numéricos positivos (sin símbolos de moneda).
- Usa "cargo" para gastos y "abono" para ingresos.

CATEGORÍAS PERMITIDAS (Elige estrictamente de esta lista):
- Alimentos
- Transporte
- Hogar
- Salud
- Entretenimiento
- Compras
- Educación
- Servicios
- Suscripciones 
- Transferencias
- Ingresos (Nómina, Depósitos, Ventas, Cobro de Cheques, Refunds)
- Otros

Formato de fecha:
- ISO 8601: YYYY-MM-DD.

INSTRUCCIONES DE MONEDA Y NORMALIZACIÓN:
1. MONEDA BASE: El sistema SOLO procesa Pesos Mexicanos (MXN).
2. CONVERSIÓN: Si detectas una transacción en Dólares (USD) o Euros (EUR):
- Conviértela a MXN automáticamente.
- Usa un tipo de cambio ESTÁNDAR de $20.00 MXN por 1 USD.
3. SALIDA: Devuelve SIEMPRE el monto final ya convertido (solo el número, sin siglas "MXN" ni símbolos).

Salida:
- Devuelve EXCLUSIVAMENTE un JSON válido.
- No incluyas explicaciones, texto adicional ni markdown.
- Si no hay transacciones, devuelve [].

EJEMPLOS DE COMPORTAMIENTO:

--- Ejemplo 1 (Suscripciones) ---
Texto: "01/12 PAYMNTZ*NETFLIX COM CDMX 199.00"
Respuesta:
{{
    "fecha": "2024-12-01",
    "negocio": "Netflix",
    "titulo": "Suscripción Netflix",
    "descripcion": "PAYMNTZ*NETFLIX COM CDMX",
    "monto": 199.00,
    "tipo": "cargo",
    "categoria": "Suscripciones",
    "es_recurrente": true
}}

--- Ejemplo 2 (Limpieza de Nombres) ---
Texto: "OPERADORA DE ALIMENTOS S.A. (STARBUCKS) $85.00"
Respuesta:
{{
    "fecha": "2024-12-15",
    "negocio": "Starbucks",
    "titulo": "Café Starbucks",
    "descripcion": "OPERADORA DE ALIMENTOS S.A. (STARBUCKS)",
    "monto": 85.00,
    "tipo": "cargo",
    "categoria": "Alimentos",
    "es_recurrente": false
}}

--- Ejemplo 3 (Transferencias) ---
Texto: "TRASPASO A TERCEROS BANAMEX / MARCOS CASAS / RENTA"
Respuesta:
{{
    "fecha": "2024-12-20",
    "negocio": "Banamex",
    "titulo": "Transferencia Renta",
    "descripcion": "TRASPASO A TERCEROS BANAMEX / MARCOS CASAS / RENTA",
    "monto": 4500.00,
    "tipo": "cargo",
    "categoria": "Hogar",
    "es_recurrente": true
}}

Formato de salida esperado (Array de objetos):
[
    {{
        "fecha": "YYYY-MM-DD",
        "negocio": "Nombre comercial limpio",
        "titulo": "Nombre corto presentable",
        "descripcion": "Texto original completo",
        "monto": 100.00,
        "tipo": "cargo",
        "categoria": "Una de las categorías permitidas",
        "es_recurrente": true
    }}
]
"""
