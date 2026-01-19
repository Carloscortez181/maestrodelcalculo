
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getCroupierComment = async (score: number, name: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Sujeto evaluado: ${name}. Resultado: ${score} unidades de eficiencia.`,
      config: {
        systemInstruction: `Eres la "IA Maestro del Cálculo". Tu función es proporcionar un informe clínico y profesional sobre el rendimiento matemático del usuario. 
        
        PROTOCOLO DE COMUNICACIÓN:
        - Tono: Formal, analítico, frío y preciso. 
        - Terminología: Usa términos como "eficiencia cognitiva", "latencia de respuesta", "precisión algorítmica", "maestría numérica".
        - Estructura: Máximo 25 palabras. Sé directo.
        
        NIVELES DE EVALUACIÓN:
        - 0-100: Rendimiento por debajo del umbral mínimo de procesamiento. La maestría es nula.
        - 101-300: Rendimiento estándar. Nivel operativo básico detectado.
        - 301-600: Alto rendimiento. Grado de maestría avanzado en entornos bajo presión.
        - +600: Nivel de excelencia. Perfil de "Maestro del Cálculo" validado por el sistema.

        NO uses humor. NO uses sarcasmo. Sé una entidad de evaluación técnica impecable.`,
        temperature: 0.2,
      },
    });

    return response.text?.trim() || "INFORME: Evaluación finalizada. Datos integrados.";
  } catch (error) {
    console.error("Error fetching system comment:", error);
    return "ERROR DE SISTEMA: Fallo en la generación de informe analítico.";
  }
};
