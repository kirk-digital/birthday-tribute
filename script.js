// Countdown Timer - January 10th, 2026
const targetDate = new Date('2026-01-10T00:00:00').getTime();

function updateCountdown() {
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
        document.getElementById('days').textContent = '00';
        document.getElementById('hours').textContent = '00';
        document.getElementById('minutes').textContent = '00';
        document.getElementById('seconds').textContent = '00';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById('days').textContent = String(days).padStart(2, '0');
    document.getElementById('hours').textContent = String(hours).padStart(2, '0');
    document.getElementById('minutes').textContent = String(minutes).padStart(2, '0');
    document.getElementById('seconds').textContent = String(seconds).padStart(2, '0');
}

// Update countdown every second
setInterval(updateCountdown, 1000);
updateCountdown();

// Smooth Scroll Function
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        const offsetTop = section.offsetTop - 80;
        window.scrollTo({
            top: offsetTop,
            behavior: 'smooth'
        });
    }
}

// Mobile Navigation Toggle
const navToggle = document.getElementById('navToggle');
const navMenu = document.getElementById('navMenu');

if (navToggle) {
    navToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
    });
}

// Close mobile menu when clicking on a link
const navLinks = document.querySelectorAll('.nav-link');
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
    });
});

// Navbar scroll effect
let lastScroll = 0;
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 100) {
        navbar.style.boxShadow = '0 2px 20px rgba(255, 178, 44, 0.2)';
    } else {
        navbar.style.boxShadow = '0 2px 10px rgba(255, 178, 44, 0.1)';
    }
    
    lastScroll = currentScroll;
});

// Gallery Carousel
let currentSlide = 0;
const slides = document.querySelectorAll('.carousel-slide');
const totalSlides = slides.length;
const carouselTrack = document.getElementById('carouselTrack');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const indicatorsContainer = document.getElementById('carouselIndicators');

// Create indicators
slides.forEach((_, index) => {
    const indicator = document.createElement('div');
    indicator.className = 'carousel-indicator';
    if (index === 0) indicator.classList.add('active');
    indicator.addEventListener('click', () => goToSlide(index));
    indicatorsContainer.appendChild(indicator);
});

const indicators = document.querySelectorAll('.carousel-indicator');

function updateCarousel() {
    carouselTrack.style.transform = `translateX(-${currentSlide * 100}%)`;
    
    indicators.forEach((indicator, index) => {
        if (index === currentSlide) {
            indicator.classList.add('active');
        } else {
            indicator.classList.remove('active');
        }
    });
}

function nextSlide() {
    currentSlide = (currentSlide + 1) % totalSlides;
    updateCarousel();
}

function prevSlide() {
    currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
    updateCarousel();
}

function goToSlide(index) {
    currentSlide = index;
    updateCarousel();
}

if (prevBtn) prevBtn.addEventListener('click', prevSlide);
if (nextBtn) nextBtn.addEventListener('click', nextSlide);

// Auto-slide carousel
let autoSlideInterval = setInterval(nextSlide, 5000);

// Pause auto-slide on hover
const carouselContainer = document.querySelector('.carousel-container');
if (carouselContainer) {
    carouselContainer.addEventListener('mouseenter', () => {
        clearInterval(autoSlideInterval);
    });
    
    carouselContainer.addEventListener('mouseleave', () => {
        autoSlideInterval = setInterval(nextSlide, 5000);
    });
}

// Touch/swipe support for mobile
let touchStartX = 0;
let touchEndX = 0;

if (carouselContainer) {
    carouselContainer.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });

    carouselContainer.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
}

function handleSwipe() {
    if (touchEndX < touchStartX - 50) {
        nextSlide();
    }
    if (touchEndX > touchStartX + 50) {
        prevSlide();
    }
}

// Message Board Functionality
const messageInput = document.getElementById('messageInput');
const nameInput = document.getElementById('nameInput');
const sendButton = document.getElementById('sendButton');
const messagesList = document.getElementById('messagesList');
const charCount = document.getElementById('charCount');
const honeypotField = document.getElementById('website');

// Rate limiting - prevent spam (5 seconds between messages)
const RATE_LIMIT_MS = 5000;
const LAST_MESSAGE_KEY = 'lastMessageTime';

// Firebase Firestore collection name
const MESSAGES_COLLECTION = 'birthdayMessages';

// Store the unsubscribe function to prevent multiple listeners
let unsubscribeMessages = null;

// Check if Firebase is initialized
function isFirebaseReady() {
    return window.firebaseDb && window.firebaseCollection && window.firebaseAddDoc;
}

