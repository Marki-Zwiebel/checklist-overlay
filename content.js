// Demo checklist data - ľahko sa upravuje
const checklistData = [
  {
    id: 1,
    title: "Krok 1: Príprava",
    description: "Priprav si pracovný priestor a potrebné nástroje.",
    urls: [
      { label: "Dokumentácia", url: "https://example.com/docs" }
    ],
    copyItems: [
      { name: "API Key", value: "workspace-setup-v1.0" }
    ]
  },
  {
    id: 2,
    title: "Krok 2: Analýza",
    description: "Zanalyzuj požiadavky a vytvory plán akcií.",
    urls: [
      { label: "Šablóna analýzy", url: "https://example.com/template" }
    ],
    copyItems: [
      { name: "Template ID", value: "analysis-template-2024" }
    ]
  },
  {
    id: 3,
    title: "Krok 3: Implementácia",
    description: "Implementuj riešenie podľa plánu.",
    urls: [
      { label: "Best practices", url: "https://example.com/best-practices" }
    ],
    copyItems: [
      { name: "Config", value: "implementation-checklist" }
    ]
  }
];

// Inicializácia
let currentStep = 0;

// Vytvorenie overlay HTML
function createOverlay() {
  const overlay = document.createElement('div');
  overlay.id = 'checklist-overlay';
  
  // Vytvor accordion HTML
  let accordionHTML = '';
  checklistData.forEach((step, index) => {
    const isActive = index === currentStep ? 'active' : '';
    const isCompleted = index < currentStep ? 'completed' : '';
    const statusIcon = index < currentStep ? '✓' : index === currentStep ? '●' : index + 1;
    
    accordionHTML += `
      <div class="accordion-item ${isActive} ${isCompleted}" data-step="${index}">
        <div class="accordion-header">
          <span class="step-status">${statusIcon}</span>
          <div class="step-info">
            <h3>${step.title}</h3>
            <p>${step.description}</p>
          </div>
          <span class="accordion-toggle">▼</span>
        </div>
        
        <div class="accordion-content">
          <div class="urls-section">
            <h4>Potrebné zdroje:</h4>
            <div class="urls-list">
              ${step.urls.map(url => `
                <a href="${url.url}" target="_blank" rel="noopener noreferrer" class="url-link">
                  ${url.label}
                </a>
              `).join('')}
            </div>
          </div>
          
          <div class="copy-section">
            <h4>Kopírovať:</h4>
            <div class="copy-items">
              ${step.copyItems.map((item, idx) => `
                <div class="copy-item">
                  <span class="copy-label">${item.name}</span>
                  <span class="copy-value">${item.value}</span>
                  <button class="copy-icon" title="Kopírovať" data-value="${item.value}">📋</button>
                </div>
              `).join('')}
            </div>
          </div>
          
          ${index === currentStep ? `
            <button class="done-btn" data-step="${index}">Hotovo</button>
          ` : ''}
        </div>
      </div>
    `;
  });
  
  overlay.innerHTML = `
    <div class="checklist-container">
      <div class="checklist-header">
        <h2>Checklist</h2>
        <button class="close-btn" title="Zatvoriť" aria-label="Zatvoriť checklist">×</button>
      </div>
      
      <div class="accordion-wrapper">
        ${accordionHTML}
      </div>
      
      <div class="completion-message" id="completion-message" style="display: none;">
        <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Ccircle cx='100' cy='100' r='90' fill='%234CAF50'/%3E%3Cpath d='M 60 100 L 90 130 L 140 70' stroke='white' stroke-width='8' fill='none' stroke-linecap='round'/%3E%3C/svg%3E" alt="Hotovo!" class="completion-image">
        <h3>Gratulujeme!</h3>
        <p>Všetky kroky boli dokončené.</p>
        <button class="reset-btn" id="reset-btn">Začať odznova</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(overlay);
  
  // Event listeners
  document.querySelector('.close-btn').addEventListener('click', closeOverlay);
  document.getElementById('reset-btn')?.addEventListener('click', resetChecklist);
  
  // Accordion toggle
  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const stepIndex = parseInt(item.dataset.step);
      toggleAccordion(stepIndex);
    });
  });
  
  // Done buttons
  document.querySelectorAll('.done-btn').forEach(btn => {
    btn.addEventListener('click', markStepDone);
  });
  
  // Copy icons
  document.querySelectorAll('.copy-icon').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const value = e.target.dataset.value;
      copyToClipboard(value, e.target);
    });
  });
  
  loadState();
  if (currentStep >= checklistData.length) {
    showCompletion();
  }
}

// Toggle accordion
function toggleAccordion(stepIndex) {
  const items = document.querySelectorAll('.accordion-item');
  items.forEach(item => item.classList.remove('active'));
  items[stepIndex].classList.add('active');
}

// Označenie kroku ako hotové
function markStepDone() {
  currentStep++;
  saveState();
  
  if (currentStep >= checklistData.length) {
    showCompletion();
  } else {
    // Regeneruj accordion s novým stavom
    document.getElementById('checklist-overlay').remove();
    createOverlay();
  }
}

// Zobraz completion screen
function showCompletion() {
  const accordion = document.querySelector('.accordion-wrapper');
  const completion = document.getElementById('completion-message');
  if (accordion) accordion.style.display = 'none';
  if (completion) completion.style.display = 'flex';
}

// Resetuj checklist
function resetChecklist() {
  currentStep = 0;
  saveState();
  document.getElementById('checklist-overlay').remove();
  createOverlay();
}

// Kopírovanie do schránky
function copyToClipboard(text, button) {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
  
  const originalText = button.textContent;
  button.textContent = '✓';
  setTimeout(() => {
    button.textContent = originalText;
  }, 1500);
}

// Ulož stav do storage
function saveState() {
  chrome.storage.local.set({ checklistProgress: currentStep });
}

// Načítaj stav z storage
function loadState() {
  chrome.storage.local.get(['checklistProgress'], (result) => {
    if (result.checklistProgress !== undefined) {
      currentStep = result.checklistProgress;
    }
  });
}

// Zatvoriť overlay
function closeOverlay() {
  const overlay = document.getElementById('checklist-overlay');
  if (overlay) {
    overlay.style.display = 'none';
  }
}

// Priebežný spôsob ako znovu otvoriť (pri F12 alebo reload stránky sa znovu zobrazí)
function toggleOverlay() {
  const overlay = document.getElementById('checklist-overlay');
  if (overlay) {
    overlay.style.display = overlay.style.display === 'none' ? 'block' : 'none';
  }
}

// Inicializácia pri načítaní
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', createOverlay);
} else {
  createOverlay();
}
