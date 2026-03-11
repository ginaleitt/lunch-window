import { useState } from "react";

export default function ShareBar({ code }) {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    const url = `${window.location.origin}/room/${code}`;
    navigator.clipboard.writeText(url).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <>
      <div className="share-bar">
        <div>
          <div className="label">Room Code</div>
          <div className="share-code mt-4">{code}</div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={handleShare}>
          {copied ? "✓ Copied!" : "Share Room"}
        </button>
      </div>
    </>
  );
}
