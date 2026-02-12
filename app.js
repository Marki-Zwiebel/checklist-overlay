// Default checklist - used when no custom data is loaded
const defaultChecklist = {
  name: "Migrácia webu na i-host",
  description: "Komplexný checklist na migráciu webovej stránky",
  version: "1.0",
  steps: [
    {
      id: 1,
      title: "Vstup údajov",
      description: "Zadajte potrebné informácie pre migráciu",
      type: "input",
      fields: [
        { name: "server", label: "Server", placeholder: "napr. ftp.i-host.sk" },
        { name: "url", label: "URL stránky", placeholder: "napr. https://mysite.com" }
      ]
    },
    {
      id: 2,
      title: "Príprava",
      description: "Priprav si pracovný priestor a potrebné nástroje.",
      type: "normal",
      urls: [
        { label: "Dokumentácia", url: "https://example.com/docs" }
      ],
      copyItems: [
        { name: "API Key", value: "workspace-setup-v1.0" }
      ]
    },
    {
      id: 3,
      title: "Analýza",
      description: "Zanalyzuj požiadavky a vytvory plán akcií.",
      type: "normal",
      urls: [
        { label: "Šablóna analýzy", url: "https://example.com/template" }
      ],
      copyItems: [
        { name: "Template ID", value: "analysis-template-2024" }
      ]
    },
    {
      id: 4,
      title: "Implementácia",
      description: "Implementuj riešenie podľa plánu.",
      type: "normal",
      urls: [
        { label: "Best practices", url: "https://example.com/best-practices" }
      ],
      copyItems: [
        { name: "Config", value: "implementation-checklist" }
      ]
    }
  ]
};

let currentStep = 0;
let checklistData = defaultChecklist;
let editState = null;
let editModal;
let editForm;
let editStepsContainer;
let editNameInput;
let editDescriptionInput;
let editVersionInput;
let inputValues = {};

