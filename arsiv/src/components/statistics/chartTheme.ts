// Literary Noir temasına uygun grafik renkleri
// Her kategori için sabit, tutarlı renkler

export const CATEGORY_COLORS = {
  books: "#C8922A",    // Antika altın
  movies: "#7A9E7E",   // Soluk yeşil
  series: "#8B7EC8",   // Lavanta
  anime: "#C87A7A",    // Gül
  writings: "#7AABB8", // Soluk deniz
} as const;

export const GENRE_COLORS = [
  "#C8922A", "#7A9E7E", "#8B7EC8", "#C87A7A", "#7AABB8",
  "#B8A07A", "#9E7A7A", "#7A8B9E", "#A09E7A", "#9E7AB8",
  "#7AC8B8", "#C8B87A",
];

export const MONTH_LABELS = [
  "Oca", "Şub", "Mar", "Nis", "May", "Haz",
  "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara",
];

export const CATEGORY_LABELS: Record<string, string> = {
  books: "Kitap",
  movies: "Film",
  series: "Dizi",
  anime: "Anime",
  writings: "Yazı",
};
