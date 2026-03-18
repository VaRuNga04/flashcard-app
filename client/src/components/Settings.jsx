import { useState, useEffect } from "react";

function Settings({ onBack }) {
  const [status, setStatus] = useState(null);
  const [clientId, setClientId] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [sheets, setSheets] = useState([]);
  const [selectedSheet, setSelectedSheet] = useState(null);
  const [tabs, setTabs] = useState([]);
  const [selectedTab, setSelectedTab] = useState("Sheet1");
  const [loading, setLoading] = useState(true);
  const [creatingSheet, setCreatingSheet] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  };

  // Check auth status on mount (and after OAuth redirect)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("auth") === "success") {
      window.history.replaceState({}, "", "/");
    } else if (params.get("auth") === "error") {
      showToast("error", params.get("message") || "Authentication failed");
      window.history.replaceState({}, "", "/");
    }

    fetch("/api/auth/status")
      .then((r) => r.json())
      .then((data) => {
        setStatus(data);
        setLoading(false);
        if (data.isAuthenticated) {
          loadSheets();
        }
      });
  }, []);

  const loadSheets = async () => {
    try {
      const res = await fetch("/api/config/sheets");
      if (res.ok) {
        const data = await res.json();
        setSheets(data);
      }
    } catch {
      /* ignore */
    }
  };

  const saveCredentials = async () => {
    const res = await fetch("/api/auth/credentials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId, clientSecret }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      setStatus((s) => ({ ...s, hasClientCredentials: true }));
      showToast("success", "Credentials saved!");
    } else {
      showToast("error", data.message);
    }
  };

  const connectGoogle = async () => {
    const res = await fetch("/api/auth/url");
    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    } else {
      showToast("error", data.message || "Failed to get auth URL");
    }
  };

  const disconnect = async () => {
    await fetch("/api/auth/disconnect", { method: "POST" });
    setStatus((s) => ({ ...s, isAuthenticated: false, sheetId: null }));
    setSheets([]);
    setSelectedSheet(null);
    showToast("success", "Disconnected");
  };

  const handleSelectSheet = async (sheet) => {
    setSelectedSheet(sheet);
    // Load tabs for this sheet
    try {
      const res = await fetch(`/api/config/sheets/${sheet.id}/tabs`);
      if (res.ok) {
        const data = await res.json();
        setTabs(data);
        setSelectedTab(data[0] || "Sheet1");
      }
    } catch {
      setTabs(["Sheet1"]);
    }
  };

  const confirmSheet = async () => {
    if (!selectedSheet) return;
    const res = await fetch("/api/config/sheets/select", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sheetId: selectedSheet.id, sheetName: selectedTab }),
    });
    const data = await res.json();
    if (data.status === "ok") {
      setStatus((s) => ({ ...s, sheetId: selectedSheet.id, sheetName: selectedTab }));
      showToast("success", `Connected to "${selectedSheet.name}"! You can now sync.`);
    }
  };

  const createNewSheet = async () => {
    setCreatingSheet(true);
    try {
      const res = await fetch("/api/config/sheets", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: "Flashcards" }),
      });
      const data = await res.json();
      if (data.status === "ok") {
        // Auto-select the new sheet
        const newSheet = { id: data.id, name: data.name };
        setSheets((prev) => [newSheet, ...prev]);
        setSelectedSheet(newSheet);
        setTabs(["Sheet1"]);
        setSelectedTab("Sheet1");
        // Auto-confirm
        await fetch("/api/config/sheets/select", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ sheetId: data.id, sheetName: "Sheet1" }),
        });
        setStatus((s) => ({ ...s, sheetId: data.id, sheetName: "Sheet1" }));
        showToast("success", "Created & connected \"Flashcards\" sheet!");
      } else {
        showToast("error", data.message || "Failed to create spreadsheet");
      }
    } catch {
      showToast("error", "Failed to create spreadsheet");
    }
    setCreatingSheet(false);
  };

  if (loading) return <div className="loading">Loading settings...</div>;

  // Determine which step the user is on
  const step = !status.hasClientCredentials ? 1
    : !status.isAuthenticated ? 2
    : !status.sheetId ? 3
    : 4; // All done

  return (
    <div className="settings">
      <button className="btn btn-secondary" onClick={onBack} style={{ marginBottom: 24 }}>
        &#8592; Back
      </button>
      <h2>Google Sheets Setup</h2>
      <p className="subtitle">Connect your flashcards to Google Sheets in 3 easy steps.</p>

      {/* Progress indicator */}
      <div className="setup-steps">
        <div className={`setup-step ${step >= 1 ? "active" : ""} ${step > 1 ? "done" : ""}`}>
          <div className="step-dot">{step > 1 ? "\u2713" : "1"}</div>
          <span>API Keys</span>
        </div>
        <div className="step-line" />
        <div className={`setup-step ${step >= 2 ? "active" : ""} ${step > 2 ? "done" : ""}`}>
          <div className="step-dot">{step > 2 ? "\u2713" : "2"}</div>
          <span>Authorize</span>
        </div>
        <div className="step-line" />
        <div className={`setup-step ${step >= 3 ? "active" : ""} ${step > 3 ? "done" : ""}`}>
          <div className="step-dot">{step > 3 ? "\u2713" : "3"}</div>
          <span>Choose Sheet</span>
        </div>
      </div>

      {/* Step 1: OAuth Client Credentials */}
      {step === 1 && (
        <div className="settings-section">
          <h3>Enter Google OAuth Credentials</h3>
          <p className="section-hint">
            Go to <strong>Google Cloud Console</strong> &rarr; APIs &amp; Services &rarr; Credentials &rarr; Create OAuth Client ID (Web application).
            Add <code>http://localhost:3001/api/auth/callback</code> as an authorized redirect URI.
          </p>
          <div className="form-group">
            <label>Client ID</label>
            <input
              type="text"
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              placeholder="xxxx.apps.googleusercontent.com"
            />
          </div>
          <div className="form-group">
            <label>Client Secret</label>
            <input
              type="text"
              value={clientSecret}
              onChange={(e) => setClientSecret(e.target.value)}
              placeholder="GOCSPX-xxxx"
            />
          </div>
          <button
            className="btn btn-primary"
            onClick={saveCredentials}
            disabled={!clientId || !clientSecret}
          >
            Save &amp; Continue
          </button>
        </div>
      )}

      {/* Step 2: Authorize with Google */}
      {step === 2 && (
        <div className="settings-section">
          <h3>Authorize with Google</h3>
          <p className="section-hint">
            Click below to sign in with your Google account and grant access to your spreadsheets.
          </p>
          <button className="btn btn-google" onClick={connectGoogle}>
            <svg width="18" height="18" viewBox="0 0 18 18" style={{ marginRight: 8 }}>
              <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
              <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
              <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.997 8.997 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" />
              <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" />
            </svg>
            Sign in with Google
          </button>
        </div>
      )}

      {/* Step 3: Choose or create a sheet */}
      {step === 3 && (
        <div className="settings-section">
          <h3>Choose a Spreadsheet</h3>
          <p className="section-hint">
            Pick an existing spreadsheet or create a new one for your flashcards.
          </p>

          <button
            className="btn btn-primary"
            onClick={createNewSheet}
            disabled={creatingSheet}
            style={{ marginBottom: 20 }}
          >
            {creatingSheet ? "Creating..." : "+ Create New \"Flashcards\" Sheet"}
          </button>

          {sheets.length > 0 && (
            <>
              <p style={{ color: "#6b6b78", fontSize: "0.82rem", marginBottom: 12 }}>
                Or select an existing spreadsheet:
              </p>
              <div className="sheet-list">
                {sheets.map((sheet) => (
                  <div
                    key={sheet.id}
                    className={`sheet-item ${selectedSheet?.id === sheet.id ? "selected" : ""}`}
                    onClick={() => handleSelectSheet(sheet)}
                  >
                    <div className="sheet-icon">
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                        <rect x="2" y="2" width="16" height="16" rx="2" stroke="#34d399" strokeWidth="1.5" />
                        <line x1="2" y1="7" x2="18" y2="7" stroke="#34d399" strokeWidth="1" />
                        <line x1="2" y1="12" x2="18" y2="12" stroke="#34d399" strokeWidth="1" />
                        <line x1="8" y1="2" x2="8" y2="18" stroke="#34d399" strokeWidth="1" />
                      </svg>
                    </div>
                    <div className="sheet-info">
                      <span className="sheet-name">{sheet.name}</span>
                    </div>
                    {selectedSheet?.id === sheet.id && (
                      <span className="sheet-check">{"\u2713"}</span>
                    )}
                  </div>
                ))}
              </div>

              {selectedSheet && tabs.length > 1 && (
                <div className="form-group" style={{ marginTop: 16 }}>
                  <label>Tab</label>
                  <select
                    value={selectedTab}
                    onChange={(e) => setSelectedTab(e.target.value)}
                    className="form-select"
                  >
                    {tabs.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedSheet && (
                <button className="btn btn-primary" onClick={confirmSheet} style={{ marginTop: 12 }}>
                  Use "{selectedSheet.name}"
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Step 4: All connected */}
      {step === 4 && (
        <div className="settings-section">
          <div className="connected-status">
            <span className="status-badge connected">&#10003; Connected</span>
            <p style={{ marginTop: 12, color: "#9ca3af", fontSize: "0.9rem" }}>
              Syncing with sheet: <strong style={{ color: "#e0e0e6" }}>{status.sheetName}</strong>
            </p>
            <p style={{ color: "#5c5c68", fontSize: "0.8rem", marginTop: 4 }}>
              Use the Sync button in the header to sync your cards.
            </p>
          </div>
          <div className="settings-actions" style={{ marginTop: 20 }}>
            <button className="btn btn-secondary" onClick={() => {
              setStatus((s) => ({ ...s, sheetId: null }));
            }}>
              Change Sheet
            </button>
            <button className="btn btn-danger" onClick={disconnect}>
              Disconnect Google
            </button>
          </div>
        </div>
      )}

      {toast && <div className={`toast ${toast.type}`}>{toast.message}</div>}
    </div>
  );
}

export default Settings;