function escapeHtml(value) {
  const text = value ?? '';
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createEmptyStep() {
  return {
    id: `step-${Date.now()}`,
    title: '',
    description: '',
    type: 'normal',
    urls: [],
    copyItems: [],
    fields: []
  };
}

async function createUI() {
  const container = document.getElementById('checklist-content');
  const titleBar = document.querySelector('.titlebar h2');

  if (!container) {
    console.error('✕ Chyba: Element #checklist-content nebol nájdený!');
    return;
  }

  await loadState();

  const steps = Array.isArray(checklistData.steps) ? checklistData.steps : [];

  if (currentStep >= steps.length) {
    currentStep = 0;
  }

  if (titleBar) {
    titleBar.textContent = checklistData.name || 'Checklist';
  }

  let accordionHTML = '<div class="accordion-wrapper">';

  steps.forEach((step, index) => {
    const isActive = index === currentStep ? 'active' : '';
    const isCompleted = index < currentStep ? 'completed' : '';
    const isPending = index > currentStep ? 'pending' : '';
    const statusNumber = index + 1;
    const itemClass = isActive ? 'accordion-item active-large' : 'accordion-item compact';
    const isClickable = isCompleted || isActive ? 'clickable' : '';

    accordionHTML += `
      <div class="${itemClass} ${isActive} ${isCompleted} ${isPending} ${isClickable}" data-step="${index}">
        <div class="accordion-header">
          <div class="step-header-content">
            <span class="step-status">
              ${isCompleted ? '<span class="step-checkmark">✓</span>' : `<span class="step-number">${statusNumber}</span>`}
            </span>
            <h3 class="step-title">${applyTemplates(step.title)}</h3>
          </div>
        </div>

        <div class="accordion-content">
          ${step.description && isActive ? `
            <div class="section-block description-block">
              <h4 class="section-title">Popis:</h4>
              <p class="step-desc">${applyTemplates(step.description)}</p>
            </div>
          ` : ''}

          ${step.type === 'input' && isActive ? `
            <div class="input-section">
              <h4>Zadajte údaje:</h4>
              <div class="input-fields">
                ${(Array.isArray(step.fields) ? step.fields : []).map(field => `
                  <div class="input-field">
                    <label>${field.label}</label>
                    <input type="text" placeholder="${field.placeholder}" data-field="${field.name}">
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${(Array.isArray(step.urls) ? step.urls : []).length && isActive ? `
            <div class="section-block">
              <h4 class="section-title">Dôležité odkazy:</h4>
              <div class="table-container">
                <table class="urls-table">
                  <tbody>
                    ${step.urls.map(url => `
                      <tr>
                        <td class="table-label">${applyTemplates(url.label)}</td>
                        <td class="table-value" title="${applyTemplates(url.url)}">${applyTemplates(url.url)}</td>
                        <td class="table-action">
                          <a href="${applyTemplates(url.url)}" data-url="${applyTemplates(url.url)}" class="url-link action-btn">Otvoriť</a>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${(Array.isArray(step.copyItems) ? step.copyItems : []).length && isActive ? `
            <div class="section-block">
              <h4 class="section-title">Údaje:</h4>
              <div class="table-container">
                <table class="copy-table">
                  <tbody>
                    ${step.copyItems.map(item => `
                      <tr>
                        <td class="table-label">${applyTemplates(item.name)}</td>
                        <td class="table-value">${applyTemplates(item.value)}</td>
                        <td class="table-action">
                          <button class="copy-icon action-btn" title="Kopírovať" data-value="${applyTemplates(item.value)}">Kopírovať</button>
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${isActive ? `
            <button class="done-btn" data-step="${index}">Hotovo</button>
          ` : ''}
        </div>
      </div>
    `;
  });

  accordionHTML += `
    <div id="completion-message" class="completion-message" style="display: none;">
      <div class="completion-card">
        <img src="img/checklist-done.png" alt="Checklist hotový" class="completion-illustration">
        <h3>Hotovo!</h3>
        <p>Všetky kroky sú dokončené.</p>
        <button class="reset-btn" id="reset-btn">Začať odznova</button>
      </div>
    </div>
  `;

  accordionHTML += '</div>';
  container.innerHTML = accordionHTML;
  addEventListeners();

  if (currentStep >= steps.length) {
    showCompletion();
  }
}

function addEventListeners() {
  document.querySelectorAll('.url-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const url = e.currentTarget.dataset.url || e.currentTarget.href;
      if (window.electronAPI?.openLink) {
        window.electronAPI.openLink(url);
      } else {
        window.open(url, '_blank', 'noopener');
      }
    });
  });

  document.querySelectorAll('.input-field input').forEach(input => {
    const fieldName = input.dataset.field;
    if (fieldName && inputValues[fieldName]) {
      input.value = inputValues[fieldName];
    }
    input.addEventListener('input', () => {
      if (fieldName) {
        inputValues[fieldName] = input.value;
        saveState();
      }
    });
  });

  document.querySelectorAll('.accordion-header').forEach(header => {
    header.addEventListener('click', () => {
      const item = header.closest('.accordion-item');
      const stepIndex = parseInt(item.dataset.step, 10);
      syncActiveInputs();
      toggleAccordion(stepIndex);
    });
  });

  document.querySelectorAll('.accordion-item.completed, .accordion-item.active').forEach(item => {
    if (item.classList.contains('clickable')) {
      item.style.cursor = 'pointer';
    }
  });

  document.querySelectorAll('.done-btn').forEach(btn => {
    btn.addEventListener('click', markStepDone);
  });

  document.querySelectorAll('.copy-icon').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const value = e.currentTarget.dataset.value;
      copyToClipboard(value, e.currentTarget);
    });
  });

  document.querySelectorAll('.url-link').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const url = e.currentTarget.dataset.url || e.currentTarget.href;
      if (window.electronAPI?.openLink) {
        window.electronAPI.openLink(url);
      } else {
        window.open(url, '_blank', 'noopener');
      }
    });
  });

  document.querySelectorAll('.input-field input').forEach(input => {
    const fieldName = input.dataset.field;
    if (fieldName && inputValues[fieldName]) {
      input.value = inputValues[fieldName];
    }
    input.addEventListener('input', () => {
      if (fieldName) {
        inputValues[fieldName] = input.value;
        saveState();
      }
    });
  });

  const resetBtn = document.getElementById('reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', resetChecklist);
  }
}

