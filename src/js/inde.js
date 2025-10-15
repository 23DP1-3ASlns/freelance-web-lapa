const overlay = document.getElementById('overlay');
const signInBtn = document.getElementById('sign-in');

signInBtn.addEventListener('click', openPopup);

function openPopup() {
  overlay.style.display = 'flex';
}

function closePopup() {
  overlay.style.display = 'none';
}

const API_URL = "http://localhost:3000/api";

// Register
async function registerUser(username, email, password) {
  const res = await fetch(`${API_URL}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, email, password })
  });
  return res.json();
}

// Login
async function loginUser(email, password) {
  const res = await fetch(`${API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });
  return res.json();
}

// Add listing
async function addListing(userId, title, description) {
  const res = await fetch(`${API_URL}/listings`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, title, description })
  });
  return res.json();
}

// Get listings
async function loadListings() {
  const res = await fetch(`${API_URL}/listings`);
  const listings = await res.json();
  const container = document.getElementById("listing-container");
  container.innerHTML = "";
  listings.forEach(listing => {
    const div = document.createElement("div");
    div.innerHTML = `<h3>${listing.title}</h3><p>${listing.description}</p>`;
    container.appendChild(div);
  });
}
