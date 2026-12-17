# Study Material Generator

A web-based study assistant that extracts text from uploaded PDFs and images using OCR and turns it into structured study material through a four-chain LLM workflow. Built to convert raw notes and documents into subtopics, explanations, MCQs, and revision sheets.

## Features
- **PDF & Image Upload:** Handles file uploads on the backend with Multer.
- **OCR Text Extraction:** Extracts readable text from PDFs and images using Tesseract.js.
- **Four-Chain Study Workflow:** Uses the OpenRouter API (`google/gemini-2.5-flash`) to generate:
  1. Subtopics
  2. Explanations
  3. Multiple-choice questions (MCQs)
  4. Revision sheets
- **Safe API Key Setup:** Excludes `.env` and `node_modules/` via `.gitignore`, with `.env.example` included as a configuration guide.

## Tech Stack
- **Backend:** Node.js, Express
- **File Uploads:** Multer
- **OCR:** Tesseract.js
- **LLM API:** OpenRouter (`google/gemini-2.5-flash`)

## Project Structure
- `server.js` — Express server, upload handling, OCR pipeline, and OpenRouter integration
- `package.json` / `package-lock.json` — Dependencies and scripts
- `.env.example` — Environment variable template
- `.gitignore` — Keeps local dependencies and API keys out of Git

## Run Locally
1. Clone the repository:
   ```bash
   git clone [https://github.com/sanju-dev-ai/study-material-generator.git](https://github.com/sanju-dev-ai/study-material-generator.git)
   cd study-material-generator
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables:
   - Copy `.env.example` to a new file named `.env`.
   - Fill in your OpenRouter API key using the exact variable names in `.env.example`.
4. Start the server:
   ```bash
   node server.js
   ```
5. Open the local URL shown in your terminal in your browser.

## Author
**Sanjana Boddeda** — [sanju-dev-ai](https://github.com/sanju-dev-ai)