async function toggleAccordion(stepIndex) {
  const items = document.querySelectorAll('.accordion-item');

  if (stepIndex < currentStep) {
    currentStep = stepIndex;
    saveState();
    await createUI();
    return;
  }

  items.forEach(item => item.classList.remove('active'));
  if (items[stepIndex]) {
    items[stepIndex].classList.add('active');
  }
}

async function markStepDone() {
  syncActiveInputs();
  currentStep++;
  saveState();

  if (currentStep >= (checklistData.steps || []).length) {
    showCompletion();
  } else {
    await createUI();
  }
}

function showCompletion() {
  const accordion = document.querySelector('.accordion-wrapper');
  const completion = document.getElementById('completion-message');
  if (accordion) {
    accordion.style.display = 'none';
  }
  if (completion) {
    completion.style.display = 'flex';
  }
}

async function resetChecklist() {
  currentStep = 0;
  saveState();
  await createUI();
}

function copyToClipboard(text, button) {
  navigator.clipboard.writeText(text).then(() => {
    const originalText = button.textContent;
    button.textContent = '✓';
    button.style.background = '#107c10';
    button.style.color = 'white';

    setTimeout(() => {
      button.textContent = originalText;
      button.style.background = '';
      button.style.color = '';
    }, 800);
  }).catch(err => {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);

    const originalText = button.textContent;
    button.textContent = '✓';
    button.style.background = '#107c10';
    button.style.color = 'white';

    setTimeout(() => {
      button.textContent = originalText;
      button.style.background = '';
      button.style.color = '';
    }, 800);
  });
}

function saveState() {
  if (window.electronAPI) {
    window.electronAPI.saveState({ currentStep, inputValues });
  }
}

async function loadState() {
  if (window.electronAPI) {
    const state = await window.electronAPI.loadState();
    if (state) {
      if (typeof state.currentStep === 'number') {
        currentStep = state.currentStep;
      }
      if (state.inputValues && typeof state.inputValues === 'object') {
        inputValues = state.inputValues;
      }
    }
  }
}

function setupStaticControls() {
  editModal = document.getElementById('edit-modal');
  editForm = document.getElementById('edit-form');
  editStepsContainer = document.getElementById('edit-steps');
  editNameInput = document.getElementById('edit-name');
  editDescriptionInput = document.getElementById('edit-description');
  editVersionInput = document.getElementById('edit-version');

  document.getElementById('edit-btn')?.addEventListener('click', openEditDialog);
  document.getElementById('minimize-btn')?.addEventListener('click', hideChecklist);
  document.getElementById('close-btn')?.addEventListener('click', hideChecklist);
  document.getElementById('checklist-badge-btn')?.addEventListener('click', showChecklist);

  editForm?.addEventListener('submit', handleEditSave);
  document.getElementById('add-step-btn')?.addEventListener('click', addEditStep);
  editStepsContainer?.addEventListener('click', handleEditStepsClick);

  editModal?.querySelectorAll('[data-action="close"], [data-action="cancel"]').forEach(btn => {
    btn.addEventListener('click', closeEditDialog);
  });

  editModal?.addEventListener('click', (event) => {
    if (event.target === editModal) {
      closeEditDialog();
    }
  });

  editModal?.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeEditDialog();
    }
  });
}

function openEditDialog() {
  editState = JSON.parse(JSON.stringify(checklistData));
  if (!Array.isArray(editState.steps)) {
    editState.steps = [];
  }
  if (!editState.steps.length) {
    editState.steps.push(createEmptyStep());
  }
  renderEditForm(editState);
  editModal?.classList.add('open');
  editModal?.setAttribute('aria-hidden', 'false');
}

function closeEditDialog() {
  editModal?.classList.remove('open');
  editModal?.setAttribute('aria-hidden', 'true');
}

function handleEditSave(event) {
  event.preventDefault();
  syncFormToState();

  if (!editState || !editState.steps.length) {
    editState = editState || { steps: [] };
    editState.steps.push(createEmptyStep());
  }

  checklistData = editState;
  currentStep = 0;
  saveState();
  createUI();
  closeEditDialog();
}

