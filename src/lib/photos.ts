export type Photo = {
  id: string;
  src: string;
  width: number;
  height: number;
  alt: { pt: string; en: string };
  haiku: [string, string, string];
};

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

export const heroPhoto: Photo = {
  id: "IMG_3674",
  src: "/photos/IMG_3674.png",
  width: 818,
  height: 1024,
  alt: {
    pt: "Skyline ao entardecer, visto entre dois prédios",
    en: "Skyline at dusk, seen between two buildings",
  },
  haiku: ["between walls", "the skyline", "almost gone"],
};

export const galleryPhotos: Photo[] = [
  {
    id: "IMG_3674",
    src: "/photos/IMG_3674.png",
    width: 818,
    height: 1024,
    alt: {
      pt: "Skyline ao entardecer, visto entre dois prédios",
      en: "Skyline at dusk, seen between two buildings",
    },
    haiku: ["between walls", "the skyline", "almost gone"],
  },
  {
    id: "IMG_4845",
    src: "/photos/IMG_4845.png",
    width: 768,
    height: 1024,
    alt: {
      pt: "Beco de paralelepípedos à noite, quatro pessoas de costas",
      en: "Cobblestone alley at night, four people walking away",
    },
    haiku: ["four backs", "leaving the lamp", "behind"],
  },
  {
    id: "IMG_4949",
    src: "/photos/IMG_4949.png",
    width: 768,
    height: 1024,
    alt: {
      pt: "Mulher sentada num banco em frente a uma igreja",
      en: "Woman sitting on a bench in front of a church",
    },
    haiku: ["white church", "she doesn't", "look up"],
  },
  {
    id: "IMG_3458",
    src: "/photos/IMG_3458.png",
    width: 818,
    height: 1024,
    alt: {
      pt: "Edifício modernista e eixão, torre ao fundo",
      en: "Modernist building and highway, tower in the distance",
    },
    haiku: ["the long façade", "the road", "keeps eating"],
  },
  {
    id: "IMG_3610",
    src: "/photos/IMG_3610.png",
    width: 768,
    height: 1024,
    alt: {
      pt: "Pista reta vista de cima, um carro branco",
      en: "Straight highway from above, one white car",
    },
    haiku: ["one car", "too much sky", "still"],
  },
  {
    id: "IMG_3542",
    src: "/photos/IMG_3542.png",
    width: 768,
    height: 1024,
    alt: {
      pt: "Faixa de pedestres vista de cima, à noite",
      en: "Crosswalk from above, at night",
    },
    haiku: ["the crossing", "from up here", "nobody"],
  },
];
