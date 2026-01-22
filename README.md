# Local Event Finder

> Bengaluru events app built with vanilla JavaScript

## ✨ Features
- Full CRUD operations (Create/Read/Update/Delete)
- RSVP system with live counters  
- Real-time search + category filters
- Responsive design (mobile-first)
- localStorage persistence
- JSONPlaceholder API integration

## 📱 Screenshots

### Desktop View
![Events Dashboard](Screenshot-2026-01-22-at-6.26.23-PM.jpg)

### Mobile View  
![Mobile Responsive](Screenshot-2026-01-22-at-6.26.56-PM.jpg)

### Event Grid
![Events Grid](Screenshot-2026-01-22-at-6.27.29-PM.jpg)

## 🚀 Quick Start
```bash
npx live-server
# or open index.html directly

🎮 How to Use
1.Create your own events using the form

2.Click "Load Sample Events" to populate demo data

3.Search/filter/RSVP on events

4.Edit/delete as needed

🏗️ Tech Stack

Vanilla JS (ES6+) | CSS Grid/Flexbox | localStorage | JSONPlaceholder API
📁 Structure:
├── index.html
├── css/styles.css
└── js/
    ├── utils.js      (debounce, storage helpers)
    ├── events.js     (CRUD logic)
    └── app.js        (main orchestrator)
🎯 Key Decisions:-
Event delegation - Single listener for dynamic buttons

Debounced search - Smooth 300ms performance

No frameworks - Pure vanilla JS control

Modular files - Clean separation of concerns

Made with 💙 in Bengaluru