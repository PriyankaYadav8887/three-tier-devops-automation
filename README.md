# Three-Tier DevOps Automation Project

A containerized Three-Tier Task Manager application deployed on AWS EC2 using Docker, Docker Compose, and Ansible automation.

This project demonstrates how to deploy and manage a multi-container application using Infrastructure Automation, Containerization, Reverse Proxy Configuration, and Persistent Database Storage.

## Project Overview

The application allows users to create and view tasks through a web interface.

It consists of three independent application tiers:

- **Frontend:** HTML, CSS, JavaScript, and Nginx
- **Backend:** Node.js and Express REST API
- **Database:** MySQL 8.0

Docker Compose manages the application containers, while Ansible automates Docker installation, application file deployment, image building, and container startup on AWS EC2.

## Technology Stack

| Category | Technologies |
|---|---|
| Cloud Platform | AWS EC2 |
| Operating System | Ubuntu Linux |
| Configuration Management | Ansible |
| Containerization | Docker |
| Container Orchestration | Docker Compose |
| Frontend | HTML, CSS, JavaScript |
| Web Server / Reverse Proxy | Nginx |
| Backend | Node.js, Express.js |
| Database | MySQL 8.0 |
| Version Control | Git |
| Code Hosting | GitHub |

## Architecture

The application follows a three-tier architecture deployed on a single AWS EC2 instance.

```mermaid
flowchart TB
    User["User / Web Browser"]

    subgraph AWS["AWS Cloud"]
        subgraph EC2["EC2 Ubuntu Instance"]
            subgraph Docker["Docker Compose Environment"]
                Frontend["Frontend Container<br/>Nginx<br/>Port 80"]
                Backend["Backend Container<br/>Node.js + Express<br/>Port 3000"]
                Database["Database Container<br/>MySQL 8.0<br/>Port 3306"]
                Volume[("Persistent MySQL Volume")]
                Network["Docker Bridge Network"]
                
                Frontend -->|"REST API requests"| Backend
                Backend -->|"SQL queries"| Database
                Database --- Volume
                Frontend --- Network
                Backend --- Network
                Database --- Network
            end
        end
    end

    User -->|"HTTP :80"| Frontend
```

### Application Request Flow

1. A user accesses the application using the EC2 public IP address.
2. Nginx serves the frontend application on port 80.
3. When a user creates or views tasks, the frontend sends HTTP requests to `/api/tasks`.
4. Nginx reverse-proxies API requests to the Node.js backend.
5. The backend processes requests and communicates with MySQL.
6. MySQL stores task records in persistent storage.
7. The backend returns the response to the frontend.

### Network Design

| Component | Port | Exposure |
|---|---:|---|
| Nginx Frontend | 80 | Public |
| Node.js Backend | 3000 | Internal Docker network |
| MySQL Database | 3306 | Internal Docker network |
| SSH | 22 | Restricted to administrator's IP |

Only the frontend port is published on the EC2 host. Backend and database ports are not publicly exposed.

## DevOps Deployment Architecture

Ansible is used from a local Ubuntu WSL environment to automate application deployment on AWS EC2.

```mermaid
flowchart TD
    A["Developer updates application code"]
    B["Local WSL Ubuntu"]
    C["Ansible Playbook"]
    D["SSH Connection to AWS EC2"]
    E["Docker Role"]
    F["Install and Configure Docker"]
    G["Application Role"]
    H["Transfer Application Files"]
    I["Validate Docker Compose"]
    J["Build Docker Images"]
    K["Start Containers"]
    L["Container Health Checks"]
    M["Access Application through EC2 Public IP"]

    A --> B --> C --> D --> E --> F --> G
    G --> H --> I --> J --> K --> L --> M
```

### Ansible Automation

The deployment uses two Ansible roles:

**1. Docker Role**

- Configures the official Docker repository.
- Installs Docker Engine and Docker Compose plugin.
- Starts and enables the Docker service.
- Verifies Docker and Docker Compose installation.

**2. Application Role**

- Creates the application deployment directory on EC2.
- Copies frontend, backend, and database files.
- Transfers Docker Compose configuration and environment variables.
- Validates Docker Compose configuration.
- Builds images and starts application containers.

## Project Directory Structure

```text
three-tier-devops-project/
│
├── ansible/
│   ├── inventory/
│   │   └── inventory.ini
│   │
│   ├── playbooks/
│   │   ├── docker-setup.yml
│   │   └── deploy-application.yml
│   │
│   └── roles/
│       ├── docker/
│       │   ├── defaults/
│       │   ├── tasks/
│       │   └── handlers/
│       │
│       └── application/
│           ├── defaults/
│           ├── tasks/
│           └── handlers/
│
├── application/
│   ├── frontend/
│   │   ├── Dockerfile
│   │   ├── index.html
│   │   └── nginx.conf
│   │
│   ├── backend/
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── server.js
│   │
│   ├── database/
│   │   └── init.sql
│   │
│   ├── docker-compose.yml
│   └── .env.example
│
├── ansible.cfg
├── .gitignore
└── README.md
```

## Key Features