// Initialize Firebase message listener
function initFirebaseMessages() {
    if (!isFirebaseReady()) {
        console.error('Firebase is not initialized. Please check your firebase-config.js file.');
        messagesList.innerHTML = '<div class="empty-messages">Firebase not configured. Please check setup instructions.</div>';
        return;
    }

    // Unsubscribe from any existing listener to prevent duplicates
    if (unsubscribeMessages) {
        unsubscribeMessages();
        unsubscribeMessages = null;
    }

    const db = window.firebaseDb;
    const messagesRef = window.firebaseCollection(db, MESSAGES_COLLECTION);
    const q = window.firebaseQuery(messagesRef, window.firebaseOrderBy('timestamp', 'desc'));

    // Set up real-time listener and store unsubscribe function
    unsubscribeMessages = window.firebaseOnSnapshot(q, (snapshot) => {
        if (snapshot.empty) {
            messagesList.innerHTML = '<div class="empty-messages">No messages yet. Be the first to wish Bernice a happy birthday!</div>';
            return;
        }

        // Clear existing messages
        messagesList.innerHTML = '';

        // Get all messages and reverse to show oldest first
        const messages = [];
        snapshot.forEach((doc) => {
            messages.push({ id: doc.id, ...doc.data() });
        });
        messages.reverse(); // Show oldest first

        // Display all messages
        messages.forEach(message => {
            const timestamp = message.timestamp?.toDate 
                ? message.timestamp.toDate().toLocaleString() 
                : (message.timestamp || 'Just now');
            const name = message.name || 'Unknown';
            addMessageToDOM(message.text, timestamp, name, false); // false = don't scroll for each, only at end
        });

        scrollToBottom();
    }, (error) => {
        console.error('Error listening to messages:', error);
        messagesList.innerHTML = '<div class="empty-messages">Error loading messages. Please refresh the page.</div>';
    });
}

// Check rate limiting
function checkRateLimit() {
    const lastMessageTime = localStorage.getItem(LAST_MESSAGE_KEY);
    if (lastMessageTime) {
        const timeSinceLastMessage = Date.now() - parseInt(lastMessageTime);
        if (timeSinceLastMessage < RATE_LIMIT_MS) {
            const remainingSeconds = Math.ceil((RATE_LIMIT_MS - timeSinceLastMessage) / 1000);
            alert(`Please wait ${remainingSeconds} second${remainingSeconds > 1 ? 's' : ''} before sending another message.`);
            return false;
        }
    }
    return true;
}

// Validate message input
function validateMessage(text, name) {
    // Check honeypot field (bots often fill hidden fields)
    if (honeypotField && honeypotField.value !== '') {
        console.warn('Bot detected via honeypot field');
        return false;
    }

    // Validate message text
    if (!text || text.trim().length === 0) {
        alert('Please enter a message.');
        return false;
    }

    if (text.trim().length < 3) {
        alert('Message must be at least 3 characters long.');
        return false;
    }

    if (text.length > 1000) {
        alert('Message is too long. Maximum 1000 characters.');
        return false;
    }

    // Validate name (required)
    if (!name || name.trim().length === 0) {
        alert('Please enter your name.');
        if (nameInput) nameInput.focus();
        return false;
    }

    if (name.trim().length < 2) {
        alert('Name must be at least 2 characters long.');
        if (nameInput) nameInput.focus();
        return false;
    }

    if (name.trim().length > 50) {
        alert('Name is too long. Maximum 50 characters.');
        if (nameInput) nameInput.focus();
        return false;
    }

    // Check for suspicious patterns (basic spam detection)
    const suspiciousPatterns = [
        /http[s]?:\/\//i,  // URLs
        /www\./i,          // www links
        /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/i, // Email addresses
    ];

    for (const pattern of suspiciousPatterns) {
        if (pattern.test(text)) {
            // Allow URLs/emails but warn user
            if (!confirm('Your message contains a link or email. Are you sure you want to send this?')) {
                return false;
            }
            break;
        }
    }

    return true;
}

// Save message to Firebase Firestore
async function saveMessage(text, name) {
    if (!isFirebaseReady()) {
        alert('Firebase is not initialized. Please check your configuration.');
        return;
    }

    try {
        const db = window.firebaseDb;
        const messagesRef = window.firebaseCollection(db, MESSAGES_COLLECTION);
        
        await window.firebaseAddDoc(messagesRef, {
            text: text.trim(),
            name: name.trim(),
            timestamp: window.firebaseServerTimestamp(),
            createdAt: new Date().toISOString()
        });

        // Update rate limit
        localStorage.setItem(LAST_MESSAGE_KEY, Date.now().toString());

        // Clear inputs after successful save
        messageInput.value = '';
        if (nameInput) nameInput.value = '';
        updateCharCount();
        messageInput.focus();
    } catch (error) {
        console.error('Error saving message:', error);
        alert('Failed to send message. Please try again.');
        throw error;
    }
}

