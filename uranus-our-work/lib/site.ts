/** Contact details, links and settings shared across the page. Edit here, nowhere else. */
export const SITE = {
  name: "Uranus Agency",
  /** Where the live site will run (used for share links and search engines). */
  url: "https://ourwork.uranus-agency.com",
  main: "https://uranus-agency.com",
  contact: "https://uranus-agency.com/contact/",
  email: "info@uranus-agency.com",
  /**
   * WhatsApp number in international format, digits only (for example "97455555555").
   * Leave empty to send "Start a project" to the contact page instead.
   */
  whatsapp: "963950418418",
  offices: [
    { city: "Doha", country: "Qatar" },
    { city: "Valencia", country: "Spain" },
    { city: "Latakia", country: "Syria" },
  ],
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/uranusagency.official/" },
    { label: "Facebook", href: "https://www.facebook.com/uranusagency.official/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/uranus-agency/" },
  ],
  /** The services on the main site, shown in the ticker. */
  services: [
    { label: "Social media marketing", href: "https://uranus-agency.com/social-media-marketing/" },
    { label: "Media production", href: "https://uranus-agency.com/media-production/" },
    { label: "Advertising and design", href: "https://uranus-agency.com/advertising-and-design/" },
    { label: "Branding and identity", href: "https://uranus-agency.com/branding-identity/" },
    { label: "Content writing", href: "https://uranus-agency.com/content-writing/" },
    { label: "Web development", href: "https://uranus-agency.com/web-development/" },
    { label: "SEO", href: "https://uranus-agency.com/seo/" },
  ],
  /**
   * Prefix for files in works.json that start with "/media/". Empty means "served by this site".
   * Set NEXT_PUBLIC_MEDIA_BASE (for example "https://media.uranus-agency.com") if the media moves elsewhere.
   */
  mediaBase: process.env.NEXT_PUBLIC_MEDIA_BASE ?? "",
} as const;

export const startProjectHref = SITE.whatsapp
  ? `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent("Hi Uranus, I saw your work and I'd like to start a project.")}`
  : SITE.contact;
