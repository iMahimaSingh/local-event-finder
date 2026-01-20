// Main Application - Orchestrates utils.js + events.js
class EventFinderApp {
    constructor() {
        this.events = [];
        this.currentUser = 'Mahima';
        this.editingId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadEvents();
        this.render();
    }

    bindEvents() {
        document.getElementById('eventForm').addEventListener('submit', (e) => this.handleSubmit(e));
        document.getElementById('cancelEdit').addEventListener('click', () => this.cancelEdit());
        document.getElementById('loadSampleEvents').addEventListener('click', () => this.loadSampleEvents());
        document.getElementById('loadSamplesTrigger')?.addEventListener('click', () => this.loadSampleEvents());
        
        const searchInput = document.getElementById('searchEvents');
        const filterSelect = document.getElementById('filterCategory');
        if (searchInput) searchInput.addEventListener('input', Utils.debounce(() => this.render(), 300));
        if (filterSelect) filterSelect.addEventListener('change', () => this.render());
    }

    async loadEvents() {
        this.events = Utils.loadFromStorage('events');
        this.render();
    }

    async loadSampleEvents() {
        const sampleEvents = await EventsData.loadSampleEvents();
        this.events = sampleEvents;
        Utils.saveToStorage('events', this.events);
        this.render();
    }

    handleSubmit(e) {
        e.preventDefault();
        const formData = {
            name: document.getElementById('eventName').value,
            date: document.getElementById('eventDate').value,
            location: document.getElementById('eventLocation').value,
            category: document.getElementById('eventCategory').value,
            description: document.getElementById('eventDesc').value,
            image: document.getElementById('eventImage').value
        };

        if (this.editingId) {
            const index = this.events.findIndex(event => event.id === this.editingId);
            this.events[index] = EventsData.updateEvent({ ...formData, id: this.editingId });
        } else {
            const newEvent = EventsData.addEvent(formData);
            this.events.push(newEvent);
        }

        Utils.saveToStorage('events', this.events);
        this.render();
        this.resetForm();
    }

    editEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (event) {
            this.editingId = event.id;
            document.getElementById('eventName').value = event.name;
            document.getElementById('eventDate').value = event.date;
            document.getElementById('eventLocation').value = event.location;
            document.getElementById('eventCategory').value = event.category;
            document.getElementById('eventDesc').value = event.description;
            document.getElementById('eventImage').value = event.image || '';
            document.getElementById('cancelEdit').classList.remove('hidden');
        }
    }

    deleteEvent(eventId) {
        this.events = EventsData.deleteEvent(this.events, eventId);
        Utils.saveToStorage('events', this.events);
        this.render();
    }

    toggleRSVP(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (event) {
            const updatedEvent = EventsData.toggleRSVP(event, this.currentUser);
            const index = this.events.findIndex(e => e.id === eventId);
            this.events[index] = updatedEvent;
            Utils.saveToStorage('events', this.events);
            this.render();
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.resetForm();
        document.getElementById('cancelEdit').classList.add('hidden');
    }

    resetForm() {
        document.getElementById('eventForm').reset();
    }

    render() {
        const searchTerm = document.getElementById('searchEvents')?.value.toLowerCase() || '';
        const categoryFilter = document.getElementById('filterCategory')?.value || '';
        
        const filteredEvents = this.events.filter(event => 
            (!categoryFilter || event.category === categoryFilter) &&
            (event.name.toLowerCase().includes(searchTerm) || 
             event.location.toLowerCase().includes(searchTerm))
        );

        const container = document.getElementById('eventsContainer');
        if (!container) return;

        if (filteredEvents.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>No events found. <button class="btn-link" id="loadSamplesTrigger">Load sample events</button></p>
                </div>
            `;
            return;
        }

        container.innerHTML = filteredEvents.map(event => `
            <div class="event-card">
                ${event.image ? `<img src="${event.image}" alt="${event.name}" class="event-image">` : ''}
                <h3>${event.name}</h3>
                <span class="badge badge-${event.category}">${event.category.toUpperCase()}</span>
                <p><strong>📍</strong> ${event.location}</p>
                <p><strong>📅</strong> ${Utils.formatDate(event.date)}</p>
                <p>${event.description}</p>
                <div class="rsvp-count">${event.rsvps.length} RSVPs</div>
                <div>
                    <button class="btn btn-sm btn-rsvp" onclick="app.toggleRSVP('${event.id}')">
                        ${event.rsvps.includes(app.currentUser) ? 'Leave' : 'Join'}
                    </button>
                    <button class="btn btn-sm" onclick="app.editEvent('${event.id}')">Edit</button>
                    <button class="btn btn-sm" style="background: #e74c3c;" onclick="app.deleteEvent('${event.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }
}

// Global app reference for onclick handlers
const app = new EventFinderApp();
