This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Code organisation:

- `src/api/`: backend calls grouped by domain; `client.ts` owns URLs, JSON, errors, and authentication headers/cookies. Storage uploads live in `storage.ts`.
- `src/types/`: shared domain, API response, and component prop types; `Index.ts` re-exports types only.
- Hooks and contexts manage state and request lifecycles; components delegate requests to `src/api/`. Firebase identity listeners remain in the auth context.

Validate changes with `npx tsc --noEmit --incremental false` and `npm run test:api`.

First, run the development server:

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

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Deploy to GitHub Pages

From the project root, run:

```sh
npm run docs
```

This command works in PowerShell, Command Prompt, and Unix shells using Node.js.
It builds the static export, then replaces `docs/` only after a successful build.
The output includes `.nojekyll` and Next.js's generated `404.html`.
The Bash entry point, `bash scripts/build-docs.sh`, delegates to the same command.

Commit and push the generated `docs/` directory. In the repository's GitHub Pages
settings, select the deployment branch and `/docs` folder. The configured base path
is `/marketplace`.

Product links use `/product?id=...` and load details from the backend in the browser,
so adding a product does not require rebuilding the site. Older `/product/...` links
must be updated. GitHub Pages serves static files and does not run Next.js middleware;
URLs must use the exact route casing. Set the `NEXT_PUBLIC_URL` and Firebase environment
variables before building, and configure the backend to accept requests from the Pages origin.
