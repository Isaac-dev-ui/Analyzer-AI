# Analyzer-AI 🎯

**AI-powered resume optimization system that analyzes job descriptions, rewrites your CV, and calculates match scores.**

## Features

- **Analyzer Agent** - Extracts 15 critical keywords from job descriptions (Hard Skills, Soft Skills, Tools/Software)
- **Optimizer Agent** - Rewrites your resume using the XYZ Formula with strong action verbs
- **Scorer Agent** - Calculates 0-100 match score with recruiter's verdict
- **Light/Dark Theme** - Toggle between themes
- **Free AI** - Uses HuggingFace inference API (no API key needed)

## How to Use

### 1. Open the App
Open `index.html` in your browser.

### 2. Connect to AI
- Select a model from the dropdown (Phi-3 is fastest)
- Click "Connect"

### 3. Use the Agents

**Analyzer:**
- Paste a job description
- Click "Extract Keywords"

**Optimizer:**
- Paste your current resume
- Click "Rewrite Resume"

**Scorer:**
- Click "Calculate Match Score"
- Get your score and recruiter's verdict

## Tech Stack

- **HTML5** - Structure
- **CSS3** - Styling (Light/Dark themes, responsive)
- **JavaScript** - Logic
- **HuggingFace API** - Free AI inference

## Project Structure

```
Analyzer-AI/
├── index.html    # Main app
├── styles.css    # Styling
├── script.js     # Logic
├── SPEC.md       # Specification
└── README.md     # This file
```

## Deploy to Vercel

1. Push files to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repo
4. Deploy!

## License

MIT License - Free to use!