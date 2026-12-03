// Every text, number and media path of the video lives here. Components never hard-code content.

export const FPS = 30;
export const TRANSITION = 15; // frames

export const COLORS = {
  bg: "#0B0E1A",
  panel: "#141A2E",
  panelEdge: "#232C4A",
  mars: "#FF6B35",
  moon: "#8FB8DE",
  text: "#EEF1F8",
  muted: "#8A93AD",
  avant: "#9AA1B4",
  ok: "#6FD39A",
};

export const FONT = "'Segoe UI', Inter, system-ui, -apple-system, sans-serif";

export const DUR = {
  intro: 6 * FPS,
  message: 6 * FPS,
  scene: 11 * FPS,
  recap: 12 * FPS,
  unchanged: 10 * FPS,
  outro: 5 * FPS,
};

export const MUSIC = "music.mp3";
export const DEMO = "avant/demo-15nov.mp4";

// A media source. The first one that exists in public/ is used; otherwise a grey panel shows the text.
export type Media =
  | { kind: "video"; src: string; from?: number; len?: number } // from/len in frames
  | { kind: "image"; src: string };

export type SpecialKind =
  | "dose"
  | "math"
  | "crops"
  | "chem"
  | "signal"
  | "leak"
  | "rover"
  | "myth"
  | "home"
  | "access"
  | "score";

export type Theme = {
  id: string;
  num: string;
  titre: string;
  avantTexte: string;
  apresTexte: string;
  avant: Media[]; // candidates, in order of preference
  apres: Media[]; // first entry shown first, a second "image" entry takes over mid-scene
  apresSwitch?: Media[]; // optional second image shown from SWITCH_AT
  faitNasa?: string;
  special: SpecialKind;
};

const clip = (side: "avant" | "apres", id: string): Media => ({ kind: "video", src: `${side}/${id}.mp4` });
const shot = (name: string): Media => ({ kind: "image", src: `captures/${name}.png` });
const demo = (fromS: number, lenS: number): Media => ({ kind: "video", src: DEMO, from: fromS * FPS, len: lenS * FPS });

export const INTRO = {
  titre: "Pioneer Base 3D",
  sousTitre: "Avant → Après",
  auteur: "Achraf El Gbouri",
  equipe: "Équipe Novapollo Hexad · NASA Space Apps Challenge 2026",
};

export const MESSAGE = {
  avant: "Avant : une base à explorer et à gérer. On apprend en observant.",
  apres: "Après : un entraînement à raisonner comme un astronaute.",
  cle: ["De spectateur des conséquences", "à acteur de la solution."],
};

export const LABELS = {
  avant: "AVANT · 3D du 15 novembre",
  apres: "APRÈS · branche gagner-3d",
  fait: "Fait NASA",
};

