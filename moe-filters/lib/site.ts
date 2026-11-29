export const SITE = {
  name: "Moe Filters",
  url: "https://moefilters.com",
  phoneDisplay: "+963 933 744 233",
  phoneHref: "tel:+963933744233",
  whatsapp: "963933744233",
  catalog: "https://www.mann-filter.com/en/catalog.html",
  maps: "https://www.google.com/maps/search/?api=1&query=Baghdad+Street+Latakia+Syria",
} as const;

export const waLink = (text?: string) =>
  `https://wa.me/${SITE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export const PHOTO_CREDITS = [
  { name: "Noria of Hama, Hama", author: "Vyacheslav Argenberg", license: "CC BY 4.0" },
  { name: "Krak des Chevaliers", author: "Vyacheslav Argenberg", license: "CC BY 4.0" },
  { name: "Damascus from Jabal Qasioun", author: "JYB Devot", license: "CC BY-SA 4.0" },
  { name: "Fishing boats, Latakia", author: "Abd Alsattar Ardati", license: "CC BY-SA 4.0" },
  { name: "Al-Hamidiyah Souq, Damascus", author: "Bernard Gagnon", license: "CC BY-SA 3.0" },
] as const;
