// Event-specific business logic
const EventsData = {
    // Load sample events from JSONPlaceholder API
    async loadSampleEvents() {
        try {
            const response = await fetch('https://jsonplaceholder.typicode.com/photos?_limit=15');
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            
            const photos = await response.json();
            return photos.map((photo, index) => ({
                id: Utils.generateId(),
                name: `Bengaluru ${['Tech Meetup', 'Street Food Fest', 'Live Music Night'][index % 3]}`,
                date: new Date(Date.now() + (index + 1) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                location: ['Indiranagar', 'Koramangala', 'Whitefield', 'Jayanagar'][index % 4],
                category: ['tech', 'food', 'music'][index % 3],
                image: photo.thumbnailUrl,
                description: 'Join us for an amazing evening of networking and fun in Bengaluru!',
                rsvps: [],
                createdAt: new Date().toISOString()
            }));
        } catch (error) {
            console.error('Failed to load sample events:', error);
            return [];
        }
    },

    // Add new event
    addEvent(eventData) {
        const event = { ...eventData, id: Utils.generateId(), rsvps: [], createdAt: new Date().toISOString() };
        return event;
    },

    // Update existing event
    updateEvent(updatedEvent) {
        return { ...updatedEvent, updatedAt: new Date().toISOString() };
    }
};
