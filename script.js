// Enhanced JavaScript for PetConnect marketplace
class PetConnect {
  constructor() {
    this.pets = []
    this.categories = []
    this.cart = JSON.parse(localStorage.getItem("cart") || "[]")
    this.likedPets = JSON.parse(localStorage.getItem("likedPets") || "[]")
    this.currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    this.init()
  }

  async init() {
    await this.loadData()
    this.setupEventListeners()
    this.updateUI()
    this.loadFeaturedPets()
    this.updateCartCount()
    this.setupUserMenu()
    this.updateCategoryCounts()
  }

  async loadData() {
    try {
      // Load pets data
      const petsResponse = await fetch("data/pets.json")
      const petsData = await petsResponse.json()
      this.pets = petsData.pets

      // Load categories data
      const categoriesResponse = await fetch("data/categories.json")
      const categoriesData = await categoriesResponse.json()
      this.categories = categoriesData.categories

      const storedPets = localStorage.getItem("pets")
      if (storedPets) {
        const userPets = JSON.parse(storedPets)
        // Merge original pets with user-submitted pets, avoiding duplicates
        const originalIds = this.pets.map((pet) => pet.id)
        const newUserPets = userPets.filter((pet) => !originalIds.includes(pet.id))
        this.pets = [...this.pets, ...newUserPets]
      }
    } catch (error) {
      console.error("Error loading data:", error)
    }
  }

  setupEventListeners() {
    // User menu toggle
    const userIcon = document.getElementById("userIcon")
    const userDropdown = document.getElementById("userDropdown")

    if (userIcon && userDropdown) {
      userIcon.addEventListener("click", (e) => {
        e.stopPropagation()
        userDropdown.classList.toggle("show")
      })

      // Close dropdown when clicking outside
      document.addEventListener("click", () => {
        userDropdown.classList.remove("show")
      })
    }

    // Logout functionality
    const logoutLink = document.getElementById("logoutLink")
    if (logoutLink) {
      logoutLink.addEventListener("click", (e) => {
        e.preventDefault()
        this.logout()
      })
    }

    // Cart icon click
    const cartIcon = document.getElementById("cartIcon")
    if (cartIcon) {
      cartIcon.addEventListener("click", () => {
        this.showCart()
      })
    }

    // Search functionality
    const searchIcon = document.getElementById("searchIcon")
    if (searchIcon) {
      searchIcon.addEventListener("click", () => {
        this.showSearchModal()
      })
    }

    // Category card hover effects and clicks
    const categoryCards = document.querySelectorAll(".category-card")
    categoryCards.forEach((card) => {
      card.addEventListener("mouseenter", function () {
        this.style.transform = "translateY(-5px)"
      })

      card.addEventListener("mouseleave", function () {
        this.style.transform = "translateY(0)"
      })

      card.addEventListener("click", function () {
        const categoryName = this.querySelector("h3").textContent
        window.location.href = `browse.html?type=${encodeURIComponent(categoryName)}`
      })
    })

    // Hero buttons
    const adoptBtn = document.querySelector(".hero-buttons .btn-primary")
    const sellBtn = document.querySelector(".hero-buttons .btn-secondary")

    if (adoptBtn) {
      adoptBtn.addEventListener("click", () => {
        window.location.href = "browse.html?status=adoption"
      })
    }

    if (sellBtn) {
      sellBtn.addEventListener("click", () => {
        if (!this.currentUser.id) {
          alert("Please login to list a pet")
          window.location.href = "login.html"
        } else {
          window.location.href = "sell-rehome.html"
        }
      })
    }
  }

  setupUserMenu() {
    const userInfo = document.getElementById("userInfo")
    const authLinks = document.getElementById("authLinks")
    const userName = document.getElementById("userName")
    const ownerDashboardLink = document.getElementById("ownerDashboardLink")

    if (this.currentUser.id) {
      // User is logged in
      if (userInfo && authLinks && userName) {
        userInfo.style.display = "block"
        authLinks.style.display = "none"
        userName.textContent = `Welcome, ${this.currentUser.firstName || this.currentUser.username}!`

        if (ownerDashboardLink) {
          ownerDashboardLink.style.display = "block"
        }
      }
    } else {
      // User is not logged in
      if (userInfo && authLinks) {
        userInfo.style.display = "none"
        authLinks.style.display = "block"

        if (ownerDashboardLink) {
          ownerDashboardLink.style.display = "none"
        }
      }
    }
  }

