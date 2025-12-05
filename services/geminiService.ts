import { GoogleGenAI } from "@google/genai";
import { ChecklistItem, Condition } from "../types";

const getAIClient = () => {
    // In a real scenario, this comes from process.env.API_KEY
    // Assuming the environment is set up correctly as per instructions
    const apiKey = process.env.API_KEY || ''; 
    return new GoogleGenAI({ apiKey });
};

export const generateExecutiveReport = async (checklist: ChecklistItem[], metrics: any) => {
    try {
        const ai = getAIClient();
        
        // Filter for relevant issues (Regular, Bad, Pending, Missing)
        const issues = checklist.filter(c => 
            c.statusCurrent === Condition.REGULAR || 
            c.statusCurrent === Condition.BAD || 
            c.statusCurrent === Condition.PENDING ||
            c.statusCurrent === Condition.MISSING
        );

        const prompt = `
            Genera un informe técnico ejecutivo y conciso para una inmobiliaria (Propietas).
            Datos de la propiedad:
            - Superficie Total: ${metrics.totalArea} m2
            - Superficie Cubierta: ${metrics.coveredArea} m2
            - FOS: ${metrics.fos}%
            
            Listado de observaciones críticas detectadas:
            ${JSON.stringify(issues.map(i => ({ 
                item: i.item, 
                detalle: i.technicalDetail,
                estado_actual: i.statusCurrent, 
                estado_esperado: i.statusExpected,
                notas: i.notes 
            })))}

            El objetivo es comparar el estado actual vs el esperado para la entrega.
            Estructura la respuesta en:
            1. Resumen de situación.
            2. Principales patologías o faltantes.
            3. Recomendaciones de intervención inmediata.
            Usa formato Markdown.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                systemInstruction: "Eres un arquitecto perito tasador experto. Tu tono es profesional, objetivo y técnico.",
            }
        });

        return response.text;

    } catch (error) {
        console.error("Error generating report:", error);
        return "No se pudo generar el reporte en este momento. Verifique la conexión o la clave API.";
    }
};

export const sendChatMessage = async (message: string, contextData: any) => {
    try {
        const ai = getAIClient();
        
        const systemInstruction = `
            Eres "Asistente Propietas", un asistente virtual experto en arquitectura e inmobiliaria.
            Estás ayudando a un usuario a entender el informe técnico de la vivienda "Abdala".
            
            Tienes acceso al siguiente contexto técnico de la vivienda:
            ${JSON.stringify(contextData)}
            
            Responde de manera amable, breve y profesional. Si te preguntan sobre datos que no tienes, indícalo.
        `;

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: message,
            config: {
                systemInstruction: systemInstruction
            }
        });

        return response.text;
    } catch (error) {
        console.error("Chat Error:", error);
        return "Lo siento, hubo un error al procesar tu consulta.";
    }
};