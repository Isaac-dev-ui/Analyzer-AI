# Analyzer-AI: Job Application Optimization System

## Project Overview
- **Project Name**: Analyzer-AI
- **Type**: Web Application (Multi-Agent AI System)
- **Core Functionality**: Three-phase resume optimization system that analyzes job descriptions, rewrites resumes to match, and provides match scoring
- **Target Users**: Job seekers, career changers, professionals updating their CVs

## UI/UX Specification

### Layout Structure
- **Header**: Logo and navigation bar
- **Main Content**: Three-column workflow showing all 3 agents
- **Footer**: Minimal copyright info

### Responsive Breakpoints
- Desktop: 1200px+ (3-column)
- Tablet: 768px-1199px (stacked 2+1)
- Mobile: <768px (single column stack)

### Visual Design

#### Color Palette
- **Background**: #0a0a0f (deep dark)
- **Surface**: #141419 (card background)
- **Surface Elevated**: #1e1e26 (input fields)
- **Primary**: #00d4aa (teal accent)
- **Secondary**: #6366f1 (indigo)
- **Warning**: #f59e0b (amber)
- **Success**: #10b981 (emerald)
- **Error**: #ef4444 (red)
- **Text Primary**: #f4f4f5 (zinc-100)
- **Text Secondary**: #a1a1aa (zinc-400)
- **Border**: #27272a (zinc-800)

#### Typography
- **Font Family**: 'Outfit', sans-serif
- **Headings**: 700 weight, tracking tight
- **Body**: 400 weight, 16px base
- **Code/JSON**: 'JetBrains Mono', monospace

#### Visual Effects
- Glass morphism cards with subtle blur
- Gradient borders on active states
- Smooth transitions (0.2s ease)
- Subtle glow effects on primary buttons

### Components

#### Agent Cards (3)
- Icon + Title header
- System instruction display (collapsible)
- Input textarea
- Action button
- Output JSON display
- States: idle, processing, complete, error

#### Workflow Indicators
- Vertical connector lines between agents
- Step numbers with status dots
- Progress animation during processing

#### Input Areas
- Large textareas with placeholder text
- Character count indicator
- Clear button

#### Output Display
- Syntax-highlighted JSON
- Copy to clipboard button
- Expand/collapse functionality

## Functionality Specification

### Agent 1: Analyzer (ATS Scanner)
- **Input**: Job description text
- **System Instruction**: Expert ATS Scanner that extracts 15 critical keywords
- **Output**: JSON with categorized keywords (Hard Skills, Soft Skills, Tools/Software), ranked by importance 1-15
- **Processing**: Analyzes frequency, emphasis, and context

### Agent 2: Optimizer (Resume Writer)
- **Input**: Keywords from Agent 1 + Current Resume + Job Description
- **System Instruction**: Senior Technical Resume Writer using XYZ Formula
- **Output**: Rewritten bullet points using action verbs
- **Rules**: Never invent experience, use XYZ format, start with strong verbs

### Agent 3: Scorer (Match Calculator)
- **Input**: Optimized Resume + Job Description
- **System Instruction**: Technical Recruiter at Fortune 500
- **Output**: Score 0-100 with breakdown + 2-sentence verdict
- **Scoring**: 40pts (Keywords) + 30pts (Experience) + 30pts (Technical Stack)

### User Flow
1. User enters job description → Agent 1 analyzes → displays keywords
2. User enters current resume → Agent 2 rewrites using keywords
3. System calculates match score → Agent 3 provides verdict
4. All three displayed in unified dashboard

### Edge Cases
- Empty inputs: Show validation error
- Very long text: Truncate with warning
- API errors: Graceful fallback with retry option
- Invalid JSON response: Parse and display best effort

## Acceptance Criteria
1. All three agents process sequentially
2. JSON output is properly syntax highlighted
3. Copy functionality works on all outputs
4. Responsive on mobile devices
5. Error states display clearly
6. Processing states show loading animation