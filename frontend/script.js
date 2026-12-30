const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const API_URL = 'YOUR-FUNCTION-URL-HERE';

const textInput = document.getElementById('textInput');
const analyzeBtn = document.getElementById('analyzeBtn');
const sampleBtn = document.getElementById('sampleBtn');
const clearBtn = document.getElementById('clearBtn');

const charCount = document.getElementById('charCount');
const messageBox = document.getElementById('messageBox');
const resultStatus = document.getElementById('resultStatus');

const loadingBox = document.getElementById('loadingBox');
const emptyState = document.getElementById('emptyState');
const resultsGrid = document.getElementById('resultsGrid');

const sentimentBadge = document.getElementById('sentimentBadge');
const sentimentOverall = document.getElementById('sentimentOverall');
const sentimentConfidence = document.getElementById('sentimentConfidence');
const scorePositive = document.getElementById('scorePositive');
const scoreNegative = document.getElementById('scoreNegative');
const scoreNeutral = document.getElementById('scoreNeutral');
const scoreMixed = document.getElementById('scoreMixed');

const entityCount = document.getElementById('entityCount');
const entityList = document.getElementById('entityList');

const phraseCount = document.getElementById('phraseCount');
const phraseList = document.getElementById('phraseList');

const readabilityLevel = document.getElementById('readabilityLevel');
const readabilityScore = document.getElementById('readabilityScore');
const wordCount = document.getElementById('wordCount');
const sentenceCount = document.getElementById('sentenceCount');
const avgWords = document.getElementById('avgWords');
const characterCount = document.getElementById('characterCount');
const storageStatus = document.getElementById('storageStatus');

function updateCharCount() {
  const count = textInput.value.length;
  charCount.textContent = `${count} characters`;
}

function showMessage(message, type = '') {
  messageBox.textContent = message;
  messageBox.className = 'helper-text';
  if (type) {
    messageBox.classList.add(type);
  }
}

function setLoadingState(isLoading) {
  analyzeBtn.disabled = isLoading;
  sampleBtn.disabled = isLoading;
  clearBtn.disabled = isLoading;

  if (isLoading) {
    loadingBox.classList.remove('hidden');
    emptyState.classList.add('hidden');
    resultsGrid.classList.add('hidden');
    resultStatus.textContent = 'Processing...';
    showMessage('Request sent to AWS Lambda backend.', 'success');
  } else {
    loadingBox.classList.add('hidden');
  }
}

function getSentimentClass(sentiment) {
  const value = (sentiment || '').toUpperCase();
  if (value === 'POSITIVE') return 'positive';
  if (value === 'NEGATIVE') return 'negative';
  if (value === 'MIXED') return 'mixed';
  return 'neutral';
}

function renderSentiment(sentiment) {
  const overall = sentiment?.overall || 'NEUTRAL';
  const confidence = sentiment?.confidence || '-';
  const scores = sentiment?.scores || {};

  sentimentBadge.textContent = overall;
  sentimentBadge.className = `sentiment-badge ${getSentimentClass(overall)}`;

  sentimentOverall.textContent = overall;
  sentimentConfidence.textContent = confidence;
  scorePositive.textContent = scores.Positive || '-';
  scoreNegative.textContent = scores.Negative || '-';
  scoreNeutral.textContent = scores.Neutral || '-';
  scoreMixed.textContent = scores.Mixed || '-';
}

function renderEntities(entities = []) {
  entityCount.textContent = `${entities.length} found`;
  entityList.innerHTML = '';

  if (!entities.length) {
    entityList.innerHTML = '<p class="no-data">No named entities were detected in this text.</p>';
    return;
  }

  entities.forEach((entity) => {
    const pill = document.createElement('div');
    pill.className = 'entity-pill';
    pill.innerHTML = `
      <strong>${esc(entity.text)}</strong>
      <span class="entity-type">${esc(entity.type)}</span>
    `;
    entityList.appendChild(pill);
  });
}

function renderPhrases(phrases = []) {
  phraseCount.textContent = `${phrases.length} found`;
  phraseList.innerHTML = '';

  if (!phrases.length) {
    phraseList.innerHTML = '<p class="no-data">No key phrases were extracted from this text.</p>';
    return;
  }

  phrases.forEach((phrase) => {
    const item = document.createElement('div');
    item.className = 'stack-item';
    item.innerHTML = `
      <strong>${esc(phrase.text)}</strong>
      <span>Confidence: ${esc(phrase.confidence)}</span>
    `;
    phraseList.appendChild(item);
  });
}

function renderStats(stats = {}, storedAt = null) {
  readabilityLevel.textContent = stats.readabilityLevel || 'N/A';
  readabilityScore.textContent = stats.readabilityScore ?? '-';
  wordCount.textContent = stats.wordCount ?? '-';
  sentenceCount.textContent = stats.sentenceCount ?? '-';
  avgWords.textContent = stats.avgWordsPerSentence ?? '-';
  characterCount.textContent = stats.characterCount ?? '-';
  storageStatus.textContent = storedAt ? 'Saved to S3' : 'Returned only';
}

function showResults(data) {
  renderSentiment(data.sentiment);
  renderEntities(data.entities || []);
  renderPhrases(data.keyPhrases || []);
  renderStats(data.textStatistics || {}, data.storedAt || null);

  resultStatus.textContent = 'Analysis complete';
  emptyState.classList.add('hidden');
  resultsGrid.classList.remove('hidden');
}

async function analyzeText() {
  const inputText = textInput.value.trim();

  if (!inputText) {
    showMessage('Please enter some text before clicking Analyze.', 'error');
    resultStatus.textContent = 'No input';
    return;
  }

  if (API_URL === 'YOUR-FUNCTION-URL-HERE') {
    showMessage('Please update the API_URL in script.js with your Lambda Function URL.', 'error');
    resultStatus.textContent = 'API URL missing';
    return;
  }

  setLoadingState(true);

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text: inputText })
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const data = await response.json();

    if (data.error) {
      throw new Error(data.error);
    }

    showResults(data);
    showMessage('Analysis completed successfully.', 'success');
  } catch (error) {
    emptyState.classList.remove('hidden');
    resultsGrid.classList.add('hidden');
    resultStatus.textContent = 'Request failed';
    showMessage(`Error: ${error.message}`, 'error');
  } finally {
    setLoadingState(false);
  }
}

function loadSampleText() {
  textInput.value = 'Stevens Institute of Technology in Hoboken, New Jersey is a great university. I love studying here because the professors are helpful and the learning environment is excellent.';
  updateCharCount();
  showMessage('Sample text loaded. You can now click Analyze.', 'success');
}

function clearAll() {
  textInput.value = '';
  updateCharCount();
  loadingBox.classList.add('hidden');
  resultsGrid.classList.add('hidden');
  emptyState.classList.remove('hidden');
  resultStatus.textContent = 'Waiting for input';
  showMessage('');
}

textInput.addEventListener('input', updateCharCount);
analyzeBtn.addEventListener('click', analyzeText);
sampleBtn.addEventListener('click', loadSampleText);
clearBtn.addEventListener('click', clearAll);

updateCharCount();
