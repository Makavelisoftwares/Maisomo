/** @type {import('next').NextConfig} */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'self'; base-uri 'self'; object-src 'none'" },
];

const nextConfig = {
  poweredByHeader: false,
  // The certificate PDF reads the logo and fonts from public/ at run time
  outputFileTracingIncludes: { "/api/certificates/[code]/pdf": ["./public/fonts/*", "./public/f2an-logo.png"] },
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
};

module.exports = nextConfig;
