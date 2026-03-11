import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import ShareBar from "../components/ShareBar";
import { getGroupByCode, subscribeToSubmissions, touchGroupLastVisited } from "../firestore";
import { getName, computeOverlapSlots, formatTime } from "../utils";

function OverlapCard({ submissions }) {
  if (!submissions || submissions.length === 0) {
    return (
      <div className="verdict verdict-waiting">
        <div className="verdict-emoji">⏳</div>
        <div>
          <div className="verdict-text">No submissions yet</div>
          <div className="verdict-sub">Results appear once people submit</div>
        </div>
      </div>
    );
  }

  if (submissions.length === 1) {
    return (
      <div className="verdict verdict-waiting">
        <div className="verdict-emoji">👋</div>
        <div>
          <div className="verdict-text">Waiting for others</div>
          <div className="verdict-sub">Share the room code to get more submissions</div>
        </div>
      </div>
    );
  }

  const slots = computeOverlapSlots(submissions);

  if (slots.length === 0) {
    return (
      <div className="verdict verdict-none">
        <div className="verdict-emoji">❌</div>
        <div>
          <div className="verdict-text">No overlap today</div>
          <div className="verdict-sub">No shared 30-min windows found</div>
        </div>
      </div>
    );
  }

  return (
    <div className="verdict verdict-great">
      <div className="verdict-emoji">✅</div>
      <div>
        <div className="verdict-text">You overlap!</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
          {slots.map(slot => (
            <span key={slot} style={{
              background: "rgba(255,255,255,0.6)",
              border: "1px solid rgba(0,0,0,0.1)",
              borderRadius: 6,
              padding: "2px 10px",
              fontSize: "0.82rem",
              fontWeight: 500,
            }}>
              {slot}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ViewSubmissions() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const myName = getName();
  const hasSubmitted = submissions.some(
    s => s.name.toLowerCase() === myName.toLowerCase()
  );

  useEffect(() => {
    async function load() {
      const g = await getGroupByCode(code);
      if (!g) { navigate("/"); return; }
      setGroup(g);
      await touchGroupLastVisited(g.id);
      setLoading(false);
    }
    load();
  }, [code]);

  useEffect(() => {
    if (!group) return;
    const unsub = subscribeToSubmissions(group.id, setSubmissions);
    return () => unsub();
  }, [group]);

  if (loading) return (
    <div className="page">
      <div className="page-narrow text-center text-2 mt-32">Loading…</div>
    </div>
  );

  return (
    <div className="page">
      <div className="page-wide">
        <Logo />

        <ShareBar code={code} />

        <div className="mt-24 mb-8">
          <p className="text-sm text-2">{group?.name}</p>
          <h2 className="display-sm mt-4">Today's Windows</h2>
        </div>

        {/* Submit nudge banner */}
        {!hasSubmitted && myName && (
          <div className="banner banner-info mt-16">
            <span>You haven't submitted your windows yet today.</span>
            <button
              className="btn btn-sm"
              style={{ background: "#1a5276", color: "#fff", whiteSpace: "nowrap" }}
              onClick={() => navigate(`/room/${code}/submit`)}
            >
              Submit Now
            </button>
          </div>
        )}

        {!myName && (
          <div className="banner banner-info mt-16">
            <span>Set your name to submit your windows.</span>
            <button
              className="btn btn-sm"
              style={{ background: "#1a5276", color: "#fff", whiteSpace: "nowrap" }}
              onClick={() => navigate(`/room/${code}/submit`)}
            >
              Submit
            </button>
          </div>
        )}

        {/* Overlap result */}
        <div className="mt-16">
          <OverlapCard submissions={submissions} />
        </div>

        {/* Submissions list */}
        <div className="mt-24">
          <p className="label mb-12">
            {submissions.length === 0
              ? "No submissions yet"
              : `${submissions.length} submission${submissions.length > 1 ? "s" : ""}`}
          </p>
          <div className="stack-sm">
            {submissions.map(s => {
              const isMe = s.name.toLowerCase() === myName.toLowerCase();
              return (
                <div key={s.id} className="submission-item">
                  <div className="submission-header">
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span className="submission-name">{s.name}</span>
                      {isMe && <span className="submission-you">You</span>}
                    </div>
                    {isMe && (
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate(`/room/${code}/submit`)}
                      >
                        Edit
                      </button>
                    )}
                  </div>
                  <div className="windows-list">
                    {(s.windows || []).map((w, i) => (
                      <div key={i} className="window-pill">
                        🕐 {formatTime(w.from)} – {formatTime(w.to)}
                      </div>
                    ))}
                  </div>
                  {s.note && <div className="note-text">"{s.note}"</div>}
                </div>
              );
            })}
          </div>
        </div>

        <button
          className="btn btn-secondary mt-24"
          onClick={() => navigate(`/room/${code}/submit`)}
        >
          {hasSubmitted ? "Edit My Submission" : "Submit My Windows"}
        </button>
      </div>
    </div>
  );
}
