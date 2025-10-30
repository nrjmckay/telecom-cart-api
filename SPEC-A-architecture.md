# SPEC-A-architecture.md

## Overview
This project implements a thin Experience API for a telecom cart using Node 20+ and TypeScript.  

The API is backed by an in-memory SalesforceCartClient, a test double that simulates Salesforce cart operations, including cart creation, item management, and automatic expiry.

## Components

### 1. SalesforceCartClient
- Manages cart state entirely in memory.
- Methods:
  - `createCart(cartId: string): void`
  - `addItem(cartId: string, item: CartItem): void`
  - `removeItem(cartId: string, itemId: string): void`
  - `getCart(cartId: string): Cart`
- Handles expiry:
  - `EXPIRY_MS = 5 * 60 * 1000` (5 minutes)
  - Any cart not accessed in 5 minutes is automatically expired.
- Throws errors for non-existent or expired carts.

### 2. API Server
- Built using Fastify.
- Exposes the following endpoints:
  1. `POST /cart/create` → creates a cart
  2. `POST /cart/add` → adds an item
  3. `POST /cart/remove` → removes an item
  4. `GET /cart` → retrieves items in a cart

### 3. State
- All state is stored in memory (`Map<string, Cart>`).
- No database or real Salesforce integration.

## Design Principles
- Pure functions where possible.
- Small and cohesive functions.
- Strict TypeScript types.
- Error handling for missing carts or expired carts.
