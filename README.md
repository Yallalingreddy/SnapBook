📸 SnapBook — Photography Appointment Booking SystemSnapBook is a full-stack web application designed for photography studios to manage service catalogs, live appointment slot bookings, customer accounts, and revenue analytics. Built with Java, Spring Boot, Hibernate/JPA, MySQL, and a responsive HTML5/CSS3/JavaScript frontend.✨ Key Features👤 User PortalDynamic Service Catalog: Browse photography packages (Wedding, Portrait, Event, Commercial, Maternity, Fashion) loaded directly from MySQL.Live Appointment Slot Picker: Select a date to check real-time slot availability (09:00 – 18:00) and prevent double bookings automatically.User Authentication & Profile: Sign up, log in, update profile details (persisted to MySQL), and view booking history with live status badges (Pending, Accepted, Cancelled).Responsive Design: Clean, modern studio aesthetic optimized for desktop, tablet, and mobile.🛠️ Admin DashboardReal-Time KPIs: View total bookings, pending/accepted counts, confirmed revenue, average booking value, and registered user count.Interactive Analytics: Visualize Bookings by Service and Confirmed Revenue by Service using Chart.js doughnut charts.Booking Management: Search and filter bookings by status; Accept, Cancel (automatically freeing the slot), or Delete appointments.User & Service Management: View all registered users and add or remove photography services from the catalog.🧰 Tech StackLayerTechnologiesFrontendHTML5, CSS3, Vanilla JavaScript, Chart.jsBackendJava 17+, Spring Boot 3.5.7, Spring Data JPA, Hibernate, RESTful APIsDatabaseMySQL 8+Build ToolApache Maven (mvnw)📁 Project StructureSnapBook/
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
🚀 Getting StartedPrerequisitesJava 17+ (JDK installed)MySQL 8.0+ (MySQL Server / Workbench)VS Code (with Live Server extension) or Python 31. Database SetupStart your local MySQL server.(Optional) Run database/snapbook_schema.sql in MySQL Workbench.(Spring Boot is also configured with createDatabaseIfNotExist=true and ddl-auto=update, so it will automatically create the snapbook database, tables, and default 6 services on first run.)Update your MySQL credentials in backend/src/main/resources/application.properties:spring.datasource.username=root
spring.datasource.password=YOUR_MYSQL_PASSWORD
2. Run the Spring Boot BackendOpen a terminal inside the backend folder and run:Windows (PowerShell / CMD):cd backend
.\mvnw.cmd spring-boot:run
macOS / Linux:cd backend
./mvnw spring-boot:run
The backend will start on http://localhost:8080.Verify it is running at http://localhost:8080/api/health.3. Run the FrontendOption A (VS Code Live Server): Right-click MAIN/main.html → Open with Live Server.Option B (Python):cd MAIN
python -m http.server 5501
Then open http://localhost:5501/main.html in your browser.Default Admin CredentialsUsername: adminPassword: admin123🔗 Core API EndpointsMethodEndpointDescriptionGET/api/healthBackend health checkPOST/api/users/signupRegister a new userPOST/api/users/loginAuthenticate userGET / PUT/api/users, /api/users/{id}List users / update user profileGET / POST / DELETE/api/servicesManage photography servicesPOST/api/bookingsCreate a booking (with duplicate-slot protection)GET/api/bookings/booked-slots?date=YYYY-MM-DDFetch unavailable time slots for a dateGET/api/bookings/user/{userId}Get bookings for a specific userGET/api/bookings/statsGet dashboard KPIs & chart aggregatesPOST/api/bookings/{id}/acceptMark booking as AcceptedPOST/api/bookings/{id}/cancelCancel booking & free up the slotDELETE/api/bookings/{id}Permanently delete a booking👨‍💻 AuthorYallalingreddyGitHub: @Yallalingreddy