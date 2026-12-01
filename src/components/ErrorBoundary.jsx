import React from "react";
import Arrow from "./Arrow";

// Ha egy oldal hibával leáll (vagy nem töltődik be), fehér képernyő helyett üzenet és újratöltés gomb.
class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(prev) {
    if (this.state.failed && prev.path !== this.props.path) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="wrap" style={{ paddingTop: 140, paddingBottom: 100, minHeight: "70vh" }}>
        <span className="tag">Hiba</span>
        <h1 style={{ margin: "18px 0 14px" }}>Az oldal nem töltődött be.</h1>
        <p className="lead" style={{ marginBottom: 28 }}>
          Lehet, hogy közben frissült a Vakzóna. Kérjük, töltse újra az oldalt.
        </p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          Újratöltés <Arrow size={12} />
        </button>
      </div>
    );
  }
}

export default ErrorBoundary;
