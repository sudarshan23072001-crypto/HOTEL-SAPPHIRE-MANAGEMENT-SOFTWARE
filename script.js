
/* ==========================================
   HIMACHAL GROUP OF HOTELS
   HOTEL MANAGEMENT SYSTEM
========================================== */

const roomPrices = {
    "Deluxe Room": 3500,
    "Luxury Suite": 6000,
    "Mountain Cottage": 8000,
    "Presidential Suite": 12000
};

let currentBooking = null;

const get = id => document.getElementById(id);

function getLocalDate() {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000)
        .toISOString().split("T")[0];
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getBookings() {
    return JSON.parse(localStorage.getItem("hotelBookings") || "[]");
}

function saveBookings(bookings) {
    localStorage.setItem("hotelBookings", JSON.stringify(bookings));
}

function getReviews() {
    return JSON.parse(localStorage.getItem("hotelReviews") || "[]");
}

function saveReviews(reviews) {
    localStorage.setItem("hotelReviews", JSON.stringify(reviews));
}


/* ==========================================
   DATE CONFIGURATION
========================================== */

const today = getLocalDate();

get("checkin").min = today;
get("checkout").min = today;

get("checkin").addEventListener("change", function() {

    const selectedDate = this.value;

    get("checkout").min = selectedDate;

    if (get("checkout").value <= selectedDate) {
        get("checkout").value = "";
    }
});


/* ==========================================
   MOBILE NAVIGATION
========================================== */

function toggleMenu() {
    document.querySelector(".navbar nav")
        .classList.toggle("active");
}


/* ==========================================
   SELECT ROOM
========================================== */

function selectRoom(room) {

    get("roomType").value = room;

    get("booking").scrollIntoView({
        behavior: "smooth"
    });
}


/* ==========================================
   BOOKING CALCULATION
========================================== */

function calculateNights(checkin, checkout) {

    const start = new Date(checkin + "T00:00:00");
    const end = new Date(checkout + "T00:00:00");

    return Math.round((end - start) / 86400000);
}


/* ==========================================
   CHECK AVAILABILITY & BOOKING FORM
========================================== */

get("bookingForm").addEventListener("submit", function(event) {

    event.preventDefault();

    const checkin = get("checkin").value;
    const checkout = get("checkout").value;

    const adults = Number(get("adults").value);
    const children = Number(get("children").value);

    const room = get("roomType").value;

    if (!checkin || !checkout) {
        alert("Please select your check-in and check-out dates.");
        return;
    }

    if (checkin < today) {
        alert("Check-in date cannot be in the past.");
        return;
    }

    const nights = calculateNights(checkin, checkout);

    if (nights <= 0) {
        alert("Check-out must be after check-in.");
        return;
    }

    const price = roomPrices[room];

    const subtotal = price * nights;

    // Demo GST calculation: 12%
    const tax = subtotal * 0.12;

    const total = subtotal + tax;

    currentBooking = {
        checkin,
        checkout,
        adults,
        children,
        room,
        nights,
        price,
        subtotal,
        tax,
        total
    };

    get("bookingMessage").textContent =
        "Stay available for booking request! Please complete your reservation.";

    showBookingModal();
});


/* ==========================================
   BOOKING SUMMARY
========================================== */

function showBookingModal() {

    if (!currentBooking) return;

    const b = currentBooking;

    get("bookingSummary").innerHTML = `
        <p><strong>Room:</strong> ${escapeHTML(b.room)}</p>
        <p><strong>Check-in:</strong> ${escapeHTML(b.checkin)}</p>
        <p><strong>Check-out:</strong> ${escapeHTML(b.checkout)}</p>
        <p><strong>Guests:</strong> ${b.adults} Adults, ${b.children} Children</p>
        <p><strong>Total Nights:</strong> ${b.nights}</p>
        <hr>
        <p>Room Price: ₹${b.price.toLocaleString("en-IN")} × ${b.nights}</p>
        <p>Subtotal: ₹${b.subtotal.toLocaleString("en-IN")}</p>
        <p>GST (12% demo): ₹${b.tax.toLocaleString("en-IN")}</p>
        <h3>Total Amount: ₹${b.total.toLocaleString("en-IN")}</h3>
    `;

    get("bookingModal").classList.add("show");
}


function closeModal() {
    get("bookingModal").classList.remove("show");
}


/* ==========================================
   PAYMENT METHOD INFORMATION
========================================== */

get("paymentMethod").addEventListener("change", function() {

    const method = this.value;

    const notes = {
        "UPI": "Demo UPI payment selected. No actual transaction will occur.",
        "Credit Card": "Demo credit card payment selected.",
        "Debit Card": "Demo debit card payment selected.",
        "Net Banking": "Demo net banking payment selected.",
        "Pay at Hotel": "Payment will be collected at the hotel in this demo."
    };

    get("paymentNote").textContent = notes[method] ||
        "This is a demonstration payment system.";
});


/* ==========================================
   CONFIRM RESERVATION
========================================== */

get("paymentForm").addEventListener("submit", function(event) {

    event.preventDefault();

    if (!currentBooking) return;

    const name = get("guestName").value.trim();
    const email = get("guestEmail").value.trim();
    const phone = get("guestPhone").value.trim();
    const method = get("paymentMethod").value;

    if (!name || !email || !phone || !method) {
        alert("Please complete all guest details.");
        return;
    }

    const bookings = getBookings();

    const bookingID =
        "HGH" + Date.now().toString().slice(-8);

    const paymentStatus =
        method === "Pay at Hotel" ? "Pending" : "Demo Paid";

    const newBooking = {

        id: bookingID,

        name,
        email,
        phone,

        ...currentBooking,

        paymentMethod: method,
        paymentStatus,

        status: "Confirmed",

        createdAt: new Date().toISOString()

    };

    bookings.push(newBooking);

    saveBookings(bookings);

    closeModal();

    this.reset();

    get("bookingForm").reset();

    get("checkout").min = today;

    currentBooking = null;

    alert(
        "Reservation created successfully!\n\n" +
        "Booking ID: " + bookingID +
        "\nPlease save your booking ID."
    );

    get("bookingMessage").textContent =
        "Your reservation has been saved successfully!";

    renderDashboard();

    get("dashboard").scrollIntoView({
        behavior: "smooth"
    });

});


