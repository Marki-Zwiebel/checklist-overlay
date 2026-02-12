🚀 QUICK START GUIDE
===================

Ďakujem za zmenu na Electron app! Aplikácia je teraz SAMOSTATNÝ PROGRAM s floating oknom.

**NOVÉ VLASTNOSTI v 2.0:**
✨ Aktuálny krok sa zobrazuje v plnej šírke okna
✨ Ostatné kroky sú kompaktný - len názvy krokov
✨ Prvý krok môže obsahovať input polia (server, URL, atď.)
✨ Vlastné checklisty ako JSON súbory - ľahko sa zdieľajú!
✨ Copy tlačidlo je väčšie a rýchlejšie (0.8s feedback)
✨ Inštalačka (NSIS) pre distribúciu bez Node.js

INŠTALÁCIA (3 kroky):

1. Nainštalujte Node.js
   → https://nodejs.org/ (LTS verzia)

2. V Terminal/CMD v priečinku projektu:
   → npm install

3. Spustite aplikáciu:
   → npm start

🎉 Okno aplikácie sa otvorí!

---

NOVÉ: VLASTNÉ CHECKLISTY

Checklisty sú JSON súbory:

1. Vytvorte alebo upravte example-checklist.json
2. V aplikácii: Súbor → Otvoriť checklist...
3. Vyberte vašu .json súbor
4. ✅ Checklist sa nahrá a reštuje sa!

Príklad:
{
  "name": "Migrácia webu",
  "steps": [
    {
      "id": 1,
      "title": "Vstup údajov",
      "type": "input",
      "fields": [
        { "name": "server", "label": "Server", "placeholder": "ftp.i-host.sk" }
      ]
    },
    {
      "id": 2,
      "title": "Príprava",
      "type": "normal",
      "urls": [
        { "label": "Dokumentácia", "url": "https://..." }
      ],
      "copyItems": [
        { "name": "API Key", "value": "abc123" }
      ]
    }
  ]
}

Viac v README.md! 📖

---

ZMENY V KÓDE:

main.js     → Menu s "Otvoriť checklist...", IPC na dialogy
app.js      → defaultChecklist, nové UI s input poľami
styles.css  → Aktuálny krok 100% šírky, ostatné menšie
              Copy ikonka: väčšia, modrá, rýchlejšia

---

ĎALEJ:

npm start      → Spustí aplikáciu
npm run dist   → Vytvorí EXE inštalačku (potrebný build)

---

🎉 Go! Enjoy!

