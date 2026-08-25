# Anonymous Saver

> A privacy-focused PDF reading tool that converts bright, eye-straining documents into customizable dark-mode PDFs.

## Overview

Anonymous Saver is a client/server application for turning standard PDF files into more comfortable dark-mode reading versions. The frontend is built with React and Vite and provides PDF upload, live theme selection, side-by-side preview, and export. Processing is delegated to a local backend API.

## Features

- Upload PDF documents directly from the web interface
- Preview the original and processed PDF side by side
- Choose from available reading themes
- Generate a processed PDF for download
- Dark, low-distraction interface built with Tailwind CSS
- Local API integration for document processing

## Project Structure

```text
AnonymousSaver_GitHub/
├── backend/              # PDF processing API
└── frontend/             # React + Vite web application
    ├── src/
    ├── public/
    ├── package.json
    └── vite.config.js
```

## Frontend

The frontend uses React 19, Vite, Axios, Tailwind CSS, Lucide React, and utility helpers from `clsx` and `tailwind-merge`.

### Requirements

- Node.js
- npm
- A running Anonymous Saver backend API

### Install

```bash
cd AnonymousSaver_GitHub/frontend
npm install
```

### Development

```bash
npm run dev
```

### Production build

```bash
npm run build
```

### Lint

```bash
npm run lint
```

## Backend

The frontend currently expects the processing API at:

```text
http://127.0.0.1:8000/api
```

The interface uses the following API operations:

- `GET /api/themes` — load available PDF themes
- `POST /api/process` — process an uploaded PDF with a selected theme

The process request sends the PDF as `file` and the selected theme as `theme_id`. The `preview` field controls preview versus full export processing.

## How It Works

1. Select a PDF in the frontend.
2. Anonymous Saver loads the available themes from the backend.
3. Selecting a file and theme requests a processed preview.
4. The original PDF and generated preview are displayed side by side.
5. Exporting sends the document for full processing and downloads the resulting PDF.

## Current Limitations

- The frontend uses a localhost backend URL by default, so deployment requires configuring the API endpoint for the target environment.
- PDF processing depends on the backend implementation and its available themes.
- The repository currently contains separate frontend and backend components rather than a single combined start command.

## Development Notes

The frontend is intentionally small and focused: UI state, PDF preview URLs, theme selection, API requests, and download handling are contained in the main application flow. Changes to the backend API contract should be reflected in the frontend request logic.

## License

No repository-wide license was identified during this documentation pass. Add the appropriate license before distributing the project publicly.
