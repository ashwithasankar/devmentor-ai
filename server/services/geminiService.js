const { GoogleGenAI } = require('@google/genai');

let aiInstance = null;

/**
 * Initializes the Gemini AI client instance.
 */
const getAI = () => {
  if (aiInstance) return aiInstance;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    console.warn('[WARNING] GEMINI_API_KEY is not configured. AI mentor features will return placeholder text.');
    return null;
  }

  try {
    aiInstance = new GoogleGenAI({ apiKey });
    return aiInstance;
  } catch (error) {
    console.error('[ERROR] Failed to initialize GoogleGenAI client:', error);
    return null;
  }
};

/**
 * Reusable text generation wrapper for Gemini.
 * @param {string} prompt - The text prompt to send to Gemini.
 * @param {object} options - Optional parameters (systemInstruction, temperature, etc.)
 * @returns {Promise<string>} The generated text response.
 */
const generateText = async (prompt, options = {}) => {
  const ai = getAI();
  if (!ai) {
    return `[Mock Response] Gemini API is offline or not configured. You sent: "${prompt}"`;
  }

  const model = options.model || 'gemini-2.5-flash';
  
  try {
    const config = {
      model,
      contents: prompt,
      config: {
        temperature: options.temperature ?? 0.7,
        ...(options.systemInstruction && { systemInstruction: options.systemInstruction })
      }
    };

    const response = await ai.models.generateContent(config);
    
    if (response && response.text) {
      return response.text;
    } else {
      throw new Error('Empty response received from Gemini.');
    }
  } catch (error) {
    console.error('[ERROR] Gemini Text Generation failed:', error);
    throw error;
  }
};

module.exports = {
  getAI,
  generateText
};
