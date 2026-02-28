# Aura: AI-Powered Personal Stylist 👗✨

A full-stack web application that leverages the Google Gemini 2.5 Flash model to provide personalized, location-aware fashion advice and multimodal outfit analysis. 

## 🚀 Overview
Aura acts as an elite, high-end virtual fashion stylist. Users can chat with Aura about fashion trends, input their travel destinations to get weather-appropriate clothing recommendations, and even upload photos of their outfits for real-time AI critique and styling suggestions.

## ✨ Key Features
* **Generative AI Integration:** Utilizes the Google Gemini REST API to process natural language and generate stylish, contextual responses.
* **Advanced Prompt Engineering:** Implements strict `systemInstructions` on the backend to enforce the AI's persona, ensuring it exclusively answers fashion-related queries and gracefully rejects out-of-scope prompts.
* **Context-Aware Logic:** Integrates the OpenWeatherMap API to dynamically fetch real-time weather conditions for the user's specified city before querying the LLM.
* **Multimodal Image Processing:** Allows users to upload outfit photos. Images are handled securely in-memory using `multer` and passed to the Gemini Vision model.
* **Optimized Frontend UI:** Features a responsive, vanilla JavaScript chat interface with instant local image previews (via `URL.createObjectURL`), asynchronous data fetching (`async/await`), and dynamic loading states.
* **Secure Architecture:** A Node.js/Express backend acts as a secure proxy to protect sensitive API credentials (`.env`) and manage Cross-Origin Resource Sharing (CORS).

## 🛠️ Tech Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
* **Backend:** Node.js, Express.js
* **AI & APIs:** Google Gemini 2.5 Flash API, OpenWeatherMap API