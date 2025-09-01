import React, { useState } from "react";
import { getCookie } from "../jwtUtils";
import { useParams, Link } from "react-router-dom";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import Sidebar from "./sideBar";
import "../App.css"
const sampleUsage = {
  "1": [
    { date: "2025-08-21", kWh: 1.2 },
    { date: "2025-08-22", kWh: 1.3 },
    { date: "2025-08-23", kWh: 1.1 },
    { date: "2025-08-24", kWh: 1.6 },
    { date: "2025-08-25", kWh: 1.4 },
    { date: "2025-08-26", kWh: 1.5 },
    { date: "2025-08-27", kWh: 1.3 },
  ],
  "2": [
    { date: "2025-08-21", kWh: 2.4 },
    { date: "2025-08-22", kWh: 2.2 },
    { date: "2025-08-23", kWh: 2.0 },
    { date: "2025-08-24", kWh: 2.5 },
    { date: "2025-08-25", kWh: 2.3 },
    { date: "2025-08-26", kWh: 2.1 },
    { date: "2025-08-27", kWh: 2.2 },
  ],
  "3": [
    { date: "2025-08-21", kWh: 0.9 },
    { date: "2025-08-22", kWh: 1.0 },
    { date: "2025-08-23", kWh: 1.1 },
    { date: "2025-08-24", kWh: 1.0 },
    { date: "2025-08-25", kWh: 1.2 },
    { date: "2025-08-26", kWh: 0.8 },
    { date: "2025-08-27", kWh: 0.7 },
  ],
};

const deviceNames = {
  "1": "Living Room Plug",
  "2": "Kitchen Fridge",
  "3": "Bedroom Heater",
};

const deviceIcons = {
  "1": "🔌",
  "2": "🧊",
  "3": "🔥",
};

function DeviceDashboard() {
  const { deviceId } = useParams();
  const [question, setQuestion] = useState("");
  const [response, setResponse] = useState(null);
  const [summary, setSummary] = useState(null);
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return now.toLocaleString('default', { month: 'long' });
  });
  const [showChatModal, setShowChatModal] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const suggestions = [
    "How much energy did my ac use today?",
    "Show me the usage of the AC yesterday",
    "Top consuming devices last week",
    "How much energy did my ac use today?"
  ];

  React.useEffect(() => {
    if (!deviceId) return;
    const token = getCookie("access_token");
    fetch(`http://127.0.0.1:8000/api/devices/${deviceId}/monthly_graph?month=${month}`, {
      headers: token ? { "Authorization": `Bearer ${token}` } : {}
    })
      .then(res => res.json())
      .then(data => setSummary(data))
      .catch(() => setSummary(null));
  }, [deviceId,month]);

  const data = sampleUsage[deviceId || "1"];
  const deviceName = deviceNames[deviceId || "1"];
  const deviceIcon = deviceIcons[deviceId || "1"];

  async function handleAsk(e) {
    e.preventDefault();
    if (!question.trim()) return;
    const token = getCookie("access_token");
    try {
      const res = await fetch("http://127.0.0.1:8000/api/chat/query/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ question })
      });
      const data = await res.json();
      if (res.ok) {
        setResponse(data);
      } else if (data.detail) {
        setResponse(data);
      } else {
        setResponse("No answer received.");
      }
    } catch {
      setResponse("Network error.");
    }
  }

  // Chatbot modal handler
  async function handleChatSubmit(e) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatHistory(h => [...h, { role: "user", text: chatInput }]);
    setChatInput("");
    const token = getCookie("access_token");
    try {
      const res = await fetch("http://127.0.0.1:8000/api/chat/query/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { "Authorization": `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ question: chatInput })
      });
      const data = await res.json();
      if (res.ok && data.answer) {
        setChatHistory(h => [...h, { role: "bot", text: data.answer }]);
      } else if (data.detail) {
        setChatHistory(h => [...h, { role: "bot", text: data.detail }]);
      } else {
        setChatHistory(h => [...h, { role: "bot", text: "No answer received." }]);
      }
    } catch {
      setChatHistory(h => [...h, { role: "bot", text: "Network error." }]);
    }
  }

  function handleSuggestion(s) {
    setChatInput(s);
  }

  return (
    <div className="device-dashboard-root">
      <Sidebar activeSection="All Devices" />
      <main className="device-dashboard-main">
        <div className="device-dashboard-header">
          <div className="device-dashboard-header-info">
            <div className="device-dashboard-device-icon">
              {deviceIcon}
            </div>
            <div>
              <div className="device-dashboard-title">
                {deviceName} Dashboard
              </div>
              <div className="device-dashboard-subtitle">
                Monitoring one month energy usage
              </div>
            </div>
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: 10 }}>
            <Link to="/devices"
              className="main-btn"
              style={{ background: "#2575fc", color: "#fff" ,padding:"8px 12px"}}
            >
              &lt; Back
            </Link>
          </div>
        </div>
        <div className="device-dashboard-card">
          <div className="device-dashboard-summary-row">
            <h4 className="device-dashboard-summary-title">Device Summary</h4>
            <select
              value={month}
              onChange={e => setMonth(e.target.value)}
              className="device-dashboard-month-select"
            >
              {months.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>
          {summary &&  (
            <div className="device-dashboard-summary">
              Device ID: {summary.device_id}<br />
              Total kWh: {summary.total_kwh}
            </div>
          )}
          {(summary && Array.isArray(summary.data) && summary.data.length > 0) ? (
            <div className="device-dashboard-chart-container">
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={summary.data}>
                  <CartesianGrid stroke="#eee" />
                  <XAxis dataKey="date" tickFormatter={d => d.slice(0, 10)} />
                  <YAxis />
                  <Tooltip formatter={value => `${value} kWh`} labelFormatter={d => d.slice(0, 10)} />
                  <Bar dataKey="total_kwh" fill="#2575fc" radius={[6, 6, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="device-dashboard-no-data">
              No usage data available for this month.
            </div>
          )}
        </div>
         <button
              className="main-btn"
              onClick={() => setShowChatModal(true)}
              style={{ padding: "9px 22px" }}
              title="Ask Energy Chatbot"
            >
              💬 Chat
            </button>
      </main>
      {/* Chatbot Modal */}
      {showChatModal && (
        <div className="chat-modal-backdrop">
          <div className="chat-modal">
            <button
              className="chat-modal-close"
              onClick={() => setShowChatModal(false)}
              aria-label="Close"
            >×</button>
            <h3 className="chat-modal-title">Energy Chatbot</h3>
            <div className="chat-modal-suggestions">
              <div className="chat-modal-suggestions-label">Suggestions:</div>
              <div className="chat-modal-suggestions-list">
                {suggestions.map((s, i) => (
                  <button key={i} className="main-btn chat-modal-suggestion-btn" onClick={() => handleSuggestion(s)}>{s}</button>
                ))}
              </div>
            </div>
            <div className="chat-modal-history">
              {chatHistory.map((msg, i) => (
                <div key={i} className={`chat-modal-msg ${msg.role}`}>
                  <span className="chat-modal-msg-text">{msg.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={handleChatSubmit} className="chat-modal-form">
              <input
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                placeholder="Type your question..."
                className="chat-modal-input"
              />
              <button type="submit" className="main-btn chat-modal-ask-btn">Ask</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeviceDashboard;