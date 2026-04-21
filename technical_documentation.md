# CRM Technical Documentation

This document provides a detailed overview of the CRM application's frontend and backend architecture, API endpoints, connection settings, and core workflows.

---

## 🏗️ Architecture Overview

The CRM is built using a modern decoupled architecture:

*   **Backend**: Powered by **Django REST Framework (DRF)**.
    *   **Apps**: Modular design with separate apps for `leads`, `opportunities`, `students`, `analytics`, and `accounts`.
    *   **Database**: Managed through Django ORM.
    *   **Auth**: Stateless authentication using **JWT (JSON Web Tokens)**.
*   **Frontend**: Built with **React** and **Vite**.
    *   **Styling**: Vanilla CSS and Tailwind CSS.
    *   **Icons**: Lucide-react for a premium UI feel.
    *   **State Management**: React Context API (`AuthContext`) for user authentication and session persistence.

---

## 🔌 Connection & Integration Details

### Local Development Environment
| Service | URL | Role |
| :--- | :--- | :--- |
| **Frontend** | `http://localhost:3000` | User Interface |
| **Backend** | `http://127.0.0.1:8000` | API Server |

### Communication Bridge
The frontend communicates with the backend via **Axios**.
*   **Vite Proxy**: Configured in `vite.config.js` to map `/api` requests from port `3000` to `8000`.
*   **JWT Interceptors**: Located in `AuthContext.jsx`, these automatically:
    1.  Inject `Authorization: Bearer <token>` into outgoing requests.
    2.  Check for `401 Unauthorized` errors to log out users if tokens expire.

---

## 📡 API Reference Map

The backend exposes the following primary endpoints under the `/api/` prefix:

### 1. Authentication (`/api/auth/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/token/` | `POST` | Exchange username/password for Access & Refresh tokens. |
| `/token/refresh/` | `POST` | Obtain a new Access token using a Refresh token. |

### 2. Lead Management (`/api/leads/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/leads/` | `GET` | List all leads (filters applied based on user role). |
| `/leads/` | `POST` | Create a new lead record. |
| `/leads/{id}/` | `GET` | Retrieve detailed information for a specific lead. |
| `/leads/{id}/` | `PATCH` | Update specific fields of a lead. |
| `/leads/{id}/` | `DELETE` | Remove a lead from the system (Admin only). |
| **`/leads/{id}/convert/`** | **`POST`** | **Transition a Lead to the Opportunity module.** |

### 3. Opportunity Pipeline (`/api/opportunities/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/opportunities/` | `GET` | List all opportunities in the sales pipeline. |
| `/opportunities/{id}/` | `PATCH` | Update opportunity status or negotiation details. |
| **`/opportunities/{id}/convert/`** | **`POST`** | **Transition an Opportunity to a Learner/Student.** |

### 4. Students & Learners (`/api/students/`)
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/students/` | `GET` | List all enrolled learners/students. |
| `/students/{id}/` | `GET` | Detailed student profile and enrollment info. |

### 5. Analytics & Metrics
| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/analytics/dashboard/` | `GET` | Fetch counts for Warm Leads, Cold Leads, and Timeline charts. |

---

## 🔄 Core Workflow: The Lead Lifecycle

The system is designed to shepherd a contact through a defined sales funnel.

### Data Flow Diagram
```mermaid
graph TD
    A[New Lead Entry] -->|Sales Nurturing| B(Lead Status: Warm)
    B -->|Convert Action| C{Opportunity Module}
    C -->|Negotiation| D[Opportunity Stage: Won]
    D -->|Convert Action| E[Learner/Student Enrollment]
    
    style A fill:#f9f,stroke:#333,stroke-width:2px
    style E fill:#00ff00,stroke:#333,stroke-width:4px
```

### Process Breakdown
1.  **Lead Creation**: Marketing or Sales enters a lead. It begins in the `leads` table.
2.  **Lead Conversion**: Once a lead shows high intent, the sales person clicks **"Convert"**. 
    *   *Backend Action*: A new `Opportunity` record is created; the original lead record may be archived or updated.
3.  **Opportunity Management**: The record is handled in the `opportunities` module where specific stages (Counsel, Decision Pending) are tracked.
4.  **Final Conversion**: When the opportunity is "Won", it is **converted to a Student**.
    *   *Backend Action*: Data is moved/linked to the `students` module for official enrollment tracking.
5.  **Analytics**: The **Dashboard** aggregates data from all three stages to provide a real-time overview of the business health.

---

> [!TIP]
> **Security Tip**: Always ensure the `Authorization` header is valid. If the backend returns a `401`, the frontend will automatically redirect the user to the login page to protect session integrity.
