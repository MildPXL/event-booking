// Get elements
const eventsGrid = document.querySelector('.events-grid');
const searchInput = document.querySelector('.search-box input');
const createEventBtn = document.querySelector('.create-btn');
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.querySelector('.modal-title');
const modalDate = document.querySelector('.modal-date');
const reservationForm = document.querySelector('.reservation-form');

let selectedEventForReservation = null;

// Load events from localStorage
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

// Generate HTML for event cards
function displayEvents(eventsToDisplay) {
    eventsGrid.innerHTML = '';
    
    if (eventsToDisplay.length === 0) {
        eventsGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: #808080;">
                <h3>No events available</h3>
                <p>Create your first event to get started!</p>
            </div>
        `;
        return;
    }
    
    eventsToDisplay.forEach(event => {
        const eventCard = document.createElement('div');
        eventCard.className = 'event-card';
        eventCard.dataset.eventId = event.id;
        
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
                <div class="event-actions">
                    <button class="heart-btn">
                        <svg class="heart-icon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
                            <path fill-rule="evenodd" clip-rule="evenodd" d="M10.2932 6.56182C9.78269 6.0513 8.89018 5.53806 7.24352 5.94983C5.5912 6.36302 4.37225 7.59411 3.96737 9.11202C3.56999 10.6018 3.92954 12.4934 5.70897 14.2725L11.2965 19.8592C11.6872 20.2498 12.318 20.2497 12.7086 19.8589C13.9634 18.6033 15.9572 16.6084 18.293 14.2726C20.0716 12.4941 20.4313 10.6024 20.034 9.11234C19.6293 7.59426 18.4106 6.36301 16.7579 5.94985C15.1107 5.53803 14.218 6.05136 13.7076 6.56182C13.4284 6.84103 13.2362 7.15061 13.1136 7.39568C13.0532 7.51653 13.0122 7.61677 12.9876 7.6824C12.9753 7.71507 12.9673 7.73867 12.9632 7.7514L12.9599 7.76148C12.835 8.18694 12.4445 8.47968 12.0005 8.4797C11.5565 8.47973 11.166 8.18705 11.041 7.76161L11.0378 7.75151C11.0336 7.73878 11.0256 7.71517 11.0134 7.6825C10.9887 7.61686 10.9477 7.51661 10.8872 7.39575C10.7647 7.15066 10.5724 6.84106 10.2932 6.56182ZM12.0004 5.46781C12.0902 5.36062 12.1877 5.2533 12.2934 5.14759C13.2829 4.15805 14.8903 3.42138 17.243 4.00956C19.5903 4.5964 21.3714 6.36515 21.9665 8.59708C22.5691 10.857 21.9287 13.4654 19.7073 15.6868C17.3716 18.0224 15.3779 20.0171 14.1232 21.2726C12.9518 22.4448 11.0544 22.4454 9.88243 21.2736L4.29487 15.6869C2.07254 13.4649 1.43211 10.8565 2.03493 8.59656C2.63024 6.36475 4.41167 4.59639 6.75833 4.00958C9.11066 3.42135 10.7179 4.15811 11.7074 5.14759C11.8131 5.2533 11.9106 5.36062 12.0004 5.46781Z" fill="#161719"/>
                        </svg>
                    </button>
                    <button class="reserve-spot" ${event.availableTickets === 0 ? 'disabled' : ''}>
                        ${event.availableTickets === 0 ? 'Sold Out' : 'Reserve spot'}
                    </button>
                </div>
            </div>
        `;
        
        eventsGrid.appendChild(eventCard);
        
        // Add event listeners
        const heartBtn = eventCard.querySelector('.heart-btn');
        const reserveBtn = eventCard.querySelector('.reserve-spot');
        const eventHeader = eventCard.querySelector('.event-header');
        
        // Heart button toggle
        heartBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            this.classList.toggle('active');
        });
        
        // Reserve button - open modal
        reserveBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            if (event.availableTickets > 0) {
                openModal(event);
            }
        });
        
        // Click on event header to view details
        eventHeader.addEventListener('click', function() {
            localStorage.setItem('selectedEventId', event.id);
            window.location.href = 'event-details.html';
        });
        eventHeader.style.cursor = 'pointer';
    });
}

// Open modal with event details
function openModal(event) {
    selectedEventForReservation = event;
    modalTitle.textContent = `Reserve for ${event.name}`;
    
    // Format date for modal
    const date = new Date(event.date);
    const formattedDate = date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: '2-digit', 
        day: '2-digit' 
    });
    modalDate.textContent = `Event Date: ${formattedDate}`;
    
    modalOverlay.classList.add('show');
    document.body.style.overflow = 'hidden';
}

// Close modal
function closeModal() {
    modalOverlay.classList.remove('show');
    document.body.style.overflow = 'auto';
    selectedEventForReservation = null;
}

// Handle reservation form submission
function handleReservationSubmit(e) {
    e.preventDefault();
    
    if (!selectedEventForReservation) return;
    
    const nameInput = reservationForm.querySelector('input[type="text"]');
    const emailInput = reservationForm.querySelector('input[type="email"]');
    
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    
    if (!name || !email) {
        alert('Please fill in all fields');
        return;
    }
    
    // Create reservation object
    const reservation = {
        id: Date.now(),
        eventId: selectedEventForReservation.id,
        eventName: selectedEventForReservation.name,
        userName: name,
        userEmail: email,
        reservationDate: new Date().toISOString()
    };
    
    // Get existing reservations
    let reservations = JSON.parse(localStorage.getItem('reservations')) || [];
    reservations.push(reservation);
    localStorage.setItem('reservations', JSON.stringify(reservations));
    
    // Update event - decrease available tickets
    let events = JSON.parse(localStorage.getItem('events')) || [];
    const eventIndex = events.findIndex(e => e.id === selectedEventForReservation.id);
    
    if (eventIndex !== -1) {
        events[eventIndex].availableTickets -= 1;
        localStorage.setItem('events', JSON.stringify(events));
    }
    
    // // Show success message
    // alert(`Reservation confirmed!\nEvent: ${selectedEventForReservation.name}\nName: ${name}\nEmail: ${email}`);

    // Store the latest reservation ID for the reservations page
    localStorage.setItem('latestReservationId', reservation.id);

// Navigate to reservations page
window.location.href = 'reservations.html';
    
    // Close modal and reset form
    closeModal();
    reservationForm.reset();
    
    // Refresh the event cards to show updated availability
    const updatedEvents = loadEvents();
    displayEvents(updatedEvents);
}

// Search functionality
searchInput.addEventListener('input', function() {
    const searchTerm = this.value.toLowerCase().trim();
    const allEvents = loadEvents();
    
    if (searchTerm === '') {
        displayEvents(allEvents);
    } else {
        const filteredEvents = allEvents.filter(event => {
            return event.name.toLowerCase().includes(searchTerm) ||
                   event.location.toLowerCase().includes(searchTerm) ||
                   event.description.toLowerCase().includes(searchTerm);
        });
        displayEvents(filteredEvents);
    }
});

// Create Event button
createEventBtn.addEventListener('click', function() {
    window.location.href = 'create-event.html';
});

// Close modal when clicking outside
modalOverlay.addEventListener('click', function(e) {
    if (e.target === this) {
        closeModal();
    }
});

// Close button
document.querySelector('.close-btn').addEventListener('click', closeModal);

// Form submission
reservationForm.addEventListener('submit', handleReservationSubmit);

// Load and display events when page loads
document.addEventListener('DOMContentLoaded', function() {
    const events = loadEvents();
    displayEvents(events);
});