// Add message to DOM
function addMessageToDOM(text, timestamp, name, shouldScroll = true) {
    if (messagesList.querySelector('.empty-messages')) {
        messagesList.innerHTML = '';
    }
    
    const messageBubble = document.createElement('div');
    messageBubble.className = 'message-bubble';
    
    const displayName = name && name.trim() ? escapeHtml(name.trim()) : 'Unknown';
    
    messageBubble.innerHTML = `
        <div class="message-name">${displayName}</div>
        <div class="message-text">${escapeHtml(text)}</div>
        <div class="message-timestamp">${timestamp}</div>
    `;
    
    messagesList.appendChild(messageBubble);
    
    if (shouldScroll) {
        scrollToBottom();
    }
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Scroll to bottom of messages
function scrollToBottom() {
    messagesList.scrollTop = messagesList.scrollHeight;
}

// Update character count
function updateCharCount() {
    if (charCount && messageInput) {
        const length = messageInput.value.length;
        charCount.textContent = `${length} / 1000 characters`;
        
        // Change color if approaching limit
        if (length > 900) {
            charCount.style.color = 'var(--gold)';
        } else if (length > 950) {
            charCount.style.color = '#ff6b6b';
        } else {
            charCount.style.color = 'rgba(255, 255, 255, 0.6)';
        }
    }
}

// Send message function
async function sendMessage() {
    const text = messageInput.value;
    const name = nameInput ? nameInput.value : '';
    
    // Validate input
    if (!validateMessage(text, name)) {
        return;
    }
    
    // Check rate limiting
    if (!checkRateLimit()) {
        return;
    }
    
    // Disable button while sending
    if (sendButton) {
        sendButton.disabled = true;
        sendButton.innerHTML = '<span>Sending...</span>';
    }
    
    try {
        await saveMessage(text, name);
        // Inputs are cleared in saveMessage on success
    } catch (error) {
        console.error('Error sending message:', error);
        // Button will be re-enabled in finally block
    } finally {
        // Re-enable button
        if (sendButton) {
            sendButton.disabled = false;
            sendButton.innerHTML = `
                <span>Send</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/>
                </svg>
            `;
        }
    }
}

// Send button click
if (sendButton) {
    sendButton.addEventListener('click', sendMessage);
}

// Character count update
if (messageInput) {
    messageInput.addEventListener('input', updateCharCount);
    // Initialize count on load
    updateCharCount();
}

// Enter key to send (Shift+Enter for new line)
if (messageInput) {
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
}

// Initialize Firebase messages on page load
// Wait for Firebase to be ready
window.addEventListener('load', () => {
    // Small delay to ensure Firebase modules are loaded
    setTimeout(() => {
        initFirebaseMessages();
    }, 500);
});

// Confetti Animation
function createConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    
    const confetti = [];
    const confettiCount = 50;
    const colors = ['#FFB22C', '#000000', '#FFFFFF'];
    
    class ConfettiPiece {
        constructor() {
            this.x = Math.random() * canvas.width;
            this.y = Math.random() * canvas.height - canvas.height;
            this.size = Math.random() * 5 + 2;
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.speed = Math.random() * 3 + 1;
            this.rotation = Math.random() * 360;
            this.rotationSpeed = Math.random() * 5 - 2.5;
        }
        
        update() {
            this.y += this.speed;
            this.rotation += this.rotationSpeed;
            
            if (this.y > canvas.height) {
                this.y = -10;
                this.x = Math.random() * canvas.width;
            }
        }
        
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.fillStyle = this.color;
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
            ctx.restore();
        }
    }
    
    for (let i = 0; i < confettiCount; i++) {
        confetti.push(new ConfettiPiece());
    }
    
    function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        confetti.forEach(piece => {
            piece.update();
            piece.draw();
        });
        
        requestAnimationFrame(animate);
    }
    
    animate();
    
    // Resize handler
    window.addEventListener('resize', () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    });
}

// Initialize confetti
createConfetti();

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe sections for scroll animations
document.querySelectorAll('.about-content, .gallery, .message-board').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(30px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
});