  loadFeaturedPets() {
    const petsGrid = document.querySelector(".pets-grid")
    if (!petsGrid) return

    // Get featured pets
    const featuredPets = this.pets.filter((pet) => pet.featured).slice(0, 6)

    petsGrid.innerHTML = ""

    featuredPets.forEach((pet) => {
      const petCard = this.createPetCard(pet)
      petsGrid.appendChild(petCard)
    })
  }

  createPetCard(pet) {
    const card = document.createElement("div")
    card.className = "pet-card"
    card.dataset.petId = pet.id

    const isLiked = this.likedPets.includes(pet.id)
    const heartColor = isLiked ? "#ff6b6b" : "#ccc"

    card.innerHTML = `
            <div class="pet-img" style="background-image: url('${pet.image}');"></div>
            <div class="pet-content">
                ${
                  pet.forAdoption
                    ? '<span class="adopt-badge">For Adoption</span>'
                    : `<div class="pet-price">$${pet.price}</div>`
                }
                <h3>${pet.name}</h3>
                <div class="pet-details">
                    <span>${pet.breed}</span>
                    <span>${pet.age}</span>
                </div>
                <p>${pet.description}</p>
                <div class="pet-actions">
                    <button class="btn-primary pet-action-btn" data-action="${pet.forAdoption ? "adopt" : "cart"}">
                        ${pet.forAdoption ? "Learn More" : "Add to Cart"}
                    </button>
                    <i class="fas fa-heart pet-heart" data-pet-id="${pet.id}" style="color: ${heartColor}; font-size: 24px; cursor: pointer;"></i>
                </div>
            </div>
        `

    // Add event listeners
    const heartIcon = card.querySelector(".pet-heart")
    const actionBtn = card.querySelector(".pet-action-btn")

    heartIcon.addEventListener("click", (e) => {
      e.stopPropagation()
      this.toggleLike(pet.id, heartIcon)
    })

    actionBtn.addEventListener("click", (e) => {
      e.stopPropagation()
      const action = actionBtn.dataset.action
      if (action === "cart") {
        this.addToCart(pet)
      } else {
        this.showPetDetails(pet)
      }
    })

    // Add click to view details
    card.addEventListener("click", () => {
      this.showPetDetails(pet)
    })

    return card
  }

