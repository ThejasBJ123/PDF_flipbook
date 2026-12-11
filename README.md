# FolioFlip — PDF, Image & Document to 3D Flipbook

Convert any PDF, image (`PNG`, `JPG`, `WEBP`, `GIF`, `SVG`), or text/markdown document directly into an interactive 3D flipbook in your browser—with corner-curl physics, mobile & desktop zoom (`−` / `100%` / `+`), startup percentage loader, page organizer, standalone HTML export, and shareable links.

## Run Locally

```bash
npm start
```

Open **http://127.0.0.1:4173**.

## Deploy on Render

This repository includes `render.yaml` for Render:
1. Create a new **Web Service** (or **Blueprint**) on [Render](https://dashboard.render.com) connected to this GitHub repository.
2. Build Command: `npm install`
3. Start Command: `npm start`

Routes once deployed:
- `/` — FolioFlip Studio (upload PDF/images/docs, customize, share, and export HTML)
- `/handbook` — Direct viewer for `KGS INDUSTRY GUIDE HANDBOOK`
