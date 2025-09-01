import React, { useState } from "react";
import { getCookie } from "../jwtUtils";
import { Link } from "react-router-dom";
import Sidebar from "./sideBar";

const deviceIcons = {
  plug: "🔌",
  fridge: "🧊",
  heater: "🔥",
  ac: "❄️",
  lamp: "💡"
};

function DeviceList() {
  const [devices, setDevices] = useState([]);

  const fetchDevicesName = () => {
    const token = getCookie("access_token");
    fetch("http://127.0.0.1:8000/api/devices/", {
      headers: token ? { "Authorization": `Bearer ${token}` } : {}
    })
      .then(res => res.json())
      .then(data => {
        const mapped = Array.isArray(data) ? data.map(d => ({ id: d.id, name: d.name, type: d.slug, owner: "-", usage: d.total_kwh, updated: "-" })) : [];
        setDevices(mapped);
      })
      .catch(() => setDevices([]));
  }

  React.useEffect(() => {
    fetchDevicesName();
  }, []);


  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({name: "", type: "plug", usage: ""});

  async function handleAddDevice(e) {
    e.preventDefault();
    try {
      const token = getCookie("access_token");
      const response = await fetch("http://127.0.0.1:8000/api/devices/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: form.name,
          slug: form.name,
        })
      });

      if (response.status === 401) {
        window.location.assign('/login');
        return;
      }

      const data = await response.json();

      setShowModal(false);
      alert("Device added successfully");
      setForm({ name: "", type: "plug", usage: "" });
      fetchDevicesName();

  } catch (error) {
    console.error("Error adding device:", error);
  }
}

  return (
  <div style={{ display: "flex", minHeight: "100vh", background: "#f7f7fa", width: "100vw" }}>
      <Sidebar activeSection="All Devices" />

      <main style={{ flexGrow: 1, padding: "36px 40px" }}>
        <div style={{
          display: "flex",
          alignItems: "center",
          marginBottom: 30,
          borderBottom: "1px solid #e0e0e0",
          paddingBottom: 18
        }}>
          <div style={{
            fontWeight: 700,
            fontSize: 23,
            color: "#2575fc",
            letterSpacing: "1px"
          }}>
            All Devices
          </div>
          <div style={{ marginLeft: "auto" }}>
            <button
              style={{
                background: "#2575fc",
                color: "#fff",
                border: "none",
                borderRadius: 8,
                padding: "9px 22px",
                fontWeight: 600,
                fontSize: 16,
                boxShadow: "0 2px 12px #2575fc44",
                cursor: "pointer"
              }}
              onClick={() => setShowModal(true)}
            >
              + Add Device
            </button>
          </div>
        </div>
        {/* Device List Table */}
        <div style={{
          background: "#fff",
          borderRadius: 14,
          boxShadow: "0 8px 24px #00000011",
          overflow: "hidden"
        }}>
          <table style={{
            width: "100%",
            borderCollapse: "collapse",
            fontSize: 16
          }}>
            <thead>
              <tr style={{
                background: "#f7f7fa",
                color: "#2575fc",
                fontWeight: 700
              }}>
                <th style={{ textAlign: "left", padding: "14px 24px" }}>Device</th>
                <th style={{ textAlign: "left" }}>Usage</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(device => (
                <tr key={device.id}
                  style={{
                    borderBottom: "1px solid #f0f0f0",
                    transition: "background 0.15s"
                  }}
                  className="device-row"
                >
                  <td style={{ padding: "16px 24px" }}>
                    <Link
                      to={`/devices/${device.id}`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        textDecoration: "none",
                        color: "#2575fc",
                        fontWeight: 600
                      }}
                    >
                      <span style={{
                        fontSize: 24,
                        marginRight: 14,
                        opacity: 0.85
                      }}>
                        {deviceIcons[device.type] || "💡"}
                      </span>
                      {device.name}
                    </Link>
                  </td>
                  <td style={{color:"#2575fc"}}>{device.usage}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Device Modal */}
        {showModal && (
          <div style={{
            position: "fixed",
            left: 0, top: 0, right: 0, bottom: 0,
            background: "rgba(30,50,80,0.25)",
            zIndex: 50,
            display: "flex",
            alignItems: "center",
            justifyContent: "center"
          }}>
            <div style={{
              background: "#fff",
              borderRadius: 16,
              width: 350,
              boxShadow: "0 8px 32px #2575fc33",
              padding: "36px 28px",
              position: "relative"
            }}>
              <button
                style={{
                  position: "absolute",
                  right: 18,
                  top: 16,
                  background: "none",
                  border: "none",
                  fontSize: 22,
                  color: "#888",
                  cursor: "pointer"
                }}
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                ×
              </button>
              <div style={{ marginBottom: 25, textAlign: "center" }}>
                <span style={{
                  fontSize: 34,
                  background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",
                  color: "#fff",
                  borderRadius: "50%",
                  padding: "10px 15px",
                  boxShadow: "0 2px 12px #2575fc44"
                }}>➕</span>
                <h3 style={{ color: "#2575fc", fontWeight: 700, margin: "12px 0 0 0" }}>
                  Add a new device
                </h3>
              </div>
              <form onSubmit={handleAddDevice}>
                <div style={{ marginBottom: 18 }}>
                  <label style={{ fontWeight: 600, fontSize: 15, color: "#444" }}>
                    Device Name
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    style={{
                      width: "100%",
                      marginTop: 7,
                      padding: "9px 12px",
                      borderRadius: 8,
                      border: "1px solid #d3d3d3",
                      fontSize: 16
                    }}
                    required
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    width: "100%",
                    background: "linear-gradient(90deg, #6a11cb 0%, #2575fc 100%)",
                    color: "#fff",
                    fontWeight: 600,
                    padding: "12px 0",
                    border: "none",
                    borderRadius: 8,
                    fontSize: 17,
                    boxShadow: "0 2px 12px #2575fc44",
                    cursor: "pointer",
                    transition: "background 0.3s"
                  }}>
                  Add Device
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default DeviceList;