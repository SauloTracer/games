import type { Artwork } from "@/components/jigsaw/game/types";

/**
 * Obras em domínio público: os autores morreram há mais de 80 anos. As reproduções vieram do
 * Wikimedia Commons, onde estão marcadas como domínio público. Os títulos ficam em
 * locales/jigsaw/<idioma>.json ("artworks").
 */
export const ARTWORKS: Artwork[] = [
  { id: "mona-lisa", artist: "Leonardo da Vinci", year: "1503–1519", width: 1074, height: 1600 },
  { id: "starry-night", artist: "Vincent van Gogh", year: "1889", width: 1600, height: 1267 },
  { id: "the-scream", artist: "Edvard Munch", year: "1893", width: 1289, height: 1600 },
  { id: "great-wave", artist: "Katsushika Hokusai", year: "c. 1831", width: 1600, height: 1095 },
  { id: "pearl-earring", artist: "Johannes Vermeer", year: "c. 1665", width: 1351, height: 1600 },
  { id: "the-kiss", artist: "Gustav Klimt", year: "1907–1908", width: 1594, height: 1600 },
  { id: "birth-of-venus", artist: "Sandro Botticelli", year: "c. 1485", width: 1600, height: 1005 },
  { id: "cafe-terrace", artist: "Vincent van Gogh", year: "1888", width: 1219, height: 1600 },
  { id: "independencia", artist: "Pedro Américo", year: "1888", width: 1600, height: 856 },
  { id: "grande-jatte", artist: "Georges Seurat", year: "1884–1886", width: 1600, height: 1065 },
  { id: "impression-sunrise", artist: "Claude Monet", year: "1872", width: 1600, height: 1241 },
  { id: "creation-of-adam", artist: "Michelangelo", year: "c. 1511", width: 1600, height: 726 },
  { id: "moulin-galette", artist: "Pierre-Auguste Renoir", year: "1876", width: 1600, height: 1192 },
  { id: "hunters-snow", artist: "Pieter Bruegel", year: "1565", width: 1600, height: 1138 },
  { id: "wanderer", artist: "Caspar David Friedrich", year: "c. 1818", width: 1249, height: 1600 },
  { id: "las-meninas", artist: "Diego Velázquez", year: "1656", width: 1390, height: 1600 },
];

export const ARTWORK_IDS = ARTWORKS.map((art) => art.id);

export function getArtwork(id: string) {
  return ARTWORKS.find((art) => art.id === id) ?? ARTWORKS[0];
}

export const imageUrl = (id: string) => `/jigsaw/${id}.webp`;
export const thumbUrl = (id: string) => `/jigsaw/${id}-mini.webp`;
/** Tudo o que o aplicativo instalado guarda para o jogo abrir sem internet. */
export const ARTWORK_FILES = ARTWORK_IDS.flatMap((id) => [imageUrl(id), thumbUrl(id)]);
