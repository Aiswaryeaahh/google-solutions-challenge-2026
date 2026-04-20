import React, { useState, useEffect } from 'react';
import MapRenderer from '../components/MapRenderer';
import { db, collection, onSnapshot, query, limit, orderBy } from '../services/firebaseClient';

const GuestDashboard = () => {
  const [activeAlert, setActiveAlert] = useState(null);

  useEffect(() => {
    // If db is initialized via valid config, listen to firebase
    if (db) {
        const q = query(collection(db, "routes"), orderBy("timestamp", "desc"), limit(1));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            snapshot.docChanges().forEach((change) => {
                if (change.type === "added") {
                    const data = change.doc.data();
                    setActiveAlert(data.plan);
                }
            });
        });
        return () => unsubscribe();
    }
  }, []);

  const triggerSimulatedSOS = async () => {
    try {
        const res = await fetch('http://localhost:5000/api/sos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                type: "FIRE_ALARM",
                location: "Floor 3, Hallway B"
            })
        });
        const data = await res.json();
        // If Firebase listening isn't working/configured, fallback to setting state manually
        if (data.success) {
            setActiveAlert(data.plan);
        }
    } catch(e) {
        console.error("SOS Trigger failed", e);
        alert("Failed to trigger SOS. Make sure the Node.js backend is running on port 5000.");
    }
  };

  const resetSimulation = () => {
    setActiveAlert(null);
  };

  return (
    <>
      <div className="header-bar">
        <h2 style={{margin:0}}>RCR System (Guest Mode)</h2>
      </div>
      <div className="content">
        {!activeAlert ? (
          <div className="card">
            <h3 style={{color: 'var(--accent-safe)'}}>Status: Secure</h3>
            <p>No active hazard detected in your vicinity.</p>
            <br />
            <button className="btn" onClick={triggerSimulatedSOS}>
                Simulate SOS Trigger
            </button>
          </div>
        ) : (
          <>
            <div className="alert-critical">
                <div className="alert-header">
                ⚠️ HAZARD LEVEL: {activeAlert.hazardLevel || "CRITICAL"}
                </div>
                <div className="instructions">
                <p>🇬🇧 EN: {activeAlert.instructions?.EN || "Evacuate immediately."}</p>
                <p>🇪🇸 ES: {activeAlert.instructions?.ES || "Evacúe inmediatamente."}</p>
                </div>
            </div>
            
            <button className="btn" style={{backgroundColor: 'var(--text-secondary)', marginBottom: '20px', color: 'black'}} onClick={resetSimulation}>
                Reset Environment
            </button>
          </>
        )}

        <div className="card">
            <h3>Evacuation Map</h3>
            <MapRenderer pathCoordinates={activeAlert?.pathCoordinates} />
        </div>
      </div>
    </>
  );
};

export default GuestDashboard;
