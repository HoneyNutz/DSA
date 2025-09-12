This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, set your backend API URL in an env file so the frontend can talk to FastAPI.

Create `.env.local` in this `frontend/` folder:

```bash
echo "NEXT_PUBLIC_BACKEND_API_URL=http://localhost:8000" > .env.local
```

Then run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

Key pages:

- `/` – Landing with search bar
- `/search` – Search results with filters (query param `q`)
- `/dsas/[id]` – DSA detail with latest content and version history

Branding

- Fonts: This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to load EB Garamond (for headings) and Open Sans (for body) per branding guidance.
- Colors: Primary (Matisse #205493), Hover/Dark (Tarawera #0a314d), Secondary (Smalt #002d74), Accent (Alizarin Crimson #d01319), Headings (Black Pearl #0a2240).
- Utilities: See `/style-guide` in the running app for tokens and component primitives (buttons, links, cards).

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
