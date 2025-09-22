class CheckoutManager {
  constructor() {
    this.cart = JSON.parse(localStorage.getItem("cart") || "[]")
    this.currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    this.currentStep = 1
    this.orderData = {}
    this.init()
  }

  init() {
    // Check if user is logged in
    if (!this.currentUser.id) {
      alert("Please login to proceed with checkout")
      window.location.href = "login.html"
      return
    }

    // Check if cart is empty
    if (this.cart.length === 0) {
      alert("Your cart is empty")
      window.location.href = "browse.html"
      return
    }

    this.loadOrderSummary()
    this.setupEventListeners()
    this.prefillUserInfo()
  }

  loadOrderSummary() {
    const orderItemsContainer = document.getElementById("orderItems")
    const subtotalElement = document.getElementById("subtotal")
    const totalAmountElement = document.getElementById("totalAmount")
    const paymentTotalElement = document.getElementById("paymentTotal")

    if (!orderItemsContainer) return

    // Calculate totals
    const subtotal = this.cart.reduce((sum, item) => sum + item.price, 0)
    const processingFee = 5
    const total = subtotal + processingFee

    // Display order items
    orderItemsContainer.innerHTML = this.cart
      .map(
        (item) => `
            <div class="order-item">
                <img src="${item.image}" alt="${item.name}" class="item-image">
                <div class="item-details">
                    <div class="item-name">${item.name}</div>
                    <div class="item-breed">${item.breed} - ${item.age}</div>
                </div>
                <div class="item-price">$${item.price}</div>
            </div>
        `,
      )
      .join("")

    // Update totals
    if (subtotalElement) subtotalElement.textContent = `$${subtotal}`
    if (totalAmountElement) totalAmountElement.textContent = `$${total}`
    if (paymentTotalElement) paymentTotalElement.textContent = `$${total}`

    this.orderData.subtotal = subtotal
    this.orderData.processingFee = processingFee
    this.orderData.total = total
    this.orderData.items = this.cart
  }

  prefillUserInfo() {
    // Pre-fill user information if available
    const fullNameInput = document.getElementById("fullName")
    const emailInput = document.getElementById("email")

    if (fullNameInput && this.currentUser.firstName) {
      fullNameInput.value = `${this.currentUser.firstName} ${this.currentUser.lastName || ""}`.trim()
    }

    if (emailInput && this.currentUser.email) {
      emailInput.value = this.currentUser.email
    }
  }

  setupEventListeners() {
    // Proceed to payment button
    const proceedBtn = document.getElementById("proceedToPayment")
    if (proceedBtn) {
      proceedBtn.addEventListener("click", () => {
        this.proceedToPayment()
      })
    }

    // Initiate payment button
    const paymentBtn = document.getElementById("initiatePayment")
    if (paymentBtn) {
      paymentBtn.addEventListener("click", () => {
        this.initiatePayment()
      })
    }

    // Download receipt button
    const downloadBtn = document.getElementById("downloadReceipt")
    if (downloadBtn) {
      downloadBtn.addEventListener("click", () => {
        this.downloadReceipt()
      })
    }
  }

  proceedToPayment() {
    // Validate contact form
    const form = document.getElementById("contactForm")
    if (!form.checkValidity()) {
      form.reportValidity()
      return
    }

    // Collect contact information
    this.orderData.contact = {
      fullName: document.getElementById("fullName").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      address: document.getElementById("address").value,
      notes: document.getElementById("notes").value,
    }

    // Move to payment step
    this.showStep(2)
  }

  async initiatePayment() {
    const mpesaPhone = document.getElementById("mpesaPhone").value

    if (!mpesaPhone) {
      alert("Please enter your M-Pesa phone number")
      return
    }

    // Validate phone number format
    const phoneRegex = /^254[0-9]{9}$/
    if (!phoneRegex.test(mpesaPhone)) {
      alert("Please enter a valid M-Pesa phone number (254XXXXXXXXX)")
      return
    }

    const paymentBtn = document.getElementById("initiatePayment")
    paymentBtn.classList.add("loading")
    paymentBtn.textContent = "Processing Payment..."

    try {
      // Simulate M-Pesa payment process
      await this.simulateMpesaPayment(mpesaPhone)

      // Process successful payment
      this.processSuccessfulPayment(mpesaPhone)
    } catch (error) {
      console.error("Payment failed:", error)
      alert("Payment failed. Please try again.")
      paymentBtn.classList.remove("loading")
      paymentBtn.innerHTML = '<i class="fas fa-lock"></i> Pay with M-Pesa'
    }
  }

  async simulateMpesaPayment(phoneNumber) {
    // Simulate M-Pesa payment process with realistic delays
    return new Promise((resolve, reject) => {
      // Simulate network delay
      setTimeout(() => {
        // Simulate 95% success rate
        if (Math.random() > 0.05) {
          resolve({
            transactionId: this.generateTransactionId(),
            phoneNumber: phoneNumber,
            amount: this.orderData.total,
            timestamp: new Date().toISOString(),
          })
        } else {
          reject(new Error("Payment declined"))
        }
      }, 3000) // 3 second delay to simulate processing
    })
  }

  processSuccessfulPayment(phoneNumber) {
    // Generate order and transaction IDs
    const orderId = this.generateOrderId()
    const transactionId = this.generateTransactionId()

    // Create order record
    const order = {
      id: orderId,
      userId: this.currentUser.id,
      items: this.orderData.items,
      contact: this.orderData.contact,
      payment: {
        method: "mpesa",
        phoneNumber: phoneNumber,
        transactionId: transactionId,
        amount: this.orderData.total,
        timestamp: new Date().toISOString(),
      },
      status: "completed",
      createdAt: new Date().toISOString(),
    }

    // Save order to localStorage
    const orders = JSON.parse(localStorage.getItem("orders") || "[]")
    orders.push(order)
    localStorage.setItem("orders", JSON.stringify(orders))

    // Create notifications for pet owners
    this.notifyPetOwners(order)

    // Clear cart
    localStorage.removeItem("cart")

    // Update confirmation section
    document.getElementById("orderId").textContent = orderId
    document.getElementById("transactionId").textContent = transactionId
    document.getElementById("amountPaid").textContent = `$${this.orderData.total}`

    // Show confirmation step
    this.showStep(3)

    // Send confirmation email (simulated)
    this.sendConfirmationEmail(order)
  }

  notifyPetOwners(order) {
    // Create notifications for each pet owner
    order.items.forEach((item) => {
      // Find the pet to get owner contact
      const pets = JSON.parse(localStorage.getItem("pets") || "[]")
      const pet = pets.find((p) => p.id === item.id)

      if (pet && pet.contact) {
        const notification = {
          id: Date.now() + Math.random(),
          type: "purchase_request",
          petId: item.id,
          petName: item.name,
          buyerInfo: order.contact,
          orderInfo: {
            orderId: order.id,
            amount: item.price,
            timestamp: order.createdAt,
          },
          ownerEmail: pet.contact,
          status: "unread",
          createdAt: new Date().toISOString(),
        }

        // Save notification for owner
        const ownerNotifications = JSON.parse(localStorage.getItem(`owner_notifications_${pet.contact}`) || "[]")
        ownerNotifications.unshift(notification)
        localStorage.setItem(`owner_notifications_${pet.contact}`, JSON.stringify(ownerNotifications))
      }
    })
  }

  sendConfirmationEmail(order) {
    // Simulate sending confirmation email
    console.log("Sending confirmation email to:", order.contact.email)
    console.log("Order details:", order)

    // In a real application, this would trigger an actual email service
    // For now, we'll just log it and show a success message
  }

  showStep(stepNumber) {
    // Update step indicators
    const steps = document.querySelectorAll(".step")
    steps.forEach((step, index) => {
      step.classList.toggle("active", index + 1 <= stepNumber)
    })

    // Show/hide sections
    const sections = document.querySelectorAll(".checkout-section")
    sections.forEach((section) => section.classList.add("hidden"))

    if (stepNumber === 1) {
      document.getElementById("orderReview").classList.remove("hidden")
    } else if (stepNumber === 2) {
      document.getElementById("paymentSection").classList.remove("hidden")
    } else if (stepNumber === 3) {
      document.getElementById("confirmationSection").classList.remove("hidden")
    }

    this.currentStep = stepNumber
  }

  generateOrderId() {
    const timestamp = Date.now()
    const random = Math.floor(Math.random() * 1000)
    return `ORD-${timestamp}-${random}`
  }

  generateTransactionId() {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let result = "TXN-"
    for (let i = 0; i < 10; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  }

  downloadReceipt() {
    // Generate and download receipt
    const receiptContent = this.generateReceiptContent()
    const blob = new Blob([receiptContent], { type: "text/plain" })
    const url = window.URL.createObjectURL(blob)

    const a = document.createElement("a")
    a.href = url
    a.download = `PetConnect_Receipt_${document.getElementById("orderId").textContent}.txt`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    window.URL.revokeObjectURL(url)
  }

  generateReceiptContent() {
    const orderId = document.getElementById("orderId").textContent
    const transactionId = document.getElementById("transactionId").textContent
    const amountPaid = document.getElementById("amountPaid").textContent

    return `
PETCONNECT RECEIPT
==================

Order ID: ${orderId}
Transaction ID: ${transactionId}
Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}

CUSTOMER INFORMATION:
Name: ${this.orderData.contact.fullName}
Email: ${this.orderData.contact.email}
Phone: ${this.orderData.contact.phone}

ITEMS PURCHASED:
${this.orderData.items.map((item) => `- ${item.name} (${item.breed}) - $${item.price}`).join("\n")}

PAYMENT SUMMARY:
Subtotal: $${this.orderData.subtotal}
Processing Fee: $${this.orderData.processingFee}
Total Paid: ${amountPaid}
Payment Method: M-Pesa

Thank you for choosing PetConnect!
For support, contact us at support@petconnect.com
        `.trim()
  }
}

// Initialize checkout when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.checkoutManager = new CheckoutManager()
})
