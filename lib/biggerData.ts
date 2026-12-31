export type BiggerMeasure = "height" | "length";

export type BiggerItemId =
  | "burj_khalifa"
  | "shanghai_tower"
  | "empire_state"
  | "tashkent_tower"
  | "eiffel_tower"
  | "giza_pyramid"
  | "big_ben"
  | "statue_liberty"
  | "pisa_tower"
  | "registon"
  | "panel_house"
  | "giraffe"
  | "elephant"
  | "human"
  | "titanic"
  | "football_field"
  | "boeing_747"
  | "blue_whale"
  | "school_bus"
  | "shark";

export interface BiggerItemSpec {
  id: BiggerItemId;
  measure: BiggerMeasure;
  value: number; // meters
  vbWidth: number;
  vbHeight: number;
  pathD: string;
}

export const BIGGER_ITEMS: Record<BiggerItemId, BiggerItemSpec> = {
  burj_khalifa: {
    id: "burj_khalifa",
    measure: "height",
    value: 828,
    vbWidth: 44,
    vbHeight: 160,
    pathD:
      "M21.2 0 L22.8 0 L23.5 34 L25 34 L25.8 64 L28 64 L29 94 L32 94 L33.5 124 L37.5 124 L41 160 L3 160 L6.5 124 L10.5 124 L12 94 L15 94 L16 64 L18.2 64 L19 34 L20.5 34 Z",
  },
  shanghai_tower: {
    id: "shanghai_tower",
    measure: "height",
    value: 632,
    vbWidth: 48,
    vbHeight: 150,
    pathD:
      "M16 10 L32 0 L34 38 C36 68, 39 105, 42 150 L6 150 C9 106, 12 64, 16 10 Z M22 22 L28 19 L28.5 32 L22 34 Z",
  },
  empire_state: {
    id: "empire_state",
    measure: "height",
    value: 443,
    vbWidth: 54,
    vbHeight: 140,
    pathD:
      "M26 0 L28 0 L29 22 L32 22 L33 34 L36 34 L37 52 L40 52 L42 108 L48 108 L50 140 L4 140 L6 108 L12 108 L14 52 L17 52 L18 34 L21 34 L22 22 L25 22 Z",
  },
  tashkent_tower: {
    id: "tashkent_tower",
    measure: "height",
    value: 375,
    vbWidth: 52,
    vbHeight: 140,
    pathD:
      "M25 0 L27 0 L27.8 34 L30 34 L30 42 L34 46 L34 56 L30 60 L29 88 L39 140 L32 140 L27 110 L27 140 L25 140 L25 110 L20 140 L13 140 L23 88 L22 60 L18 56 L18 46 L22 42 L22 34 L24.2 34 Z",
  },
  eiffel_tower: {
    id: "eiffel_tower",
    measure: "height",
    value: 330,
    vbWidth: 68,
    vbHeight: 130,
    pathD:
      "M33 0 L35 0 L36.5 26 L39 26 L39 32 L37.5 32 C40 62, 46 92, 62 130 L48 130 C44 114, 39 109, 34 109 C29 109, 24 114, 20 130 L6 130 C22 92, 28 62, 30.5 32 L29 32 L29 26 L31.5 26 Z M18 88 L50 88 L50 93 L18 93 Z M25 58 L43 58 L43 62 L25 62 Z",
  },
  giza_pyramid: {
    id: "giza_pyramid",
    measure: "height",
    value: 139,
    vbWidth: 150,
    vbHeight: 96,
    pathD: "M75 0 L150 96 L0 96 Z M75 10 L82 96 L140 96 Z",
  },
  big_ben: {
    id: "big_ben",
    measure: "height",
    value: 96,
    vbWidth: 46,
    vbHeight: 120,
    pathD:
      "M23 0 L28 24 L31 24 L31 35 L35 39 L35 59 L33 61 L33 120 L13 120 L13 61 L11 59 L11 39 L15 35 L15 24 L18 24 Z M23 42 A7 7 0 1 0 23.01 42 Z",
  },
  statue_liberty: {
    id: "statue_liberty",
    measure: "height",
    value: 93,
    vbWidth: 56,
    vbHeight: 120,
    pathD:
      "M37 0 L41 6 L39 10 L35 9 L33 25 L35 28 L38 25 L35 31 L37 33 L33 34 L34 62 L38 62 L38 72 L42 74 L42 108 L48 111 L48 120 L8 120 L8 111 L14 108 L14 74 L18 72 L18 62 L21 62 L22 36 L17 44 L14 40 L21 29 L23 26 L20 22 L24 23 L26 18 L28 23 L32 22 L30 26 L32 26 L35 9 Z",
  },
  pisa_tower: {
    id: "pisa_tower",
    measure: "height",
    value: 57,
    vbWidth: 54,
    vbHeight: 110,
    pathD:
      "M24 0 L38 1.5 L37 15 L40 15.5 L31 110 L10 110 L18 14 L22 14.5 Z M21 27 L35 28.5 L34.6 32 L20.6 30.5 Z M19.5 43 L33.5 44.5 L33.1 48 L19.1 46.5 Z M18 59 L32 60.5 L31.6 64 L17.6 62.5 Z M16.5 75 L30.5 76.5 L30.1 80 L16.1 78.5 Z",
  },
  registon: {
    id: "registon",
    measure: "height",
    value: 32,
    vbWidth: 118,
    vbHeight: 96,
    pathD:
      "M11 0 C15 0, 17 5, 17 10 L17 34 L34 34 L34 18 L84 18 L84 34 L101 34 L101 10 C101 5, 103 0, 107 0 C111 0, 113 5, 113 10 L113 96 L5 96 L5 10 C5 5, 7 0, 11 0 Z M43 96 L75 96 L75 56 C75 44, 67 36, 59 31 C51 36, 43 44, 43 56 Z M20 62 L30 62 L30 84 L20 84 Z M88 62 L98 62 L98 84 L88 84 Z",
  },
  panel_house: {
    id: "panel_house",
    measure: "height",
    value: 28,
    vbWidth: 100,
    vbHeight: 100,
    pathD:
      "M38 0 L62 0 L62 8 L94 8 L94 100 L6 100 L6 8 L38 8 Z M14 16 L24 16 L24 24 L14 24 Z M32 16 L42 16 L42 24 L32 24 Z M58 16 L68 16 L68 24 L58 24 Z M76 16 L86 16 L86 24 L76 24 Z M14 32 L24 32 L24 40 L14 40 Z M32 32 L42 32 L42 40 L32 40 Z M58 32 L68 32 L68 40 L58 40 Z M76 32 L86 32 L86 40 L76 40 Z M14 48 L24 48 L24 56 L14 56 Z M32 48 L42 48 L42 56 L32 56 Z M58 48 L68 48 L68 56 L58 56 Z M76 48 L86 48 L86 56 L76 56 Z M14 64 L24 64 L24 72 L14 72 Z M32 64 L42 64 L42 72 L32 72 Z M58 64 L68 64 L68 72 L58 72 Z M76 64 L86 64 L86 72 L76 72 Z M44 82 L56 82 L56 100 L44 100 Z",
  },
  giraffe: {
    id: "giraffe",
    measure: "height",
    value: 5.5,
    vbWidth: 68,
    vbHeight: 110,
    pathD:
      "M42 0 L44 6 L47 1 L48 7 L56 11 C58 13, 56 16, 52 16 L45 17 L37 54 C40 57, 41 64, 38 72 L37 110 L32 110 L33 73 L28 73 L24 110 L19 110 L22 72 L17 72 L15 110 L10 110 L12 69 L8 82 L6 80 L10 62 C11 53, 18 48, 28 49 L38 14 L40 7 Z",
  },
  elephant: {
    id: "elephant",
    measure: "height",
    value: 3.3,
    vbWidth: 110,
    vbHeight: 82,
    pathD:
      "M65 2 C80 2, 92 10, 95 25 C97 34, 98 48, 105 56 C108 60, 104 65, 99 63 C93 60, 91 50, 89 44 L82 44 C82 54, 81 68, 82 82 L68 82 L68 58 C60 60, 48 60, 40 58 L39 82 L25 82 L26 57 L20 57 L19 82 L7 82 L9 44 L3 56 L0 54 L6 33 C9 13, 25 2, 46 2 Z M89 35 L99 42 L92 40 Z",
  },
  human: {
    id: "human",
    measure: "height",
    value: 1.75,
    vbWidth: 44,
    vbHeight: 110,
    pathD:
      "M22 0 A9 9 0 1 1 21.99 0 Z M12 22 C16 20, 28 20, 32 22 L38 56 L33 57 L29 33 L29 64 L32 110 L25 110 L22 72 L19 110 L12 110 L15 64 L15 33 L11 57 L6 56 Z",
  },
  titanic: {
    id: "titanic",
    measure: "length",
    value: 269,
    vbWidth: 180,
    vbHeight: 60,
    pathD:
      "M34 32 L38 14 L44 14 L42 32 L62 32 L66 14 L72 14 L70 32 L90 32 L94 14 L100 14 L98 32 L118 32 L122 14 L128 14 L126 32 L144 32 L146 39 L180 39 L169 60 L10 60 L0 41 L20 40 L22 32 Z",
  },
  football_field: {
    id: "football_field",
    measure: "length",
    value: 105,
    vbWidth: 160,
    vbHeight: 96,
    pathD:
      "M0 0 L160 0 L160 96 L0 96 Z M6 6 L78.5 6 L78.5 34 A14 14 0 0 0 78.5 62 L78.5 90 L6 90 L6 68 L26 68 L26 28 L6 28 Z M81.5 6 L154 6 L154 28 L134 28 L134 68 L154 68 L154 90 L81.5 90 L81.5 62 A14 14 0 0 0 81.5 34 Z M6 31 L23 31 L23 65 L6 65 Z M137 31 L154 31 L154 65 L137 65 Z M78.5 37 A11 11 0 1 0 78.5 59 Z M81.5 37 L81.5 59 A11 11 0 1 0 81.5 37 Z",
  },
  boeing_747: {
    id: "boeing_747",
    measure: "length",
    value: 76,
    vbWidth: 160,
    vbHeight: 62,
    pathD:
      "M0 0 L18 0 L34 26 L108 26 C116 17, 128 16, 138 22 C150 28, 160 34, 160 38 C160 42, 148 45, 130 45 L106 45 L72 60 L54 60 L78 45 L26 45 L6 38 L15 28 Z",
  },
  blue_whale: {
    id: "blue_whale",
    measure: "length",
    value: 30,
    vbWidth: 170,
    vbHeight: 54,
    pathD:
      "M0 10 C8 14, 14 21, 18 25 C42 20, 74 16, 114 18 C142 20, 170 27, 170 35 C170 42, 152 46, 122 46 L104 46 L86 54 L94 45 C66 43, 38 36, 18 32 C12 37, 6 42, 0 45 C4 36, 7 30, 8 28 C7 25, 4 19, 0 10 Z",
  },
  school_bus: {
    id: "school_bus",
    measure: "length",
    value: 12,
    vbWidth: 150,
    vbHeight: 62,
    pathD:
      "M4 6 L116 6 C122 6, 126 14, 129 24 L144 27 C148 28, 150 31, 150 35 L150 48 L136 48 A11 11 0 0 1 114 48 L44 48 A11 11 0 0 1 22 48 L0 48 L0 12 C0 8, 2 6, 4 6 Z M10 14 L26 14 L26 27 L10 27 Z M33 14 L49 14 L49 27 L33 27 Z M56 14 L72 14 L72 27 L56 27 Z M79 14 L95 14 L95 27 L79 27 Z M102 14 L118 14 L121 27 L102 27 Z M33 39 A9 9 0 1 0 33.01 39 Z M125 39 A9 9 0 1 0 125.01 39 Z",
  },
  shark: {
    id: "shark",
    measure: "length",
    value: 6,
    vbWidth: 150,
    vbHeight: 64,
    pathD:
      "M0 8 L17 26 C36 24, 54 22, 68 20 L82 0 L88 21 C116 23, 140 31, 150 37 C139 43, 120 46, 102 46 L86 60 L86 45 C62 44, 38 40, 18 36 L6 52 L11 33 Z",
  },
};

