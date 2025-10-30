// Load selected event from localStorage
function loadEventDetails() {
    const selectedEventId = localStorage.getItem('selectedEventId');
    
    if (!selectedEventId) {
        alert('No event selected!');
        window.location.href = 'event-listing.html';
        return null;
    }
    
    const events = JSON.parse(localStorage.getItem('events')) || [];
    const event = events.find(e => e.id == selectedEventId);
    
    if (!event) {
        alert('Event not found!');
        window.location.href = 'event-listing.html';
        return null;
    }
    
    return event;
}

// Format date and time for display
function formatDateTime(dateString, startTime, endTime) {
    const date = new Date(dateString);
    const options = { month: 'long', day: 'numeric' };
    const formattedDate = date.toLocaleDateString('en-US', options);
    
    // Convert times to 12hr format
    function formatTime(time) {
        const [hours, minutes] = time.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'pm' : 'am';
        const displayHour = hour % 12 || 12;
        return `${displayHour}${ampm}`;
    }
    
    const startFormatted = formatTime(startTime);
    const endFormatted = formatTime(endTime);
    
    return `${formattedDate} - ${startFormatted} - ${formattedDate} - ${endFormatted} WAT`;
}

// Display event details on page
function displayEventDetails(event) {
    // Get all info cards
    const infoCards = document.querySelectorAll('.info-card');
    
    // First card - Event name and description
    const titleCard = infoCards[0];
    titleCard.querySelector('h2').textContent = event.name;
    titleCard.querySelector('p').textContent = event.description.substring(0, 100) + '...';
    
    // Second card - Price and Reserve button
    const priceCard = infoCards[1];
    const priceElement = priceCard.querySelector('.price-header h2');
    const reserveBtn = priceCard.querySelector('.reserve-btn');
    
    // Set price and button state
    if (event.isFree) {
        priceElement.textContent = 'Free';
        reserveBtn.style.opacity = '0.15';
        reserveBtn.style.cursor = 'not-allowed';
        reserveBtn.disabled = true;
    } else {
        priceElement.textContent = `$${event.ticketPrice.toFixed(2)}`;
        reserveBtn.style.opacity = '1';
        reserveBtn.style.cursor = 'pointer';
        reserveBtn.style.background = '#161719';
        reserveBtn.style.color = '#fff';
        reserveBtn.disabled = false;
    }
    
    // Check if event is sold out
    if (event.availableTickets === 0) {
        priceElement.textContent = 'Sold Out';
        reserveBtn.style.opacity = '0.15';
        reserveBtn.style.cursor = 'not-allowed';
        reserveBtn.disabled = true;
        reserveBtn.textContent = 'Sold Out';
    }
    
    // Third card - Date & Time
    const dateCard = infoCards[2];
    dateCard.querySelector('p').textContent = formatDateTime(event.date, event.startTime, event.endTime);
    
    // Fourth card - Location
    const locationCard = infoCards[3];
    locationCard.querySelector('p').textContent = event.location;
    
    // Fifth card - About this event
    const aboutCard = infoCards[4];
    const aboutParagraphs = aboutCard.querySelectorAll('p');
    aboutParagraphs[0].textContent = `Welcome to the ${event.name}!`;
    aboutParagraphs[1].textContent = event.description;
    
    // Handle Reserve Spot button click
    reserveBtn.addEventListener('click', function() {
        if (!this.disabled) {
            // Store event ID for reservation page
            localStorage.setItem('reservationEventId', event.id);
            // Navigate to browse events page
            window.location.href = 'browse-event.html';
        }
    });
}

// Load and display event when page loads
document.addEventListener('DOMContentLoaded', function() {
    const event = loadEventDetails();
    if (event) {
        displayEventDetails(event);
    }
});