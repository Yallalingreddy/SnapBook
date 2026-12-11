CREATE DATABASE IF NOT EXISTS snapbook
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE snapbook;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(30),
    profile_pic_url VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS services (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(500),
    price DOUBLE NOT NULL,
    icon VARCHAR(20),
    duration_hours INT DEFAULT 2,
    active BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    service VARCHAR(120) NOT NULL,
    date DATE NOT NULL,
    time TIME NOT NULL,
    tickets INT NOT NULL DEFAULT 1,
    amount DOUBLE NOT NULL,
    payment_method VARCHAR(60) NOT NULL,
    user_name VARCHAR(120),
    user_email VARCHAR(160),
    status VARCHAR(30) NOT NULL DEFAULT 'Pending',
    user_id BIGINT NOT NULL,
    CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_booking_date_time_status (date, time, status)
);

INSERT IGNORE INTO services (name, description, price, icon, duration_hours, active) VALUES
('Wedding Photography', 'Capture every precious moment of your special day with cinematic storytelling.', 25000, '💑', 8, TRUE),
('Portrait Sessions', 'Professional studio & outdoor headshots and personal portraits.', 5000, '👤', 2, TRUE),
('Event Photography', 'Corporate events, private parties, and milestone celebrations.', 8000, '🎉', 4, TRUE),
('Commercial Shoots', 'High-resolution product photography and brand marketing visuals.', 12000, '🏢', 4, TRUE),
('Maternity & Newborn', 'Warm, tender portraits of expecting mothers and newborns.', 7000, '👶', 2, TRUE),
('Fashion Photography', 'Editorial and lookbook shoots for models, designers, and labels.', 15000, '🎭', 4, TRUE);