import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import ShareBar from "../components/ShareBar";
import { getGroupByCode, upsertSubmission, getMySubmission, touchGroupLastVisited } from "../firestore";
import { getName, setName, getTimeOptions } from "../utils";

const TIME_OPTIONS = getTimeOptions();

function WindowCard({ index, window, onChange, onRemove, canRemove }) {
  return (
    <div className="window-card">
      <div className="window-header">
        <span className="label">Window {index + 1}</span>
        {canRemove && (
          <button className="btn btn-ghost btn-sm" onClick={onRemove} style={{ padding: "4px 8px", color: "var(--text-3)" }}>
            ✕
          </button>
        )}
      </div>
      <div className="field-row">
        <div className="field">
          <label className="label">From</label>
          <div className="select-wrap">
            <select
              className="select"
              value={window.from}
              onChange={e => onChange({ ...window, from: e.target.value })}
            >
              {TIME_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="field">
          <label className="label">To</label>
          <div className="select-wrap">
            <select
              className="select"
              value={window.to}
              onChange={e => onChange({ ...window, to: e.target.value })}
            >
              {TIME_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Submit() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [myName, setMyName] = useState(getName());
  const [nameConfirmed, setNameConfirmed] = useState(!!getName());
  const [windows, setWindows] = useState([{ from: "12:00", to: "13:00" }]);
  const [note, setNote] = useState("");
  const [isUpdate, setIsUpdate] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function load() {
      const g = await getGroupByCode(code);
      if (!g) { navigate("/"); return; }
      setGroup(g);
      await touchGroupLastVisited(g.id);

      if (getName()) {
        const existing = await getMySubmission(g.id, getName());
        if (existing) {
          setWindows(existing.windows);
          setNote(existing.note || "");
          setIsUpdate(true);
        }
      }
      setLoading(false);
    }
    load();
  }, [code]);

  const handleConfirmName = () => {
    if (!myName.trim()) return;
    setName(myName.trim());
    setNameConfirmed(true);
    // Load existing submission for this name
    if (group) {
      getMySubmission(group.id, myName.trim()).then(existing => {
        if (existing) {
          setWindows(existing.windows);
          setNote(existing.note || "");
          setIsUpdate(true);
        }
      });
    }
  };

  const addWindow = () => {
    setWindows([...windows, { from: "12:00", to: "13:00" }]);
  };

  const updateWindow = (i, w) => {
    const next = [...windows];
    next[i] = w;
    setWindows(next);
  };

  const removeWindow = (i) => {
    setWindows(windows.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async () => {
    // Validate windows
    for (const w of windows) {
      if (w.from >= w.to) {
        setError("Each window's end time must be after its start time.");
        return;
      }
    }
    setError("");
    setSubmitting(true);
    try {
      await upsertSubmission(group.id, {
        name: getName(),
        windows,
        note,
      });
      navigate(`/room/${code}`);
    } catch (e) {
      setError("Failed to submit. Please try again.");
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="page">
      <div className="page-narrow text-center text-2 mt-32">Loading room…</div>
    </div>
  );

  return (
    <div className="page">
      <div className="page-narrow">
        <Logo />

        <ShareBar code={code} />

        <div className="mt-24 mb-8">
          <p className="text-sm text-2">{group?.name}</p>
          <h2 className="display-sm mt-4">
            {isUpdate ? "Update your windows" : "When are you free?"}
          </h2>
        </div>

        {!nameConfirmed ? (
          <div className="card mt-16">
            <div className="field">
              <label className="label">What's your name?</label>
              <input
                className="input"
                placeholder="e.g. Gina"
                value={myName}
                onChange={e => setMyName(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleConfirmName()}
                autoFocus
              />
            </div>
            <button
              className="btn btn-primary btn-full mt-16"
              onClick={handleConfirmName}
              disabled={!myName.trim()}
            >
              Continue
            </button>
          </div>
        ) : (
          <div className="stack mt-16">
            <div className="stack-sm">
              {windows.map((w, i) => (
                <WindowCard
                  key={i}
                  index={i}
                  window={w}
                  onChange={upd => updateWindow(i, upd)}
                  onRemove={() => removeWindow(i)}
                  canRemove={windows.length > 1}
                />
              ))}
              <button className="btn btn-secondary btn-sm" onClick={addWindow} style={{ alignSelf: "flex-start" }}>
                + Add another window
              </button>
            </div>

            <div className="field">
              <label className="label">Note <span style={{ fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span></label>
              <input
                className="input"
                placeholder="e.g. I want Italian today"
                value={note}
                onChange={e => setNote(e.target.value)}
              />
            </div>

            {error && <p style={{ color: "var(--ok)", fontSize: "0.85rem" }}>{error}</p>}

            <div style={{ display: "flex", gap: 10 }}>
              <button
                className="btn btn-primary"
                style={{ flex: 1 }}
                onClick={handleSubmit}
                disabled={submitting}
              >
                {submitting ? "Saving…" : isUpdate ? "Update" : "Submit"}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigate(`/room/${code}`)}
              >
                View Results
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
