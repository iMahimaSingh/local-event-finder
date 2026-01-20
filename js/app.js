// js/app.js (Phase 1)
class EventFinderApp {
    constructor() {
        this.events = [];
        this.currentUser = 'Mahima';
        this.editingId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        console.log('EventFinderApp initialized');
    }

    bindEvents() {
        document.getElementById('eventForm').addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('Form submitted');
        });
        
        document.getElementById('loadSampleEvents').addEventListener('click', () => {
            console.log('Load sample events clicked');
        });
    }
}

const app = new EventFinderApp();
