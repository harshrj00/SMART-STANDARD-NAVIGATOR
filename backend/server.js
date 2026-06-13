import express from 'express';
import cors from 'cors';
import multer from 'multer';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Set up Multer for handling file uploads in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// Initialize Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const PROMPT = `Analyze this product label carefully.

Check for:
1. spelling mistakes
2. fake-looking branding
3. suspicious marketing claims
4. missing certification indicators
5. packaging inconsistencies
6. consumer safety concerns

Return your response strictly in the following JSON format (no markdown formatting, just raw JSON):
{
  "riskLevel": "Low" | "Medium" | "High",
  "mainProblems": ["problem 1", "problem 2"],
  "safetyRecommendation": "your recommendation here",
  "isLikelyFake": true | false,
  "confidenceScore": 85
}

Keep response simple and readable.`;

app.post('/analyze', upload.array('images', 5), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No images uploaded.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is not configured.' });
    }

    const imageParts = req.files.map((file) => {
      const base64Image = file.buffer.toString('base64');
      return {
        inlineData: {
          data: base64Image,
          mimeType: file.mimetype
        },
      };
    });

    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    // Call Gemini API with multiple images
    const result = await model.generateContent([PROMPT, ...imageParts]);
    const responseText = result.response.text();
    
    // Clean up response if it contains markdown formatting blocks
    let cleanedResponse = responseText.trim();
    if (cleanedResponse.startsWith('```json')) {
      cleanedResponse = cleanedResponse.substring(7, cleanedResponse.length - 3).trim();
    } else if (cleanedResponse.startsWith('```')) {
      cleanedResponse = cleanedResponse.substring(3, cleanedResponse.length - 3).trim();
    }

    try {
      const parsedData = JSON.parse(cleanedResponse);
      return res.json(parsedData);
    } catch (parseError) {
      console.error('Failed to parse Gemini response as JSON:', cleanedResponse);
      return res.status(500).json({ error: 'Failed to parse AI response.', rawResponse: cleanedResponse });
    }
  } catch (error) {
    console.error('Error analyzing image:', error);
    return res.status(500).json({ error: 'An error occurred during analysis.' });
  }
});

app.listen(port, () => {
  console.log(`Backend server running on http://localhost:${port}`);
});
