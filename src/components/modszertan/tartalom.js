// A módszertan visszafejtett tartalma. A kaput adó oldal (src/pages/Methodology.jsx) a hozzáférés
// ellenőrzése és a visszafejtés után állítja be, és csak ezután tölti be a nézeteket (MethodologyApp),
// amelyek modulszinten innen olvassák (adat.js).
let content = null;
export const setContent = (c) => {
  content = c;
};
export const getContent = () => {
  if (!content) throw new Error("A módszertan tartalma még nincs betöltve.");
  return content;
};
