# README.md


This project is an implementation of a thin Experience API for a telecom cart. It is built using **Node.js (v20+)**, **TypeScript**, and the web framework **Fastify**.

The API simulates **Salesforce cart behavior entirely in memory**, utilizing a lightweight in-memory SalesforceCartClient. This simulation includes **automatic expiry** and supports basic **CRUD-like operations**.

### **API Overview**

The API exposes simple cart operations through the following endpoints:

*   **POST /cart/create**: Creates a new cart.
    
*   **POST /cart/add**: Adds an item to a cart.
    
*   **POST /cart/remove**: Removes an item from a cart.
    
*   **GET /cart**: Retrieves a cart’s contents.
    

**Carts expire after 5 minutes of inactivity** (rolling window). Any access or modification of a cart will reset this 5-minute timer. The API is designed to return **structured JSON error responses** with meaningful HTTP status codes.

### **Project Setup and Structure**

To set up the project:
    
1.  **Install dependencies** with npm install.
   
2.  **Run the server** using npx ts-node src/server.ts; it will start on http://localhost:3000.
    
3.  **Run tests** with npm test, or check **test coverage** with npm test -- --coverage or npx jest --coverage

    

The project structure is organized with the core logic in the src/ directory:

*   src/server.ts: Contains the Fastify API server implementation.
    
*   src/salesforceCartClient.ts: Implements the in-memory Salesforce cart test double.
    
*   tests/cartClient.test.ts: Holds the comprehensive **Jest unit tests**.
    

### **Decisions and Tradeoffs**

*   **Fastify** was chosen for its **simplicity and speed**.
    
*   The **SalesforceCartClient is an in-memory simulation**; there is no persistence layer.
    
*   Cart expiry is implemented as a **rolling 5-minute window** that resets on every cart access.
    
*   The focus was on **clarity and correctness** over being production-ready.
    

### **Known Gaps and Coverage**

The project has known limitations:

*   No **persistent storage** (state resets on server restart).
    
*   No **authentication** or **concurrency control**.
    
*   **Minimal validation** and **logging**.
    

All unit tests pass, achieving **100% coverage** across statements, branches, functions, and lines.