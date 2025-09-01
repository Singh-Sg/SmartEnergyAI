import { getCookie, parseJwt } from "../jwtUtils";

const sidebarMenu = [
  { icon: "★", label: "Favorite" },
  { icon: "⏰", label: "Recent Devices" },
  { icon: "👥", label: "Shared with me", badge: 2 },
  { icon: "📁", label: "All Devices", active: true }
];

const mailMenu = [
  { icon: "✉️", label: "Inbox" },
  { icon: "➡️", label: "Sent" },
  { icon: "⭐", label: "Starred" }
];

function Sidebar({ activeSection = "All Devices" }) {
  const token = getCookie("access_token");
  const payload = parseJwt(token);
  const username = payload?.username || "User";
  return (
    <aside style={{ width: 260, background: "linear-gradient(135deg, #6a11cb 0%, #2575fc 100%)",color: "#fff", display: "flex", flexDirection: "column", padding: "36px 0 0 0", boxShadow: "2px 0 16px #2575fc22", minHeight: "100vh" }}>
      <div style={{ padding: "0 32px", marginBottom: 36 }}>
        <div style={{ fontWeight: 700, fontSize: 22, marginBottom: 6 }}>Energy Cabinet</div>
        <div style={{ fontSize: 15, opacity: 0.85 }}>{username}</div>
      </div>
      <div style={{ flexGrow: 1, padding: "0 32px" }}>
        <div style={{ fontSize: 12, letterSpacing: "1px", marginBottom: 10, opacity: 0.8 }}>DEVICES</div>
        {sidebarMenu.map((item) => (
          <div
            key={item.label}
            style={{
              display: "flex",
              alignItems: "center",
              padding: "8px 0 8px 5px",
              fontWeight: item.label === activeSection ? 700 : 500,
              background: item.label === activeSection ? "#fff" : "none",
              color: item.label === activeSection ? "#2575fc" : "inherit",
              borderRadius: item.label === activeSection ? "8px 0 0 8px" : 0,
              position: "relative"
            }}
          >
            <span style={{ fontSize: 17, marginRight: 10 }}>{item.icon}</span>
            {item.label}
            {item.badge && (
              <span style={{
                background: "#e53935",
                color: "#fff",
                fontWeight: 600,
                borderRadius: 12,
                padding: "2px 7px",
                fontSize: 12,
                marginLeft: 10
              }}>{item.badge}</span>
            )}
          </div>
        ))}

        <div style={{ fontSize: 12, letterSpacing: "1px", margin: "28px 0 10px 0", opacity: 0.8 }}>MAIL</div>
        {mailMenu.map((item) => (
          <div key={item.label} style={{display: "flex",alignItems: "center",padding: "8px 0 8px 5px",fontWeight: 500,color: "#fff"}}>
            <span style={{ fontSize: 17, marginRight: 10 }}>{item.icon}</span>
            {item.label}
          </div>
        ))}
      </div>
    </aside>
  );
}

export default Sidebar;