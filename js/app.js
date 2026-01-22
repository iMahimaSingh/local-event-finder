class EventFinderApp {
    constructor() {
        this.events = [];
        this.currentUser = 'Mahima';
        this.editingId = null;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadEvents();  // Loads ONLY user-created events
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
        
        this.bindEventButtons();
    }

    bindEventButtons() {
        const container = document.getElementById('eventsContainer');
        if (!container) return;

        container.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;

            const action = btn.dataset.action;
            const id = btn.dataset.id;
            
            if (action === 'rsvp') this.toggleRSVP(id);
            else if (action === 'edit') this.editEvent(id);
            else if (action === 'delete') this.deleteEvent(id);
        });
    }

    // 🔥 UPDATED: Load ONLY user-created events (no samples)
    async loadEvents() {
        // Start COMPLETELY EMPTY - no events on page load
        this.events = [];  
        this.render();  // Shows "No events found" message
    }
    

    // 🔥 UPDATED: Smart sample loading with category filter
    async loadSampleEvents() {
        const selectedCategory = document.getElementById('filterCategory')?.value || '';
        
        const sampleEvents = await EventsData.loadSampleEvents();
        
        // Filter samples by selected category (if any)
        const filteredSamples = selectedCategory
            ? sampleEvents.filter(e => e.category === selectedCategory)
            : sampleEvents;

        // Merge with existing user events (avoid duplicates)
        const existingIds = new Set(this.events.map(e => e.id));
        const merged = [
            ...this.events,
            ...filteredSamples.filter(e => !existingIds.has(e.id))
        ];

        this.events = merged;
        Utils.saveToStorage('events', this.events);
        this.render();
    }

    handleSubmit(e) {
        e.preventDefault();
        const name = document.getElementById('eventName')?.value?.trim();
        const date = document.getElementById('eventDate')?.value;
        const location = document.getElementById('eventLocation')?.value?.trim();
        const category = document.getElementById('eventCategory')?.value;
        const description = document.getElementById('eventDesc')?.value?.trim();
        const image = document.getElementById('eventImage')?.value?.trim();

        if (!name || !date || !location || !category) {
            alert('❌ Please fill all required fields');
            return;
        }

        const formData = { name, date, location, category, description, image };
        
        if (this.editingId) {
            const index = this.events.findIndex(event => event.id === this.editingId);
            if (index !== -1) {
                this.events[index] = EventsData.updateEvent({ ...formData, id: this.editingId });
            }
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
            document.getElementById('eventName').value = event.name || '';
            document.getElementById('eventDate').value = event.date || '';
            document.getElementById('eventLocation').value = event.location || '';
            document.getElementById('eventCategory').value = event.category || '';
            document.getElementById('eventDesc').value = event.description || '';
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
            if (index !== -1) {
                this.events[index] = updatedEvent;
                Utils.saveToStorage('events', this.events);
                this.render();
            }
        }
    }

    cancelEdit() {
        this.editingId = null;
        this.resetForm();
        document.getElementById('cancelEdit').classList.add('hidden');
    }

    resetForm() {
        document.getElementById('eventForm').reset();
        document.getElementById('eventId').value = '';
    }

    render() {
        const searchTerm = document.getElementById('searchEvents')?.value?.toLowerCase() || '';
        const categoryFilter = document.getElementById('filterCategory')?.value || '';
        
        const filteredEvents = this.events.filter(event => 
            (!categoryFilter || event.category === categoryFilter) &&
            (event.name?.toLowerCase().includes(searchTerm) || 
             event.location?.toLowerCase().includes(searchTerm))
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
                ${event.image ? `<img src="${event.image}" alt="${event.name}" class="event-image" onerror="this.style.display='none'">` : ''}
                <h3>${event.name}</h3>
                <span class="badge badge-${event.category}">${event.category?.toUpperCase()}</span>
                <p><strong>📍</strong> ${event.location}</p>
                <p><strong>📅</strong> ${Utils.formatDate(event.date)}</p>
                <p>${event.description}</p>
                <div class="rsvp-count">${event.rsvps?.length || 0} RSVPs</div>
                <div class="event-actions">
                    <button class="btn btn-sm btn-rsvp" data-action="rsvp" data-id="${event.id}">
                        ${event.rsvps?.includes(this.currentUser) ? 'Leave' : 'Join'}
                    </button>
                    <button class="btn btn-sm" data-action="edit" data-id="${event.id}">Edit</button>
                    <button class="btn btn-sm btn-delete" data-action="delete" data-id="${event.id}" style="background: #e74c3c;color:white;">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');

        this.bindEventButtons();
    }
}

console.log('🚀 EventFinderApp starting...');
window.app = new EventFinderApp();
