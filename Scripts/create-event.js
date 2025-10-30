// Get form elements
const eventNameInput = document.getElementById('event-name-btn');
const dateInput = document.getElementById('calendar');
const startTimeInput = document.querySelectorAll('#time')[0];
const endTimeInput = document.querySelectorAll('#time')[1];
const locationInput = document.getElementById('location-btn');
const ticketsInput = document.getElementById('tickets-btn');
const ticketPriceInput = document.getElementById('ticket-price-btn');
const freeTicketsToggle = document.querySelector('.switch input[type="checkbox"]');
const descriptionInput = document.getElementById('description');
const createEventBtn = document.querySelector('.btn');


freeTicketsToggle.addEventListener('change', () => {
    if (this.checked) {
        ticketPriceInput.value = '0.00';
        ticketPriceInput.disabled = true;
    } else {
        ticketPriceInput.disabled = false;
    }
});

// Handle form submission
createEventBtn.addEventListener('click', function(e) {
    e.preventDefault();

      // Get form values
    const eventName = eventNameInput.value.trim();
    const eventDate = dateInput.value;
    const startTime = startTimeInput.value;
    const endTime = endTimeInput.value;
    const location = locationInput.value.trim();
    const tickets = ticketsInput.value;
    const ticketPrice = freeTicketsToggle.checked ? '0.00' : ticketPriceInput.value;
    const description = descriptionInput.value.trim();


     // Validate required fields
    if (!eventName) {
        alert('Please enter an event name');
        eventNameInput.focus();
        return;
    }
    
    if (!eventDate) {
        alert('Please select an event date');
        dateInput.focus();
        return;
    }
    
    if (!startTime || !endTime) {
        alert('Please enter start and end times');
        return;
    }
    
    if (!location) {
        alert('Please enter an event location');
        locationInput.focus();
        return;
    }
    
    if (!tickets || tickets <= 0) {
        alert('Please enter a valid number of tickets');
        ticketsInput.focus();
        return;
    }
    
    if (!description) {
        alert('Please describe your event');
        descriptionInput.focus();
        return;
    }
    

     // Create event object
    const event = {
        id: Date.now(), // Unique ID using timestamp
        name: eventName,
        date: eventDate,
        startTime: startTime,
        endTime: endTime,
        location: location,
        totalTickets: parseInt(tickets),
        availableTickets: parseInt(tickets),
        ticketPrice: parseFloat(ticketPrice),
        isFree: freeTicketsToggle.checked,
        description: description,
        createdAt: new Date().toISOString()
    };

    // Get existing events from localStorage or create empty array
    let events = JSON.parse(localStorage.getItem('events')) || [];
    
    // Add new event to array
    events.push(event);
    
    // Save to localStorage
    localStorage.setItem('events', JSON.stringify(events));
    
    // Show success message
    alert('Event created successfully!');
    
    // Clear form
    eventNameInput.value = '';
    dateInput.value = '';
    startTimeInput.value = '';
    endTimeInput.value = '';
    locationInput.value = '';
    ticketsInput.value = '';
    ticketPriceInput.value = '';
    freeTicketsToggle.checked = false;
    ticketPriceInput.disabled = false;
    descriptionInput.value = '';
    
    // Navigate to event listing page
    window.location.href = 'event-listing.html';
});