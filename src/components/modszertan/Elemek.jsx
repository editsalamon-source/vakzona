import React from "react";
import CSS from "../../css/Modszertan.module.css";

// A módszertan nézeteinek adatfüggetlen elemei (szűrősor, aktív szűrők, szegmenspöttyök). Külön fájlban vannak,
// mert a Kozos.jsx a titkosított tartalmat is betölti, ezeket viszont a nyilvános lap (MethodologyPublic.jsx) is használja.

// a választható gombsor (egy érték, újrakattintásra törlődik)
export function ChoiceRow({ label, options, value, onChange, all = "Mind" }) {
  return (
    <div className={CSS.choiceRow} role="group" aria-label={label}>
      <span className={CSS.choiceLabel}>{label}</span>
      <div className={CSS.choices}>
        <button type="button" aria-pressed={!value} onClick={() => onChange("")}>
          {all}
        </button>
        {options.map((o) => (
          <button key={o.id} type="button" aria-pressed={value === o.id} title={o.title} onClick={() => onChange(value === o.id ? "" : o.id)}>
            {o.label}
            {o.count != null && <span className={CSS.count}>{o.count}</span>}
          </button>
        ))}
      </div>
    </div>
  );
}

// aktív szűrők törölhető címkékként
export function ActiveFilters({ items, onClear, total, shown, noun }) {
  return (
    <div className={CSS.active} aria-live="polite">
      <span className={CSS.resultCount}>
        {shown} / {total} {noun}
      </span>
      {items.map((it) => (
        <button key={it.key} type="button" className={CSS.activeChip} onClick={it.remove} aria-label={`Szűrő törlése: ${it.label}`}>
          {it.label}
          <span aria-hidden="true">×</span>
        </button>
      ))}
      {items.length > 1 && (
        <button type="button" className={CSS.clearAll} onClick={onClear}>
          Minden szűrő törlése
        </button>
      )}
    </div>
  );
}

// szegmens-pöttyök (● elsődleges, ○ másodlagos)
export function SegDots({ segments }) {
  const LABEL = { kkv: "KKV", nagyvallalat: "Nagyvállalat", kozszfera: "Közszféra", fejlesztoceg: "Fejlesztőcég" };
  return (
    <ul className={CSS.segDots}>
      {Object.entries(segments).map(([k, v]) => (
        <li key={k} data-level={v} title={`${LABEL[k]}: ${["nem célszegmens", "másodlagos", "elsődleges"][v]}`}>
          <span className={CSS.dot} aria-hidden="true" />
          {LABEL[k]}
          <span className={CSS.srOnly}> ({["nem célszegmens", "másodlagos", "elsődleges"][v]})</span>
        </li>
      ))}
    </ul>
  );
}
