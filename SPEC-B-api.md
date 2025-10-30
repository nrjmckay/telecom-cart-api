# SPEC-B-api.md

## Overview

This document specifies the REST API contracts for the telecom cart Experience API.

---

## Endpoints

### 1. Cart Creation

* **Method:** `POST /cart/create`
* **Purpose:** Create a new cart.

| Request Body Field | Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `cartId` | string | **Required** | The unique identifier for the new cart. |

| Response Type | Status Code | Body |
| :--- | :--- | :--- |
| **Success** | `200 OK` | `{"success": true}` |
| **Error** | `400 Bad Request` | `{"error": "string"}` |
| **Error** | `500 Internal Server Error` | `{"error": "string"}` |

---

### 2. Add Item to Cart

* **Method:** `POST /cart/add`
* **Purpose:** Add item to cart.

| Request Body Field | Type | Nested Field | Requirement | Description |
| :--- | :--- | :--- | :--- | :--- |
| `cartId` | string | | | The ID of the cart to modify. |
| `item` | object | | | The item details. |
| | | `id` | **Required** | The unique ID of the product. |
| | | `quantity` | **Required** | The number of units to add. |

| Response Type | Status Code | Body |
| :--- | :--- | :--- |
| **Success** | `200 OK` | `{"success": true}` |
| **Error** | `400 Bad Request` | `{"error": "string"}` |
| **Error** | `404 Not Found` | `{"error": "string"}` |
| **Error** | `410 Gone` | `{"error": "string"}` |
| **Error** | `500 Internal Server Error` | `{"error": "string"}` |

---

### 3. Remove Item from Cart

* **Method:** `POST /cart/remove`
* **Purpose:** Remove item from cart.

| Request Body Field | Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `cartId` | string | | The ID of the cart to modify. |
| `itemId` | string | **Required** | The ID of the item to remove. |

| Response Type | Status Code | Body |
| :--- | :--- | :--- |
| **Success** | `200 OK` | `{"success": true}` |
| **Error** | `400 Bad Request` | `{"error": "string"}` |
| **Error** | `404 Not Found` | `{"error": "string"}` |
| **Error** | `410 Gone` | `{"error": "string"}` |
| **Error** | `500 Internal Server Error` | `{"error": "string"}` |

---

### 4. Get Cart Contents

* **Method:** `GET /cart`
* **Purpose:** Retrieve cart contents.

| Query Parameter | Type | Requirement | Description |
| :--- | :--- | :--- | :--- |
| `cartId` | string | **Required** | The ID of the cart to retrieve. |

| Response Type | Status Code | Body Example |
| :--- | :--- | :--- |
| **Success** | `200 OK` | `{"cartId": "string", "items": [{"id": "string", "quantity": "number"}], "createdAt": "number", "lastAccessedAt": "number"}` |
| **Error** | `400 Bad Request` | `{"error": "string"}` |
| **Error** | `404 Not Found` | `{"error": "string"}` |
| **Error** | `410 Gone` | `{"error": "string"}` |
| **Error** | `500 Internal Server Error` | `{"error": "string"}` |

---

## Data Types

### `CartItem` (Object)
| Field | Type | Description |
| :--- | :--- | :--- |
| `id` | string | The item's unique identifier. |
| `quantity` | number | The count of the item in the cart. |

### `Cart` (Object)
| Field | Type | Description |
| :--- | :--- | :--- |
| `cartId` | string | The cart's unique identifier. |
| `items` | array of `CartItem` | The list of items currently in the cart. |
| `createdAt` | number | Timestamp (e.g., milliseconds since epoch) of cart creation. |
| `lastAccessedAt` | number | Timestamp of the last operation on the cart. |

---

## Business Rules

* **Cart expiry:** 5 minutes of inactivity.
* **Item quantities:** Increment when the same item is added twice.
* **Storage:** In-memory storage only.
* **Access Timestamp:** `lastAccessedAt` updates on all operations.

---

## Error Handling

* Standard **HTTP status codes** are used.
* **Error Format:** All errors return a JSON object in the format: `{"error": "string"}`.

---

## Design Principles

* **RESTful** design
* **Type-safe** validation
* **Defensive** data copying