function renderEditForm(state) {
  if (!state || !editForm) return;

  editNameInput.value = state.name || '';
  editDescriptionInput.value = state.description || '';
  editVersionInput.value = state.version || '';

  const steps = Array.isArray(state.steps) ? state.steps : [];
  editStepsContainer.innerHTML = steps.map((step, index) => buildStepCard(step, index)).join('');
}

function buildStepCard(step, index) {
  const urls = buildListRows(step.urls, 'urls', ['label', 'url'], { label: 'Názov odkazu', url: 'URL' });
  const copyRows = buildListRows(step.copyItems, 'copyItems', ['name', 'value'], { name: 'Názov', value: 'Hodnota' });
  const fieldRows = buildListRows(step.fields, 'fields', ['name', 'label', 'placeholder'], { name: 'Názov poľa', label: 'Popis', placeholder: 'Placeholder' });

  return `
    <div class="edit-step-card" data-step-index="${index}" data-step-id="${step.id}">
      <div class="edit-step-header">
        <strong>Krok ${index + 1}</strong>
        <button type="button" class="edit-remove-step" data-action="remove-step">Odstrániť</button>
      </div>
      <div class="edit-row">
        <label>
          Názov
          <input type="text" data-step-field="title" value="${escapeHtml(step.title)}" placeholder="Názov kroku">
        </label>
        <label>
          Typ
          <select data-step-field="type">
            <option value="normal" ${step.type === 'normal' ? 'selected' : ''}>Normálny</option>
            <option value="input" ${step.type === 'input' ? 'selected' : ''}>Input</option>
          </select>
        </label>
      </div>
      <label class="edit-textarea-label">
        Popis
        <textarea data-step-field="description" rows="2" placeholder="Krátky popis">${escapeHtml(step.description)}</textarea>
      </label>
      <div class="edit-section">
        <div class="edit-section-header">
          <span>Textové polia</span>
          <button type="button" class="edit-add-row" data-action="add-row" data-list="fields">Pridať pole</button>
        </div>
        <div class="edit-list" data-list="fields">
          ${fieldRows}
        </div>
      </div>
      <div class="edit-section">
        <div class="edit-section-header">
          <span>Dôležité odkazy</span>
          <button type="button" class="edit-add-row" data-action="add-row" data-list="urls">Pridať odkaz</button>
        </div>
        <div class="edit-list" data-list="urls">
          ${urls}
        </div>
      </div>
      <div class="edit-section">
        <div class="edit-section-header">
          <span>Údaje (kopírovať)</span>
          <button type="button" class="edit-add-row" data-action="add-row" data-list="copyItems">Pridať údaj</button>
        </div>
        <div class="edit-list" data-list="copyItems">
          ${copyRows}
        </div>
      </div>
    </div>
  `;
}

function buildListRows(list, listName, fields, labels) {
  if (!Array.isArray(list) || !list.length) {
    return `<p class="edit-list-empty">Žiadne položky</p>`;
  }

  return list.map((item, rowIndex) => {
    const inputs = fields.map(field => `
      <label class="edit-row-label">
        <span>${labels[field] || field}</span>
        <input type="text" data-row-field="${field}" value="${escapeHtml(item[field])}">
      </label>
    `).join('');

    return `
      <div class="edit-list-row" data-row-index="${rowIndex}">
        ${inputs}
        <button type="button" class="edit-row-remove" data-action="remove-row" data-list="${listName}">×</button>
      </div>
    `;
  }).join('');
}

function handleEditStepsClick(event) {
  const target = event.target;
  const stepCard = target.closest('.edit-step-card');
  if (!stepCard || !editState) return;

  const stepIndex = parseInt(stepCard.dataset.stepIndex, 10);

  if (target.matches('[data-action="remove-step"]')) {
    event.preventDefault();
    syncFormToState();
    if (editState.steps.length > stepIndex) {
      editState.steps.splice(stepIndex, 1);
      if (!editState.steps.length) {
        editState.steps.push(createEmptyStep());
      }
      renderEditForm(editState);
    }
    return;
  }

  if (target.matches('[data-action="add-row"]')) {
    event.preventDefault();
    const listName = target.dataset.list;
    addListRow(stepIndex, listName);
    return;
  }

  if (target.matches('[data-action="remove-row"]')) {
    event.preventDefault();
    const listName = target.dataset.list;
    const row = target.closest('.edit-list-row');
    const rowIndex = parseInt(row?.dataset.rowIndex, 10);
    removeListRow(stepIndex, listName, rowIndex);
  }
}

