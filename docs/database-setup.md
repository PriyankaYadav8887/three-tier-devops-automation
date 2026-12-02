# MySQL Database Setup and Configuration

This document contains the SQL commands used to configure, verify, and troubleshoot the MySQL database in the Three-Tier Task Manager project deployed on AWS EC2.

## 1. Database Creation

Create the application database:

```sql
CREATE DATABASE IF NOT EXISTS taskmanager;

USE taskmanager;
```

## 2. Create Tasks Table

```sql
CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## 3. Configure Application Database User

The application uses a dedicated MySQL user instead of connecting as root.

```sql
ALTER USER 'appuser'@'%'
IDENTIFIED BY 'REPLACE_WITH_YOUR_APP_PASSWORD';

GRANT ALL PRIVILEGES ON taskmanager.*
TO 'appuser'@'%';

FLUSH PRIVILEGES;
```

**Security note:** Replace the placeholder with a secure password in your private environment. Never commit actual database credentials to GitHub.

## 4. Verify Database and Tables

Show available databases:

```sql
SHOW DATABASES;
```

Select the application database:

```sql
USE taskmanager;
```

Show tables:

```sql
SHOW TABLES;
```

Describe the tasks table:

```sql
DESCRIBE tasks;
```

## 5. Insert and Retrieve Records

Insert a sample task:

```sql
INSERT INTO tasks (title)
VALUES ('Practice Docker Compose');
```

Retrieve all tasks:

```sql
SELECT * FROM tasks;
```

Retrieve tasks in descending order:

```sql
SELECT id, title, created_at
FROM tasks
ORDER BY id DESC;
```

## 6. Troubleshooting Commands

Check the application database user:

```sql
SELECT user, host
FROM mysql.user
WHERE user = 'appuser';
```

Check database permissions:

```sql
SHOW GRANTS FOR 'appuser'@'%';
```

## 7. Important Project Learning

- Use a dedicated database user for application connectivity.
- Avoid using the MySQL root account from the application.
- Keep database credentials in environment variables.
- Use Docker named volumes to preserve database data.
- Use SQL initialization scripts to automate first-time database setup.
- Verify database connectivity when backend health checks fail.

**Note:** MySQL initialization scripts mounted under `/docker-entrypoint-initdb.d/` are executed when the MySQL data directory is first initialized. They do not automatically execute again on an existing persistent volume.
