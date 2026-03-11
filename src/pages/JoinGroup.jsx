import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { getGroupByCode } from "../firestore";
import { getName, setName } from "../utils";

export default function JoinGroup() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");
  const [yourName, setYourName] = useState(getName());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleJoin = async () => {
    if (!code.trim()) return setError("Please enter a room code.");
    if (!yourName.trim()) return setError("Please enter your name.");
    setError("");
    setLoading(true);
    try {
      const group = await getGroupByCode(code.trim());
      if (!group) {
        setError("Room not found. Check the code and try again.");
        setLoading(false);
        return;
      }
      setName(yourName.trim());
      navigate(`/room/${group.code}/submit`);
    } catch (e) {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <div className="page-narrow">
        <Logo />

        <button className="btn btn-ghost mb-16" style={{ marginLeft: -8 }} onClick={() => navigate("/")}>
          ← Back
        </button>

        <h2 className="display-sm mb-24">Join a Room</h2>

        <div className="stack">
          <div className="field">
            <label className="label">Room Code</label>
            <input
              className="input"
              placeholder="e.g. X7K2PM"
              value={code}
              onChange={e => setCode(e.target.value.toUpperCase())}
              style={{ letterSpacing: "0.1em", fontWeight: 600, fontSize: "1.1rem" }}
              maxLength={6}
            />
          </div>

          <div className="field">
            <label className="label">Your Name</label>
            <input
              className="input"
              placeholder="e.g. Gina"
              value={yourName}
              onChange={e => setYourName(e.target.value)}
            />
          </div>

          {error && <p style={{ color: "var(--ok)", fontSize: "0.85rem" }}>{error}</p>}

          <button
            className="btn btn-primary btn-full"
            onClick={handleJoin}
            disabled={loading}
          >
            {loading ? "Looking up room…" : "Join Room"}
          </button>
        </div>
      </div>
    </div>
  );
}
