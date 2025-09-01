import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getCookie } from "../jwtUtils";

function LoginRegister({ setUser }) {
  function setCookie(name, value, days) {
    const date = new Date();
    date.setTime(date.getTime() + (days*24*60*60*1000));
    document.cookie = `${name}=${value || ""}; expires=${date.toUTCString()}; path=/`;
  }
  const [isRegister, setIsRegister] = useState(false);
  const [inputs, setInputs] = useState({username: "", password: "", email: ""});
  const inputStyle = {width: "100%",marginBottom: 16,padding: "10px 12px",borderRadius: 8,border: "1px solid #d3d3d3",fontSize: 16};
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setInputs(prev => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      if (!isRegister) {
        const response = await fetch("http://127.0.0.1:8000/api/auth/login/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: inputs.username, password: inputs.password })
        });
        const data = await response.json();
        if (data.access) {
          setCookie('access_token', data?.access, 1);
          setCookie('username', data?.username, 1);
          navigate("/devices");
        } else {
          alert(data.detail || "Login failed");
        }
      } else {
        const response = await fetch("http://127.0.0.1:8000/api/auth/users/", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: inputs.username,
            password: inputs.password,
            email: inputs.email
          })
        });
        const data = await response.json();
        if (response.ok) {
          alert("Registration successful! Please login.");
          setIsRegister(false);
          setInputs({ username: "", password: "", email: "" });
        } else {
          alert(data.detail || "Registration failed");
        }
      }
    } catch {
      alert("Network error");
    }
    setLoading(false);
  }

  return (
    <div style={{minHeight: "100vh",minWidth: "100vw",background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",display: "flex", alignItems: "center",justifyContent: "center"}}>
      <div style={{ background: "rgba(255,255,255,0.95)", borderRadius: 16, boxShadow: "0 8px 32px 0 rgba(31, 38, 135, 0.37)", maxWidth: 350, width: "100%", padding: "40px 32px", textAlign: "center"
      }}>
        <div style={{ marginBottom: 24 }}>
          <img src="https://img.icons8.com/fluency/96/energy-meter.png" alt="Energy Meter" style={{ marginBottom: 12 }} />
          
          <h2 style={{ fontWeight: 700, color: "#2575fc", marginBottom: 8, letterSpacing: "1px" }}>
            {isRegister ? "Create Account" : "Welcome Back"}
          </h2>

          <p style={{ color: "#444", fontSize: 16 }}>
            {isRegister ? "Sign up to monitor your energy devices." : "Login to access your dashboard."}
          </p>
        </div>
        <form onSubmit={handleSubmit} autoComplete="off">
          {isRegister && (
              <input placeholder="Email" type="email" value={inputs.email} name="email" required onChange={handleChange} style={inputStyle}/>
            )}
          <input name="username" placeholder="Username" value={inputs.username} required autoFocus onChange={handleChange} style={inputStyle}/>
          <input name="password" type="password" placeholder="Password" value={inputs.password} required onChange={handleChange} style={inputStyle}/>
          <button
            type="submit"
            disabled={loading}
            className="main-btn"
            style={{ opacity: loading ? 0.7 : 1, cursor: loading ? "not-allowed" : "pointer" }}
          >
            {loading ? "Processing..." : isRegister ? "Register" : "Login"}
          </button>
        </form>
        <button
          style={{
            marginTop: 20,
            width: "100%",
            background: "none",
            border: "none",
            color: "#2575fc",
            fontWeight: 600,
            fontSize: 16,
            cursor: "pointer",
            textDecoration: "underline"
          }}
          onClick={() => {
            setIsRegister(r => !r);
            setInputs({ username: "", password: "", email: "" });
          }}
        >
          {isRegister ? "Already have an account? Login" : "New user? Register"}
        </button>
      </div>
    </div>
  );
}

export default LoginRegister;