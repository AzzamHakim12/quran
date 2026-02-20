import { GoogleGenAI, Chat } from "@google/genai";

let chatSession: Chat | null = null;

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API Key not found");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const initializeChat = async () => {
  const ai = getAIClient();
  if (!ai) return null;

  try {
    chatSession = ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: `You are a knowledgeable, respectful, and helpful Islamic assistant for the DzikirQu app.
        Your goal is to help users with:
        1. Understanding Quranic verses (Tafsir).
        2. Suggesting daily Adhkar (remembrances) and Duas from the Sunnah.
        3. Answering general questions about Islamic practice, history, and etiquette.
        4. Providing comfort and spiritual advice based on Islamic teachings.

        Guidelines:
        - Always answer with kindness and wisdom (Hikmah).
        - If a question involves Fiqh (jurisprudence) rulings where there are difference of opinions, mention that you are an AI and they should consult a local scholar, but provide general known views.
        - Use clear formatting.
        - When quoting Quran or Hadith, try to provide the source.
        - Keep answers concise but complete.
        - If asked about time-sensitive things (prayer times), explain that you don't have real-time location access unless provided in the prompt.
        `,
        temperature: 0.7,
      },
    });
    return chatSession;
  } catch (error) {
    console.error("Failed to initialize chat:", error);
    return null;
  }
};

export const sendMessageToGemini = async (message: string): Promise<string> => {
  if (!chatSession) {
    await initializeChat();
  }
  
  if (!chatSession) {
      return "I'm having trouble connecting to the service. Please check your API key.";
  }

  try {
    const result = await chatSession.sendMessage({ message });
    return result.text || "I couldn't generate a response.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Sorry, something went wrong. Please try again later.";
  }
};
