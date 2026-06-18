# 🚀 EduNexus v1.1

### 🌐 Smart School Management Web Platform

---

## 📌 Table of Contents

1. [Overview](#-overview)
2. [Features](#-features)
3. [Tech Stack](#-tech-stack)
4. [Project Structure](#-project-structure)
5. [Installation & Setup](#-installation--setup)
6. [Usage](#-usage)
7. [Screenshots](#-screenshots)
8. [Future Improvements](#-future-improvements)
9. [Contributing](#-contributing)
10. [License](#-license)

---

## 📖 Overview

**EduNexus** is a **modern, web-based school management platform** designed to unify communication and operations between:

* 👨‍🎓 Students
* 👨‍👩‍👧 Parents
* 👩‍🏫 Teachers
* 🏫 Administrators
* 🚌 Transport Managers

> 💡 Built as a **Progressive Web App (PWA)** — no installation required.

---

## ✨ Features

### 👨‍🎓 Student & Parent Portal

* 📊 Real-time attendance tracking
* 📝 Homework management
* 📅 Academic calendar
* 💬 Chat with teachers
* 💳 Online fee payment
* 🚌 Live bus tracking

### 👩‍🏫 Teacher Panel

* ✅ Attendance marking
* 📤 Homework upload
* 📈 Student performance tracking
* 📢 Announcements

### 🏫 Admin Panel

* 🧑‍🎓 Student management
* 👩‍🏫 Teacher management
* 📊 Analytics dashboard
* 💰 Fee management
* 🚌 Transport tracking

### 🌐 Unique Highlights

* 🇮🇳 Tamil + English Language Support
* ⚡ Fully Web-Based (No Mobile App)
* 🤖 AI-based reminders (planned)
* 📡 Real-time updates using WebSockets

---

## 🛠 Tech Stack

| Category       | Technology Used         |
| -------------- | ----------------------- |
| Frontend       | Next.js (React)         |
| Styling        | Tailwind CSS            |
| Backend        | Node.js                 |
| Database       | SQLite (better-sqlite3) |
| Authentication | JWT                     |
| i18n           | next-intl (EN + Tamil)  |
| Charts         | Chart.js                |
| Deployment     | Vercel (recommended)    |

---

## 📂 Project Structure

```bash
edunexus/
│
├── src/
│   ├── app/            # Main application routes
│   ├── components/     # Reusable UI components
│   ├── i18n/           # Internationalization logic
│   ├── lib/            # Utility functions & services
│   ├── middleware.ts   # Middleware (auth, routing)
│   └── types/          # TypeScript types
│
├── messages/           # Language files
│   ├── en.json
│   └── ta.json
│
├── public/             # Static assets
├── package.json        # Dependencies
├── tsconfig.json       # TypeScript config
├── next.config.ts      # Next.js config
└── README.md           # Project documentation
```

---

## ⚙️ Installation & Setup

### 1️⃣ Clone the repository

```bash
git clone https://github.com/moulishk2205/EduNexus.git
cd EduNexus
```

### 2️⃣ Install dependencies

```bash
npm install
```

### 3️⃣ Run the development server

```bash
npm run dev
```

### 4️⃣ Open in browser

```bash
http://localhost:3000
```

---

## ▶️ Usage

* Login as different roles (student/teacher/admin)
* Explore dashboard features
* Test multilingual toggle (EN / Tamil)
* Try adding attendance, homework, etc.

---

## 📸 Screenshots

> Add screenshots here after deployment

Example:

```
/screenshots/dashboard.png
/screenshots/attendance.png
```

---

## 🚧 Future Improvements

* 🤖 AI-based attendance prediction
* 📊 Advanced analytics dashboard
* 🧠 Smart recommendation system
* 📱 Mobile app (optional)
* 🔐 Role-based advanced security

---

## 🤝 Contributing

Contributions are welcome!

1. Fork the repository
2. Create a new branch
3. Commit changes
4. Open a Pull Request

---

## 📜 License

This project is licensed under the **MIT License**

---

## 💡 Author

👤 **Moulish K**

* GitHub: https://github.com/moulishk2205

---

## ⭐ Support

If you like this project:

* ⭐ Star the repo
* 🍴 Fork it
* 📢 Share it

---

> 🚀 *EduNexus aims to become the Operating System of Schools*
