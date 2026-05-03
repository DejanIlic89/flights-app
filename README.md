# ✈️ FlightBooker

A full-stack flight booking app built with React, TypeScript, Express, and MongoDB.

---

## 🚀 Tech Stack

### **Frontend**
* **Framework:** React
* **Language:** TypeScript
* **Build Tool:** Vite
* **Routing:** React Router DOM

### **Backend**
* **Framework:** Express.js
* **Language:** TypeScript
* **Database:** MongoDB
* **Auth:** JSON Web Tokens (JWT) & bcrypt
* **Date Handling:** Luxon

### **Testing**
* Mocha, Chai & Supertest

---

## ✨ Features

* **User login:** Secure authentication system.
* **Flight Search:** Search by origin, destination, date, and sort options.
* **Instant Results:** Show initial flights on page load.
* **Bookings:** Create and view personal flight bookings.

---

## Backend Setup

Go to the backend folder:
```
cd backend
```

Install dependencies:
```
pnpm install
```

Create a ```.env``` file and set the required environment variables.

### **Run backend in development**
```
pnpm dev
```

### **Seed the database**
```
pnpm seed
```

### **Run backend e2e tests**
```
pnpm test:e2e
```

---

## **Frontend Setup**

Go to the frontend folder:
```
cd frontend
```

Install dependencies:

```
pnpm install
```

### **Run frontend in development**

```
pnpm dev
```

Create a ```.env``` file and set the required environment variables.

---

### **Test Accounts**

After seeding, the app uses test users from the seed script.

Example login:

* ```alice@perk.com```
* password from ```USER_PASSWORD``` in your ```.env```

---

### **Notes**

* backend runs on ```http://localhost:3000```
* frontend runs on Vite default local URL
* frontend calls the backend API for auth, flights, and bookings