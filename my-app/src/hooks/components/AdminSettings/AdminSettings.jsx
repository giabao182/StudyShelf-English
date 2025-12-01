import React, { useState } from "react";

const AdminSettings = () => {
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSave = () => {
    // Giả lập lưu cài đặt
    setShowSuccess(true);

    // Tự tắt popup sau 2 giây
    setTimeout(() => {
      setShowSuccess(false);
    }, 2000);
  };

  return (
    <div style={styles.container}>
      <h2 style={styles.title}>⚙️ Admin Settings</h2>

      <div style={styles.card}>
        <table style={styles.table}>
          <tbody>

            <tr>
              <td style={styles.label}>Enable Maintenance Mode</td>
              <td style={styles.value}>
                <label className="switch">
                  <input type="checkbox" />
                  <span className="slider round"></span>
                </label>
              </td>
            </tr>

            <tr>
              <td style={styles.label}>Default User Role</td>
              <td style={styles.value}>
                <select style={styles.select}>
                  <option>User</option>
                  <option>Admin</option>
                  <option>Moderator</option>
                </select>
              </td>
            </tr>

            <tr>
              <td style={styles.label}>Items Per Page</td>
              <td style={styles.value}>
                <input type="number" style={styles.input} defaultValue={10} />
              </td>
            </tr>

            <tr>
              <td style={styles.label}>Auto Logout (minutes)</td>
              <td style={styles.value}>
                <input type="number" style={styles.input} defaultValue={30} />
              </td>
            </tr>

          </tbody>
        </table>

        <button style={styles.saveButton} onClick={handleSave}>
          Save Settings
        </button>
      </div>

      {/* Success popup */}
      {showSuccess && (
        <div style={styles.successPopup}>
          <div style={styles.successContent}>
            <span style={styles.icon}>✔</span>
            <span style={styles.msg}>Cập nhật thành công!</span>
          </div>
        </div>
      )}

      {/* Toggle CSS */}
      <style>{`
        .switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 24px;
        }
        .switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }
        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: #ccc;
          transition: .4s;
          border-radius: 34px;
        }
        .slider:before {
          position: absolute;
          content: "";
          height: 18px;
          width: 18px;
          left: 3px;
          bottom: 3px;
          background-color: white;
          transition: .4s;
          border-radius: 50%;
        }
        input:checked + .slider {
          background-color: #4caf50;
        }
        input:checked + .slider:before {
          transform: translateX(26px);
        }
      `}</style>
    </div>
  );
};

const styles = {
  container: {
    padding: "30px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    fontFamily: "sans-serif",
    position: "relative",
  },
  title: {
    marginBottom: "20px",
    fontSize: "26px",
    fontWeight: "600",
  },
  card: {
    width: "600px",
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
  },
  label: {
    padding: "14px 0",
    fontSize: "16px",
    color: "#444",
    fontWeight: "500",
  },
  value: {
    padding: "14px 0",
    textAlign: "right",
  },
  input: {
    width: "120px",
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "15px",
  },
  select: {
    width: "150px",
    padding: "6px 10px",
    borderRadius: "6px",
    border: "1px solid #ccc",
    fontSize: "15px",
  },
  saveButton: {
    width: "100%",
    marginTop: "20px",
    padding: "12px",
    background: "#007bff",
    color: "#fff",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px",
    fontWeight: "600",
    transition: "0.2s",
  },

  // Popup style
  successPopup: {
    position: "fixed",
    top: "20px",
    right: "20px",
    background: "#4caf50",
    padding: "14px 20px",
    borderRadius: "8px",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    boxShadow: "0 4px 10px rgba(0,0,0,0.15)",
    animation: "slideIn .3s ease-out",
    zIndex: 9999,
  },
  successContent: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    fontSize: "16px",
  },
  icon: {
    fontSize: "22px",
    fontWeight: "bold",
  },
  msg: {
    fontSize: "16px",
  },
};

export default AdminSettings;
