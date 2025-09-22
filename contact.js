// Contact form handling
document.addEventListener("DOMContentLoaded", () => {
  const contactForm = document.getElementById("contactForm")

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault()

      // Get form data
      const formData = new FormData(contactForm)
      const contactData = {
        firstName: formData.get("firstName"),
        lastName: formData.get("lastName"),
        email: formData.get("email"),
        phone: formData.get("phone"),
        subject: formData.get("subject"),
        message: formData.get("message"),
        timestamp: new Date().toISOString(),
      }

      // Save to localStorage (in a real app, this would be sent to a server)
      const contacts = JSON.parse(localStorage.getItem("contactMessages") || "[]")
      contacts.push(contactData)
      localStorage.setItem("contactMessages", JSON.stringify(contacts))

      // Show success message
      showToast("Thank you for your message! We'll get back to you soon.", "success")

      // Reset form
      contactForm.reset()
    })
  }
})

// Toast notification function
function showToast(message, type = "info") {
  // Create toast element
  const toast = document.createElement("div")
  toast.className = `toast toast-${type}`
  toast.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === "success" ? "#4CAF50" : "#2196F3"};
        color: white;
        padding: 1rem 2rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0,0,0,0.2);
        z-index: 10000;
        transform: translateX(400px);
        transition: transform 0.3s ease;
    `
  toast.textContent = message

  // Add to page
  document.body.appendChild(toast)

  // Animate in
  setTimeout(() => {
    toast.style.transform = "translateX(0)"
  }, 100)

  // Remove after 5 seconds
  setTimeout(() => {
    toast.style.transform = "translateX(400px)"
    setTimeout(() => {
      document.body.removeChild(toast)
    }, 300)
  }, 5000)
}
