// Browse page functionality
class PetBrowser {
  constructor() {
    this.pets = []
    this.filteredPets = []
    this.displayedPets = []
    this.currentPage = 1
    this.petsPerPage = 12
    this.currentView = "grid"
    this.filters = {
      search: "",
      type: "",
      status: "",
      sort: "newest",
    }
    this.init()
  }

  async init() {
    await this.loadPets()
    this.setupEventListeners()
    this.applyFilters()
    this.displayPets()
    this.updateResultsInfo()
  }

  async loadPets() {
    try {
      const response = await fetch("data/pets.json")
      const data = await response.json()
      this.pets = data.pets

      // Load from localStorage if available (for admin updates)
      const storedPets = localStorage.getItem("pets")
      if (storedPets) {
        this.pets = JSON.parse(storedPets)
      }

      console.log("[v0] Loaded pets:", this.pets.length, "pets")
    } catch (error) {
      console.error("Error loading pets:", error)
    }
  }

  setupEventListeners() {
    // Search input
    const searchInput = document.getElementById("searchInput")
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.filters.search = e.target.value.toLowerCase()
        this.applyFilters()
      })
    }

    const quickFilterBtns = document.querySelectorAll(".quick-filter-btn")
    quickFilterBtns.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const selectedType = e.target.dataset.type
        console.log("[v0] Quick filter clicked:", selectedType)

        // Update active button
        quickFilterBtns.forEach((b) => b.classList.remove("active"))
        e.target.classList.add("active")

        // Update filter and dropdown
        this.filters.type = selectedType
        const typeFilter = document.getElementById("typeFilter")
        if (typeFilter) {
          typeFilter.value = selectedType
        }

        this.applyFilters()
      })
    })

    // Filter selects
    const typeFilter = document.getElementById("typeFilter")
    const statusFilter = document.getElementById("statusFilter")
    const sortFilter = document.getElementById("sortFilter")

    if (typeFilter) {
      typeFilter.addEventListener("change", (e) => {
        this.filters.type = e.target.value
        console.log("[v0] Type filter changed to:", e.target.value)

        const quickFilterBtns = document.querySelectorAll(".quick-filter-btn")
        quickFilterBtns.forEach((btn) => {
          btn.classList.toggle("active", btn.dataset.type === e.target.value)
        })

        this.applyFilters()
      })
    }

    if (statusFilter) {
      statusFilter.addEventListener("change", (e) => {
        this.filters.status = e.target.value
        this.applyFilters()
      })
    }

    if (sortFilter) {
      sortFilter.addEventListener("change", (e) => {
        this.filters.sort = e.target.value
        this.applyFilters()
      })
    }

    // Clear filters
    const clearFilters = document.getElementById("clearFilters")
    if (clearFilters) {
      clearFilters.addEventListener("click", () => {
        this.clearAllFilters()
      })
    }

    // View toggle
    const gridView = document.getElementById("gridView")
    const listView = document.getElementById("listView")

    if (gridView) {
      gridView.addEventListener("click", () => {
        this.setView("grid")
      })
    }

    if (listView) {
      listView.addEventListener("click", () => {
        this.setView("list")
      })
    }

    // Load more button
    const loadMoreBtn = document.getElementById("loadMoreBtn")
    if (loadMoreBtn) {
      loadMoreBtn.addEventListener("click", () => {
        this.loadMorePets()
      })
    }
  }

  applyFilters() {
    console.log("[v0] Applying filters:", this.filters)

    this.filteredPets = this.pets.filter((pet) => {
      // Search filter
      if (this.filters.search) {
        const searchTerm = this.filters.search
        const searchableText = `${pet.name} ${pet.breed} ${pet.type} ${pet.description}`.toLowerCase()
        if (!searchableText.includes(searchTerm)) {
          return false
        }
      }

      // Type filter
      if (this.filters.type && pet.type !== this.filters.type) {
        console.log(
          "[v0] Pet filtered out - type mismatch:",
          pet.name,
          "is",
          pet.type,
          "but filter is",
          this.filters.type,
        )
        return false
      }

      // Status filter
      if (this.filters.status) {
        if (this.filters.status === "adoption" && !pet.forAdoption) {
          return false
        }
        if (this.filters.status === "sale" && pet.forAdoption) {
          return false
        }
      }

      return true
    })

    console.log("[v0] Filtered pets:", this.filteredPets.length, "out of", this.pets.length)

    // Apply sorting
    this.sortPets()

    // Reset pagination
    this.currentPage = 1
    this.displayPets()
    this.updateResultsInfo()
  }

  sortPets() {
    switch (this.filters.sort) {
      case "newest":
        this.filteredPets.sort((a, b) => new Date(b.dateAdded) - new Date(a.dateAdded))
        break
      case "oldest":
        this.filteredPets.sort((a, b) => new Date(a.dateAdded) - new Date(b.dateAdded))
        break
      case "name":
        this.filteredPets.sort((a, b) => a.name.localeCompare(b.name))
        break
      case "price-low":
        this.filteredPets.sort((a, b) => {
          const priceA = a.price || 0
          const priceB = b.price || 0
          return priceA - priceB
        })
        break
      case "price-high":
        this.filteredPets.sort((a, b) => {
          const priceA = a.price || 0
          const priceB = b.price || 0
          return priceB - priceA
        })
        break
      case "likes":
        this.filteredPets.sort((a, b) => (b.likes || 0) - (a.likes || 0))
        break
    }
  }

  displayPets() {
    const container = document.getElementById("petsContainer")
    const loadMoreBtn = document.getElementById("loadMoreBtn")
    const noResults = document.getElementById("noResults")

    if (!container) return

    // Calculate pets to display
    const startIndex = 0
    const endIndex = this.currentPage * this.petsPerPage
    this.displayedPets = this.filteredPets.slice(startIndex, endIndex)

    // Clear container
    container.innerHTML = ""

    if (this.filteredPets.length === 0) {
      // Show no results message
      if (noResults) noResults.style.display = "block"
      if (loadMoreBtn) loadMoreBtn.style.display = "none"
      return
    }

    // Hide no results message
    if (noResults) noResults.style.display = "none"

    // Set container class based on view
    container.className = this.currentView === "grid" ? "pets-browse-grid" : "pets-browse-list"

    // Display pets
    this.displayedPets.forEach((pet) => {
      const petCard = this.createPetCard(pet)
      container.appendChild(petCard)
    })

    // Show/hide load more button
    if (loadMoreBtn) {
      loadMoreBtn.style.display = this.displayedPets.length < this.filteredPets.length ? "block" : "none"
    }
  }

  createPetCard(pet) {
    const card = document.createElement("div")
    card.className = this.currentView === "grid" ? "pet-card" : "pet-card pet-card-list"
    card.dataset.petId = pet.id

    const isLiked = JSON.parse(localStorage.getItem("likedPets") || "[]").includes(pet.id)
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
                <div class="pet-location">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${pet.location}</span>
                </div>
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

  toggleLike(petId, heartIcon) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    if (!currentUser.id) {
      alert("Please login to like pets")
      return
    }

    const likedPets = JSON.parse(localStorage.getItem("likedPets") || "[]")
    const index = likedPets.indexOf(petId)

    if (index > -1) {
      // Unlike
      likedPets.splice(index, 1)
      heartIcon.style.color = "#ccc"
      heartIcon.classList.remove("liked")
    } else {
      // Like
      likedPets.push(petId)
      heartIcon.style.color = "#ff6b6b"
      heartIcon.classList.add("liked")

      // Update pet likes count
      const pet = this.pets.find((p) => p.id === petId)
      if (pet) {
        pet.likes = (pet.likes || 0) + 1
        localStorage.setItem("pets", JSON.stringify(this.pets))
      }
    }

    localStorage.setItem("likedPets", JSON.stringify(likedPets))
  }

  addToCart(pet) {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    if (!currentUser.id) {
      alert("Please login to add pets to cart")
      return
    }

    if (pet.forAdoption) {
      alert("This pet is for adoption, not for sale")
      return
    }

    const cart = JSON.parse(localStorage.getItem("cart") || "[]")
    const existingItem = cart.find((item) => item.id === pet.id)

    if (existingItem) {
      alert("This pet is already in your cart")
      return
    }

    cart.push({
      id: pet.id,
      name: pet.name,
      price: pet.price,
      image: pet.image,
      breed: pet.breed,
      age: pet.age,
    })

    localStorage.setItem("cart", JSON.stringify(cart))
    this.showMessage("Pet added to cart!", "success")
  }

  showPetDetails(pet) {
    // Use the same modal functionality from script.js
    if (window.petConnect) {
      window.petConnect.showPetDetails(pet)
    }
  }

  setView(viewType) {
    this.currentView = viewType

    // Update button states
    const gridBtn = document.getElementById("gridView")
    const listBtn = document.getElementById("listView")

    if (gridBtn && listBtn) {
      gridBtn.classList.toggle("active", viewType === "grid")
      listBtn.classList.toggle("active", viewType === "list")
    }

    this.displayPets()
  }

  loadMorePets() {
    this.currentPage++
    this.displayPets()
  }

  clearAllFilters() {
    // Reset all filters
    this.filters = {
      search: "",
      type: "",
      status: "",
      sort: "newest",
    }

    // Reset form elements
    const searchInput = document.getElementById("searchInput")
    const typeFilter = document.getElementById("typeFilter")
    const statusFilter = document.getElementById("statusFilter")
    const sortFilter = document.getElementById("sortFilter")

    if (searchInput) searchInput.value = ""
    if (typeFilter) typeFilter.value = ""
    if (statusFilter) statusFilter.value = ""
    if (sortFilter) sortFilter.value = "newest"

    const quickFilterBtns = document.querySelectorAll(".quick-filter-btn")
    quickFilterBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.type === "")
    })

    this.applyFilters()
  }

  updateResultsInfo() {
    const resultsCount = document.getElementById("resultsCount")
    if (resultsCount) {
      const total = this.filteredPets.length
      const displayed = this.displayedPets.length

      if (total === 0) {
        resultsCount.textContent = "No pets found"
      } else if (displayed === total) {
        resultsCount.textContent = `Showing all ${total} pets`
      } else {
        resultsCount.textContent = `Showing ${displayed} of ${total} pets`
      }
    }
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
}

// Initialize browser when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.petBrowser = new PetBrowser()
})
