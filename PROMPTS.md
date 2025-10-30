# PROMPTS.md

This document records the exact prompts given to the AI (Claude Code) and the subsequent notes detailing accepted code changes and edits.

---

## Prompt 1 – SalesforceCartClient Implementation

### Exact Prompt Given to Claude Code

> I am building a Node 20+ backend in TypeScript using Fastify.
> The goal is to implement a thin Experience API for a telecom cart.
>
> **Project structure:**
> - `src/`
>   - `server.ts` → main API server
>   - `salesforceCartClient.ts` → in-memory test double of Salesforce cart
> - `tests/` → unit tests
>
> The API endpoints will call `SalesforceCartClient` for all cart operations.
>
> **`SalesforceCartClient` handles:**
> - `createCart(cartId)`
> - `addItem(cartId, item)`
> - `removeItem(cartId, itemId)`
> - `getCart(cartId)`
> - cart expiry after 5 minutes
>
> No database or real Salesforce calls. All state is stored in memory.
>
> **API endpoints to support:**
> 1. `POST /cart/create`
> 2. `POST /cart/add`
> 3. `POST /cart/remove`
> 4. `GET /cart`
>
> **Additional instructions:**
> - Use strict TypeScript types.
> - Include basic error handling (cart not found, cart expired).
> - Keep code small, clear, and cohesive.
> - Return TypeScript code only, organized into files as described.
> - Do not write tests yet; I will add them later.

### Notes on Edits/Accepted Changes

1.  **`addItem` Logic Edit:** Changed `addItem` to use **`find` instead of `findIndex`** to fix a TypeScript error when updating an existing item object.

    ```ts
    const existingItem = cart.items.find((i) => i.id === item.id);

    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cart.items.push({ ...item });
    }
    ```

2.  **Cart Expiry Check Edit:** Changed the cart expiry check from strictly greater than (`>`) to **greater than or equal to (`>=`)** to **match industry standard for time limit enforcement**, ensuring the cart expires exactly at the 5-minute mark.

    ```ts
    if (timeSinceLastAccess >= this.EXPIRY_MS) {
      this.carts.delete(cartId);
      throw new Error(`Cart expired: ${cartId}`);
    }
    ```

---

## Prompt 2 – Jest Unit Tests

### Exact Prompt Given to Claude Code

> Using the `SalesforceCartClient` TypeScript class you just created, please write a full Jest unit test file `cartClient.test.ts` that covers the following scenarios:
>
> 1.  **Creating a cart**
>     - Cart is created successfully
>     - `cartId`, `items`, `createdAt`, `lastAccessedAt` are correctly set
> 2.  **Adding items**
>     - Add a new item to a cart
>     - Add the same item twice and verify quantity increments
>     - Add multiple items with different IDs
> 3.  **Removing items**
>     - Remove an existing item
>     - Remove a non-existent item (should not crash or throw an unexpected error)
> 4.  **Getting items**
>     - Retrieve items from a cart correctly
>     - Ensure returned cart object is a copy, not a reference to internal store
> 5.  **Multiple carts**
>     - Create multiple carts
>     - Add items with the same ID to different carts and ensure they are independent
> 6.  **Non-existent carts**
>     - Adding, removing, or getting items from a non-existent cart should throw a “not found” error
> 7.  **Cart expiry**
>     - Cart expires after 5 minutes (`EXPIRY_MS`)
>     - Adding, removing, or getting items after expiry throws “cart expired”
> 8.  **Invalid input**
>     - Add item with missing `id` or `quantity`
>     - Add item with quantity not a number
>     - Add item with negative or zero quantity
> 9.  **Edge timing cases**
>     - Rapid sequence of add/remove operations updates `lastAccessedAt` correctly
>     - Ensure cart expiry still works with very fast operations
> 10. **Re-creating a cart**
>     - Calling `createCart` twice with the same `cartId` behaves correctly (reset or throw error, depending on implementation)
> 11. **Large quantities**
>     - Add items with very large numbers and ensure no overflow or unexpected behavior
>
> Please generate **ready-to-paste TypeScript Jest tests** that cover all these scenarios.

### Notes on Edits/Accepted Changes

1.  **Null Checks Added:** Added **non-null assertion operators (`!`)** to array access to fix strict TypeScript errors in test assertions.

    ```ts
    expect(cart.items[0]!.id).toBe('item-1');
    expect(cart.items[0]!.quantity).toBe(5);
    // ... similar additions for other array accesses
    ```

2.  **Expiry Boundary Test Updated:** Updated the expiry boundary test logic to use **two carts** (`cartId1`, `cartId2`). This was necessary because accessing the first cart resets its access time, preventing it from expiring during the test interval.

    ```ts
    it("should expire exactly after 5 minutes of inactivity", () => {
      const cartId1 = "cart-031";
      const cartId2 = "cart-032";

      client.createCart(cartId1);
      client.createCart(cartId2);

      // Advance just before expiry
      jest.advanceTimersByTime(5 * 60 * 1000 - 1);

      // Cart 1 Should still work (not expired yet), but will be accessed, so access timer is reset.
      expect(() => {
        client.getCart(cartId1);
      }).not.toThrow();

      // Advance 1ms more — now cart 2 should be expired
      jest.advanceTimersByTime(1);

      expect(() => {
        client.getCart(cartId2);
      }).toThrow("Cart expired");
    });
    ```
