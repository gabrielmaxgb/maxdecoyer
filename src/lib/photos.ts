export type Photo = {
  id: string;
  /** Address of the photo when it has no catalogue number yet. */
  slug?: string;
  src: string;
  width: number;
  height: number;
  catalog?: string;
  alt: { pt: string; en: string };
  haiku: [string, string, string];
  /**
   * Details shown as small blocks on the wall: centre and width of each one, as
   * fractions of the photograph. Without them the wall picks regular pieces.
   */
  details?: Detail[];
};

export type Detail = [x: number, y: number, width: number];

export function catalogLabel(catalog: string) {
  return `¥ [${catalog}]`;
}

/** Last part of the photo's address: "mx.21" becomes "mx-21". */
export function photoSlug(photo: Photo) {
  return (photo.catalog ?? photo.slug ?? photo.id).toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

/** What a photo is called: its first line, without the comma. */
export function photoTitle(photo: Photo) {
  return photo.haiku[0].replace(/,$/, "");
}

export function photoPath(photo: Photo) {
  return `/arquivo/${photoSlug(photo)}`;
}

export const aboutPortrait: Photo = {
  id: "IMG_3387",
  src: "/photos/IMG_3387.png",
  width: 473,
  height: 1024,
  alt: {
    pt: "maxdecoyer de perfil, casaco escuro, tomando café",
    en: "maxdecoyer in profile, dark coat, drinking coffee",
  },
  haiku: ["white cup", "still warm", "winter"],
};

export const galleryPhotos: Photo[] = [
  {
    id: "IMG_3674",
    src: "/photos/IMG_3674.png",
    width: 818,
    height: 1024,
    catalog: "mx.21",
    alt: {
      pt: "Skyline ao entardecer, visto entre dois prédios",
      en: "Skyline at dusk, seen between two buildings",
    },
    haiku: ["distant towers,", "something still alive,", "late evening"],
    details: [
      [0.46, 0.52, 0.3],
      [0.35, 0.33, 0.42],
      [0.38, 0.71, 0.26],
      [0.66, 0.34, 0.4],
      [0.6, 0.57, 0.3],
      [0.5, 0.1, 0.5],
      [0.22, 0.53, 0.3],
    ],
  },
  {
    id: "IMG_4845",
    src: "/photos/IMG_4845.png",
    width: 768,
    height: 1024,
    catalog: "mx.31",
    alt: {
      pt: "Beco de paralelepípedos à noite, três pessoas de costas",
      en: "Cobblestone alley at night, three people walking away",
    },
    haiku: [
      "three figures move on",
      "while the old street holds its breath",
      "the night watches us",
    ],
    details: [
      [0.37, 0.56, 0.44],
      [0.77, 0.35, 0.26],
      [0.14, 0.28, 0.36],
      [0.32, 0.8, 0.46],
      [0.56, 0.42, 0.3],
      [0.17, 0.46, 0.3],
      [0.25, 0.13, 0.42],
    ],
  },
  {
    id: "MX_34",
    src: "/photos/MX_34.jpg",
    width: 1080,
    height: 1440,
    catalog: "mx.34",
    alt: {
      pt: "Duas pessoas caminham contra o sol, ao lado de um galpão de madeira",
      en: "Two people walk into the sun beside a wooden warehouse",
    },
    haiku: ["Two shadows walking", "Under the muted daylight", "The long road stays still"],
    details: [
      [0.41, 0.5, 0.3],
      [0.33, 0.25, 0.3],
      [0.8, 0.55, 0.36],
      [0.5, 0.8, 0.4],
      [0.13, 0.46, 0.26],
      [0.65, 0.15, 0.4],
    ],
  },
  {
    id: "MX_28",
    src: "/photos/MX_28.jpg",
    width: 1440,
    height: 1802,
    catalog: "mx.28",
    alt: {
      pt: "Mulher de costas numa sala escura com retratos na parede",
      en: "Woman seen from behind in a dark room with portraits on the wall",
    },
    haiku: ["a room full of eyes,", "the past stays still,", "muted hours"],
    details: [
      [0.6, 0.42, 0.3],
      [0.55, 0.84, 0.26],
      [0.48, 0.05, 0.34],
      [0.28, 0.37, 0.24],
      [0.1, 0.42, 0.24],
      [0.6, 0.62, 0.34],
      [0.87, 0.34, 0.26],
    ],
  },
  {
    id: "IMG_4949",
    src: "/photos/IMG_4949.png",
    width: 768,
    height: 1024,
    catalog: "mx.30",
    alt: {
      pt: "Mulher sentada num banco em frente a uma igreja",
      en: "Woman sitting on a bench in front of a church",
    },
    haiku: ["An old cross above", "the afternoon watches me", "I say nothing"],
    details: [
      [0.48, 0.56, 0.28],
      [0.38, 0.25, 0.26],
      [0.69, 0.25, 0.3],
      [0.86, 0.43, 0.28],
      [0.47, 0.66, 0.42],
      [0.8, 0.65, 0.26],
      [0.13, 0.4, 0.32],
      [0.72, 0.8, 0.42],
    ],
  },
  {
    id: "MX_27",
    src: "/photos/MX_27.jpg",
    width: 1440,
    height: 1920,
    catalog: "mx.27",
    alt: {
      pt: "Avenida vista do asfalto, prédios dos dois lados",
      en: "Avenue seen from the asphalt, buildings on both sides",
    },
    haiku: ["city stretched wide,", "silence between lanes,", "day fading"],
    details: [
      [0.48, 0.77, 0.34],
      [0.46, 0.58, 0.3],
      [0.15, 0.25, 0.34],
      [0.15, 0.43, 0.28],
      [0.55, 0.42, 0.36],
      [0.88, 0.1, 0.24],
      [0.5, 0.25, 0.4],
    ],
  },
  {
    id: "IMG_3335",
    catalog: "mx.11",
    src: "/photos/IMG_3335.png",
    width: 1536,
    height: 2048,
    alt: {
      pt: "Portão de metal iluminado à noite, prédio e árvore ao fundo",
      en: "Metal gate lit at night, a building and a tree behind it",
    },
    haiku: ["beam on the pavement,", "curved silence,", "late night"],
    details: [
      [0.83, 0.64, 0.34],
      [0.28, 0.52, 0.36],
      [0.55, 0.76, 0.34],
      [0.38, 0.58, 0.28],
      [0.1, 0.71, 0.26],
      [0.8, 0.47, 0.36],
      [0.2, 0.58, 0.22],
    ],
  },
  {
    id: "MX_22",
    src: "/photos/MX_22.jpg",
    width: 1440,
    height: 1800,
    catalog: "mx.22",
    alt: {
      pt: "Ônibus numa via larga, duas pessoas andando ao lado",
      en: "Bus on a wide road, two people walking beside it",
    },
    haiku: ["long road breathing,", "people passing through,", "daylight hours"],
    details: [
      [0.42, 0.67, 0.28],
      [0.6, 0.79, 0.22],
      [0.15, 0.34, 0.3],
      [0.55, 0.28, 0.42],
      [0.61, 0.56, 0.26],
      [0.3, 0.57, 0.28],
    ],
  },
  {
    id: "MX_32",
    src: "/photos/MX_32.jpg",
    width: 1080,
    height: 1440,
    catalog: "mx.32",
    alt: {
      pt: "Corredor de pedra sob uma rede de luzes, à noite",
      en: "Stone passage under a net of lights at night",
    },
    haiku: ["lanterns fade to black", "stars are caught in iron vines", "footsteps disappear"],
    details: [
      [0.5, 0.2, 0.5],
      [0.58, 0.66, 0.26],
      [0.47, 0.55, 0.3],
      [0.85, 0.6, 0.3],
      [0.39, 0.72, 0.24],
      [0.15, 0.6, 0.3],
    ],
  },
  {
    id: "MX_04",
    src: "/photos/MX_04.jpg",
    width: 1440,
    height: 1920,
    catalog: "mx.04",
    alt: {
      pt: "Mulher de vestido branco na areia, de frente para o mar",
      en: "Woman in a white dress on the sand, facing the sea",
    },
    haiku: ["silhouette in sand,", "goddess footprints,", "dawn"],
    details: [
      [0.52, 0.5, 0.36],
      [0.52, 0.36, 0.26],
      [0.52, 0.9, 0.28],
      [0.2, 0.4, 0.36],
      [0.4, 0.14, 0.5],
      [0.54, 0.66, 0.3],
      [0.8, 0.87, 0.32],
    ],
  },
  {
    id: "IMG_04B8440F",
    catalog: "mx.09",
    src: "/photos/IMG_04B8440F.png",
    width: 1536,
    height: 2048,
    alt: {
      pt: "Ponto de recarga de carros elétricos vazio, à noite",
      en: "Empty electric car charging station at night",
    },
    haiku: ["lone station,", "quiet voltage,", "eod"],
    details: [
      [0.51, 0.69, 0.24],
      [0.665, 0.68, 0.2],
      [0.5, 0.84, 0.34],
      [0.62, 0.09, 0.5],
      [0.5, 0.54, 0.46],
      [0.09, 0.24, 0.28],
      [0.12, 0.64, 0.3],
    ],
  },
  {
    id: "MX_26",
    src: "/photos/MX_26.jpg",
    width: 1440,
    height: 1920,
    catalog: "mx.26",
    alt: {
      pt: "Passarela de uma ponte em arco, vazia ao meio-dia",
      en: "Walkway of an arched bridge, empty at midday",
    },
    haiku: ["lines unfolding,", "concrete stretching out,", "midday"],
    details: [
      [0.68, 0.42, 0.34],
      [0.62, 0.18, 0.26],
      [0.2, 0.09, 0.34],
      [0.68, 0.75, 0.4],
      [0.2, 0.68, 0.36],
      [0.25, 0.28, 0.28],
      [0.25, 0.55, 0.4],
    ],
  },
  {
    id: "MX_33",
    src: "/photos/MX_33.jpg",
    width: 1080,
    height: 1440,
    catalog: "mx.33",
    alt: {
      pt: "Porta de um bar vista da rua, uma mulher de costas ao balcão",
      en: "A bar seen through its doorway, a woman with her back turned",
    },
    haiku: ["strangers share the night", "beneath familiar lights", "nothing is said"],
    details: [
      [0.5, 0.58, 0.26],
      [0.66, 0.64, 0.24],
      [0.51, 0.08, 0.26],
      [0.36, 0.57, 0.24],
      [0.5, 0.85, 0.4],
      [0.9, 0.48, 0.22],
      [0.47, 0.38, 0.3],
    ],
  },
  {
    id: "MX_24",
    src: "/photos/MX_24.jpg",
    width: 1440,
    height: 1802,
    catalog: "mx.24",
    alt: {
      pt: "Posto de gasolina no fim da tarde, céu carregado",
      en: "Gas station at dusk under a heavy sky",
    },
    haiku: ["gas station lights,", "tired streets,", "dusk"],
    details: [
      [0.77, 0.27, 0.28],
      [0.8, 0.07, 0.3],
      [0.3, 0.4, 0.4],
      [0.57, 0.74, 0.28],
      [0.75, 0.65, 0.32],
      [0.46, 0.6, 0.28],
      [0.4, 0.88, 0.5],
    ],
  },
  {
    id: "IMG_3458",
    src: "/photos/IMG_3458.png",
    width: 818,
    height: 1024,
    catalog: "mx.15",
    alt: {
      pt: "Edifício modernista e eixão, torre ao fundo",
      en: "Modernist building and highway, tower in the distance",
    },
    haiku: ["concrete facade,", "restless street,", "day"],
    details: [
      [0.16, 0.68, 0.34],
      [0.3, 0.2, 0.42],
      [0.86, 0.73, 0.3],
      [0.86, 0.35, 0.34],
      [0.09, 0.49, 0.26],
      [0.62, 0.91, 0.26],
      [0.46, 0.4, 0.28],
    ],
  },
  {
    id: "IMG_3336",
    catalog: "mx.10",
    src: "/photos/IMG_3336.jpg",
    width: 1536,
    height: 2048,
    alt: {
      pt: "Passagem entre grades à noite, árvore contra a luz ao fundo",
      en: "Passage between fences at night, a tree against the light",
    },
    haiku: ["corridor shadows,", "urban hush,", "night"],
    details: [
      [0.5, 0.41, 0.34],
      [0.27, 0.47, 0.28],
      [0.1, 0.43, 0.24],
      [0.76, 0.5, 0.26],
      [0.72, 0.2, 0.28],
      [0.92, 0.54, 0.24],
      [0.48, 0.48, 0.24],
    ],
  },
  {
    id: "MX_25",
    src: "/photos/MX_25.jpg",
    width: 1440,
    height: 1802,
    catalog: "mx.25",
    alt: {
      pt: "Ciclista passa por um túnel de árvores",
      en: "Cyclist riding by a tunnel of trees",
    },
    haiku: ["rider passing,", "tunnel of trees,", "late afternoon"],
    details: [
      [0.25, 0.39, 0.36],
      [0.12, 0.6, 0.24],
      [0.47, 0.58, 0.28],
      [0.72, 0.3, 0.4],
      [0.43, 0.9, 0.34],
      [0.22, 0.55, 0.26],
    ],
  },
  {
    id: "MX_23",
    src: "/photos/MX_23.jpg",
    width: 1440,
    height: 1802,
    catalog: "mx.23",
    alt: {
      pt: "Homem olha o celular numa passarela, torres ao fundo",
      en: "Man looking at his phone on a footbridge, towers behind",
    },
    haiku: ["shared path,", "lives crossing,", "afternoon"],
    details: [
      [0.215, 0.58, 0.28],
      [0.42, 0.41, 0.28],
      [0.8, 0.42, 0.36],
      [0.75, 0.75, 0.44],
      [0.35, 0.25, 0.4],
      [0.2, 0.85, 0.36],
      [0.44, 0.5, 0.2],
    ],
  },
  {
    id: "IMG_3610",
    src: "/photos/IMG_3610.png",
    width: 768,
    height: 1024,
    catalog: "mx.18",
    alt: {
      pt: "Pista reta vista de cima, um carro branco",
      en: "Straight highway from above, one white car",
    },
    haiku: ["open road,", "distance breathing,", "late afternoon"],
    details: [
      [0.485, 0.635, 0.22],
      [0.3, 0.08, 0.36],
      [0.5, 0.34, 0.38],
      [0.13, 0.4, 0.32],
      [0.49, 0.53, 0.3],
      [0.5, 0.86, 0.5],
      [0.86, 0.45, 0.28],
    ],
  },
  {
    id: "MX_20",
    src: "/photos/MX_20.jpg",
    width: 1440,
    height: 1802,
    catalog: "mx.20",
    alt: {
      pt: "Prédios refletidos numa poça, rua vazia",
      en: "Buildings reflected in a puddle, empty street",
    },
    haiku: ["still streets,", "ghosts in the water,", "evening hush"],
    details: [
      [0.5, 0.72, 0.4],
      [0.78, 0.25, 0.36],
      [0.5, 0.36, 0.28],
      [0.6, 0.47, 0.3],
      [0.12, 0.25, 0.3],
      [0.35, 0.9, 0.4],
    ],
  },
  {
    id: "IMG_3542",
    src: "/photos/IMG_3542.png",
    width: 768,
    height: 1024,
    catalog: "mx.17",
    alt: {
      pt: "Faixa de pedestres vista de cima, à noite",
      en: "Crosswalk from above, at night",
    },
    haiku: ["wet pavement lines,", "darkness settles in,", "night"],
    details: [
      [0.38, 0.66, 0.24],
      [0.47, 0.68, 0.32],
      [0.12, 0.7, 0.24],
      [0.68, 0.46, 0.38],
      [0.6, 0.78, 0.34],
      [0.82, 0.62, 0.32],
      [0.12, 0.82, 0.3],
      [0.36, 0.28, 0.24],
    ],
  },
];