  showSearchModal() {
    const modal = document.createElement("div")
    modal.className = "search-modal"
    modal.innerHTML = `
      <div class="search-modal-content">
        <div class="search-modal-header">
          <h3>Search Pets</h3>
          <span class="search-modal-close">&times;</span>
        </div>
        <div class="search-modal-body">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" id="quickSearch" placeholder="Search by name, breed, or type..." autofocus>
          </div>
          <div class="quick-filters">
            <h4>Quick Filters:</h4>
            <div class="filter-buttons">
              <button class="filter-btn" data-type="Dog">Dogs</button>
              <button class="filter-btn" data-type="Cat">Cats</button>
              <button class="filter-btn" data-type="Bird">Birds</button>
              <button class="filter-btn" data-status="adoption">For Adoption</button>
              <button class="filter-btn" data-status="sale">For Sale</button>
            </div>
          </div>
          <div class="search-actions">
            <button class="btn-primary" id="searchBtn">Search All Pets</button>
          </div>
        </div>
      </div>
    `

    document.body.appendChild(modal)

    // Add event listeners
    const closeBtn = modal.querySelector(".search-modal-close")
    const searchInput = modal.getElementById("quickSearch")
    const searchBtn = modal.getElementById("searchBtn")
    const filterBtns = modal.querySelectorAll(".filter-btn")

    closeBtn.addEventListener("click", () => {
      document.body.removeChild(modal)
    })

    searchBtn.addEventListener("click", () => {
      const searchTerm = searchInput.value
      window.location.href = `browse.html${searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : ""}`
    })

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.dataset.type
        const status = btn.dataset.status
        let url = "browse.html?"
        if (type) url += `type=${encodeURIComponent(type)}`
        if (status) url += `status=${status}`
        window.location.href = url
      })
    })

    searchInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") {
        searchBtn.click()
      }
    })

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal)
      }
    })
  }

  toggleLike(petId, heartIcon) {
    if (!this.currentUser.id) {
      alert("Please login to like pets")
      return
    }

    const index = this.likedPets.indexOf(petId)
    if (index > -1) {
      // Unlike
      this.likedPets.splice(index, 1)
      heartIcon.style.color = "#ccc"
      heartIcon.classList.remove("liked")
    } else {
      // Like
      this.likedPets.push(petId)
      heartIcon.style.color = "#ff6b6b"
      heartIcon.classList.add("liked")

      // Update pet likes count
      const pet = this.pets.find((p) => p.id === petId)
      if (pet) {
        pet.likes = (pet.likes || 0) + 1
        localStorage.setItem("pets", JSON.stringify(this.pets))
      }
    }

    localStorage.setItem("likedPets", JSON.stringify(this.likedPets))
  }

  addToCart(pet) {
    if (!this.currentUser.id) {
      alert("Please login to add pets to cart")
      return
    }

    if (pet.forAdoption) {
      alert("This pet is for adoption, not for sale")
      return
    }

    const existingItem = this.cart.find((item) => item.id === pet.id)
    if (existingItem) {
      alert("This pet is already in your cart")
      return
    }

    this.cart.push({
      id: pet.id,
      name: pet.name,
      price: pet.price,
      image: pet.image,
      breed: pet.breed,
      age: pet.age,
    })

    localStorage.setItem("cart", JSON.stringify(this.cart))
    this.updateCartCount()

    // Show success message
    this.showMessage("Pet added to cart!", "success")
  }

  showPetDetails(pet) {
    // Create modal for pet details
    const modal = document.createElement("div")
    modal.className = "pet-modal"
    modal.innerHTML = `
            <div class="pet-modal-content">
                <div class="pet-modal-header">
                    <h2>${pet.name}</h2>
                    <span class="pet-modal-close">&times;</span>
                </div>
                <div class="pet-modal-body">
                    <div class="pet-modal-image">
                        <img src="${pet.image}" alt="${pet.name}">
                    </div>
                    <div class="pet-modal-info">
                        <div class="pet-modal-details">
                            <h3>Details</h3>
                            <p><strong>Type:</strong> ${pet.type}</p>
                            <p><strong>Breed:</strong> ${pet.breed}</p>
                            <p><strong>Age:</strong> ${pet.age}</p>
                            <p><strong>Location:</strong> ${pet.location}</p>
                            ${pet.price ? `<p><strong>Price:</strong> $${pet.price}</p>` : "<p><strong>Status:</strong> For Adoption</p>"}
                        </div>
                        <div class="pet-modal-description">
                            <h3>Description</h3>
                            <p>${pet.description}</p>
                        </div>
                        <div class="pet-modal-contact">
                            <h3>Contact</h3>
                            <p><strong>Email:</strong> ${pet.contact}</p>
                        </div>
                        <div class="pet-modal-actions">
                            ${
                              pet.forAdoption
                                ? `<button class="btn-primary" onclick="window.location.href='adoption-form.html?petId=${pet.id}'">Apply for Adoption</button>`
                                : `<button class="btn-primary" onclick="petConnect.addToCart(${JSON.stringify(pet).replace(/"/g, "&quot;")})">Add to Cart - $${pet.price}</button>`
                            }
                            <button class="btn-secondary pet-modal-close">Close</button>
                        </div>
                    </div>
                </div>
            </div>
        `

    document.body.appendChild(modal)

    // Add close functionality
    const closeButtons = modal.querySelectorAll(".pet-modal-close")
    closeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        document.body.removeChild(modal)
      })
    })

    // Close on outside click
    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal)
      }
    })
  }

  showCart() {
    if (this.cart.length === 0) {
      alert("Your cart is empty")
      return
    }

    const total = this.cart.reduce((sum, item) => sum + item.price, 0)

    const modal = document.createElement("div")
    modal.className = "cart-modal"
    modal.innerHTML = `
            <div class="cart-modal-content">
                <div class="cart-modal-header">
                    <h2>Shopping Cart</h2>
                    <span class="cart-modal-close">&times;</span>
                </div>
                <div class="cart-modal-body">
                    <div class="cart-items">
                        ${this.cart
                          .map(
                            (item) => `
                            <div class="cart-item">
                                <img src="${item.image}" alt="${item.name}">
                                <div class="cart-item-info">
                                    <h4>${item.name}</h4>
                                    <p>${item.breed} - ${item.age}</p>
                                    <p class="cart-item-price">$${item.price}</p>
                                </div>
                                <button class="cart-remove-btn" data-pet-id="${item.id}">Remove</button>
                            </div>
                        `,
                          )
                          .join("")}
                    </div>
                    <div class="cart-total">
                        <h3>Total: $${total}</h3>
                    </div>
                    <div class="cart-actions">
                        <button class="btn-primary" id="proceedToCheckout">Proceed to Checkout</button>
                        <button class="btn-secondary cart-modal-close">Continue Shopping</button>
                    </div>
                </div>
            </div>
        `

    document.body.appendChild(modal)

    const checkoutBtn = modal.querySelector("#proceedToCheckout")
    if (checkoutBtn) {
      checkoutBtn.addEventListener("click", () => {
        window.location.href = "checkout.html"
      })
    }

    // Add remove functionality
    const removeButtons = modal.querySelectorAll(".cart-remove-btn")
    removeButtons.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const petId = Number.parseInt(e.target.dataset.petId)
        this.removeFromCart(petId)
        document.body.removeChild(modal)
        this.showCart() // Refresh cart display
      })
    })

    // Add close functionality
    const closeButtons = modal.querySelectorAll(".cart-modal-close")
    closeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        document.body.removeChild(modal)
      })
    })

    modal.addEventListener("click", (e) => {
      if (e.target === modal) {
        document.body.removeChild(modal)
      }
    })
  }

  removeFromCart(petId) {
    this.cart = this.cart.filter((item) => item.id !== petId)
    localStorage.setItem("cart", JSON.stringify(this.cart))
    this.updateCartCount()
  }

  updateCartCount() {
    const cartCount = document.getElementById("cartCount")
    if (cartCount) {
      cartCount.textContent = this.cart.length
      cartCount.style.display = this.cart.length > 0 ? "flex" : "none"
    }
  }

  logout() {
    localStorage.removeItem("currentUser")
    this.currentUser = {}
    this.setupUserMenu()
    this.showMessage("Logged out successfully", "success")

    setTimeout(() => {
      // Check if we're on a user-specific page and redirect to home
      const currentPage = window.location.pathname
      const userSpecificPages = ["/admin.html", "/owner-dashboard.html", "/sell-rehome.html"]

      if (userSpecificPages.some((page) => currentPage.includes(page.substring(1)))) {
        window.location.href = "index.html"
      } else if (currentPage.includes("index.html") || currentPage === "/") {
        // If already on home page, just reload to reset any user-specific content
        window.location.reload()
      } else {
        // For other pages, redirect to home
        window.location.href = "index.html"
      }
    }, 1000) // Small delay to show the success message
  }

  showMessage(message, type) {
    const messageDiv = document.createElement("div")
    messageDiv.className = `toast-message ${type}`
    messageDiv.textContent = message

    document.body.appendChild(messageDiv)

    setTimeout(() => {
      messageDiv.classList.add("show")
    }, 100)

    setTimeout(() => {
      messageDiv.classList.remove("show")
      setTimeout(() => {
        if (messageDiv.parentNode) {
          document.body.removeChild(messageDiv)
        }
      }, 300)
    }, 3000)
  }

  updateUI() {
    // Update any dynamic content based on user state
    if (this.currentUser.role === "admin") {
      // Add admin link to navigation if user is admin
      const nav = document.querySelector("nav ul")
      if (nav && !document.querySelector(".admin-link")) {
        const adminLi = document.createElement("li")
        adminLi.innerHTML = '<a href="admin.html" class="admin-link" style="color: var(--accent);">Admin</a>'
        nav.appendChild(adminLi)
      }
    }
  }

  updateCategoryCounts() {
    console.log("[v0] Updating category counts with pets data:", this.pets)

    // Count pets by type
    const counts = {
      dogs: 0,
      cats: 0,
      birds: 0,
      smallAnimals: 0,
    }

    this.pets.forEach((pet) => {
      const type = pet.type.toLowerCase()
      console.log("[v0] Processing pet:", pet.name, "Type:", type)

      if (type === "dog") {
        counts.dogs++
      } else if (type === "cat") {
        counts.cats++
      } else if (type === "bird") {
        counts.birds++
      } else if (type === "rabbit" || type === "hamster" || type === "guinea pig" || type === "ferret") {
        counts.smallAnimals++
      }
    })

    console.log("[v0] Final counts:", counts)

    // Update the DOM elements
    const dogsElement = document.getElementById("dogs-count")
    const catsElement = document.getElementById("cats-count")
    const birdsElement = document.getElementById("birds-count")
    const smallAnimalsElement = document.getElementById("small-animals-count")

    if (dogsElement) {
      dogsElement.textContent = `${counts.dogs} pet${counts.dogs !== 1 ? "s" : ""} available`
    }
    if (catsElement) {
      catsElement.textContent = `${counts.cats} pet${counts.cats !== 1 ? "s" : ""} available`
    }
    if (birdsElement) {
      birdsElement.textContent = `${counts.birds} pet${counts.birds !== 1 ? "s" : ""} available`
    }
    if (smallAnimalsElement) {
      smallAnimalsElement.textContent = `${counts.smallAnimals} pet${counts.smallAnimals !== 1 ? "s" : ""} available`
    }

    console.log("[v0] Category counts updated successfully")
  }
}

// Initialize PetConnect when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.petConnect = new PetConnect()
})

// Add CSS for modals and toast messages
const additionalStyles = `
<style>
.pet-modal, .cart-modal, .search-modal {
    display: block;
    position: fixed;
    z-index: 1000;
    left: 0;
    top: 0;
    width: 100%;
    height: 100%;
    background-color: rgba(0, 0, 0, 0.5);
}

