-- USERS TABLE
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,       -- unique user ID
    username VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,      -- must be unique
    password_hash VARCHAR(255) NOT NULL,     -- store hashed password, NOT plain text
    role ENUM('user','admin') DEFAULT 'user', -- admin vs normal user
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LISTINGS TABLE
CREATE TABLE listings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,                    -- who created it
    title VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- ADMIN TABLE (OPTIONAL)
-- (if you prefer separate table for admins, instead of 'role' column above)
CREATE TABLE admins (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

INSERT INTO users (username, email, password_hash, role)
VALUES ('JohnDoe', 'john@example.com', 'hashedpassword123', 'user');

SELECT * FROM users WHERE email = 'john@example.com';

INSERT INTO listings (user_id, title, description)
VALUES (1, 'My Portfolio Website', 'A modern responsive website template.');

DELETE FROM listings 
WHERE id = 5 AND user_id = 1;
