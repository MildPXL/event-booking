// Get elements
const tableBody = document.querySelector('.events-table tbody');
const searchInput = document.querySelector('.search-box input');
const createEventBtn = document.querySelector('.create-btn');

// Load events from localStorage
function loadEvents() {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    return events;
}

// Format date for display
function formatDate(dateString, startTime) {
    const date = new Date(dateString);
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);
    
    // Convert 24hr time to 12hr format with AM/PM
    const [hours, minutes] = startTime.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const formattedTime = `${displayHour}:${minutes} ${ampm}`;
    
    return `${formattedDate} at ${formattedTime}`;
}

// Calculate sold tickets
function calculateSold(event) {
    return event.totalTickets - event.availableTickets;
}

// Calculate gross revenue
function calculateGross(event) {
    const soldTickets = calculateSold(event);
    const gross = soldTickets * event.ticketPrice;
    return event.isFree ? 'Free' : `$${gross.toFixed(2)}`;
}

// Determine event status
function getEventStatus(event) {
    const soldTickets = calculateSold(event);
    if (soldTickets === 0) {
        return 'No sale';
    } else if (soldTickets === event.totalTickets) {
        return 'Sold Out';
    } else {
        return 'Active';
    }
}


// Generate HTML for events table
function displayEvents(eventsToDisplay) {
    // Clear existing rows
    tableBody.innerHTML = '';
    
    // If no events, show message
    if (eventsToDisplay.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; padding: 40px; color: #808080;">
                    No events found. Create your first event!
                </td>
            </tr>
        `;
        return;
    }
    
    // Loop through events and create rows
    eventsToDisplay.forEach(event => {
        const soldTickets = calculateSold(event);
        const row = document.createElement('tr');
        row.style.cursor = 'pointer';
        row.dataset.eventId = event.id; // Store event ID in row
        
        row.innerHTML = `
            <td>
                <h3>${event.name}</h3>
                <p>${formatDate(event.date, event.startTime)}</p>
            </td>
            <td class="td-font">${soldTickets}/${event.totalTickets}</td>
            <td class="td-font">${calculateGross(event)}</td>
            <td class="td-font">${getEventStatus(event)}</td>
        `;
        
        // Add click event to row
        row.addEventListener('click', function() {
            // Store selected event ID in localStorage
            localStorage.setItem('selectedEventId', event.id);
            // Navigate to event details page
            window.location.href = 'event-details.html';
        });
        
        // Add hover effect
        row.addEventListener('mouseenter', function() {
            this.style.backgroundColor = '#f8f7fa';
        });
        
        row.addEventListener('mouseleave', function() {
            this.style.backgroundColor = '';
        });
        
        tableBody.appendChild(row);
    });
}

// Search functionality
searchInput.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase().trim();
    const allEvents = loadEvents();
    
    if (searchTerm === '') {
        // Show all events if search is empty
        displayEvents(allEvents);
    } else {
        // Filter events by name or location
        const filteredEvents = allEvents.filter(event => {
            return event.name.toLowerCase().includes(searchTerm) ||
                   event.location.toLowerCase().includes(searchTerm);
        });
        displayEvents(filteredEvents);
    }
});

// Create Event button
createEventBtn.addEventListener('click', function() {
    window.location.href = 'create-event.html';
});

// Load and display events when page loads
document.addEventListener('DOMContentLoaded', function() {
    const events = loadEvents();
    displayEvents(events);
});