export const THEMES: Theme[] = [
  {
    id: "01-exactitude", num: "01", titre: "Exactitude",
    avantTexte: "Mars : 0,67 mSv/jour",
    apresTexte: "0,64 mSv/jour, mesure RAD de Curiosity (Hassler, 2014)",
    avant: [clip("avant", "01-exactitude"), demo(2, 4)],
    apres: [clip("apres", "01-exactitude"), shot("mars_03_wide")],
    special: "dose",
  },
  {
    id: "02-maths", num: "02", titre: "Maths",
    avantTexte: "Aucune",
    apresTexte: "Un calcul tous les 3 jours, avec les chiffres de la base",
    avant: [clip("avant", "02-maths")],
    apres: [clip("apres", "02-maths"), shot("mars_13_math_question")],
    apresSwitch: [shot("mars_14_math_answer")],
    special: "math",
  },
  {
    id: "03-serre", num: "03", titre: "Serre",
    avantTexte: "Une seule culture, qui pousse en 10 jours",
    apresTexte: "3 cultures NASA + sol martien à rincer",
    avant: [clip("avant", "03-serre")],
    apres: [clip("apres", "03-serre"), shot("mars_05b_garden")],
    faitNasa: "Perchlorates (Phoenix, 2008) : récolte ÷2 tant que le sol n'est pas rincé avec 10 L d'eau",
    special: "crops",
  },
  {
    id: "04-chimie", num: "04", titre: "Chimie",
    avantTexte: "Un bouton, 20 % de risque",
    apresTexte: "Équation à équilibrer, 5 % de risque si elle est juste",
    avant: [clip("avant", "04-chimie")],
    apres: [clip("apres", "04-chimie"), shot("mars_05c_mix")],
    apresSwitch: [shot("mars_05d_mix_answer")],
    faitNasa: "MOXIE (Perseverance) a fabriqué de l'oxygène à partir de l'air martien",
    special: "chem",
  },
  {
    id: "05-communication", num: "05", titre: "Communication",
    avantTexte: "Aucune",
    apresTexte: "Mission Control, conseil adapté à l'état de la base",
    avant: [clip("avant", "05-communication")],
    apres: [clip("apres", "05-communication"), shot("mars_05e_comms")],
    special: "signal",
  },
  {
    id: "06-imprevus", num: "06", titre: "Imprévus",
    avantTexte: "Tempêtes de poussière, tempête solaire, pannes",
    apresTexte: "+ fuite d'air",
    avant: [clip("avant", "06-imprevus"), demo(10, 8)],
    apres: [clip("apres", "06-imprevus"), shot("mars_05f_leak")],
    apresSwitch: [shot("mars_05g_leak_answer")],
    faitNasa: "ISS 2018 : un trou de 2 mm, colmaté avec de l'époxy et un patch",
    special: "leak",
  },
  {
    id: "07-rover", num: "07", titre: "Rover (mode Hard)",
    avantTexte: "La batterie sert seulement à rouler",
    apresTexte: "+ chauffage de nuit à garder en réserve",
    avant: [clip("avant", "07-rover"), demo(24, 2)],
    apres: [clip("apres", "07-rover"), shot("hard_06_camp_night")],
    faitNasa: "Le MMRTG garde Curiosity et Perseverance au chaud",
    special: "rover",
  },
  {
    id: "08-mythes", num: "08", titre: "Mythes",
    avantTexte: "6 cartes « Myth or Reality »",
    apresTexte: "+ PIP démonte le mythe de la tempête martienne",
    avant: [clip("avant", "08-mythes")],
    apres: [clip("apres", "08-mythes"), shot("mars_08_duststorm")],
    special: "myth",
  },
  {
    id: "09-fin-mission", num: "09", titre: "Fin de mission",
    avantTexte: "Vaisseau de relève ou évacuation",
    apresTexte: "+ explication du retour",
    avant: [clip("avant", "09-fin-mission"), demo(18, 5)],
    apres: [clip("apres", "09-fin-mission"), shot("hard_08_arrival")],
    special: "home",
  },
  {
    id: "10-accessibilite", num: "10", titre: "Accessibilité",
    avantTexte: "Aucune option",
    apresTexte: "Mode calme · gros texte · son on/off",
    avant: [clip("avant", "10-accessibilite")],
    apres: [clip("apres", "10-accessibilite"), shot("00b_settings")],
    special: "access",
  },
  {
    id: "11-bilan", num: "11", titre: "Bilan final",
    avantTexte: "Causes, compromis, un conseil",
    apresTexte: "+ score de maths",
    avant: [clip("avant", "11-bilan"), demo(18, 5)],
    apres: [clip("apres", "11-bilan"), shot("mars_12_debrief")],
    special: "score",
  },
];

