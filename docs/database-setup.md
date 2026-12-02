# MySQL Database Setup and Troubleshooting on AWS EC2

This document covers how MySQL was configured, accessed, and troubleshot during deployment of the Three-Tier Task Manager application using Docker Compose on AWS EC2.

## 1. Connect to the AWS EC2 Instance

From your WSL Ubuntu terminal:

```bash
ssh -i ~/ansible-app-servers.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

After successful login, navigate to the application deployment directory:

```bash
cd /opt/taskmanager
```

Check the running containers:

```bash
sudo docker compose ps
```

## 2. Access the MySQL Container

From the EC2 terminal, execute:

```bash
sudo docker compose exec db mysql -u root -p
```

Explanation:

- `sudo`: Runs Docker with administrative privileges.
- `docker compose`: Interacts with the Docker Compose application.
- `exec`: Executes a command inside an existing container.
- `db`: Refers to the MySQL service name in docker-compose.yml.
- `mysql`: Starts the MySQL command-line client.
- `-u root`: Connects using the MySQL root user.
- `-p`: Prompts for the MySQL root password.

When prompted, enter the value of `MYSQL_ROOT_PASSWORD` configured in the EC2 `.env` file.

The password will not be displayed while typing.

After successful login, you will see the MySQL prompt:

```text
mysql>
```

You are now inside the MySQL command-line interface.

## 3. Verify the Database

Show all databases:

```sql
SHOW DATABASES;
```

Select the application database:

```sql
USE taskmanager;
```

Expected response:

```text
Database changed
```

Show available tables:

```sql
SHOW TABLES;
```

Inspect the tasks table:

```sql
DESCRIBE tasks;
```

View existing task records:

```sql
SELECT * FROM tasks;
```

## 4. Database Initialization Script

The project uses the MySQL Docker image's initialization directory.

File location:

```text
application/database/init.sql
```

SQL commands in the initialization script:

```sql
CREATE DATABASE IF NOT EXISTS taskmanager;

USE taskmanager;

CREATE TABLE IF NOT EXISTS tasks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

This script creates the application database and its tasks table during the first initialization of an empty MySQL data directory.

**Important:** MySQL initialization scripts are not automatically executed again when an existing persistent database volume is reused.

## 5. Troubleshooting MySQL Authentication

### Problem: PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED

During backend connectivity testing, MySQL 8 authentication initially failed with:

```text
PUBLIC_KEY_RETRIEVAL_NOT_ALLOWED
```

The Node.js MySQL connection configuration was updated with:

```javascript
allowPublicKeyRetrieval: true
```

This was used for the project's private Docker bridge network. For production, prefer TLS or a trusted server public key.

### Problem: Access Denied for appuser

The next connection test returned:

```text
ER_ACCESS_DENIED_ERROR
Access denied for user 'appuser'
```

This indicated that the application database password did not match the password configured for the MySQL user.

### Generate a new application password

On the EC2 terminal:

```bash
openssl rand -hex 24
```

This generates a random hexadecimal password.

Keep the generated value private.

### Update the EC2 environment file

From `/opt/taskmanager`:

```bash
sudo nano .env
```

Update the application password:

```env
MYSQL_PASSWORD=YOUR_NEW_APP_PASSWORD
```

Keep the existing root password, database name, and username unchanged unless you have a specific reason to change them.

Save the file.

### Update the MySQL application user

From the EC2 terminal, connect to MySQL as root:

```bash
sudo docker compose exec db mysql -u root -p
```

Enter the root password when prompted.

Inside the MySQL prompt, execute:

```sql
ALTER USER 'appuser'@'%'
IDENTIFIED BY 'YOUR_NEW_APP_PASSWORD';

GRANT ALL PRIVILEGES ON taskmanager.*
TO 'appuser'@'%';

FLUSH PRIVILEGES;
```

Replace `YOUR_NEW_APP_PASSWORD` with the same generated password used in the EC2 `.env` file.

These were the SQL statements used during the project's database access troubleshooting.

Exit MySQL:

```sql
EXIT;
```

## 6. Recreate the Backend Container

After correcting the database credentials, return to the EC2 terminal and execute:

```bash
sudo docker compose up -d --force-recreate backend
```

This recreates the backend container so that it receives the updated environment variables.

## 7. Verify Container Health

Check container status:

```bash
sudo docker compose ps
```

The expected state is:

- Frontend: Running
- Backend: Running and healthy
- Database: Running and healthy

Check backend logs:

```bash
sudo docker compose logs backend
```

Check database logs:

```bash
sudo docker compose logs db
```

## 8. Test Backend-to-Database Connectivity

Run this command from the EC2 terminal:

```bash
sudo docker exec taskmanager-backend node -e 'const mysql=require("mysql2/promise"); mysql.createConnection({host:process.env.DB_HOST,user:process.env.DB_USER,password:process.env.DB_PASSWORD,database:process.env.DB_NAME,allowPublicKeyRetrieval:true}).then(async c=>{console.log("SUCCESS: MySQL connected");await c.end()}).catch(e=>console.log("ERROR:",e.code,e.message))'
```

Expected successful result:

```text
SUCCESS: MySQL connected
```

## 9. Test the Application API

Check the frontend:

```bash
curl -I http://localhost
```

Check the tasks API:

```bash
curl http://localhost/api/tasks
```

Create a new task:

```bash
curl -X POST http://localhost/api/tasks \
-H "Content-Type: application/json" \
-d '{"title":"Ansible deployment test"}'
```

Retrieve the tasks again:

```bash
curl http://localhost/api/tasks
```

The newly created task should appear in the response.

## 10. Important MySQL Commands Reference

| Command | Purpose |
|---|---|
| `SHOW DATABASES;` | Lists databases |
| `USE taskmanager;` | Selects the application database |
| `SHOW TABLES;` | Lists database tables |
| `DESCRIBE tasks;` | Displays table structure |
| `SELECT * FROM tasks;` | Retrieves task records |
| `FLUSH PRIVILEGES;` | Reloads privilege information |
| `EXIT;` | Exits the MySQL client |

## Key Learnings

- Accessing a MySQL container using Docker Compose.
- Connecting to MySQL using the root account.
- Understanding databases, tables, and SQL queries.
- Managing application database users and permissions.
- Troubleshooting MySQL 8 authentication.
- Managing environment variables securely.
- Testing backend-to-database connectivity.
- Understanding Docker volumes and database persistence.

**Security:** Never commit actual `.env` files, database passwords, root credentials, or private SSH keys to GitHub.
