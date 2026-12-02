import React from "react";

// „Folyamatosan bővül” jelzés a még nem kész tanfolyamokon (a .md fejlécében `bővül: igen`; csempe, kártya, tanfolyamoldal).
function GrowingBadge({ text = "Folyamatosan bővül" }) {
  return (
    <span className="badgeGrowing" title="A tanfolyam még nincs kész, új leckék érkeznek hozzá.">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
        <path d="M12 5v14M5 12h14" />
      </svg>
      {text}
    </span>
  );
}

export default GrowingBadge;
