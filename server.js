require('dotenv').config();
const express = require('express');
const path = require('path');
const multer = require('multer');
const pdfParse = require('pdf-parse');
const Tesseract = require('tesseract.js');

const app = express();
const PORT = process.env.PORT || 3000;
const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODEL = process.env.OPENROUTER_MODEL || 'google/gemini-2.5-flash';

// Configure multer for file uploads (in-memory)
const storage = multer.memoryStorage();
const upload = multer({ 
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Helper to extract text from files
async function extractTextFromFile(file) {
  if (!file) return '';
  
  try {
    if (file.mimetype === 'application/pdf') {
      const data = await pdfParse(file.buffer);
      return data.text;
    } else if (file.mimetype.startsWith('image/')) {
      // Use Tesseract OCR for images
      const result = await Tesseract.recognize(file.buffer, 'eng');
      return result.data.text;
    }
  } catch (error) {
    console.error('File parsing error:', error);
    return 'Error extracting text from file.';
  }
  return '';
}

app.post('/api/generate-study-material', upload.single('referenceFile'), async (req, res) => {
  const { subject } = req.body;
  
  if (!subject) {
    return res.status(400).json({ error: 'Subject is required.' });
  }

  if (!OPENROUTER_API_KEY) {
    return res.status(500).json({ error: 'Server missing OpenRouter API key.' });
  }

  // Extract text if a file was uploaded
  let referenceText = await extractTextFromFile(req.file);
  
  // Truncate text to avoid exceeding token limits (approx 15,000 chars)
  if (referenceText.length > 15000) {
    referenceText = referenceText.substring(0, 15000) + '... [TRUNCATED]';
  }

  const systemMessage = 'You are an expert EdTech AI tutor. Provide clean, well-formatted Markdown. You must strictly follow the 4 structural steps requested by the user, using exactly the headers provided so the frontend can parse them.';
  
  const userMessage = `
Generate comprehensive study material for the subject: "${subject}".
${referenceText ? `Here is the reference material provided by the student:\n"""\n${referenceText}\n"""\n\nBase your generation heavily on this material.` : 'No reference material provided. Rely on your general knowledge.'}

You must format your response exactly with these 4 headings:

===CHAIN_1===
(List and identify the 5 most important subtopics)

===CHAIN_2===
(Explain each of the 5 subtopics in simple, easy-to-understand language)

===CHAIN_3===
(Generate exactly two MCQs for each subtopic, including the correct answer)

===CHAIN_4===
(Create a final concise revision sheet with bullet points for quick review)
`;

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: OPENROUTER_MODEL,
        messages: [
          { role: 'system', content: systemMessage },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.3
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      return res.status(response.status).json({ error: 'AI API Error: ' + (errorData.error?.message || 'Unknown error') });
    }

    const data = await response.json();
    const resultText = data.choices?.[0]?.message?.content;

    res.json({ result: resultText });
  } catch (error) {
    console.error('Server error:', error);
    res.status(500).json({ error: 'Failed to generate study material. Network error.' });
  }
});

app.listen(PORT, () => console.log(`Study Generator running at http://localhost:${PORT}`));