// Authentication JavaScript
class AuthSystem {
  constructor() {
    this.users = []
    this.init()
  }

  async init() {
    await this.loadUsers()
    this.setupEventListeners()
    this.checkExistingLogin()
  }

  async loadUsers() {
    try {
      // Load users from JSON file
      const response = await fetch("data/users.json")
      const data = await response.json()
      this.users = data.users

      // Load from localStorage if available (for new registrations)
      const storedUsers = localStorage.getItem("users")
      if (storedUsers) {
        this.users = JSON.parse(storedUsers)
      }
    } catch (error) {
      console.error("Error loading users:", error)
    }
  }

  setupEventListeners() {
    // Login form
    document.getElementById("loginFormElement").addEventListener("submit", (e) => {
      e.preventDefault()
      this.handleLogin()
    })

    // Register form
    document.getElementById("registerFormElement").addEventListener("submit", (e) => {
      e.preventDefault()
      this.handleRegister()
    })
  }

  checkExistingLogin() {
    const currentUser = JSON.parse(localStorage.getItem("currentUser") || "{}")
    if (currentUser.id) {
      if (currentUser.role === "admin") {
        window.location.href = "admin.html"
      } else {
        window.location.href = "index.html"
      }
    }
  }

  handleLogin() {
    const emailOrUsername = document.getElementById("loginEmail").value.trim()
    const password = document.getElementById("loginPassword").value

    // Find user by email or username
    const user = this.users.find(
      (u) =>
        u.email.toLowerCase() === emailOrUsername.toLowerCase() ||
        u.username.toLowerCase() === emailOrUsername.toLowerCase(),
    )

    if (user && user.password === password) {
      // Successful login
      localStorage.setItem("currentUser", JSON.stringify(user))

      this.showMessage("Login successful! Redirecting...", "success")

      setTimeout(() => {
        if (user.role === "admin") {
          window.location.href = "admin.html"
        } else {
          window.location.href = "index.html"
        }
      }, 1500)
    } else {
      this.showMessage("Invalid email/username or password", "error")
    }
  }

  handleRegister() {
    const firstName = document.getElementById("firstName").value.trim()
    const lastName = document.getElementById("lastName").value.trim()
    const username = document.getElementById("registerUsername").value.trim()
    const email = document.getElementById("registerEmail").value.trim()
    const password = document.getElementById("registerPassword").value
    const confirmPassword = document.getElementById("confirmPassword").value

    // Validation
    if (password !== confirmPassword) {
      this.showMessage("Passwords do not match", "error")
      return
    }

    if (password.length < 6) {
      this.showMessage("Password must be at least 6 characters long", "error")
      return
    }

    // Check if user already exists
    const existingUser = this.users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() || u.username.toLowerCase() === username.toLowerCase(),
    )

    if (existingUser) {
      this.showMessage("User with this email or username already exists", "error")
      return
    }

    // Create new user
    const newUser = {
      id: Math.max(...this.users.map((u) => u.id), 0) + 1,
      username,
      email,
      password,
      role: "user",
      firstName,
      lastName,
      dateJoined: new Date().toISOString().split("T")[0],
    }

    this.users.push(newUser)
    localStorage.setItem("users", JSON.stringify(this.users))

    this.showMessage("Account created successfully! Please login.", "success")

    setTimeout(() => {
      showLoginForm()
    }, 2000)
  }

  showMessage(message, type) {
    // Remove existing messages
    const existingMessage = document.querySelector(".message")
    if (existingMessage) {
      existingMessage.remove()
    }

    // Create new message
    const messageDiv = document.createElement("div")
    messageDiv.className = `message ${type}`
    messageDiv.textContent = message

    // Insert message at the top of the active form
    const activeForm = document.querySelector(".auth-form.active")
    activeForm.insertBefore(messageDiv, activeForm.firstChild)

    // Auto-remove message after 5 seconds
    setTimeout(() => {
      if (messageDiv.parentNode) {
        messageDiv.remove()
      }
    }, 5000)
  }
}

// Form switching functions
function showLoginForm() {
  document.getElementById("loginForm").classList.add("active")
  document.getElementById("registerForm").classList.remove("active")
}

function showRegisterForm() {
  document.getElementById("registerForm").classList.add("active")
  document.getElementById("loginForm").classList.remove("active")
}

// Initialize authentication system
const authSystem = new AuthSystem()
