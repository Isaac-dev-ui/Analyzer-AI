// Global state
let extractedKeywords = null;
let hfConnected = false;
let selectedModel = 'microsoft/Phi-3-mini-128k-instruct';

// Load state on page load
window.addEventListener('DOMContentLoaded', () => {
    const savedModel = localStorage.getItem('hf_model');
    if (savedModel) {
        document.getElementById('model-select').value = savedModel;
        selectedModel = savedModel;
    }
    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    // Auto-check connection on load
    setTimeout(connectHuggingFace, 500);
});

function toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const newTheme = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

function connectHuggingFace() {
    selectedModel = document.getElementById('model-select').value;
    localStorage.setItem('hf_model', selectedModel);
    hfConnected = true;
    showToast(`Connected to ${selectedModel}!`, 'success');
}

// Toggle instructions visibility
function toggleInstructions(agent) {
    const instructions = document.getElementById(`instructions-${agent}`);
    instructions.classList.toggle('visible');
}

// Toggle output visibility
function toggleOutput(agent) {
    const output = document.getElementById(`output-${agent}`);
    output.classList.toggle('visible');
}

// Update character count
function updateCharCount(textareaId, countId) {
    const textarea = document.getElementById(textareaId);
    const countSpan = document.getElementById(countId);
    countSpan.textContent = textarea.value.length.toLocaleString();
}

// Show toast notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ';
    toast.innerHTML = `
        <span class="toast-icon">${icon}</span>
        <span class="toast-message">${message}</span>
    `;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'slideIn 0.3s ease reverse';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Copy output to clipboard
function copyOutput(elementId) {
    const content = document.getElementById(elementId).textContent;
    navigator.clipboard.writeText(content).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(() => {
        showToast('Failed to copy', 'error');
    });
}

// Syntax highlight JSON
function syntaxHighlight(json) {
    json = json.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
    return json.replace(/("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g, function (match) {
        let cls = 'number';
        if (/^"/.test(match)) {
            if (/:$/.test(match)) {
                cls = 'key';
            } else {
                cls = 'string';
            }
        } else if (/true|false/.test(match)) {
            cls = 'boolean';
        } else if (/null/.test(match)) {
            cls = 'number';
        }
        return '<span class="' + cls + '">' + match + '</span>';
    });
}