/* ==========================================
   HOTEL MANAGEMENT DASHBOARD
========================================== */

function renderDashboard() {

    const bookings = getBookings();

    const active = bookings.filter(
        b => b.status === "Confirmed"
    );

    const completed = bookings.filter(
        b => b.status === "Checked Out"
    );

    const revenue = bookings
        .filter(b => b.paymentStatus === "Demo Paid")
        .reduce((sum, b) => sum + b.total, 0);

    get("totalBookings").textContent = bookings.length;

    get("activeStays").textContent = active.length;

    get("completedStays").textContent = completed.length;

    get("totalRevenue").textContent =
        "₹" + revenue.toLocaleString("en-IN");

    const table = get("bookingTable");

    if (bookings.length === 0) {

        table.innerHTML = `
            <tr>
                <td colspan="9" style="text-align:center">
                    No reservations found.
                </td>
            </tr>
        `;

        return;
    }

    table.innerHTML = bookings.map(b => `

        <tr>

            <td>${escapeHTML(b.id)}</td>

            <td>
                ${escapeHTML(b.name)}
                <br>
                <small>${escapeHTML(b.phone)}</small>
            </td>

            <td>${escapeHTML(b.room)}</td>

            <td>${escapeHTML(b.checkin)}</td>

            <td>${escapeHTML(b.checkout)}</td>

            <td>₹${Number(b.total).toLocaleString("en-IN")}</td>

            <td>
                ${escapeHTML(b.paymentMethod)}
                <br>
                <small>${escapeHTML(b.paymentStatus)}</small>
            </td>

            <td>
                <span class="status">
                    ${escapeHTML(b.status)}
                </span>
            </td>

            <td>
                <button
                    class="action-btn"
                    onclick="checkoutGuest('${b.id}')"
                    ${b.status !== "Confirmed" ? "disabled" : ""}>
                    Check-out
                </button>
            </td>

        </tr>

    `).join("");

}


/* ==========================================
   CHECKOUT GUEST
========================================== */

function checkoutGuest(id) {

    const bookings = getBookings();

    const booking = bookings.find(b => b.id === id);

    if (!booking || booking.status !== "Confirmed") {
        return;
    }

    const confirmation = confirm(
        "Are you sure you want to check out " +
        booking.name + "?"
    );

    if (!confirmation) return;

    booking.status = "Checked Out";

    booking.actualCheckout = getLocalDate();

    saveBookings(bookings);

    renderDashboard();

    alert("Guest checkout completed successfully!");
}


/* ==========================================
   CUSTOMER REVIEWS
========================================== */

function renderReviews() {

    const reviews = getReviews();

    const container = get("reviewsList");

    container.innerHTML = reviews.map(review => `

        <div class="review-card">

            <h3>${escapeHTML(review.name)}</h3>

            <div class="stars">
                ${"★".repeat(review.rating)}
                ${"☆".repeat(5 - review.rating)}
            </div>

            <p>${escapeHTML(review.text)}</p>

            ${review.image ? `
                <img src="${review.image}" alt="Guest photograph">
            ` : ""}

        </div>

    `).join("");

}


/* ==========================================
   IMAGE READER
========================================== */

function readImage(file) {

    return new Promise((resolve, reject) => {

        if (!file || !file.type.startsWith("image/")) {
            reject(new Error("Please select a valid image."));
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            reject(new Error("Each image must be smaller than 2 MB."));
            return;
        }

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);

        reader.onerror = () => reject(
            new Error("Unable to read image.")
        );

        reader.readAsDataURL(file);

    });

}


/* ==========================================
   ADD CUSTOMER REVIEW
========================================== */

get("reviewForm").addEventListener("submit", async function(event) {

    event.preventDefault();

    const name = get("reviewName").value.trim();

    const rating = Number(get("reviewRating").value);

    const text = get("reviewText").value.trim();

    const file = get("reviewImage").files[0];

    try {

        const image = file ? await readImage(file) : null;

        const reviews = getReviews();

        reviews.unshift({
            name,
            rating,
            text,
            image,
            date: new Date().toISOString()
        });

        saveReviews(reviews);

        renderReviews();

        this.reset();

        alert("Thank you! Your review has been added.");

    } catch(error) {

        alert(error.message);

    }

});


/* ==========================================
   UPLOAD HOTEL GALLERY IMAGES
========================================== */

get("hotelImages").addEventListener("change", async function() {

    const files = Array.from(this.files);

    const gallery = get("uploadedGallery");

    for (const file of files) {

        try {

            const image = await readImage(file);

            const img = document.createElement("img");

            img.src = image;

            img.alt = "Uploaded hotel photograph";

            gallery.appendChild(img);

        } catch(error) {

            alert(error.message);

        }

    }

    this.value = "";

});


/* ==========================================
   INITIALIZE WEBSITE
========================================== */

document.addEventListener("DOMContentLoaded", function() {

    renderDashboard();

    renderReviews();

    console.log(
        "Himachal Group of Hotels Management System Loaded!"
    );

});
