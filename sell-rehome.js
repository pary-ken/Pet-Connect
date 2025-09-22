class SellRehomeManager {
  constructor() {
    this.currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    this.selectedType = null
    this.uploadedPhotos = []
    this.init()
  }

  init() {
    this.checkAuthentication()
    this.setupEventListeners()
    this.prefillUserInfo()
  }

  checkAuthentication() {
    if (!this.currentUser.id) {
      alert("Please login to list a pet")
      window.location.href = "login.html"
      return
    }
  }

  setupEventListeners() {
    // Type selection cards
    const typeCards = document.querySelectorAll(".type-card")
    typeCards.forEach((card) => {
      card.addEventListener("click", () => {
        this.selectListingType(card)
      })
    })

    // Photo upload
    const photoUploadArea = document.querySelector(".photo-upload-area")
    const photoInput = document.getElementById("petPhotos")

    if (photoUploadArea && photoInput) {
      photoUploadArea.addEventListener("click", () => {
        photoInput.click()
      })

      photoUploadArea.addEventListener("dragover", (e) => {
        e.preventDefault()
        photoUploadArea.style.borderColor = "var(--primary)"
        photoUploadArea.style.background = "rgba(74, 144, 226, 0.1)"
      })

      photoUploadArea.addEventListener("dragleave", (e) => {
        e.preventDefault()
        photoUploadArea.style.borderColor = "#ccc"
        photoUploadArea.style.background = "transparent"
      })

      photoUploadArea.addEventListener("drop", (e) => {
        e.preventDefault()
        photoUploadArea.style.borderColor = "#ccc"
        photoUploadArea.style.background = "transparent"

        const files = Array.from(e.dataTransfer.files)
        this.handlePhotoUpload(files)
      })

      photoInput.addEventListener("change", (e) => {
        const files = Array.from(e.target.files)
        this.handlePhotoUpload(files)
      })
    }

    // Form submission
    const form = document.getElementById("petListingForm")
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault()
        this.submitListing()
      })
    }

    // Pet type change - show/hide breed suggestions
    const petTypeSelect = document.getElementById("petType")
    if (petTypeSelect) {
      petTypeSelect.addEventListener("change", (e) => {
        this.updateBreedSuggestions(e.target.value)
      })
    }
  }

  selectListingType(selectedCard) {
    // Remove previous selection
    document.querySelectorAll(".type-card").forEach((card) => {
      card.classList.remove("selected")
    })

    // Add selection to clicked card
    selectedCard.classList.add("selected")
    this.selectedType = selectedCard.dataset.type

    // Show the form
    const form = document.getElementById("petListingForm")
    const pricingSection = document.getElementById("pricingSection")

    if (form) {
      form.style.display = "block"
      form.scrollIntoView({ behavior: "smooth", block: "start" })
    }

    // Show/hide pricing section based on type
    if (pricingSection) {
      if (this.selectedType === "sell") {
        pricingSection.style.display = "block"
        document.getElementById("petPrice").required = true
      } else {
        pricingSection.style.display = "none"
        document.getElementById("petPrice").required = false
      }
    }

    console.log("[v0] Selected listing type:", this.selectedType)
  }

  handlePhotoUpload(files) {
    const maxPhotos = 5
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"]
    const maxSize = 5 * 1024 * 1024 // 5MB

    files.forEach((file) => {
      if (this.uploadedPhotos.length >= maxPhotos) {
        alert(`Maximum ${maxPhotos} photos allowed`)
        return
      }

      if (!allowedTypes.includes(file.type)) {
        alert(`${file.name} is not a supported image format`)
        return
      }

      if (file.size > maxSize) {
        alert(`${file.name} is too large. Maximum size is 5MB`)
        return
      }

      const reader = new FileReader()
      reader.onload = (e) => {
        const photoData = {
          file: file,
          url: e.target.result,
          name: file.name,
        }

        this.uploadedPhotos.push(photoData)
        this.updatePhotoPreview()
      }
      reader.readAsDataURL(file)
    })
  }

  updatePhotoPreview() {
    const preview = document.getElementById("photoPreview")
    if (!preview) return

    preview.innerHTML = ""

    this.uploadedPhotos.forEach((photo, index) => {
      const photoItem = document.createElement("div")
      photoItem.className = "photo-item"
      photoItem.innerHTML = `
                <img src="${photo.url}" alt="${photo.name}">
                <button type="button" class="photo-remove" onclick="sellRehomeManager.removePhoto(${index})">
                    <i class="fas fa-times"></i>
                </button>
                ${index === 0 ? '<div class="main-photo-badge">Main Photo</div>' : ""}
            `
      preview.appendChild(photoItem)
    })
  }

  removePhoto(index) {
    this.uploadedPhotos.splice(index, 1)
    this.updatePhotoPreview()
  }

  updateBreedSuggestions(petType) {
    const breedInput = document.getElementById("petBreed")
    if (!breedInput) return

    const breedSuggestions = {
      Dog: [
        "Golden Retriever",
        "Labrador Retriever",
        "German Shepherd",
        "Bulldog",
        "Poodle",
        "Beagle",
        "Rottweiler",
        "Yorkshire Terrier",
      ],
      Cat: [
        "Persian",
        "Maine Coon",
        "Siamese",
        "Ragdoll",
        "British Shorthair",
        "Abyssinian",
        "Russian Blue",
        "Scottish Fold",
      ],
      Bird: ["Parakeet", "Cockatiel", "Canary", "Lovebird", "Conure", "African Grey", "Macaw", "Finch"],
      Rabbit: [
        "Holland Lop",
        "Netherland Dwarf",
        "Mini Rex",
        "Lionhead",
        "Flemish Giant",
        "Angora",
        "Dutch",
        "Himalayan",
      ],
    }

    if (breedSuggestions[petType]) {
      breedInput.placeholder = `e.g., ${breedSuggestions[petType].slice(0, 3).join(", ")}`
    } else {
      breedInput.placeholder = "Enter breed"
    }
  }

  prefillUserInfo() {
    if (this.currentUser.firstName && this.currentUser.lastName) {
      const nameField = document.getElementById("contactName")
      if (nameField) {
        nameField.value = `${this.currentUser.firstName} ${this.currentUser.lastName}`
      }
    }

    if (this.currentUser.email) {
      const emailField = document.getElementById("contactEmail")
      if (emailField) {
        emailField.value = this.currentUser.email
      }
    }
  }

  validateForm() {
    const requiredFields = [
      "petName",
      "petType",
      "petBreed",
      "petAge",
      "petGender",
      "petSize",
      "petDescription",
      "vaccinated",
      "spayedNeutered",
      "contactName",
      "contactEmail",
      "location",
    ]

    // Add price validation for sell listings
    if (this.selectedType === "sell") {
      requiredFields.push("petPrice")
    }

    const missingFields = []

    requiredFields.forEach((fieldId) => {
      const field = document.getElementById(fieldId)
      if (field && !field.value.trim()) {
        missingFields.push(field.previousElementSibling.textContent.replace(" *", ""))
      }
    })

    // Check checkboxes
    const agreeTerms = document.getElementById("agreeTerms")
    const agreeContact = document.getElementById("agreeContact")

    if (!agreeTerms.checked) {
      missingFields.push("Terms of Service agreement")
    }

    if (!agreeContact.checked) {
      missingFields.push("Contact agreement")
    }

    // Check photos
    if (this.uploadedPhotos.length === 0) {
      missingFields.push("At least one photo")
    }

    return missingFields
  }

  async submitListing() {
    console.log("[v0] Starting form submission...")

    const missingFields = this.validateForm()
    if (missingFields.length > 0) {
      alert(`Please fill in the following required fields:\n• ${missingFields.join("\n• ")}`)
      return
    }

    const submitBtn = document.querySelector(".submit-btn")
    const originalText = submitBtn.innerHTML

    // Show loading state
    submitBtn.disabled = true
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...'

    try {
      // Collect form data
      const formData = this.collectFormData()

      // Save to localStorage (simulating backend)
      await this.saveListing(formData)

      // Show success message
      this.showSuccessMessage()
    } catch (error) {
      console.error("[v0] Error submitting listing:", error)
      alert("There was an error submitting your listing. Please try again.")
    } finally {
      // Reset button
      submitBtn.disabled = false
      submitBtn.innerHTML = originalText
    }
  }

  collectFormData() {
    const formData = {
      id: Date.now(), // Simple ID generation
      userId: this.currentUser.id,
      type: this.selectedType,
      name: document.getElementById("petName").value,
      petType: document.getElementById("petType").value,
      breed: document.getElementById("petBreed").value,
      age: document.getElementById("petAge").value,
      gender: document.getElementById("petGender").value,
      size: document.getElementById("petSize").value,
      description: document.getElementById("petDescription").value,
      vaccinated: document.getElementById("vaccinated").value,
      spayedNeutered: document.getElementById("spayedNeutered").value,
      healthNotes: document.getElementById("healthNotes").value,
      contactName: document.getElementById("contactName").value,
      contactEmail: document.getElementById("contactEmail").value,
      contactPhone: document.getElementById("contactPhone").value,
      location: document.getElementById("location").value,
      additionalInfo: document.getElementById("additionalInfo").value,
      photos: this.uploadedPhotos.map((photo) => photo.url), // In real app, would upload to server
      forAdoption: this.selectedType === "rehome",
      featured: false,
      likes: 0,
      status: "pending", // pending, approved, rejected
      createdAt: new Date().toISOString(),
    }

    // Add pricing data for sell listings
    if (this.selectedType === "sell") {
      formData.price = Number.parseFloat(document.getElementById("petPrice").value)
      formData.negotiable = document.getElementById("negotiable").value === "Yes"
    }

    return formData
  }

  async saveListing(listingData) {
    // Get existing pets from localStorage
    const pets = JSON.parse(localStorage.getItem("pets") || "[]")

    const newPet = {
      id: listingData.id,
      name: listingData.name,
      type: listingData.petType,
      breed: listingData.breed,
      age: listingData.age,
      gender: listingData.gender,
      size: listingData.size,
      description: listingData.description,
      image: listingData.photos[0] || "/pet-placeholder.jpg",
      forAdoption: listingData.type === "rehome",
      price: listingData.price || null,
      location: listingData.location,
      contact: listingData.contactEmail,
      featured: true, // Automatically make new listings featured
      likes: 0,
      vaccinated: listingData.vaccinated,
      spayedNeutered: listingData.spayedNeutered,
      healthNotes: listingData.healthNotes,
      contactName: listingData.contactName,
      contactPhone: listingData.contactPhone,
      additionalInfo: listingData.additionalInfo,
      userId: listingData.userId,
      status: "approved", // Auto-approve user submissions for immediate display
      createdAt: listingData.createdAt,
    }

    // Add the new pet to the pets array
    pets.push(newPet)

    // Save back to localStorage
    localStorage.setItem("pets", JSON.stringify(pets))

    // Also save to pending listings for admin review (keeping original functionality)
    const pendingListings = JSON.parse(localStorage.getItem("pendingListings") || "[]")
    pendingListings.push(listingData)
    localStorage.setItem("pendingListings", JSON.stringify(pendingListings))

    console.log("[v0] Pet added to featured list:", newPet)

    if (window.petConnect) {
      window.petConnect.pets.push(newPet)
      window.petConnect.loadFeaturedPets()
      window.petConnect.updateCategoryCounts()
    }
  }

  showSuccessMessage() {
    // Create success modal
    const modal = document.createElement("div")
    modal.className = "success-modal"
    modal.innerHTML = `
            <div class="success-modal-content">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>Listing Submitted Successfully!</h2>
                <p>Thank you for listing your pet with PetConnect. Your listing is now under review and will be published within 24 hours.</p>
                <div class="success-actions">
                    <button class="btn-primary" onclick="window.location.href='index.html'">
                        Return to Home
                    </button>
                    <button class="btn-secondary" onclick="window.location.href='browse.html'">
                        Browse Other Pets
                    </button>
                </div>
            </div>
        `

    document.body.appendChild(modal)

    // Auto redirect after 5 seconds
    setTimeout(() => {
      window.location.href = "index.html"
    }, 5000)
  }
}