export const SPECIAL = {
  dose: { calc: "0,64 × 30 ≈ 20 mSv", note: "dose sur 30 jours de mission" },
  math: {
    chips: ["1 étape, 3 choix", "Bonne réponse : +2 science", "Erreur : pas de pénalité, PIP explique"],
    exemple: "O₂ = 0,84 kg / personne / jour",
  },
  crops: [
    { nom: "Laitue", src: "Veggie", kg: "10 kg", cycle: "6 jours", note: "" },
    { nom: "Radis", src: "", kg: "20 kg", cycle: "10 jours", note: "" },
    { nom: "Blé nain", src: "", kg: "40 kg", cycle: "14 jours", note: "beaucoup d'eau" },
  ],
  chem: { reactifs: [["2", "H₂"], ["", "O₂"], ["2", "H₂O"]], risqueAvant: 20, risqueApres: 5, label: "Risque d'accident" },
  signal: {
    terre: "Terre", lune: "Lune", mars: "Mars",
    luneDelai: "1,3 s", marsDelai: "4 à 22 min dans chaque sens",
    marsNote: "Réponse le lendemain · sur Mars, l'équipage décide seul",
  },
  leak: [
    { label: "Époxy + patch", kg: 1 },
    { label: "Ruban seul", kg: 3 },
    { label: "Attendre", kg: 6 },
  ],
  leakUnit: "kg d'O₂ perdus",
  rover: [
    { big: "−70 °C", small: "nuit martienne" },
    { big: "10 %", small: "de batterie pour le chauffage" },
    { big: "−6 santé", small: "si la batterie est vide" },
  ],
  myth: ["L'air de Mars est trop mince pour renverser une fusée.", "Le vrai problème : la poussière sur les panneaux."],
  home: [
    { big: "≈ 26 mois", small: "Mars ↔ Terre alignées" },
    { big: "3 jours", small: "Lune → Terre" },
  ],
  access: ["Mode calme", "Gros texte", "Son on/off"],
  score: "Math checks: X of Y solved",
  scoreNote: "affiché dans le bilan de fin de mission",
};

export const RECAP = {
  titre: "Récapitulatif",
  entetes: ["Thème", "Avant", "Après"],
  lignes: [
    ["Exactitude", "Mars 0,67 mSv/jour", "0,64 mSv/jour (Curiosity RAD)"],
    ["Maths", "Aucune", "Un calcul tous les 3 jours"],
    ["Serre", "Une culture, 10 jours", "3 cultures NASA + sol à rincer"],
    ["Chimie", "Un bouton, 20 % de risque", "Équation à équilibrer, 5 %"],
    ["Communication", "Aucune", "Mission Control + délai radio"],
    ["Imprévus", "Tempêtes, pannes", "+ fuite d'air (ISS 2018)"],
    ["Rover (Hard)", "Batterie pour rouler", "+ réserve de chauffage de nuit"],
    ["Mythes", "6 cartes Myth or Reality", "+ mythe de la tempête martienne"],
    ["Fin de mission", "Relève ou évacuation", "+ explication du retour"],
    ["Accessibilité", "Aucune option", "Calme · gros texte · son"],
    ["Bilan final", "Causes, compromis, conseil", "+ score de maths"],
  ],
  stagger: 8,
};

export const UNCHANGED = {
  titre: "Ce qui n'a pas changé",
  items: [
    "Base explorable et temps qui avance en fin de journée",
    "PIP, le robot compagnon",
    "Ciel juste pour la Lune et Mars",
    "Aucune fin violente",
    "Valeurs NASA marquées Real / Derived / Simplified",
    "Mode Hard aussi exigeant, missions toujours gagnables",
  ],
};

export const OUTRO = {
  titre: "Pioneer Base 3D",
  lien: "github.com/Ashraf20i/pioneer-base",
  note: "Projet étudiant indépendant · non affilié à la NASA",
};

// Timing inside a comparison scene (frames)
export const SCENE_T = {
  avantIn: 0,
  apresIn: 30, // 1 s after AVANT
  specialIn: 60,
  factIn: 150,
  switchAt: 170,
};

export const allMediaPaths = (): string[] => {
  const s = new Set<string>([MUSIC]);
  for (const t of THEMES) for (const m of [...t.avant, ...t.apres, ...(t.apresSwitch ?? [])]) s.add(m.src);
  return [...s];
};

export const totalFrames = (): number => {
  const parts = [DUR.intro, DUR.message, ...THEMES.map(() => DUR.scene), DUR.recap, DUR.unchanged, DUR.outro];
  return parts.reduce((a, b) => a + b, 0) - (parts.length - 1) * TRANSITION;
};
