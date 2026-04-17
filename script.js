/**
 * Bella Napoli Pizzeria - Interactive Script
 * -----------------------------------------
 * This script handles the shopping cart, store opening status,
 * category filtering, and form submissions.
 */

// Initialize AOS (Animate On Scroll)
AOS.init({
    once: true,
    offset: 120
});

// --- Configuration & State ---
let cart = [];

// Opening hours (24h format)
const OPENING_HOUR = 12; // 12:00 PM
const CLOSING_HOUR = 23; // 11:00 PM
const CLOSING_MIN = 30;  // 11:30 PM

// --- DOM Elements ---
const cartSidebar = document.getElementById('cart-sidebar');
const cartOverlay = document.getElementById('cart-overlay');
const cartItemsContainer = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const cartTotalAmount = document.getElementById('cart-total-amount');
const statusBadge = document.getElementById('status-badge');
const toast = document.getElementById('toast');

/**
 * Filters the menu items by category
 * @param {string} category - The ID of the category div to show
 */
function filterMenu(category) {
    const categories = document.querySelectorAll('.menu-category');
    categories.forEach(cat => cat.style.display = 'none');
    
    const selected = document.getElementById(category);
    if (selected) {
        selected.style.display = 'block';
    }

    // Update active state of tab buttons
    const buttons = document.querySelectorAll('.tab-btn');
    buttons.forEach(btn => btn.classList.remove('active'));
    
    if (window.event) {
        window.event.currentTarget.classList.add('active');
    }

    // Refresh animations for the new visible items
    AOS.refresh();
}

/**
 * Toggles the visibility of the shopping cart sidebar
 */
function toggleCart() {
    cartSidebar.classList.toggle('active');
    cartOverlay.classList.toggle('active');
}

// Event Listeners for Cart toggle
document.getElementById('cart-icon').addEventListener('click', toggleCart);
document.getElementById('close-cart').addEventListener('click', toggleCart);
cartOverlay.addEventListener('click', toggleCart);

/**
 * Adds an item to the shopping cart
 * @param {string} name - Product name
 * @param {number} price - Product price
 */
function addToCart(name, price) {
    const item = { id: Date.now(), name, price };
    cart.push(item);
    updateCartUI();
    showToast(`${name} added to cart!`);
}

/**
 * Removes an item from the cart by its unique ID
 * @param {number} id - The timestamp ID of the item
 */
function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartUI();
}

/**
 * Synchronizes the Cart data with the HTML interface
 */
function updateCartUI() {
    // Update the counter bubble
    cartCount.textContent = cart.length;

    // Render the items list
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-msg">Your cart is empty</p>';
    } else {
        cartItemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <span>$${item.price.toFixed(2)}</span>
                </div>
                <button class="remove-item" onclick="removeFromCart(${item.id})">Remove</button>
            </div>
        `).join('');
    }

    // Calculate and update the total price
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    cartTotalAmount.textContent = `$${total.toFixed(2)}`;
}

/**
 * Displays a temporary notification message
 * @param {string} message - Text to display
 */
function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

/**
 * Checks if the restaurant is currently open based on user's local time
 */
function checkStatus() {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    
    let isOpen = false;

    if (hours > OPENING_HOUR && hours < CLOSING_HOUR) {
        isOpen = true;
    } else if (hours === OPENING_HOUR && minutes >= 0) {
        isOpen = true;
    } else if (hours === CLOSING_HOUR && minutes <= CLOSING_MIN) {
        isOpen = true;
    }

    if (isOpen) {
        statusBadge.textContent = 'Open Now';
        statusBadge.className = 'status-badge open';
    } else {
        statusBadge.textContent = 'Closed';
        statusBadge.className = 'status-badge closed';
    }
}

// --- Form & Checkout Handling ---

const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('form-name').value;
        
        // UI Feedback for simulation
        const btn = this.querySelector('button');
        const originalText = btn.textContent;
        btn.textContent = 'Sending...';
        btn.disabled = true;

        setTimeout(() => {
            showToast(`Thank you, ${name}! Your message has been sent.`);
            this.reset();
            btn.textContent = originalText;
            btn.disabled = false;
        }, 1500);
    });
}

const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) {
    checkoutBtn.addEventListener('click', function() {
        if (cart.length === 0) {
            showToast('Your cart is empty');
            return;
        }
        showToast('Order received! We are preparing your food.');
        cart = [];
        updateCartUI();
        setTimeout(toggleCart, 2000);
    });
}

// Initial status check and periodic refresh
checkStatus();
setInterval(checkStatus, 60000); // Re-check every minute
