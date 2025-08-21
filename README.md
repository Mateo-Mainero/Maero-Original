# MAERO - Sistema de Gestión Frigorífico

MAERO is a modern and intuitive web application for managing clients, sales, and deliveries for a butcher shop or meat distributor. It's designed with a clean, functional "Soft UI" aesthetic and is structured to be mobile-first and fully responsive.

This repository contains the complete frontend application, built to be "backend-ready". It is fully functional using a simulated API layer, allowing for immediate testing and a clear contract for backend development.

![MAERO Admin Dashboard](https://i.imgur.com/uW6L5dZ.png)

## ✨ Features

The system is divided into two main roles with distinct functionalities:

### 👤 Administrador
- **Dashboard de Inicio:** A central hub displaying key metrics at a glance, such as pending approvals, total clients, and total folders.
- **Gestión de Clientes:** An intuitive, multi-level system to organize clients first by folders and then view individual client details.
- **Hoja de Cálculo Interactiva:** A detailed view of each client's sales history with automatically calculated running balances.
- **Registro de Ventas:** A dedicated form for registering new sales directly.
- **Gestión de Aprobaciones:** A panel to review, approve, or reject payments submitted by the delivery team (`Repartidores`). Approving a payment seamlessly transitions to the sales form to finalize the record.
- **Funcionalidad Completa:** Create new folders and clients, and edit or delete sale records with confirmation prompts.

### 🚚 Repartidor
- **Interfaz Simplificada:** A minimal, straightforward UI designed for ease of use on mobile devices.
- **Registro de Cobros:** A simple form to select a client and submit a collected payment amount for administrative approval.
- **Feedback Claro:** Instant confirmation upon successful submission.

## 🛠️ Tecnologías Utilizadas

- **React 18:** For building a modern, component-based user interface.
- **TypeScript:** For type safety and improved developer experience.
- **Tailwind CSS:** For a utility-first approach to styling, customized to create the "Soft UI" / Neumorphic theme.
- **ESM (via esm.sh):** To use modern JavaScript modules directly in the browser without a local build step.

---

## 🚀 Getting Started

Follow these instructions to get the project up and running on your local machine for development and testing.

### Prerequisites

- A modern web browser (Chrome, Firefox, Edge).
- **MongoDB** installed and running locally.
- **`mongosh`** (the MongoDB Shell) installed and available in your terminal's PATH.
- **Visual Studio Code** with the **Live Server** extension (recommended for the best development experience).

### 1. Backend & Database Setup (MongoDB)

This frontend is designed to work with a specific database structure and API. The provided `seed.js` script will prepare your local MongoDB instance with all the necessary data.

1.  **Start MongoDB:** Ensure your local MongoDB server is running.
2.  **Seed the Database:** Open your terminal in the project's root directory and run the following command:
    ```sh
    mongosh mongodb://localhost:27017/maeroDB < seed.js
    ```
    This command will connect to your local MongoDB, create a database named `maeroDB`, and populate it with users, folders, clients, sales, and approvals. You can verify the data using MongoDB Compass.

### 2. Frontend Setup

The project is configured to run directly in the browser without any build process.

1.  **Clone the repository** (if you haven't already).
2.  **Open the project folder** in Visual Studio Code.
3.  **Right-click** on the `index.html` file and select **"Open with Live Server"**.
4.  Your browser will open `http://12-7.0.0.1:5500` (or a similar address), and the MAERO application will be running.

### 3. Connecting to a Real Backend

The frontend is fully integrated with a simulated API located in `api.ts`. To connect to your real backend:

1.  Open the `api.ts` file.
2.  Replace the mock logic and `simulateLatency` calls inside each function with actual `fetch` requests to your backend endpoints.
3.  Ensure your backend server is running and configured to handle CORS requests from the frontend's origin.

## 📝 API Endpoint Contract

Your backend server must implement the following endpoints for the frontend to function correctly.

| Method | Endpoint                      | Descripción                                                                 | Body (Ejemplo) / Respuesta Esperada                                       |
|:-------|:------------------------------|:----------------------------------------------------------------------------|:--------------------------------------------------------------------------|
| `POST` | `/api/auth/login`             | Valida credenciales y devuelve datos del usuario.                           | `{ "username": "admin", "role": "Administrador" }` -> `User` object       |
| `GET`  | `/api/folders`                | Obtiene todas las carpetas de clientes.                                     | `[ { "_id": "...", "name": "..." } ]`                                      |
| `POST` | `/api/folders`                | Crea una nueva carpeta.                                                     | `{ "name": "Nueva Carpeta" }` -> `Folder` object con `_id`                |
| `GET`  | `/api/clients`                | Obtiene todos los clientes.                                                 | `[ { "_id": "...", "name": "...", "folderId": "..." } ]`                   |
| `POST` | `/api/clients`                | Crea un nuevo cliente.                                                      | `{ "name": "Nuevo Cliente", "folderId": "..." }` -> `Client` con `_id`     |
| `GET`  | `/api/sales`                  | Obtiene todos los registros de ventas.                                      | `[ { "_id": "...", "clientId": "...", ... } ]`                             |
| `POST` | `/api/sales`                  | Registra una nueva venta.                                                   | `{ "clientId": "...", "kg": 10, ... }` -> `Sale` object con `_id`          |
| `PUT`  | `/api/sales/:saleId`          | Actualiza un registro de venta existente.                                   | `{ "kg": 12, "payment": 5000 }` -> `Sale` object actualizado              |
| `DELETE`| `/api/sales/:saleId`          | Elimina un registro de venta.                                               | `(ninguno)` -> `{ "success": true }`                                       |
| `GET`  | `/api/approvals`              | Obtiene todos los cobros (pendientes, aprobados, etc.).                      | `[ { "_id": "...", "repartidorId": "...", ... } ]`                         |
| `POST` | `/api/approvals`              | (Repartidor) Crea un nuevo cobro para aprobación.                           | `{ "clientId": "...", "amount": 15000, ... }` -> `Approval` con `_id`    |
| `PUT`  | `/api/approvals/:approvalId`  | (Admin) Actualiza el estado de un cobro.                                    | `{ "status": "approved" }` -> `Approval` object actualizado             |