// Initialize when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.sellRehomeManager = new SellRehomeManager()
})

// Add success modal styles
const successModalStyles = `
<style>
.success-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.success-modal-content {
    background: white;
    padding: 40px;
    border-radius: 12px;
    text-align: center;
    max-width: 500px;
    margin: 20px;
}

.success-icon {
    font-size: 4rem;
    color: var(--success);
    margin-bottom: 20px;
}

.success-modal-content h2 {
    color: var(--dark);
    margin-bottom: 15px;
}

.success-modal-content p {
    color: var(--text);
    margin-bottom: 30px;
    line-height: 1.6;
}

.success-actions {
    display: flex;
    gap: 15px;
    justify-content: center;
    flex-wrap: wrap;
}

.success-actions button {
    padding: 12px 24px;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: 600;
    transition: all 0.3s ease;
}

.main-photo-badge {
    position: absolute;
    bottom: 5px;
    left: 5px;
    background: var(--primary);
    color: white;
    padding: 2px 6px;
    border-radius: 4px;
    font-size: 0.7rem;
    font-weight: 600;
}

@media (max-width: 480px) {
    .success-actions {
        flex-direction: column;
    }
    
    .success-actions button {
        width: 100%;
    }
}
</style>
`

document.head.insertAdjacentHTML("beforeend", successModalStyles)
