# CirklX website

Figma-led rebuild of the CirklX marketing website using Next.js App Router, TypeScript, Tailwind CSS, and Framer Motion.

## Development

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run typecheck
npm run build
```

The contact form uses EmailJS and requires the existing public EmailJS environment variables to submit.

## Branding and search metadata

Set `SITE_URL` to the site's public production origin (for example, `https://your-domain.com`) before deploying to a custom domain. It defaults to the existing Netlify URL. Canonical links, social previews, structured data and `/sitemap.xml` use this setting.

Public pages have individual titles, descriptions and canonical links. The sitemap includes published blog posts; `/admin` is marked `noindex` and excluded from the sitemap. `/robots.txt` also excludes admin and API routes. Browser and Apple icons use the existing CirklX logo, and `/opengraph-image` supplies the branded social preview.

## Content studio

Client content management is available at `/admin`. See [admin setup](docs/admin-setup.md) for MongoDB, Cloudinary, authentication, migration, and cleanup instructions.
