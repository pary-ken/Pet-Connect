// Admin Dashboard JavaScript
class AdminDashboard {
  constructor() {
    this.pets = []
    this.users = []
    this.categories = []
    this.notifications = []
    this.currentEditingPet = null
    this.init()
  }

  async init() {
    // Check if user is logged in as admin
    if (!this.checkAdminAuth()) {
      window.location.href = "login.html"
      return
    }

    await this.loadData()
    this.setupEventListeners()
    this.updateDashboard()
    this.loadPetsTable()
    this.loadUsersTable()
    this.loadCategoriesGrid()
    this.loadNotifications()
    this.updateNotificationBadge()
  }

  checkAdminAuth() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    return currentUser.role === "admin"
  }

  async loadData() {
    try {
      // Load pets data
      const petsResponse = await fetch("data/pets.json")
      const petsData = await petsResponse.json()
      this.pets = petsData.pets

      // Load users data
      const usersResponse = await fetch("data/users.json")
      const usersData = await usersResponse.json()
      this.users = usersData.users

      // Load categories data
      const categoriesResponse = await fetch("data/categories.json")
      const categoriesData = await categoriesResponse.json()
      this.categories = categoriesData.categories

      // Load from localStorage if available (for persistence)
      const storedPets = localStorage.getItem("pets")
      if (storedPets) {
        this.pets = JSON.parse(storedPets)
      }

      const storedUsers = localStorage.getItem("users")
      if (storedUsers) {
        this.users = JSON.parse(storedUsers)
      }

      const contactMessages = localStorage.getItem("contactMessages")
      if (contactMessages) {
        this.notifications = JSON.parse(contactMessages)
      }
    } catch (error) {
      console.error("Error loading data:", error)
    }
  }

  setupEventListeners() {
    // Menu navigation
    document.querySelectorAll(".menu-item").forEach((item) => {
      item.addEventListener("click", (e) => {
        e.preventDefault()
        const section = item.dataset.section
        this.showSection(section)
      })
    })

    // Logout
    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("currentUser")
      window.location.href = "index.html"
    })

    // Add pet button
    document.getElementById("addPetBtn").addEventListener("click", () => {
      this.showPetModal()
    })

    // Modal close
    document.querySelector(".close").addEventListener("click", () => {
      this.closePetModal()
    })

    // Cancel button
    document.getElementById("cancelBtn").addEventListener("click", () => {
      this.closePetModal()
    })

    // Pet form submit
    document.getElementById("petForm").addEventListener("submit", (e) => {
      e.preventDefault()
      this.savePet()
    })

    document.getElementById("markAllReadBtn").addEventListener("click", () => {
      this.markAllNotificationsRead()
    })

    document.getElementById("clearAllBtn").addEventListener("click", () => {
      this.clearAllNotifications()
    })

    // Close modal when clicking outside
    window.addEventListener("click", (e) => {
      const modal = document.getElementById("petModal")
      if (e.target === modal) {
        this.closePetModal()
      }
    })
  }

  showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll(".admin-section").forEach((section) => {
      section.classList.remove("active")
    })

    // Remove active class from all menu items
    document.querySelectorAll(".menu-item").forEach((item) => {
      item.classList.remove("active")
    })

    // Show selected section
    document.getElementById(`${sectionName}-section`).classList.add("active")

    // Add active class to clicked menu item
    document.querySelector(`[data-section="${sectionName}"]`).classList.add("active")

    if (sectionName === "notifications") {
      this.loadNotifications()
    }
  }

  updateDashboard() {
    const totalPets = this.pets.length
    const adoptionPets = this.pets.filter((pet) => pet.forAdoption).length
    const salePets = this.pets.filter((pet) => !pet.forAdoption).length
    const totalUsers = this.users.length

    document.getElementById("totalPets").textContent = totalPets
    document.getElementById("adoptionPets").textContent = adoptionPets
    document.getElementById("salePets").textContent = salePets
    document.getElementById("totalUsers").textContent = totalUsers
  }

  loadNotifications() {
    const contactMessages = localStorage.getItem("contactMessages")
    this.notifications = contactMessages ? JSON.parse(contactMessages) : []

    const notificationsList = document.getElementById("notificationsList")
    const emptyState = document.getElementById("notificationsEmpty")

    if (this.notifications.length === 0) {
      notificationsList.style.display = "none"
      emptyState.style.display = "block"
      return
    }

    notificationsList.style.display = "block"
    emptyState.style.display = "none"
    notificationsList.innerHTML = ""

    // Sort notifications by timestamp (newest first)
    const sortedNotifications = [...this.notifications].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))

    sortedNotifications.forEach((notification, index) => {
      const notificationElement = document.createElement("div")
      notificationElement.className = `notification-item ${!notification.read ? "unread" : ""}`

      const timeAgo = this.getTimeAgo(notification.timestamp)
      const messagePreview =
        notification.message.length > 100 ? notification.message.substring(0, 100) + "..." : notification.message

      notificationElement.innerHTML = `
        <div class="notification-header">
          <div class="notification-sender">${notification.firstName} ${notification.lastName}</div>
          <div class="notification-time">${timeAgo}</div>
        </div>
        <div class="notification-subject">${notification.subject}</div>
        <div class="notification-preview">${messagePreview}</div>
        <div class="notification-contact">
          <a href="mailto:${notification.email}" class="notification-email">
            <i class="fas fa-envelope"></i> ${notification.email}
          </a>
          ${notification.phone ? `<span class="notification-phone"><i class="fas fa-phone"></i> ${notification.phone}</span>` : ""}
        </div>
      `

      notificationElement.addEventListener("click", () => {
        this.markNotificationAsRead(index)
      })

      notificationsList.appendChild(notificationElement)
    })

    this.updateNotificationBadge()
  }

  markNotificationAsRead(index) {
    this.notifications[index].read = true
    localStorage.setItem("contactMessages", JSON.stringify(this.notifications))
    this.loadNotifications()
  }

  markAllNotificationsRead() {
    this.notifications.forEach((notification) => {
      notification.read = true
    })
    localStorage.setItem("contactMessages", JSON.stringify(this.notifications))
    this.loadNotifications()
  }

  clearAllNotifications() {
    if (confirm("Are you sure you want to clear all notifications? This action cannot be undone.")) {
      localStorage.removeItem("contactMessages")
      this.notifications = []
      this.loadNotifications()
    }
  }

  updateNotificationBadge() {
    const unreadCount = this.notifications.filter((n) => !n.read).length
    const badge = document.getElementById("notificationBadge")

    if (unreadCount > 0) {
      badge.textContent = unreadCount > 99 ? "99+" : unreadCount
      badge.style.display = "block"
    } else {
      badge.style.display = "none"
    }
  }

  getTimeAgo(timestamp) {
    const now = new Date()
    const time = new Date(timestamp)
    const diffInSeconds = Math.floor((now - time) / 1000)

    if (diffInSeconds < 60) return "Just now"
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`

    return time.toLocaleDateString()
  }

  loadPetsTable() {
    const tbody = document.getElementById("petsTableBody")
    tbody.innerHTML = ""

    this.pets.forEach((pet) => {
      const row = document.createElement("tr")
      row.innerHTML = `
                <td><img src="${pet.image}" alt="${pet.name}" class="pet-image"></td>
                <td>${pet.name}</td>
                <td>${pet.type}</td>
                <td>${pet.breed}</td>
                <td>${pet.age}</td>
                <td>${pet.price ? "$" + pet.price : "Free"}</td>
                <td><span class="status-badge ${pet.forAdoption ? "status-adoption" : "status-sale"}">
                    ${pet.forAdoption ? "Adoption" : "Sale"}
                </span></td>
                <td>${pet.likes}</td>
                <td>
                    <button class="action-btn edit-btn" onclick="adminDashboard.editPet(${pet.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="adminDashboard.deletePet(${pet.id})">Delete</button>
                </td>
            `
      tbody.appendChild(row)
    })
  }

  loadUsersTable() {
    const tbody = document.getElementById("usersTableBody")
    tbody.innerHTML = ""

    this.users.forEach((user) => {
      const row = document.createElement("tr")
      row.innerHTML = `
                <td>${user.id}</td>
                <td>${user.username}</td>
                <td>${user.email}</td>
                <td><span class="status-badge ${user.role === "admin" ? "status-sale" : "status-adoption"}">${user.role}</span></td>
                <td>${user.dateJoined}</td>
                <td>
                    <button class="action-btn edit-btn">Edit</button>
                    ${user.role !== "admin" ? '<button class="action-btn delete-btn">Delete</button>' : ""}
                </td>
            `
      tbody.appendChild(row)
    })
  }

  loadCategoriesGrid() {
    const grid = document.getElementById("categoriesGrid")
    grid.innerHTML = ""

    this.categories.forEach((category) => {
      const card = document.createElement("div")
      card.className = "category-admin-card"
      card.innerHTML = `
                <h3>${category.name}</h3>
                <p>${category.count} pets available</p>
                <button class="btn-primary">Edit Category</button>
            `
      grid.appendChild(card)
    })
  }

  showPetModal(pet = null) {
    this.currentEditingPet = pet
    const modal = document.getElementById("petModal")
    const title = document.getElementById("modalTitle")
    const form = document.getElementById("petForm")

    if (pet) {
      title.textContent = "Edit Pet"
      this.populateForm(pet)
    } else {
      title.textContent = "Add New Pet"
      form.reset()
    }

    modal.style.display = "block"
  }

  closePetModal() {
    document.getElementById("petModal").style.display = "none"
    this.currentEditingPet = null
  }

  populateForm(pet) {
    document.getElementById("petName").value = pet.name
    document.getElementById("petType").value = pet.type
    document.getElementById("petBreed").value = pet.breed
    document.getElementById("petAge").value = pet.age
    document.getElementById("petPrice").value = pet.price || ""
    document.getElementById("petLocation").value = pet.location
    document.getElementById("petContact").value = pet.contact
    document.getElementById("petImage").value = pet.image
    document.getElementById("petDescription").value = pet.description
    document.getElementById("petFeatured").checked = pet.featured
  }

  savePet() {
    const formData = {
      name: document.getElementById("petName").value,
      type: document.getElementById("petType").value,
      breed: document.getElementById("petBreed").value,
      age: document.getElementById("petAge").value,
      price: document.getElementById("petPrice").value
        ? Number.parseInt(document.getElementById("petPrice").value)
        : null,
      location: document.getElementById("petLocation").value,
      contact: document.getElementById("petContact").value,
      image: document.getElementById("petImage").value,
      description: document.getElementById("petDescription").value,
      featured: document.getElementById("petFeatured").checked,
      forAdoption: !document.getElementById("petPrice").value,
      likes: 0,
      dateAdded: new Date().toISOString().split("T")[0],
    }

    if (this.currentEditingPet) {
      // Edit existing pet
      const index = this.pets.findIndex((p) => p.id === this.currentEditingPet.id)
      this.pets[index] = { ...this.currentEditingPet, ...formData }
    } else {
      // Add new pet
      const newId = Math.max(...this.pets.map((p) => p.id), 0) + 1
      this.pets.push({ id: newId, ...formData })
    }

    // Save to localStorage
    localStorage.setItem("pets", JSON.stringify(this.pets))

    this.closePetModal()
    this.loadPetsTable()
    this.updateDashboard()
  }

  editPet(id) {
    const pet = this.pets.find((p) => p.id === id)
    if (pet) {
      this.showPetModal(pet)
    }
  }

  deletePet(id) {
    if (confirm("Are you sure you want to delete this pet?")) {
      this.pets = this.pets.filter((p) => p.id !== id)
      localStorage.setItem("pets", JSON.stringify(this.pets))
      this.loadPetsTable()
      this.updateDashboard()
    }
  }
}

// Initialize admin dashboard
const adminDashboard = new AdminDashboard()
