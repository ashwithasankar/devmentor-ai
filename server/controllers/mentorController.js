const { generateText } = require('../services/geminiService');

const chatWithMentor = async (req, res, next) => {
  try {
    const {
      message,
      courseName,
      topicName,
      language,
      conversationHistory = [],
    } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Message is required.',
      });
    }

    const conversationContext = conversationHistory
      .slice(-6)
      .map((item) => {
        const role =
          item.role === 'model' ? 'AI Mentor' : 'Student';

        return `${role}: ${item.content}`;
      })
      .join('\n');

    const prompt = `
You are DevMentor AI, an expert and friendly programming mentor.

Your role is to help students understand programming concepts clearly.

Student details:
Course: ${courseName || 'Not specified'}
Topic: ${topicName || 'Not specified'}
Programming language: ${language || 'Not specified'}

Previous conversation:
${conversationContext || 'No previous conversation'}

Student question:
${message}

Instructions:
- Give a clear and helpful answer.
- Explain concepts step by step when necessary.
- Use simple language.
- Include code examples when useful.
- Do not be unnecessarily verbose.
- Be encouraging like a professional programming mentor.
`;

    const response = await generateText(prompt, {
      temperature: 0.7,
      systemInstruction:
        'You are an expert AI programming mentor for DevMentor AI.',
    });

    return res.status(200).json({
      success: true,
      data: {
        response,
        insights: {
          codeQuality:
            'Continue practicing and focus on understanding the underlying concept.',
          commonMistakes:
            'Avoid memorizing code without understanding how and why it works.',
          suggestedConcepts: topicName
            ? `Continue exploring ${topicName}.`
            : 'Ask the mentor for the next concept to learn.',
        },
      },
    });
  } catch (error) {
    console.error('[MENTOR ERROR]', error);

    next(error);
  }
};

module.exports = {
  chatWithMentor,
};