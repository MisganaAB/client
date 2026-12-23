import { useCallback, useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { api } from "../services/api";
import "./TableManager.css";

export default function TableManager() {
  const [tables, setTables] = useState([]);
  const [tableNumber, setTableNumber] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [networkHost, setNetworkHost] = useState(() => {
    if (typeof window !== "undefined") {
      return window.location.origin;
    }
    return "";
  });

  const loadTables = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.getTables();
      setTables(response.data || []);
    } catch (loadError) {
      try {
        const fallback = await api.getAvailableTables();
        const fallbackTables = fallback.data?.tables || fallback.data || [];
        setTables(fallbackTables);
      } catch {
        setError(loadError.message || "Could not load tables");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(loadTables);
  }, [loadTables]);

  async function handleCreate(event) {
    event.preventDefault();
    const parsedNumber = Number(tableNumber);
    if (!Number.isInteger(parsedNumber) || parsedNumber < 1) {
      setError("Enter a positive whole table number.");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    try {
      await api.createTable(parsedNumber);
      setTableNumber("");
      setNotice(`Table ${parsedNumber} created with a unique QR code.`);
      await loadTables();
    } catch (createError) {
      setError(createError.message || "Could not create table");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(table) {
    setError("");
    setNotice("");
    try {
      const response = await api.setTableActive(table.id, !table.active);
      setTables((current) =>
        current.map((item) => item.id === table.id ? response.data : item),
      );
      setNotice(`Table ${table.table_number} ${response.data.active ? "activated" : "deactivated"}.`);
    } catch (toggleError) {
      setError(toggleError.message || "Could not update table status");
    }
  }

  async function handleCopy(url, number) {
    try {
      await navigator.clipboard.writeText(url);
      setNotice(`QR link for table ${number} copied.`);
    } catch {
      setError("Clipboard access is unavailable in this browser.");
    }
  }

  const activeCount = tables.filter((table) => table.active).length;
  const linkedCount = tables.filter((table) => table.active && table.qr_token).length;

  return (
    <section className="table-manager" aria-label="Table management">
      <div className="table-manager-heading">
        <div>
          <p className="table-manager-kicker">FLOOR SETUP</p>
          <h2>Tables &amp; QR codes</h2>
          <p className="table-manager-description">
            Every table gets its own permanent scan link. Deactivated links stop accepting new visits.
          </p>
        </div>
        <form className="table-create-form" onSubmit={handleCreate}>
          <label htmlFor="new-table-number">New table</label>
          <div className="table-create-controls">
            <input
              id="new-table-number"
              type="number"
              min="1"
              step="1"
              value={tableNumber}
              onChange={(event) => setTableNumber(event.target.value)}
              placeholder="Table number"
              required
            />
            <button type="submit" disabled={saving}>
              {saving ? "Creating..." : "+ Add table"}
            </button>
          </div>
        </form>
      </div>

      <div className="table-manager-stats" aria-label="Table totals">
        <div><span>Active</span><strong>{activeCount}</strong></div>
        <div><span>QR links live</span><strong>{linkedCount}</strong></div>
        <div><span>Total tables</span><strong>{tables.length}</strong></div>
      </div>

      {error && <p className="table-manager-message error" role="alert">{error}</p>}
      {notice && <p className="table-manager-message success" role="status">{notice}</p>}

      <div style={{ display: "flex", alignItems: "center", gap: "10px", margin: "16px 0", flexWrap: "wrap", fontSize: "13px" }}>
        <span style={{ fontWeight: 600, color: "var(--card-title, #333)" }}>🔗 QR Link Host:</span>
        <input
          type="text"
          value={networkHost}
          onChange={(e) => setNetworkHost(e.target.value)}
          style={{ padding: "6px 10px", borderRadius: "6px", border: "1px solid #ccc", minWidth: "240px", fontSize: "13px" }}
          placeholder={window.location.origin}
        />
        <button
          type="button"
          onClick={() => setNetworkHost(window.location.origin)}
          style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #ccc", background: "#f0f0f0", cursor: "pointer", fontSize: "12px" }}
        >
          Use Current Host ({window.location.origin})
        </button>
        <button
          type="button"
          onClick={() => setNetworkHost("http://10.6.157.55:5173")}
          style={{ padding: "6px 12px", borderRadius: "6px", border: "1px solid #bae6fd", background: "#f0f9ff", color: "#0369a1", cursor: "pointer", fontSize: "12px", fontWeight: 600 }}
        >
          Use Wi-Fi IP (10.6.157.55:5173)
        </button>
      </div>

      {loading ? (
        <p className="table-manager-empty">Loading tables...</p>
      ) : tables.length === 0 ? (
        <div className="table-manager-empty">
          <strong>No tables yet</strong>
          <span>Create a table to generate its unique customer QR code.</span>
        </div>
      ) : (
        <div className="managed-table-grid">
          {tables.map((table) => {
            const token = table.qr_token || table.id;
            const baseUrl = (networkHost && networkHost.trim()) ? networkHost.trim().replace(/\/+$/, "") : window.location.origin;
            const menuUrl = `${baseUrl}/table/${encodeURIComponent(token)}`;
            return (
              <article className={`managed-table ${table.active ? "" : "inactive"}`} key={table.id}>
                <div className="managed-table-header">
                  <div>
                    <span className={`managed-table-state ${table.active ? "active" : "inactive"}`}>
                      <i /> {table.active ? "Active" : "Inactive"}
                    </span>
                    <h3>Table {table.table_number}</h3>
                  </div>
                  <button
                    className="table-toggle-button"
                    type="button"
                    onClick={() => handleToggle(table)}
                    aria-label={`${table.active ? "Deactivate" : "Activate"} table ${table.table_number}`}
                  >
                    {table.active ? "Deactivate" : "Activate"}
                  </button>
                </div>
                <div className="table-qr-frame">
                  {token ? (
                    <QRCodeSVG value={menuUrl} size={156} level="H" includeMargin />
                  ) : (
                    <span className="table-qr-missing">QR unavailable</span>
                  )}
                </div>
                <p className="table-qr-caption">Scan to open this table's menu</p>
                <label className="table-link-label" htmlFor={`table-link-${table.id}`}>TABLE LINK</label>
                <input
                  id={`table-link-${table.id}`}
                  className="table-link-value"
                  value={menuUrl}
                  readOnly
                  onFocus={(event) => event.target.select()}
                />
                <button
                  className="table-copy-button"
                  type="button"
                  onClick={() => handleCopy(menuUrl, table.table_number)}
                  disabled={!token}
                >
                  Copy QR link
                </button>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}