export interface BiggerPairDef {
  a: BiggerItemId;
  b: BiggerItemId;
}

const CURATED_PAIRS: BiggerPairDef[] = [
  // Heights (all ratio 1.15x .. 6.0x)
  { a: "burj_khalifa", b: "eiffel_tower" }, // 2.51x
  { a: "burj_khalifa", b: "empire_state" }, // 1.87x
  { a: "burj_khalifa", b: "shanghai_tower" }, // 1.31x
  { a: "burj_khalifa", b: "tashkent_tower" }, // 2.21x
  { a: "shanghai_tower", b: "tashkent_tower" }, // 1.69x
  { a: "shanghai_tower", b: "giza_pyramid" }, // 4.55x
  { a: "empire_state", b: "eiffel_tower" }, // 1.34x
  { a: "empire_state", b: "big_ben" }, // 4.61x
  { a: "tashkent_tower", b: "giza_pyramid" }, // 2.70x
  { a: "tashkent_tower", b: "big_ben" }, // 3.91x
  { a: "eiffel_tower", b: "giza_pyramid" }, // 2.37x
  { a: "eiffel_tower", b: "statue_liberty" }, // 3.55x
  { a: "giza_pyramid", b: "big_ben" }, // 1.45x
  { a: "giza_pyramid", b: "pisa_tower" }, // 2.44x
  { a: "giza_pyramid", b: "registon" }, // 4.34x
  { a: "big_ben", b: "pisa_tower" }, // 1.68x
  { a: "statue_liberty", b: "panel_house" }, // 3.32x
  { a: "pisa_tower", b: "registon" }, // 1.78x
  { a: "registon", b: "giraffe" }, // 5.82x
  { a: "panel_house", b: "giraffe" }, // 5.09x
  { a: "giraffe", b: "elephant" }, // 1.67x
  { a: "giraffe", b: "human" }, // 3.14x
  { a: "elephant", b: "human" }, // 1.89x

  // Lengths (all ratio 1.15x .. 6.0x)
  { a: "titanic", b: "football_field" }, // 2.56x
  { a: "titanic", b: "boeing_747" }, // 3.54x
  { a: "football_field", b: "boeing_747" }, // 1.38x
  { a: "football_field", b: "blue_whale" }, // 3.50x
  { a: "boeing_747", b: "blue_whale" }, // 2.53x
  { a: "blue_whale", b: "school_bus" }, // 2.50x
  { a: "blue_whale", b: "shark" }, // 5.00x
  { a: "school_bus", b: "shark" }, // 2.00x
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function pickRoundPairs(count = 5): BiggerPairDef[] {
  const heightPool = shuffle(
    CURATED_PAIRS.filter((p) => BIGGER_ITEMS[p.a].measure === "height")
  );
  const lengthPool = shuffle(
    CURATED_PAIRS.filter((p) => BIGGER_ITEMS[p.a].measure === "length")
  );

  // Pick 3-4 height rounds + 1-2 length rounds with unique items where possible
  const selected: BiggerPairDef[] = [];
  const usedItems = new Set<BiggerItemId>();

  const tryAdd = (pool: BiggerPairDef[], targetTotal: number) => {
    for (const pair of pool) {
      if (selected.length >= targetTotal) break;
      if (!usedItems.has(pair.a) && !usedItems.has(pair.b)) {
        selected.push(pair);
        usedItems.add(pair.a);
        usedItems.add(pair.b);
      }
    }
  };

  tryAdd(heightPool, Math.max(1, count - 2));
  tryAdd(lengthPool, count);

  // Fill any remainder if unique items exhausted
  for (const pair of shuffle(CURATED_PAIRS)) {
    if (selected.length >= count) break;
    if (!selected.includes(pair)) {
      selected.push(pair);
    }
  }

  // Randomize left/right order inside each pair
  return shuffle(selected).map((p) =>
    Math.random() < 0.5 ? { a: p.b, b: p.a } : p
  );
}