function addEditStep(event) {
  event.preventDefault();
  if (!editState) return;
  syncFormToState();
  editState.steps.push(createEmptyStep());
  renderEditForm(editState);
}

function addListRow(stepIndex, listName) {
  if (!editState) return;
  syncFormToState();
  const step = editState.steps[stepIndex];
  if (!step) return;
  step[listName] = step[listName] || [];

  const template = listName === 'urls'
    ? { label: '', url: '' }
    : listName === 'copyItems'
      ? { name: '', value: '' }
      : { name: '', label: '', placeholder: '' };

  step[listName].push(template);
  renderEditForm(editState);
}

function removeListRow(stepIndex, listName, rowIndex) {
  if (!editState) return;
  syncFormToState();
  const step = editState.steps[stepIndex];
  if (!step || !Array.isArray(step[listName])) return;
  step[listName].splice(rowIndex, 1);
  renderEditForm(editState);
}

function syncFormToState() {
  if (!editState) return;
  editState.name = editNameInput.value.trim();
  editState.description = editDescriptionInput.value.trim();
  editState.version = editVersionInput.value.trim();

  const cards = editStepsContainer ? Array.from(editStepsContainer.children) : [];
  editState.steps = cards.map((card, index) => {
    const step = {
      id: card.dataset.stepId || `step-${Date.now()}-${index}`,
      title: card.querySelector('[data-step-field="title"]')?.value.trim() || '',
      description: card.querySelector('[data-step-field="description"]')?.value.trim() || '',
      type: card.querySelector('[data-step-field="type"]')?.value || 'normal'
    };
    step.fields = collectListFromCard(card, 'fields', ['name', 'label', 'placeholder']);
    step.urls = collectListFromCard(card, 'urls', ['label', 'url']);
    step.copyItems = collectListFromCard(card, 'copyItems', ['name', 'value']);
    return step;
  });
}

function collectListFromCard(card, listName, keys) {
  const rows = card.querySelectorAll(`.edit-list[data-list="${listName}"] .edit-list-row`);
  const result = [];
  rows.forEach(row => {
    const item = {};
    keys.forEach(key => {
      item[key] = row.querySelector(`[data-row-field="${key}"]`)?.value.trim() || '';
    });
    if (keys.some(key => item[key])) {
      result.push(item);
    }
  });
  return result;
}

function hideChecklist() {
  closeEditDialog();
  document.body.classList.add('checklist-hidden');
}

function showChecklist() {
  document.body.classList.remove('checklist-hidden');
}

function applyTemplates(text) {
  if (!text || typeof text !== 'string') return text || '';
  return text.replace(/{{\s*([\w.-]+)\s*}}/g, (_, key) => inputValues[key] ?? '');
}

function syncActiveInputs() {
  document.querySelectorAll('.input-field input').forEach(input => {
    const fieldName = input.dataset.field;
    if (fieldName) {
      inputValues[fieldName] = input.value;
    }
  });
  saveState();
}

document.addEventListener('DOMContentLoaded', () => {
  setupStaticControls();
  createUI().catch(err => {
    console.error('✕ Chyba v createUI:', err);
  });
});

if (window.electronAPI && window.electronAPI.onLoadChecklist) {
  window.electronAPI.onLoadChecklist(async (newChecklist) => {
    checklistData = newChecklist;
    currentStep = 0;
    saveState();
    await createUI();
  });
}

if (window.electronAPI && window.electronAPI.onRequestChecklistExport) {
  window.electronAPI.onRequestChecklistExport(async (filePath) => {
    try {
      await window.electronAPI.exportChecklist(filePath, checklistData);
    } catch (err) {
      console.error('Chyba pri exportovaní:', err);
    }
  });
}

if (window.electronAPI && window.electronAPI.onOpenEditDialog) {
  window.electronAPI.onOpenEditDialog(() => {
    openEditDialog();
  });
}
