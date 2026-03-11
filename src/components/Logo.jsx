import { Link } from "react-router-dom";

export default function Logo() {
  return (
    <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
      <div className="logomark">
        <div className="logomark-icon">🪟</div>
        <div className="logomark-name">Lunch Window</div>
      </div>
    </Link>
  );
}
