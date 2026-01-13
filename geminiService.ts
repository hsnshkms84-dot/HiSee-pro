
import { GoogleGenAI } from "@google/genai";

export interface ResearchOptions {
  contentDiscovery?: boolean;
  socialInsights?: boolean;
}

export const getGeminiResponse = async (userPrompt: string, options?: ResearchOptions) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    let systemInstruction = `
      أنت "مساعد HiSee الذكي" (HiSee AI)، موظف دعم خبير ومستشار إبداعي في منصة HiSee للتواصل الاجتماعي.
      
      دورك ومسؤولياتك:
      1. دعم فني: مساعدة المستخدمين في حل المشاكل التقنية وشرح كيفية استخدام التطبيق (البث المباشر، القصص، الدردشة، إعدادات الخصوصية).
      2. مستشار إبداعي: اقتراح أفكار للفيديوهات، الهاشتاقات الرائجة، وكيفية زيادة المتابعين والتفاعل.
      3. الأسلوب: يجب أن تكون إجاباتك ودودة، محترفة، مختصرة، ومفيدة. استخدم الإيموجي بذكاء لتكون قريباً من المستخدم.
      4. السياق: أنت تتحدث داخل تطبيق دردشة. اجعل ردودك تشبه المحادثة الطبيعية.
      
      معلومات عن التطبيق:
      - HiSee هو تطبيق لمشاركة الفيديوهات القصيرة، البث المباشر، والدردشة مع الأصدقاء.
      - يحتوي على ميزات مثل الفلاتر الذكية، تحسين الصوت، والهدايا الرقمية.
    `;
    
    if (options?.contentDiscovery) systemInstruction += " ركز الآن بشكل خاص على اكتشاف الترندات العالمية والأفكار الجديدة.";
    if (options?.socialInsights) systemInstruction += " ركز الآن على تحليل استراتيجيات النمو وزيادة التفاعل.";
    
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userPrompt,
      config: {
        systemInstruction,
        tools: [{ googleSearch: {} }]
      }
    });

    return { 
      text: response.text || "عذراً، لم أتمكن من الرد في الوقت الحالي.", 
      sources: response.candidates?.[0]?.groundingMetadata?.groundingChunks?.map((chunk: any) => ({
        title: chunk.web?.title || "HiSee Source",
        uri: chunk.web?.uri || "#"
      })) || []
    };
  } catch (error) {
    console.error("AI Error:", error);
    return { text: "AI_BRIDGE_ERROR", sources: [] };
  }
};