.pet-modal-content, .cart-modal-content, .search-modal-content {
    background-color: white;
    margin: 5% auto;
    padding: 0;
    border-radius: 8px;
    width: 90%;
    max-width: 800px;
    max-height: 90vh;
    overflow-y: auto;
}

.search-modal-content {
    max-width: 500px;
}

.pet-modal-header, .cart-modal-header, .search-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px;
    border-bottom: 1px solid #eee;
}

.pet-modal-close, .cart-modal-close, .search-modal-close {
    font-size: 28px;
    font-weight: bold;
    cursor: pointer;
    color: #aaa;
}

.pet-modal-close:hover, .cart-modal-close:hover, .search-modal-close:hover {
    color: #000;
}

.pet-modal-body {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20px;
    padding: 20px;
}

.pet-modal-image img {
    width: 100%;
    height: 300px;
    object-fit: cover;
    border-radius: 8px;
}

.pet-modal-details, .pet-modal-description, .pet-modal-contact {
    margin-bottom: 20px;
}

.pet-modal-details h3, .pet-modal-description h3, .pet-modal-contact h3 {
    margin-bottom: 10px;
    color: var(--primary);
}

.pet-modal-actions {
    display: flex;
    gap: 10px;
    margin-top: 20px;
}

.search-modal-body {
    padding: 20px;
}

