// Get elements
const eventsGrid = document.querySelector('.events-grid');
const searchInput = document.querySelector('.search-box input');
const createEventBtn = document.querySelector('.create-btn');

// Load reservations from localStorage
function loadReservations() {
    const reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    return reservations;
}

// Load all events
function loadEvents() {
    const events = JSON.parse(localStorage.getItem('events')) || [];
    return events;
}

// Format date for display
function formatEventDate(dateString, startTime) {
    const date = new Date(dateString);
    const options = { weekday: 'short', month: 'short', day: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);
    
    // Convert 24hr time to 12hr format
    const [hours, minutes] = startTime.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    const formattedTime = `${displayHour}:${minutes} ${ampm}`;
    
    return `${formattedDate} - ${formattedTime}`;
}

// Get event details for a reservation
function getEventForReservation(reservation) {
    const events = loadEvents();
    return events.find(e => e.id === reservation.eventId);
}

// Display reservations as event cards
function displayReservations(reservationsToDisplay) {
    eventsGrid.innerHTML = '';
    
    if (reservationsToDisplay.length === 0) {
        eventsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: #808080;">
                <h3>No reservations yet</h3>
                <p>Browse events and reserve your spot to see your bookings here!</p>
                <button onclick="window.location.href='browse-event.html'" 
                    style="margin-top: 20px; padding: 12px 24px; background: #161719; color: white; 
                    border: none; border-radius: 8px; cursor: pointer; font-weight: 600;">
                    Browse Events
                </button>
            </div>
        `;
        return;
    }
    
    reservationsToDisplay.forEach(reservation => {
        const event = getEventForReservation(reservation);
        
        if (!event) return; // Skip if event not found
        
        const eventCard = document.createElement('div');
        eventCard.className = 'event-card';
        eventCard.dataset.eventId = event.id;
        eventCard.style.cursor = 'pointer';
        
        const priceDisplay = event.isFree ? 'Free' : `From $${event.ticketPrice.toFixed(2)}`;
        
        eventCard.innerHTML = `
            <img src="Images/Image.svg" alt="Event" class="event-image">
            <div class="event-content">
                <div class="event-header">
                    <h3 class="event-title">${event.name}</h3>
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                        <path d="M7 17L17 7M17 7H7M17 7V17" stroke="#101828" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </div>
                <p class="event-datetime">${formatEventDate(event.date, event.startTime)}</p>
                <p class="event-location">${event.location}</p>
                <p class="event-price">${priceDisplay}</p>
            </div>
        `;
        
        eventsGrid.appendChild(eventCard);
        
        // Make entire card clickable
        eventCard.addEventListener('click', function() {
            localStorage.setItem('selectedEventId', event.id);
            window.location.href = 'event-details.html';
        });
        
        // Add hover effect
        eventCard.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-4px)';
            this.style.boxShadow = '0 6px 16px rgba(0, 0, 0, 0.2)';
        });
        
        eventCard.addEventListener('mouseleave', function() {
            this.style.transform = '';
            this.style.boxShadow = '';
        });
    });
}

// Search functionality
searchInput.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase().trim();
    const allReservations = loadReservations();
    
    if (searchTerm === '') {
        displayReservations(allReservations);
    } else {
        const filteredReservations = allReservations.filter(reservation => {
            const event = getEventForReservation(reservation);
            if (!event) return false;
            
            return event.name.toLowerCase().includes(searchTerm) ||
                   event.location.toLowerCase().includes(searchTerm) ||
                   reservation.userName.toLowerCase().includes(searchTerm);
        });
        displayReservations(filteredReservations);
    }
});

// Create Event button
createEventBtn.addEventListener('click', function() {
    window.location.href = 'create-event.html';
});

// Show success message if coming from a new reservation
function showReservationSuccess() {
    const latestReservationId = localStorage.getItem('latestReservationId');
    
    if (latestReservationId) {
        const reservations = loadReservations();
        const latestReservation = reservations.find(r => r.id == latestReservationId);
        
        if (latestReservation) {
            const event = getEventForReservation(latestReservation);
            if (event) {
                // Show success banner
                const banner = document.createElement('div');
                banner.style.cssText = `
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background: #10b981;
                    color: white;
                    padding: 16px 24px;
                    border-radius: 8px;
                    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
                    z-index: 1000;
                    font-family: "FK Grotesk Neue Trial";
                    font-weight: 600;
                    animation: slideIn 0.3s ease;
                `;
                banner.innerHTML = `
                    ✓ Reservation confirmed for ${event.name}!
                `;
                
                document.body.appendChild(banner);
                
                // Remove banner after 4 seconds
                setTimeout(() => {
                    banner.style.animation = 'slideOut 0.3s ease';
                    setTimeout(() => banner.remove(), 300);
                }, 4000);
            }
        }
        
        // Clear the flag
        localStorage.removeItem('latestReservationId');
    }
}

// Add CSS animation for banner
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Load and display reservations when page loads
document.addEventListener('DOMContentLoaded', function() {
    const reservations = loadReservations();
    displayReservations(reservations);
    showReservationSuccess();
});