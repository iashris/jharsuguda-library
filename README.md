# The Jharsuguda Library

A web app to browse and manage 395 books across 23 cubbies on two physical bookcases.

## Stack

- TypeScript + React 18
- Vite (build tool)
- Tailwind CSS (styling)
- Antd (Modal, Input, Segmented, Button)
- lucide-react (icons)

## Run locally

```bash
npm install
npm run dev
```

Opens at `http://localhost:5173`.

## Build for production

```bash
npm run build
```

Outputs a static site to `dist/`. Drop the contents of `dist/` onto any static host:

- **Netlify**: drag-and-drop the `dist/` folder onto netlify.com/drop
- **Vercel**: `vercel deploy dist/`
- **GitHub Pages**: push `dist/` to a `gh-pages` branch
- **Cloudflare Pages**: connect the repo, set build command to `npm run build`, output dir to `dist`
- **S3 / any static host**: upload contents of `dist/`

## Data

The book catalog is bundled at build time from `src/library_data.json`. To update the catalog, regenerate that file from your master spreadsheet.

User data (read-status, personal notes) is stored in `localStorage` under the key `jharsuguda-library-v1`. Use the **Export** button in the header to back it up as JSON.

## File structure

```
src/
├── App.tsx              # Main component (Shelf Map + Browse views, Book detail modal)
├── main.tsx             # Entry; sets up Antd dark theme
├── types.ts             # TypeScript types
├── constants.ts         # Shelf palette, cubby order
├── library_data.json    # 395 books with shelf/cubby assignments
└── index.css            # Tailwind + Antd dark overrides
```