.search-box {
    position: relative;
    margin-bottom: 20px;
}

.search-box i {
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    color: #666;
}

.search-box input {
    width: 100%;
    padding: 12px 15px 12px 45px;
    border: 2px solid #e1e5e9;
    border-radius: 8px;
    font-size: 16px;
}

.quick-filters h4 {
    margin-bottom: 10px;
    color: var(--dark);
}

.filter-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-bottom: 20px;
}

.filter-btn {
    padding: 8px 16px;
    border: 2px solid var(--primary);
    background: white;
    color: var(--primary);
    border-radius: 20px;
    cursor: pointer;
    transition: all 0.3s;
}

.filter-btn:hover {
    background: var(--primary);
    color: white;
}

.search-actions {
    text-align: center;
}

.cart-items {
    max-height: 400px;
    overflow-y: auto;
}

.cart-item {
    display: flex;
    align-items: center;
    gap: 15px;
    padding: 15px;
    border-bottom: 1px solid #eee;
}

.cart-item img {
    width: 80px;
    height: 80px;
    object-fit: cover;
    border-radius: 8px;
}

.cart-item-info {
    flex: 1;
}

.cart-item-price {
    font-weight: bold;
    color: var(--primary);
}

.cart-remove-btn {
    background: var(--accent);
    color: white;
    border: none;
    padding: 5px 10px;
    border-radius: 4px;
    cursor: pointer;
}

.cart-total {
    padding: 20px;
    text-align: center;
    border-top: 2px solid var(--primary);
    margin: 20px 0;
}

.cart-actions {
    display: flex;
    gap: 10px;
    justify-content: center;
    padding: 0 20px 20px;
}

.toast-message {
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 15px 20px;
    border-radius: 4px;
    color: white;
    font-weight: 500;
    z-index: 1001;
    transform: translateX(100%);
    transition: transform 0.3s ease;
}

