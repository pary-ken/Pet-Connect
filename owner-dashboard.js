class OwnerDashboard {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    this.init()
  }

  async init() {
    // Check if user is logged in
    if (!this.currentUser.id) {
      alert("Please login to access your dashboard")
      window.location.href = "login.html"
      return
    }

    await this.loadData()
    this.displayAdoptionRequests()
    this.displayOwnerPets()
    this.updateRequestsBadge()
  }

  async loadData() {
    try {
      // Load pets data
      const petsResponse = await fetch("data/pets.json")
      const petsData = await petsResponse.json()
      let pets = petsData.pets

      // Check localStorage for updated pets data
      const storedPets = localStorage.getItem("pets")
      if (storedPets) {
        pets = JSON.parse(storedPets)
      }

      this.pets = pets

      // Load adoption requests for this owner
      const allRequests = JSON.parse(localStorage.getItem("adoptionApplications") || "[]")
      this.ownerRequests = allRequests.filter((request) => {
        const pet = pets.find((p) => p.id === request.petId)
        return pet && pet.contact === this.currentUser.email
      })

      // Load owner pets
      this.ownerPets = pets.filter((pet) => pet.contact === this.currentUser.email)
    } catch (error) {
      console.error("Error loading data:", error)
    }
  }

  displayAdoptionRequests() {
    const container = document.getElementById("adoptionRequests")
    if (!container) return

    if (this.ownerRequests.length === 0) {
      container.innerHTML = `
                <div class="no-requests">
                    <i class="fas fa-inbox"></i>
                    <p>No adoption requests yet</p>
                </div>
            `
      return
    }

    container.innerHTML = this.ownerRequests
      .map((request) => {
        const pet = this.pets.find((p) => p.id === request.petId)
        const isUnread = !request.read
        const submittedDate = new Date(request.submittedAt).toLocaleDateString()

        return `
                <div class="request-item ${isUnread ? "unread" : ""}" data-request-id="${request.petId}-${request.applicantId}">
                    <div class="request-header">
                        <div class="request-info">
                            <h3>Adoption Request for ${pet ? pet.name : "Unknown Pet"}</h3>
                            <p><strong>From:</strong> ${request.personalInfo.firstName} ${request.personalInfo.lastName}</p>
                            <p><strong>Email:</strong> ${request.personalInfo.email}</p>
                            <p><strong>Phone:</strong> ${request.personalInfo.phone}</p>
                        </div>
                        <div class="request-meta">
                            <p>Submitted: ${submittedDate}</p>
                            ${isUnread ? '<span style="color: #3498db; font-weight: bold;">● New</span>' : ""}
                        </div>
                    </div>
                    
                    <div class="request-details">
                        <p><strong>Why they want to adopt:</strong></p>
                        <p>${request.additional.whyAdopt}</p>
                        
                        <p><strong>Living situation:</strong> ${request.livingSituation.homeType}, ${request.livingSituation.ownRent}</p>
                        <p><strong>Pet experience:</strong> ${request.petExperience.currentPets}</p>
                    </div>
                    
                    <div class="request-actions">
                        <a href="mailto:${request.personalInfo.email}?subject=Re: Adoption Request for ${pet ? pet.name : "Pet"}&body=Hi ${request.personalInfo.firstName},%0D%0A%0D%0AThank you for your interest in adopting ${pet ? pet.name : "our pet"}. I would like to discuss this further with you.%0D%0A%0D%0ABest regards" 
                           class="btn-contact">
                            <i class="fas fa-envelope"></i> Contact Applicant
                        </a>
                        ${isUnread ? `<button class="btn-mark-read" onclick="ownerDashboard.markAsRead('${request.petId}-${request.applicantId}')">Mark as Read</button>` : ""}
                    </div>
                </div>
            `
      })
      .join("")
  }

  displayOwnerPets() {
    const container = document.getElementById("ownerPets")
    if (!container) return

    if (this.ownerPets.length === 0) {
      container.innerHTML = `
                <div class="no-pets">
                    <i class="fas fa-plus-circle"></i>
                    <p>No pets listed yet</p>
                    <a href="sell-rehome.html" class="btn-primary">List a Pet</a>
                </div>
            `
      return
    }

    container.innerHTML = this.ownerPets
      .map((pet) => {
        const requestCount = this.ownerRequests.filter((req) => req.petId === pet.id).length
        const status = pet.forAdoption ? "Available for Adoption" : `For Sale - $${pet.price}`

        return `
                <div class="owner-pet-card">
                    <img src="${pet.image}" alt="${pet.name}">
                    <div class="owner-pet-info">
                        <h3>${pet.name}</h3>
                        <p><strong>Type:</strong> ${pet.type}</p>
                        <p><strong>Breed:</strong> ${pet.breed}</p>
                        <p><strong>Age:</strong> ${pet.age}</p>
                        <p><strong>Location:</strong> ${pet.location}</p>
                        <div class="pet-status ${pet.forAdoption ? "status-available" : "status-pending"}">
                            ${status}
                        </div>
                        ${requestCount > 0 ? `<p style="margin-top: 0.5rem; color: #3498db; font-weight: bold;">${requestCount} adoption request${requestCount > 1 ? "s" : ""}</p>` : ""}
                    </div>
                </div>
            `
      })
      .join("")
  }

  updateRequestsBadge() {
    const badge = document.getElementById("requestsBadge")
    if (!badge) return

    const unreadCount = this.ownerRequests.filter((req) => !req.read).length

    if (unreadCount > 0) {
      badge.textContent = unreadCount
      badge.style.display = "inline-block"
    } else {
      badge.style.display = "none"
    }
  }

  markAsRead(requestId) {
    // Find and mark the request as read
    const allRequests = JSON.parse(localStorage.getItem("adoptionApplications") || "[]")
    const updatedRequests = allRequests.map((request) => {
      const id = `${request.petId}-${request.applicantId}`
      if (id === requestId) {
        return { ...request, read: true }
      }
      return request
    })

    localStorage.setItem("adoptionApplications", JSON.stringify(updatedRequests))

    // Reload the dashboard
    this.init()
  }
}

// Initialize dashboard when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.ownerDashboard = new OwnerDashboard()
})
