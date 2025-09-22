class AdoptionForm {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    this.petId = this.getPetIdFromURL()
    this.pet = null
    this.init()
  }

  async init() {
    // Check if user is logged in
    if (!this.currentUser.id) {
      alert("Please login to submit an adoption application")
      window.location.href = "login.html"
      return
    }

    await this.loadPetData()
    this.displayPetInfo()
    this.prefillUserInfo()
    this.setupEventListeners()
  }

  getPetIdFromURL() {
    const urlParams = new URLSearchParams(window.location.search)
    return Number.parseInt(urlParams.get("petId"))
  }

  async loadPetData() {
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

      // Find the specific pet
      this.pet = pets.find((pet) => pet.id === this.petId)

      if (!this.pet) {
        alert("Pet not found")
        window.location.href = "browse.html"
        return
      }

      if (!this.pet.forAdoption) {
        alert("This pet is not available for adoption")
        window.location.href = "browse.html"
        return
      }
    } catch (error) {
      console.error("Error loading pet data:", error)
      alert("Error loading pet information")
      window.location.href = "browse.html"
    }
  }

  displayPetInfo() {
    const petInfoCard = document.getElementById("petInfoCard")
    if (!this.pet || !petInfoCard) return

    petInfoCard.innerHTML = `
            <img src="${this.pet.image}" alt="${this.pet.name}">
            <h3>${this.pet.name}</h3>
            <div class="pet-details-grid">
                <div class="pet-detail-item">
                    <strong>Type:</strong>
                    <span>${this.pet.type}</span>
                </div>
                <div class="pet-detail-item">
                    <strong>Breed:</strong>
                    <span>${this.pet.breed}</span>
                </div>
                <div class="pet-detail-item">
                    <strong>Age:</strong>
                    <span>${this.pet.age}</span>
                </div>
                <div class="pet-detail-item">
                    <strong>Location:</strong>
                    <span>${this.pet.location}</span>
                </div>
            </div>
            <p><strong>About ${this.pet.name}:</strong></p>
            <p>${this.pet.description}</p>
        `
  }

  prefillUserInfo() {
    // Pre-fill user information if available
    if (this.currentUser.firstName) {
      document.getElementById("firstName").value = this.currentUser.firstName
    }
    if (this.currentUser.lastName) {
      document.getElementById("lastName").value = this.currentUser.lastName
    }
    if (this.currentUser.email) {
      document.getElementById("email").value = this.currentUser.email
    }
  }

  setupEventListeners() {
    const form = document.getElementById("adoptionForm")
    if (form) {
      form.addEventListener("submit", (e) => this.handleSubmit(e))
    }
  }

  handleSubmit(e) {
    e.preventDefault()

    // Collect form data
    const formData = new FormData(e.target)
    const applicationData = {
      petId: this.petId,
      petName: this.pet.name,
      applicantId: this.currentUser.id,
      submittedAt: new Date().toISOString(),
      status: "pending",
      personalInfo: {
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        address: formData.get("address"),
      },
      livingSituation: {
        homeType: formData.get("homeType"),
        ownRent: formData.get("ownRent"),
        yardInfo: formData.get("yardInfo"),
        householdMembers: formData.get("householdMembers"),
      },
      petExperience: {
        currentPets: formData.get("petExperience"),
        previousPets: formData.get("previousPets"),
        vetInfo: formData.get("vetInfo"),
      },
      commitment: {
        dailyCare: formData.get("dailyCare"),
        exercisePlan: formData.get("exercisePlan"),
        vacationCare: formData.get("vacationCare"),
      },
      additional: {
        whyAdopt: formData.get("whyAdopt"),
        additionalInfo: formData.get("additionalInfo"),
      },
    }

    // Save application to localStorage (in a real app, this would go to a server)
    this.saveApplication(applicationData)

    // Show success message
    this.showSuccessMessage()
  }

  saveApplication(applicationData) {
    // Get existing applications
    const applications = JSON.parse(localStorage.getItem("adoptionApplications") || "[]")

    const applicationWithId = {
      ...applicationData,
      id: Date.now() + Math.random(), // Simple unique ID
      read: false, // Mark as unread for owner
      notificationSent: true,
    }

    // Add new application
    applications.push(applicationWithId)

    // Save back to localStorage
    localStorage.setItem("adoptionApplications", JSON.stringify(applications))

    this.createOwnerNotification(applicationWithId)

    console.log("Application saved:", applicationWithId)
  }

  createOwnerNotification(application) {
    // Get existing owner notifications
    const ownerNotifications = JSON.parse(localStorage.getItem("ownerNotifications") || "[]")

    const notification = {
      id: Date.now(),
      petId: application.petId,
      petName: application.petName,
      applicantName: `${application.personalInfo.firstName} ${application.personalInfo.lastName}`,
      applicantEmail: application.personalInfo.email,
      ownerEmail: this.pet.contact,
      message: `New adoption request for ${application.petName} from ${application.personalInfo.firstName} ${application.personalInfo.lastName}`,
      timestamp: new Date().toISOString(),
      read: false,
      type: "adoption_request",
    }

    ownerNotifications.push(notification)
    localStorage.setItem("ownerNotifications", JSON.stringify(ownerNotifications))

    // Show additional success message about owner notification
    console.log("Owner notification created:", notification)
  }

  showSuccessMessage() {
    // Create success message
    const successDiv = document.createElement("div")
    successDiv.className = "success-message show"
    successDiv.innerHTML = `
            <h3><i class="fas fa-check-circle"></i> Application Submitted Successfully!</h3>
            <p>Thank you for your interest in adopting ${this.pet.name}. We have received your application and will review it shortly.</p>
            <p><strong>The pet owner has been notified and will contact you directly within 2-3 business days.</strong></p>
            <p>You can expect to hear from them at: <strong>${this.pet.contact}</strong></p>
        `

    // Insert at the top of the form
    const form = document.getElementById("adoptionForm")
    form.insertBefore(successDiv, form.firstChild)

    // Scroll to top
    window.scrollTo({ top: 0, behavior: "smooth" })

    // Disable form
    const formElements = form.querySelectorAll("input, select, textarea, button")
    formElements.forEach((element) => {
      element.disabled = true
    })
  }
}

// Initialize adoption form when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  new AdoptionForm()
})