.toast-message.show {
    transform: translateX(0);
}

.toast-message.success {
    background: var(--success);
}

.toast-message.error {
    background: var(--accent);
}

@media (max-width: 768px) {
    .pet-modal-body {
        grid-template-columns: 1fr;
    }
    
    .cart-item {
        flex-direction: column;
        text-align: center;
    }
    
    .cart-actions {
        flex-direction: column;
    }
    
    .filter-buttons {
        justify-content: center;
    }
}
</style>
`

document.head.insertAdjacentHTML("beforeend", additionalStyles)




//header and footer scripts

class PetConnectHeader extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <header>
            <div class="container">
                <div class="header-content">
                    <div class="logo">
                        <i class="fas fa-paw"></i>
                        <h1>Pet<span>Connect</span></h1>
                    </div>
                    
                    <nav>
                        <ul>
                            <li><a href="index.html">Home</a></li>
                            <li><a href="browse.html">Adopt</a></li>
                            <li><a href="#" onclick="showComingSoon()">Buy</a></li>
                            <li><a href="services.html">Services</a></li>
                            <li><a href="about.html">About</a></li>
                            <li><a href="contact.html">Contact</a></li>
                        </ul>
                    </nav>
                    
                    <div class="nav-icons">
                        <i class="fas fa-search" id="searchIcon"></i>
                        <i class="fas fa-shopping-cart" id="cartIcon">
                            <span id="cartCount" class="cart-count">0</span>
                        </i>
                        <div class="user-menu">
                            <i class="fas fa-user" id="userIcon"></i>
                            <div class="user-dropdown" id="userDropdown">
                                <div id="userInfo" style="display: none;">
                                    <p id="userName">Welcome, User!</p>
                                    <a href="#" id="profileLink">Profile</a>
                                    <a href="owner-dashboard.html" id="ownerDashboardLink">My Pet Dashboard</a>
                                    <a href="#" id="logoutLink">Logout</a>
                                </div>
                                <div id="authLinks">
                                    <a href="login.html">Login</a>
                                    <a href="login.html" onclick="showRegisterForm()">Register</a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
        `;
    }
}

class PetConnectFooter extends HTMLElement {
    connectedCallback() {
        this.innerHTML = `
        <footer>
            <div class="container">
                <div class="footer-content">
                    <div class="footer-column">
                        <h3>PetConnect</h3>
                        <p>Connecting loving homes with pets in need. Whether you're looking to adopt or find a new home for your pet, we're here to help.</p>
                        <div class="social-icons">
                            <i class="fab fa-facebook"></i>
                            <i class="fab fa-twitter"></i>
                            <i class="fab fa-instagram"></i>
                            <i class="fab fa-pinterest"></i>
                        </div>
                    </div>
                    
                    <div class="footer-column">
                        <h3>Quick Links</h3>
                        <ul>
                            <li><a href="index.html">Home</a></li>
                            <li><a href="browse.html">Adopt a Pet</a></li>
                            <li><a href="sell-rehome.html">Rehome a Pet</a></li>
                            <li><a href="services.html">Pet Services</a></li>
                            <li><a href="about.html">About Us</a></li>
                        </ul>
                    </div>
                    
                    <div class="footer-column">
                        <h3>Contact Us</h3>
                        <ul>
                            <li><i class="fas fa-map-marker-alt"></i> Vision Plaza, Kajiado, Kenya</li>
                            <li><i class="fas fa-phone"></i> +254790103606</li>
                            <li><i class="fas fa-envelope"></i> info@petconnect.com</li>
                        </ul>
                    </div>
                    
                    <div class="footer-column">
                        <h3>Newsletter</h3>
                        <p>Subscribe to our newsletter for updates on new pets and promotions.</p>
                        <form>
                            <input type="email" placeholder="Your email address" style="padding: 10px; width: 100%; margin-bottom: 10px; border-radius: 4px; border: none;">
                            <button class="btn-primary" style="width: 100%;">Subscribe</button>
                        </form>
                    </div>
                </div>
                
                <div class="copyright">
                    <p>&copy; 2025 PetConnect. All rights reserved.</p>
                </div>
            </div>
        </footer>
        `;
    }
}

customElements.define('petconnect-header', PetConnectHeader);
customElements.define('petconnect-footer', PetConnectFooter);