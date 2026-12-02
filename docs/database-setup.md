# MySQL Database Setup and Configuration on AWS EC2

This document explains how MySQL was accessed, configured, and troubleshot during the deployment of the Three-Tier Task Manager application using Docker Compose on AWS EC2.

## 1. Access the AWS EC2 Instance

Connect to the EC2 instance from the Ubuntu WSL terminal:

```bash
ssh -i ~/ansible-app-servers.pem ubuntu@YOUR_EC2_PUBLIC_IP
```

Navigate to the application deployment directory:

```bash
cd /opt/taskmanager
```

Check the running containers:

```bash
sudo docker compose ps
```

## 2. Enter the MySQL Container

Execute the following command from the EC2 terminal:

```bash
sudo docker compose exec db mysql -u root -p
```

**Command explanation:**

- `sudo`: Executes the command with administrative privileges.
- `docker compose`: Interacts with Docker Compose.
- `exec`: Executes a command inside an existing container.
- `db`: Refers to the MySQL service defined in `docker-compose.yml`.
- `mysql`: Starts the MySQL command-line client.
- `-u root`: Connects using the MySQL root account.
- `-p`: Prompts for the MySQL root password.

Enter the `MYSQL_ROOT_PASSWORD` configured in the EC2 `.env` file.

After successful authentication, the MySQL prompt appears:

```text
mysql>
```

You are now inside the MySQL command-line interface.

## 3. Configure the Application Database User

During deployment troubleshooting, the Node.js backend encountered a MySQL authentication error:

```text
ER_ACCESS_DENIED_ERROR
Access denied for user 'appuser'
```

The application database user's password was updated, and the necessary database permissions were granted.

### Command 1: Update the Application User Password

```sql
ALTER USER 'appuser'@'%' IDENTIFIED BY 'YOUR_NEW_APP_PASSWORD';
```

**Explanation:**

- `ALTER USER`: Modifies an existing MySQL user.
- `appuser`: Application database username.
- `%`: Allows connections from any host, subject to network and authentication controls.
- `IDENTIFIED BY`: Sets the user's password.

### Command 2: Grant Database Permissions

```sql
GRANT ALL PRIVILEGES ON taskmanager.* TO 'appuser'@'%';
```

**Explanation:**

- `GRANT`: Assigns privileges to a MySQL user.
- `ALL PRIVILEGES`: Grants all applicable database privileges.
- `taskmanager.*`: Applies permissions to all tables within the `taskmanager` database.
- `TO 'appuser'@'%'`: Assigns permissions to the application user.

### Command 3: Reload Privileges

```sql
FLUSH PRIVILEGES;
```

This reloads MySQL privilege information.

### Command 4: Exit MySQL

```sql
EXIT;
```

This closes the MySQL command-line session and returns to the EC2 terminal.

**Result:** All three SQL statements executed successfully and returned `Query OK`.

## 4. Generate a New Application Password

During troubleshooting, a new application password was generated on EC2:

```bash
openssl rand -hex 24
```

This generates a random hexadecimal password.

Keep the generated password private.

## 5. Update Environment Variables

On the EC2 instance:

```bash
sudo nano /opt/taskmanager/.env
```

Update the application password:

```env
MYSQL_PASSWORD=YOUR_NEW_APP_PASSWORD
```

The password must match the one configured for the MySQL `appuser`.

The database configuration uses:

```env
MYSQL_DATABASE=taskmanager
MYSQL_USER=appuser
```

Save the file after updating it.

## 6. Recreate the Backend Container

After updating the database credentials, recreate the backend container so it receives the updated environment variables:

```bash
sudo docker compose up -d --force-recreate backend
```

## 7. Verify Container Health

Check all application containers:

```bash
sudo docker compose ps
```

Expected state:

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

## 8. Verify Database and Tables

Enter MySQL again:

```bash
sudo docker compose exec db mysql -u root -p
```

Inside the MySQL prompt, execute:

```sql
SHOW DATABASES;

USE taskmanager;

SHOW TABLES;

DESCRIBE tasks;

SELECT * FROM tasks;
```

These commands verify that the database and application table exist and that task records can be retrieved.

Exit:

```sql
EXIT;
```

## 9. Test the Application

From the EC2 terminal, check the frontend:

```bash
curl -I http://localhost
```

Retrieve tasks:

```bash
curl http://localhost/api/tasks
```

Create a new task:

```bash
curl -X POST http://localhost/api/tasks \
-H "Content-Type: application/json" \
-d '{"title":"Ansible deployment test"}'
```

Retrieve tasks again:

```bash
curl http://localhost/api/tasks
```

The newly created task should appear in the response.

## 10. Key Learnings

- Accessing MySQL running inside a Docker container.
- Connecting to MySQL using the root account.
- Managing application database users.
- Updating MySQL user passwords using `ALTER USER`.
- Granting database permissions using `GRANT`.
- Understanding MySQL privilege management.
- Troubleshooting database authentication errors.
- Managing environment variables in Docker Compose.
- Recreating containers after configuration changes.
- Verifying backend and database health.

## Security Best Practices

- Never commit actual `.env` files to GitHub.
- Never expose database passwords or root credentials.
- Use a dedicated database user instead of root for application connectivity.
- Restrict database access to the private Docker network.
- Use secure password storage and rotation practices.
- For production deployments, consider AWS Secrets Manager and TLS-protected database connections.

**Project Note:** The MySQL database runs as a Docker container on an AWS EC2 instance. Database storage is maintained using a Docker named volume.
