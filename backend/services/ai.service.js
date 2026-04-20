const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI;

function initAI() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        console.warn("[AI] No GEMINI_API_KEY provided. Responses will be mocked.");
        return;
    }
    genAI = new GoogleGenerativeAI(apiKey);
}

// Generates instructions and coordinates based on a simulated hazard payload
async function generateEvacuationPlan(hazardEvent) {
    if (!genAI) initAI();
    
    // If we still don't have an API key, we return mocked data
    if (!genAI) {
        console.log("[AI] Returning mock plan due to missing API key.");
        return {
            hazard: hazardEvent.type,
            instructions: { EN: "Evacuate immediately via the main stairs.", ES: "Evacúe inmediatamente por las escaleras principales." },
            pathCoordinates: [
                { lat: 37.7749, lng: -122.4194 },
                { lat: 37.7750, lng: -122.4190 },
                { lat: 37.7751, lng: -122.4185 }
            ]
        };
    }

    try {
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash", generationConfig: { responseMimeType: "application/json" } });
        
        const prompt = `You are a Rapid Crisis Response AI.
Given this hazard event data from a hospital or hotel:
${JSON.stringify(hazardEvent, null, 2)}
Output a JSON response containing:
- hazardLevel: string (e.g. "CRITICAL")
- instructions: object with "EN" and "ES" languages giving brief evacuation directions based on the hazard.
- pathCoordinates: array of { lat, lng } objects representing a safe simulated path away from the hazard zone. Make the path 3 realistic points.
`;

        const result = await model.generateContent(prompt);
        const text = result.response.text();
        return JSON.parse(text);
    } catch (error) {
        console.error("[AI] Generation error", error);
        throw error;
    }
}

module.exports = { initAI, generateEvacuationPlan };