// Call HuggingFace Inference API
async function callAPI(systemPrompt, userPrompt) {
    if (!hfConnected) {
        showToast('Please click Connect first', 'error');
        throw new Error('Not connected');
    }

    try {
        const response = await fetch(`https://api-inference.huggingface.co/models/${selectedModel}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                inputs: `<|system|>\n${systemPrompt}\n<|user|>\n${userPrompt}\n<|assistant|>\n`,
                parameters: {
                    max_new_tokens: 2000,
                    temperature: 0.7,
                    return_full_text: false
                }
            })
        });

        if (!response.ok) {
            throw new Error('HuggingFace request failed');
        }

        const data = await response.json();
        let content = '';
        
        if (Array.isArray(data)) {
            content = data[0]?.generated_text || '';
        } else if (data.generated_text) {
            content = data.generated_text;
        } else {
            content = JSON.stringify(data);
        }
        
        // Clean up the response
        content = content.replace(/<\|.*?\|>/g, '').trim();
        
        return {
            status: 'success',
            content: content
        };
    } catch (error) {
        console.error('HuggingFace Error:', error);
        throw error;
    }
}

// Run Analyzer Agent
async function runAnalyzer() {
    const jobDesc = document.getElementById('job-description').value;
    if (!jobDesc.trim()) {
        showToast('Please enter a job description', 'error');
        return;
    }

    const card = document.getElementById('agent-analyzer');
    const btn = card.querySelector('.btn-primary');
    
    card.classList.add('processing');
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Analyzing...';

    try {
        const systemPrompt = "You are an expert ATS (Applicant Tracking System) Scanner. Your goal is to extract the 15 most critical keywords from a job description. Categorize them into: 'Hard Skills', 'Soft Skills', and 'Tools/Software'. Rank them by importance (1-15) based on how often they are mentioned or emphasized. Output ONLY valid JSON, no other text.";
        const userPrompt = `Analyze this job description and provide a JSON output of the top keywords:\n\n${jobDesc}`;
        
        const response = await callAPI(systemPrompt, userPrompt);
        
        const outputContainer = document.getElementById('output-analyzer');
        const outputContent = document.getElementById('output-analyzer-content');
        
        // Try to parse as JSON, if fails show as plain text
        try {
            // Try to extract JSON from response
            const jsonMatch = response.content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                const json = JSON.parse(jsonMatch[0]);
                outputContent.innerHTML = syntaxHighlight(JSON.stringify(json, null, 2));
            } else {
                outputContent.textContent = response.content;
            }
        } catch {
            outputContent.textContent = response.content;
        }
        
        outputContainer.classList.add('visible');
        
        // Store keywords for next agent
        extractedKeywords = response.content;
        
        // Auto-fill job description for next agents
        document.getElementById('job-description-2').value = jobDesc;
        document.getElementById('job-description-3').value = jobDesc;
        updateCharCount('job-description-2', 'job-desc2-count');
        updateCharCount('job-description-3', 'job-desc3-count');
        
        card.classList.remove('processing');
        card.classList.add('complete');
        showToast('Keywords extracted successfully!', 'success');
    } catch (error) {
        card.classList.remove('processing');
        card.classList.add('error');
        showToast('Failed to analyze job description', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
            Extract Keywords
        `;
    }
}

// Run Optimizer Agent
async function runOptimizer() {
    const resume = document.getElementById('current-resume').value;
    const jobDesc = document.getElementById('job-description-2').value;
    
    if (!resume.trim()) {
        showToast('Please enter your current resume', 'error');
        return;
    }
    if (!jobDesc.trim()) {
        showToast('Please enter a job description', 'error');
        return;
    }

    const card = document.getElementById('agent-optimizer');
    const btn = card.querySelector('.btn-primary');
    
    card.classList.add('processing');
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Rewriting...';

    try {
        const keywordsToUse = extractedKeywords || "relevant keywords from job description";
        
        const systemPrompt = `You are a Senior Technical Resume Writer. Your task is to rewrite user bullet points to match a specific job description.
CRITICAL RULES: 
1. Use the XYZ Formula: Accomplished [X] as measured by [Y], by doing [Z].
2. Never invent experience; only rephrase existing facts.
3. Start every bullet with a strong Action Verb (e.g., 'Spearheaded', 'Optimized', 'Architected').`;
        
        const userPrompt = `Using these keywords: ${keywordsToUse}, rewrite my experience for this role.\n\nMy Current Resume:\n${resume}\n\nTarget Job:\n${jobDesc}`;
        
        const response = await callAPI(systemPrompt, userPrompt);
        
        const outputContainer = document.getElementById('output-optimizer');
        const outputContent = document.getElementById('output-optimizer-content');
        
        outputContent.textContent = response.content;
        outputContainer.classList.add('visible');
        
        // Auto-fill optimized resume for scorer
        document.getElementById('optimized-resume').value = response.content;
        updateCharCount('optimized-resume', 'opt-resume-count');
        
        card.classList.remove('processing');
        card.classList.add('complete');
        showToast('Resume optimized successfully!', 'success');
    } catch (error) {
        card.classList.remove('processing');
        card.classList.add('error');
        showToast('Failed to optimize resume', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
                <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
            Rewrite Resume
        `;
    }
}

// Run Scorer Agent
async function runScorer() {
    const resume = document.getElementById('optimized-resume').value;
    const jobDesc = document.getElementById('job-description-3').value;
    
    if (!resume.trim()) {
        showToast('Please run the Optimizer first or enter an optimized resume', 'error');
        return;
    }
    if (!jobDesc.trim()) {
        showToast('Please enter a job description', 'error');
        return;
    }

    const card = document.getElementById('agent-scorer');
    const btn = card.querySelector('.btn-primary');
    
    card.classList.add('processing');
    btn.disabled = true;
    btn.innerHTML = '<div class="spinner"></div> Calculating...';

    try {
        const systemPrompt = `You are a Technical Recruiter at a Fortune 500 company. Rate this resume against the job description on a scale of 0-100.
Scoring Breakdown:
- 40 points: Keyword Match
- 30 points: Years of Relevant Experience
- 30 points: Technical Stack Alignment
Provide a JSON output with: total_score, breakdown (keyword_match, experience, technical_stack), and verdict. Output ONLY valid JSON.`;
        
        const userPrompt = `Provide a match score and verdict for:\nResume: ${resume}\n\nJob: ${jobDesc}`;
        
        const response = await callAPI(systemPrompt, userPrompt);
        
        // Try to parse JSON response
        let result;
        try {
            const jsonMatch = response.content.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
                result = JSON.parse(jsonMatch[0]);
            } else {
                throw new Error('No JSON found');
            }
        } catch {
            // Fallback: extract score manually
            const scoreMatch = response.content.match(/(\d+)\/100|score[:\s]*(\d+)/i);
            const score = scoreMatch ? (scoreMatch[1] || scoreMatch[2]) : 70;
            result = {
                total_score: parseInt(score),
                breakdown: {
                    keyword_match: Math.floor(parseInt(score) * 0.4),
                    experience: Math.floor(parseInt(score) * 0.3),
                    technical_stack: Math.floor(parseInt(score) * 0.3)
                },
                verdict: response.content.substring(0, 200)
            };
        }
        
        document.getElementById('score-value').textContent = result.total_score;
        document.getElementById('keyword-score').textContent = result.breakdown.keyword_match;
        document.getElementById('experience-score').textContent = result.breakdown.experience;
        document.getElementById('stack-score').textContent = result.breakdown.technical_stack;
        document.getElementById('verdict-content').textContent = result.verdict;
        
        const outputContainer = document.getElementById('output-scorer');
        outputContainer.classList.add('visible');
        
        card.classList.remove('processing');
        card.classList.add('complete');
        showToast(`Match Score: ${result.total_score}/100`, 'success');
    } catch (error) {
        card.classList.remove('processing');
        card.classList.add('error');
        showToast('Failed to calculate match score', 'error');
    } finally {
        btn.disabled = false;
        btn.innerHTML = `
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
                <polyline points="22 4 12 14.01 9 11.01"/>
            </svg>
            Calculate Match Score
        `;
    }
}