export const avatars = [
  { key: "frutilla-gatito", name: "Gatito frutilla" },
  { key: "durazno-perrito", name: "Perrito durazno" },
  { key: "naranja-gatito", name: "Gatito naranja" },
  { key: "limon-perrito", name: "Perrito limón" },
  { key: "arandano-gatito", name: "Gatito arándano" },
  { key: "manzana-perrito", name: "Perrito manzana" },
  { key: "pera-gatito", name: "Gatito pera" },
  { key: "sandia-perrito", name: "Perrito sandía" },
  { key: "cereza-gatito", name: "Gatito cereza" },
  { key: "kiwi-perrito", name: "Perrito kiwi" },
  { key: "ciruela-gatito", name: "Gatito ciruela" },
  { key: "anana-perrito", name: "Perrito ananá" },
] as const;
export const avatarKeys = avatars.map((a) => a.key) as [string, ...string[]];
