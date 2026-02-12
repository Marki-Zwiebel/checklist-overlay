# 📋 Electron Checklist App

Standalone floatingová aplikácia pre sledovanie postupnosti krokov. Okno vždy na vrchu, dá sa pohybovať. Podpora vlastných JSON checklistov.

## ✨ Vlastnosti

✅ Okno **vždy na vrchu** (AlwaysOnTop)  
✅ **Draggable** titlebar - pohybuj oknom  
✅ Aktuálny krok v **plné šírke**, ostatné kroky kompaktné  
✅ **Input polia** pre prvý krok (server, URL...)  
✅ **Copy tlačidlo** - veľké, viditeľné, rýchle  
✅ Načítavanie vlastných **JSON checklistov**  
✅ **Progress tracking** - pamätá si kde si bol  
✅ Windows Fluent Design  

---

## 🚀 Spustenie (3 kroky)

### 1. Nainštaluj Node.js
[Stiahnite tu](https://nodejs.org/) - verzia LTS

### 2. Inštalácia
V Terminal/CMD priečinku projektu:
```bash
npm install
```

### 3. Spustenie
```bash
npm start
```

🎉 Aplikácia sa otvorí!

---

## 📝 Vlastné Checklisty

Checklisty sú JSON súbory. Príklad:

```json
{
  "name": "Moj projekt",
  "steps": [
    {
      "id": 1,
      "title": "Vstup",
      "type": "input",
      "fields": [
        { "name": "server", "label": "Server", "placeholder": "ftp.site.sk" },
        { "name": "url", "label": "URL", "placeholder": "https://..." }
      ]
    },
    {
      "id": 2,
      "title": "Setup",
      "type": "normal",
      "urls": [
        { "label": "Dokumentácia", "url": "https://example.com/docs" }
      ],
      "copyItems": [
        { "name": "API Key", "value": "abc123xyz" }
      ]
    },
    {
      "id": 3,
      "title": "Deploy",
      "type": "normal",
      "urls": [
        { "label": "Nasadenie", "url": "https://example.com/deploy" }
      ]
    }
  ]
}
```

### Dva typy krokov:

**Input krok** - pre vstupné údaje  
```json
{
  "id": 1,
  "title": "Vstup",
  "type": "input",
  "fields": [
    { "name": "fieldname", "label": "Popis", "placeholder": "..." }
  ]
}
```

**Normal krok** - návod s URL-kami a copy položkami  
```json
{
  "id": 2,
  "title": "Krok",
  "type": "normal",
  "description": "Voliteľný popis",
  "urls": [
    { "label": "Odkaz", "url": "https://..." }
  ],
  "copyItems": [
    { "name": "Názov", "value": "Hodnota" }
  ]
}
```

### Načítanie checklistu

1. Otvorte aplikáciu
2. Menu → **Súbor** → **Otvoriť checklist...**
3. Vyberte `.json` súbor
4. Checklist sa nahrá a reštuje sa!

Viac príkladov: Viď [example-checklist.json](example-checklist.json)

---

## 🎨 Prispôsobenie

### Veľkosť okna
V [main.js](main.js) hľadajte `width` a `height`:
```javascript
width: 420,
height: 700
```

### Farby a štýly
Všetko v [styles.css](styles.css):
- `.accordion-item.active` - aktívny krok
- `.step-status` - status ikonka
- `.copy-icon` - copy tlačidlo

### Editovanie kódu
- **main.js** - Menu, okno, file dialog  
- **app.js** - Logika checklistu  
- **styles.css** - Všetky štýly  
- **index.html** - HTML struktura  

---

## 💾 Ako funguje ukladanie?

Progress sa ukladá do:
```
C:\Users\[TvojeUžívateľstvo]\AppData\Roaming\checklist-overlay\checklist-state.json
```

Pri reštarte aplikácie sa automaticky obnoví!

---

## 🏗️ Build & Inštalačka (EXE)

### Na vytvorenie standalone EXE:

1. Inštaluj electron-builder
```bash
npm install --save-dev electron-builder
```

2. Build
```bash
npm run dist
```

EXE bude v priečinku `dist/` - bez potreby Node.js!

---

## 📂 Štruktúra projektu

```
checklist-overlay/
├── main.js              # Electron main process
├── preload.js           # Bezpečná IPC komunikácia
├── app.js               # Logika a UI
├── index.html           # HTML
├── styles.css           # Štýly
├── package.json         # Konfigurácia
├── example-checklist.json  # Príklad checklistu
├── QUICKSTART.md        # Rýchly start
└── README.md            # Tento súbor
```

---

## ❓ FAQ

**Q: Ako zmením obsah checklistu?**  
A: Buď upravíš example-checklist.json a načítaš ho cez menu, alebo edituj defaultChecklist v app.js.

**Q: Ako přidám viac URL-ov do jedného kroku?**  
A: V `urls: [...]` poli pridaj ďalšie objekty: `{ "label": "...", "url": "..." }`

**Q: Ako resetnúť progress?**  
A: Zmaž súbor `checklist-state.json` v AppData/Roaming/checklist-overlay/

**Q: Dá sa aplikácia zmraziť do EXE?**  
A: Áno! Viď "Build & Inštalačka" sekciu vyššie.

**Q: Je to Cloud bezpečné?**  
A: Aplikácia pracuje úplne lokálne, bez internetu. Všetko na tvom počítači.

---

## 🔧 Technické zásady

- **Electron** - Desktop app framework
- **Node.js** - Backend runtime  
- **Windows Fluent Design System** - UI štýl  
- **IPC** - Komunikácia medzi procesmi  
- **JSON** - Formát checklistov  

---

**Aplikácia je pripravená! Štartujte, upravujte a šírte. 🎉**
