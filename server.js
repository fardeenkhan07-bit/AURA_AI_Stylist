const express = require('express');
const multer = require('multer');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const axios = require('axios');
const cors = require('cors'); 
require('dotenv').config();

const app = express();
app.use(cors()); 
app.use(express.json());

const upload = multer({ storage: multer.memoryStorage() });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

app.post('/analyze', upload.single('outfitImage'), async (req, res) => {
    try {
        const { city } = req.body;
        
        // Optional Weather Check
        let weatherInfo = "Unknown weather condition";
        if (process.env.WEATHER_API_KEY && process.env.WEATHER_API_KEY !== 'undefined') {
            try {
                const weatherRes = await axios.get(`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${process.env.WEATHER_API_KEY}`);
                weatherInfo = `${weatherRes.data.main.temp}°C and ${weatherRes.data.weather[0].description}`;
            } catch (wErr) {
                console.log("Could not fetch weather, skipping...");
            }
        }

        // Prepare Gemini with a strict System Instruction (Prompt Engineering)
        const model = genAI.getGenerativeModel({ 
            model: "gemini-2.5-flash",
            systemInstruction: `You are 'Aura', an elite, high-end personal fashion stylist in 2026. 
            Tone: Professional, chic, and encouraging.
            CRITICAL RULE: You only answer questions about fashion, clothing, style, and outfit analysis. If the user asks about anything else (like math, coding, or history), politely refuse and guide the conversation back to fashion.`
        });
        
        //Process Request (also Handle both Image+Text AND Text-Only safely to prevent crashes)
        let aiPayload = []; 
        const contextPrompt = `The user is in or going to: ${city}. The weather is currently: ${weatherInfo}.`;

        if (req.file) {
            // If the user uploaded an image then process the buffer safely
            const imageData = {
                inlineData: { 
                    data: req.file.buffer.toString('base64'), 
                    mimeType: req.file.mimetype 
                }
            };
            aiPayload.push(contextPrompt + " Analyze this uploaded outfit. Is it suitable? Is it trending? Provide a concise, stylish recommendation.");
            aiPayload.push(imageData); 
        } else {
            // If no image, just ask for general advice based on the city/weather
            aiPayload.push(contextPrompt + " The user didn't upload an outfit image. Please provide a concise, stylish outfit recommendation for this location and weather based on current trends.");
        }

        // Send to Gemini
        const result = await model.generateContent(aiPayload);
        res.json({ advice: result.response.text() });

    } catch (err) {
        console.error("BACKEND ERROR:", err.message); 
        res.status(500).json({ error: "Something went wrong with the AI analysis." });
    }
});

// THE ALARMS & HEARTBEAT 
const server = app.listen(3000, () => {
    console.log("Fashion Backend live on port 3000... I am awake and listening!");
});

server.on('error', (error) => console.error("🚨 SERVER CRASHED:", error));
server.on('close', () => console.log("🚨 SOMETHING FORCED THE SERVER TO CLOSE!"));

setInterval(() => {
    console.log("Heartbeat 💓 ... I am still awake and waiting for a photo or prompt.");
}, 5000);