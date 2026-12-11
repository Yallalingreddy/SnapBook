# 📸 SnapBook — Photography Appointment Booking System

**SnapBook** is a full-stack web application designed for photography studios to manage service catalogs, live appointment slot bookings, customer accounts, and revenue analytics. Built with **Java, Spring Boot, Hibernate/JPA, MySQL**, and a responsive **HTML5/CSS3/JavaScript** frontend.

---

## ✨ Key Features

### 👤 User Portal
- **Dynamic Service Catalog:** Browse photography packages (Wedding, Portrait, Event, Commercial, Maternity, Fashion) loaded directly from MySQL.
- **Live Appointment Slot Picker:** Select a date to check real-time slot availability (`09:00` – `18:00`) and prevent double bookings automatically.
- **User Authentication & Profile:** Sign up, log in, update profile details (persisted to MySQL), and view booking history with live status badges (`Pending`, `Accepted`, `Cancelled`).
- **Responsive Design:** Clean, modern studio aesthetic optimized for desktop, tablet, and mobile.

### 🛠️ Admin Dashboard
- **Real-Time KPIs:** View total bookings, pending/accepted counts, confirmed revenue, average booking value, and registered user count.
- **Interactive Analytics:** Visualize **Bookings by Service** and **Confirmed Revenue by Service** using **Chart.js** doughnut charts.
- **Booking Management:** Search and filter bookings by status; **Accept**, **Cancel** (automatically freeing the slot), or **Delete** appointments.
- **User & Service Management:** View all registered users and add or remove photography services from the catalog.

---

## 🧰 Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | HTML5, CSS3, Vanilla JavaScript, Chart.js |
| **Backend** | Java 17+, Spring Boot 3.5.7, Spring Data JPA, Hibernate, RESTful APIs |
| **Database** | MySQL 8+ |
| **Build Tool** | Apache Maven (`mvnw`) |

---

## 📁 Project Structure

```text
SnapBook/
├── database/
│   └── snapbook_schema.sql      # MySQL schema & seed data
├── backend/                     # Spring Boot REST API
│   ├── src/main/java/com/snapbook/backend/
│   │   ├── booking/             # Booking entity, repo, service, controller
│   │   ├── service/             # PhotographyService CRUD & data seeder
│   │   ├── user/                # User auth & profile management
│   │   └── HelloController.java # Health check endpoint
│   ├── src/main/resources/
│   │   └── application.properties
│   └── pom.xml
└── MAIN/                        # Frontend application
    ├── main.html                # Role selection landing page
    ├── USER/                    # Customer portal
    └── ADMIN/                   # Admin login & analytics dashboard
```

---

## 🚀 Getting Started

### Prerequisites
- **Java 17+** (JDK installed)
- **MySQL 8.0+** (MySQL Server / Workbench)
- **VS Code** (with Live Server extension) or **Python 3**

### 1. Database Setup
1. Start your local MySQL server.
2. *(Optional)* Run `database/snapbook_schema.sql` in MySQL Workbench.  
   *(Spring Boot is also configured with `createDatabaseIfNotExist=true` and `ddl-auto=update`, so it will automatically create the `snapbook` database, tables, and default 6 services on first run.)*
3. Update your MySQL credentials in `backend/src/main/resources/application.properties`:
   ```properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```

### 2. Run the Spring Boot Backend
Open a terminal inside the `backend` folder and run:

- **Windows (PowerShell / CMD):**
  ```bat
  cd backend
  .\mvnw.cmd spring-boot:run
  ```
- **macOS / Linux:**
  ```bash
  cd backend
  ./mvnw spring-boot:run
  ```
The backend will start on **`http://localhost:8080`**.  
Verify it is running at `http://localhost:8080/api/health`.

### 3. Run the Frontend
- **Option A (VS Code Live Server):** Right-click `MAIN/main.html` → **Open with Live Server**.
- **Option B (Python):**
  ```bash
  cd MAIN
  python -m http.server 5501
  ```
  Then open **`http://localhost:5501/main.html`** in your browser.

### Default Admin Credentials
- **Username:** `admin`
- **Password:** `admin123`

---

## 🔗 Core API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Backend health check |
| `POST` | `/api/users/signup` | Register a new user |
| `POST` | `/api/users/login` | Authenticate user |
| `GET` / `PUT` | `/api/users`, `/api/users/{id}` | List users / update user profile |
| `GET` / `POST` / `DELETE` | `/api/services` | Manage photography services |
| `POST` | `/api/bookings` | Create a booking (with duplicate-slot protection) |
| `GET` | `/api/bookings/booked-slots?date=YYYY-MM-DD` | Fetch unavailable time slots for a date |
| `GET` | `/api/bookings/user/{userId}` | Get bookings for a specific user |
| `GET` | `/api/bookings/stats` | Get dashboard KPIs & chart aggregates |
| `POST` | `/api/bookings/{id}/accept` | Mark booking as Accepted |
| `POST` | `/api/bookings/{id}/cancel` | Cancel booking & free up the slot |
| `DELETE` | `/api/bookings/{id}` | Permanently delete a booking |

---

## 👨‍💻 Author

**Yallalingreddy**  
GitHub: [@Yallalingreddy](https://github.com/Yallalingreddy)