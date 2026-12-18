# Product Management System (Fullstack)

Fullstack product & inventory management web application built with **React**, **Tailwind CSS**, **Node.js**, **Express.js v5**, and **MySQL2 Connection Pool**.

## Tech Stack
- **Frontend:** React, Tailwind CSS, Axios
- **Backend:** Node.js, Express.js v5 (REST API)
- **Database:** MySQL (`mysql2` Connection Pool, database `toko_db`)

## Key Features
- RESTful CRUD API for product catalog & inventory (`api-produk/`)
- MySQL2 connection pooling for reliable database access
- Responsive product management dashboard (`frontend/`)

## Local Setup
1. Create a MySQL database named `toko_db` and configure credentials in `api-produk/db.js`.
2. Start the backend API:
   ```bash
   cd api-produk
   npm install
   npm start
   ```
3. Start the frontend app:
   ```bash
   cd frontend
   npm install
   npm start
   ```

---
Built by **Muhammad Iqbal** ([Portfolio](https://iqblq.github.io/iqblq-portfolio/) · [LinkedIn](https://www.linkedin.com/in/iqblq/))
