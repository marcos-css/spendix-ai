import google.generativeai as genai
import pdfplumber
import json
import time
from django.conf import settings
from google.generativeai.types import HarmCategory, HarmBlockThreshold
from .prompts import obtener_prompt_analisis, obtener_prompt_vision

genai.configure(api_key=settings.GEMINI_API_KEY)

def extraer_texto_pdf(ruta_archivo):
    texto_completo = ""
    try:
        with pdfplumber.open(ruta_archivo) as pdf:
            for pagina in pdf.pages:
                t = pagina.extract_text()
                if t: texto_completo += t + "\n"
        return texto_completo
    except Exception as e:
        print(f"Error leyendo PDF: {e}")
        return ""

def procesar_texto_gemini(texto):
    prompt_completo = obtener_prompt_analisis(texto[:30000]) #Limitamos el prompt a 30k chars
    return llamar_gemini_json(prompt_completo)

def procesar_vision_gemini(ruta_archivo):
    print("Procesando con vision de Gemini...")
    archivo = genai.upload_file(ruta_archivo, mime_type="application/pdf")
    #Esperamos a que google procese el archivo
    while archivo.state.name == "PROCESSING":
        time.sleep(1)
        archivo = genai.get_file(archivo.name)
        
    prompt = obtener_prompt_vision()
    return llamar_gemini_json([archivo, prompt])

def llamar_gemini_json(contenido):
    try:
        model = genai.GenerativeModel("gemini-flash-latest") 

        safety_settings = {
            HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
            HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
            HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
            HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
        }

        generation_config = {
            "response_mime_type": "application/json"
        }

        response = model.generate_content(
            contenido, 
            safety_settings=safety_settings,
            generation_config=generation_config,
        )
        
        # DEBUG
        print(f"Respuesta raw de gemini: {response.text}")
        #Solo por si Gemini añade markdown al JSON
        limpio = response.text.strip()

        if limpio.startswith("```"):
            limpio = limpio.replace("```json", "").replace("```", "").strip()
        
        return json.loads(limpio)

    except Exception as e:
        print(f"Error en Gemini: {e}")
        return []