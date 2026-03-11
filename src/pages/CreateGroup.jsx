import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { createGroup } from "../firestore";
import { getName, setName } from "../utils";

export default function CreateGroup() {
  const navigate = useNavigate();
  const [groupName, setGroupName] = useState("");
  const [yourName, setYourName] = useState(getName());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!groupName.trim()) return setError("Please enter a room name.");
    if (!yourName.trim()) return setError("Please enter your name.");
    setError("");
    setLoading(true);
    try {
      setName(yourName.trim());
      const { code } = await createGroup({ name: groupName.trim() });
      navigate(`/room/${code}/submit`);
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

        <h2 className="display-sm mb-24">Create a Room</h2>

        <div className="stack">
          <div className="field">
            <label className="label">Room Name</label>
            <input
              className="input"
              placeholder="e.g. Home Squad, Team Lunch"
              value={groupName}
              onChange={e => setGroupName(e.target.value)}
            />
          </div>

          <div className="field">
            <label className="label">Your Name</label>
            <input
              className="input"
              placeholder="e.g. Gina"
              value={yourName}
              onChange={e => setYourName(e.target.value)}
              onKeyDown={e => e.key === "Enter" && handleSubmit()}
            />
          </div>

          {error && <p style={{ color: "var(--ok)", fontSize: "0.85rem" }}>{error}</p>}

          <button
            className="btn btn-primary btn-full"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Creating…" : "Create Room & Continue"}
          </button>
        </div>
      </div>
    </div>
  );
}
