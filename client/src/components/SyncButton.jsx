import { useState } from "react";

function SyncButton() {
  const [syncing, setSyncing] = useState(false);
  const [toast, setToast] = useState(null);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/sync", { method: "POST" });
      const data = await res.json();
      setToast({ type: data.status === "ok" ? "success" : "error", message: data.message });
    } catch {
      setToast({ type: "error", message: "Sync failed — server unreachable" });
    }
    setSyncing(false);
    setTimeout(() => setToast(null), 4000);
  };

  return (
    <>
      <button
        className={`sync-btn ${syncing ? "syncing" : ""}`}
        onClick={handleSync}
        disabled={syncing}
        title="Sync with Google Sheets"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M1.5 8a6.5 6.5 0 0 1 11.48-4.17M14.5 8a6.5 6.5 0 0 1-11.48 4.17" />
          <polyline points="13 1.5 13 4.5 10 4.5" />
          <polyline points="3 14.5 3 11.5 6 11.5" />
        </svg>
        {syncing ? "Syncing..." : "Sync"}
      </button>
      {toast && (
        <div className={`toast ${toast.type}`}>{toast.message}</div>
      )}
    </>
  );
}

export default SyncButton;
