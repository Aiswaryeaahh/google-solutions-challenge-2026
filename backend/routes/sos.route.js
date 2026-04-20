const express = require('express');
const router = express.Router();
const aiService = require('../services/ai.service');
const firebaseService = require('../services/firebase.service');

// POST /api/sos
router.post('/', async (req, res) => {
    try {
        const hazardEvent = req.body;
        if (!hazardEvent || !hazardEvent.type || !hazardEvent.location) {
            return res.status(400).json({ error: "Invalid hazard event payload. Must include 'type' and 'location'." });
        }

        console.log("[SOS Route] Received hazard event", hazardEvent);

        // 1. Send it to Gemini to get safety plan
        const evacuationPlan = await aiService.generateEvacuationPlan(hazardEvent);
        
        console.log("[SOS Route] Generated plan:", evacuationPlan);

        // 2. Push to Firebase to broadcast to all clients
        const broadcastPayload = {
            trigger: hazardEvent,
            plan: evacuationPlan
        };
        const publishResult = await firebaseService.publishEvent('routes', broadcastPayload);

        res.json({ success: true, plan: evacuationPlan, publishResult });
        
    } catch (error) {
        console.error("[SOS Route] Error processing event:", error);
        res.status(500).json({ error: "Internal Server Error during SOS processing." });
    }
});

module.exports = router;
