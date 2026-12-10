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

## Content studio

Client content management is available at `/admin`. See [admin setup](docs/admin-setup.md) for MongoDB, Cloudinary, authentication, migration, and cleanup instructions.
