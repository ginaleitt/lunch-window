import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-narrow">
        <Logo />

        <div className="text-center mb-24">
          <h1 className="display">Find your<br /><em>lunch window.</em></h1>
          <p className="text-2 mt-12" style={{ fontSize: "1rem", lineHeight: 1.6 }}>
            Share your free time, find the overlap,<br />and decide: go out or cook at home?
          </p>
        </div>

        <div className="stack">
          <button
            className="btn btn-primary btn-full"
            style={{ padding: "16px 24px", fontSize: "1rem" }}
            onClick={() => navigate("/create")}
          >
            Create a Room
          </button>
          <button
            className="btn btn-secondary btn-full"
            style={{ padding: "16px 24px", fontSize: "1rem" }}
            onClick={() => navigate("/join")}
          >
            Join a Room
          </button>
        </div>

        <p className="text-center text-sm text-2 mt-32">
          No account needed. Just share a code.
        </p>
      </div>
    </div>
  );
}
