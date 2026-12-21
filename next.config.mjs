/** @type {import('next').NextConfig} */

// En-têtes de sécurité appliqués à toutes les pages.
const securityHeaders = [
  // Interdit l'affichage du site dans une iframe (clickjacking sur le login)
  { key: "X-Frame-Options", value: "DENY" },
  // Le navigateur ne devine pas le type des fichiers
  { key: "X-Content-Type-Options", value: "nosniff" },
  // N'envoie pas l'URL complète (qui peut contenir des jetons) aux autres sites
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