- Three-tier application architecture.
- Containerized frontend, backend, and database.
- Docker Compose-based multi-container deployment.
- Ansible role-based automation.
- Nginx reverse proxy for backend API requests.
- Docker bridge network for internal communication.
- MySQL persistent named volume.
- Container health checks.
- Environment-based database configuration.
- Automated image building and application deployment.

## Deployment Guide

### Prerequisites

- AWS account.
- Ubuntu EC2 instance.
- Ubuntu WSL or another Ansible control machine.
- Ansible installed on the control machine.
- SSH access to the EC2 instance.
- AWS Security Group allowing SSH (22) from your IP and HTTP (80) from the intended users.

### Step 1: Clone the Repository

```bash
git clone https://github.com/YOUR-USERNAME/three-tier-devops-automation.git

cd three-tier-devops-automation
```

### Step 2: Configure Environment Variables

Create your local environment file:

```bash
cp application/.env.example application/.env
```

Edit the file:

```bash
nano application/.env
```

Configure secure values:

```env
MYSQL_ROOT_PASSWORD=your_secure_root_password
MYSQL_DATABASE=taskmanager
MYSQL_USER=appuser
MYSQL_PASSWORD=your_secure_app_password
```

Never commit the actual `.env` file to GitHub.

### Step 3: Configure Ansible Inventory

Edit:

```bash
nano ansible/inventory/inventory.ini
```

Example:

```ini
[app_servers]
app1 ansible_host=YOUR_EC2_PUBLIC_IP ansible_user=ubuntu ansible_ssh_private_key_file=/path/to/your-key.pem
```

Use your actual EC2 public IP and private key path.

### Step 4: Test Ansible Connectivity

From the repository root:

```bash
ansible -i ansible/inventory/inventory.ini app_servers -m ping
```

Expected result:

```text
app1 | SUCCESS => {
    "changed": false,
    "ping": "pong"
}
```

### Step 5: Deploy the Application

Run:

```bash
ansible-playbook -i ansible/inventory/inventory.ini ansible/playbooks/deploy-application.yml
```

Ansible will configure Docker, transfer application files, build images, and start the containers.

### Step 6: Verify Containers on EC2

Connect to the EC2 instance and run:

```bash
cd /opt/taskmanager
```

Check container status:

```bash
sudo docker compose ps
```

Check application logs:

```bash
sudo docker compose logs
```

### Step 7: Access the Application

Open the following URL in your browser:

```text
http://YOUR_EC2_PUBLIC_IP
```

## Application API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/tasks` | Retrieve all tasks |
| POST | `/api/tasks` | Create a new task |
| GET | `/api/health` | Not implemented; use `/health` on the backend directly |

The backend health endpoint is:

```text
http://backend:3000/health
```

It checks application health and database connectivity from inside the Docker network.

### Example API Request

Create a task:

```bash
curl -X POST http://YOUR_EC2_PUBLIC_IP/api/tasks \
-H "Content-Type: application/json" \
-d '{"title":"Learn Docker Compose"}'
```

Retrieve tasks:

```bash
curl http://YOUR_EC2_PUBLIC_IP/api/tasks
```

## Challenges Faced & Troubleshooting

During implementation, several real-world deployment issues were encountered and resolved.

| Challenge | Resolution |
|---|---|
| Docker Compose command unavailable | Installed Docker Compose V2 plugin |
| MySQL authentication failure | Investigated MySQL 8 authentication and configured the application connection |
| Database access denied | Corrected application database credentials and user permissions |
| Backend container unhealthy | Investigated application health checks and database connectivity |
| Frontend unable to reach backend | Configured Nginx reverse proxy and Docker networking |
| Environment variable mismatch | Synchronized local and EC2 environment configurations |
| Ansible SSH connection issues | Corrected SSH access and Security Group source IP |
| MySQL initialization confusion | Used SQL initialization scripts with the MySQL entrypoint |
| Persistent data requirement | Used a Docker named volume for MySQL storage |

### Key Learnings

- Designing and deploying a multi-tier containerized application.
- Understanding communication between Docker containers.
- Configuring Nginx as a reverse proxy.
- Automating infrastructure configuration using Ansible roles.
- Managing environment variables and application secrets.
- Debugging Docker container health and database connectivity.
- Understanding persistent storage using Docker volumes.
- Using Git and GitHub for version control.

## Future Enhancements

The following improvements can extend this project:

- Provision AWS infrastructure using Terraform.
- Implement CI/CD using GitHub Actions or Jenkins.
- Configure HTTPS and secure application access.
- Add monitoring using Prometheus and Grafana.
- Integrate centralized logging and CloudWatch.
- Move MySQL to Amazon RDS.
- Deploy the application using Amazon ECS or EKS.
- Improve secret management using AWS Secrets Manager.

## Author

**Priyanka Yadav**

System Administrator | AWS | DevOps | Docker | Ansible | Terraform

GitHub: https://github.com/YOUR-USERNAME

---

**Note:** This is a learning and portfolio project deployed on a single AWS EC2 instance. It demonstrates production-inspired DevOps practices but is not a highly available production architecture.
