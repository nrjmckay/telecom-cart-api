import {
  SalesforceCartClient,
  CartItem,
  Cart,
} from "../src/salesforceCartClient";

describe("SalesforceCartClient", () => {
  let client: SalesforceCartClient;

  beforeEach(() => {
    client = new SalesforceCartClient();
  });

  afterEach(() => {
    client.clearAllCarts();
  });

  describe("Creating a cart", () => {
    it("should create a cart successfully", () => {
      const cartId = "cart-001";
      client.createCart(cartId);

      const cart = client.getCart(cartId);

      expect(cart).toBeDefined();
      expect(cart.cartId).toBe(cartId);
      expect(cart.items).toEqual([]);
      expect(cart.createdAt).toBeGreaterThan(0);
      expect(cart.lastAccessedAt).toBeGreaterThan(0);
    });

    it("should set cartId, items, createdAt, and lastAccessedAt correctly", () => {
      const cartId = "cart-002";
      const beforeCreate = Date.now();

      client.createCart(cartId);
      const cart = client.getCart(cartId);

      const afterCreate = Date.now();

      expect(cart.cartId).toBe(cartId);
      expect(Array.isArray(cart.items)).toBe(true);
      expect(cart.items.length).toBe(0);
      expect(cart.createdAt).toBeGreaterThanOrEqual(beforeCreate);
      expect(cart.createdAt).toBeLessThanOrEqual(afterCreate);
      expect(cart.lastAccessedAt).toBeGreaterThanOrEqual(beforeCreate);
      expect(cart.lastAccessedAt).toBeLessThanOrEqual(afterCreate);
    });

    it("should reset cart when creating with same cartId twice", () => {
      const cartId = "cart-003";

      client.createCart(cartId);
      client.addItem(cartId, { id: "item-1", quantity: 5 });

      const firstCreatedAt = client.getCart(cartId).createdAt;

      // Wait a bit to ensure timestamp changes
      jest.advanceTimersByTime(100);

      client.createCart(cartId);
      const cart = client.getCart(cartId);

      expect(cart.items).toEqual([]);
      expect(cart.createdAt).toBeGreaterThanOrEqual(firstCreatedAt);
    });
  });

  describe("Adding items", () => {
    it("should add a new item to a cart", () => {
      const cartId = "cart-004";
      client.createCart(cartId);

      const item: CartItem = { id: "item-1", quantity: 3 };
      client.addItem(cartId, item);

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]).toEqual(item);
    });

    it("should increment quantity when adding the same item twice", () => {
      const cartId = "cart-005";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: 3 });
      client.addItem(cartId, { id: "item-1", quantity: 2 });

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.id).toBe("item-1");
      expect(cart.items[0]!.quantity).toBe(5);
    });

    it("should add multiple items with different IDs", () => {
      const cartId = "cart-006";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: 2 });
      client.addItem(cartId, { id: "item-2", quantity: 5 });
      client.addItem(cartId, { id: "item-3", quantity: 1 });

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(3);
      expect(cart.items.find((i) => i.id === "item-1")?.quantity).toBe(2);
      expect(cart.items.find((i) => i.id === "item-2")?.quantity).toBe(5);
      expect(cart.items.find((i) => i.id === "item-3")?.quantity).toBe(1);
    });

    it("should update lastAccessedAt when adding items", () => {
      const cartId = "cart-007";
      client.createCart(cartId);

      const initialCart = client.getCart(cartId);
      const initialLastAccessed = initialCart.lastAccessedAt;

      jest.advanceTimersByTime(1000);

      client.addItem(cartId, { id: "item-1", quantity: 1 });
      const updatedCart = client.getCart(cartId);

      expect(updatedCart.lastAccessedAt).toBeGreaterThan(initialLastAccessed);
    });
  });

  describe("Removing items", () => {
    it("should remove an existing item", () => {
      const cartId = "cart-008";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: 3 });
      client.addItem(cartId, { id: "item-2", quantity: 5 });

      client.removeItem(cartId, "item-1");

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.id).toBe("item-2");
    });

    it("should not crash when removing a non-existent item", () => {
      const cartId = "cart-009";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: 3 });

      expect(() => {
        client.removeItem(cartId, "non-existent-item");
      }).not.toThrow();

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.id).toBe("item-1");
    });

    it("should update lastAccessedAt when removing items", () => {
      const cartId = "cart-010";
      client.createCart(cartId);
      client.addItem(cartId, { id: "item-1", quantity: 1 });

      const initialCart = client.getCart(cartId);
      const initialLastAccessed = initialCart.lastAccessedAt;

      jest.advanceTimersByTime(1000);

      client.removeItem(cartId, "item-1");
      const updatedCart = client.getCart(cartId);

      expect(updatedCart.lastAccessedAt).toBeGreaterThan(initialLastAccessed);
    });
  });

  describe("Getting items", () => {
    it("should retrieve items from a cart correctly", () => {
      const cartId = "cart-011";
      client.createCart(cartId);

      const items: CartItem[] = [
        { id: "item-1", quantity: 2 },
        { id: "item-2", quantity: 5 },
      ];

      items.forEach((item) => client.addItem(cartId, item));

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(2);
      expect(cart.items).toEqual(expect.arrayContaining(items));
    });

    it("should return a copy of the cart, not a reference", () => {
      const cartId = "cart-012";
      client.createCart(cartId);
      client.addItem(cartId, { id: "item-1", quantity: 3 });

      const cart1 = client.getCart(cartId);
      const cart2 = client.getCart(cartId);

      expect(cart1).not.toBe(cart2);
      expect(cart1.items).not.toBe(cart2.items);

      // Mutate the returned cart
      cart1.items.push({ id: "item-2", quantity: 10 });

      // Original cart should be unchanged
      const cart3 = client.getCart(cartId);
      expect(cart3.items).toHaveLength(1);
      expect(cart3.items[0]!.id).toBe("item-1");
    });

    it("should update lastAccessedAt when getting cart", () => {
      const cartId = "cart-013";
      client.createCart(cartId);

      const initialCart = client.getCart(cartId);
      const initialLastAccessed = initialCart.lastAccessedAt;

      jest.advanceTimersByTime(1000);

      const updatedCart = client.getCart(cartId);

      expect(updatedCart.lastAccessedAt).toBeGreaterThan(initialLastAccessed);
    });
  });

  describe("Multiple carts", () => {
    it("should create multiple independent carts", () => {
      const cartId1 = "cart-014";
      const cartId2 = "cart-015";

      client.createCart(cartId1);
      client.createCart(cartId2);

      client.addItem(cartId1, { id: "item-1", quantity: 3 });
      client.addItem(cartId2, { id: "item-2", quantity: 7 });

      const cart1 = client.getCart(cartId1);
      const cart2 = client.getCart(cartId2);

      expect(cart1.items).toHaveLength(1);
      expect(cart1.items[0]!.id).toBe("item-1");
      expect(cart2.items).toHaveLength(1);
      expect(cart2.items[0]!.id).toBe("item-2");
    });

    it("should keep items with same ID independent across different carts", () => {
      const cartId1 = "cart-016";
      const cartId2 = "cart-017";

      client.createCart(cartId1);
      client.createCart(cartId2);

      client.addItem(cartId1, { id: "item-1", quantity: 5 });
      client.addItem(cartId2, { id: "item-1", quantity: 10 });

      const cart1 = client.getCart(cartId1);
      const cart2 = client.getCart(cartId2);

      expect(cart1.items[0]!.quantity).toBe(5);
      expect(cart2.items[0]!.quantity).toBe(10);

      client.removeItem(cartId1, "item-1");

      const cart1After = client.getCart(cartId1);
      const cart2After = client.getCart(cartId2);

      expect(cart1After.items).toHaveLength(0);
      expect(cart2After.items).toHaveLength(1);
      expect(cart2After.items[0]!.quantity).toBe(10);
    });
  });

  describe("Non-existent carts", () => {
    it('should throw "not found" error when adding to non-existent cart', () => {
      expect(() => {
        client.addItem("non-existent-cart", { id: "item-1", quantity: 1 });
      }).toThrow("Cart not found: non-existent-cart");
    });

    it('should throw "not found" error when removing from non-existent cart', () => {
      expect(() => {
        client.removeItem("non-existent-cart", "item-1");
      }).toThrow("Cart not found: non-existent-cart");
    });

    it('should throw "not found" error when getting non-existent cart', () => {
      expect(() => {
        client.getCart("non-existent-cart");
      }).toThrow("Cart not found: non-existent-cart");
    });
  });

  describe("Cart expiry", () => {
    beforeEach(() => {
      jest.useFakeTimers();
      jest.setSystemTime(Date.now());
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it("should expire cart after 5 minutes of inactivity", () => {
      const cartId = "cart-018";
      client.createCart(cartId);
      client.addItem(cartId, { id: "item-1", quantity: 3 });

      // Advance time by 5 minutes + 1ms
      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      expect(() => {
        client.getCart(cartId);
      }).toThrow("Cart expired: cart-018");
    });

    it('should throw "cart expired" when adding to expired cart', () => {
      const cartId = "cart-019";
      client.createCart(cartId);

      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      expect(() => {
        client.addItem(cartId, { id: "item-1", quantity: 1 });
      }).toThrow("Cart expired: cart-019");
    });

    it('should throw "cart expired" when removing from expired cart', () => {
      const cartId = "cart-020";
      client.createCart(cartId);
      client.addItem(cartId, { id: "item-1", quantity: 1 });

      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      expect(() => {
        client.removeItem(cartId, "item-1");
      }).toThrow("Cart expired: cart-020");
    });

    it("should not expire if accessed within 5 minutes", () => {
      const cartId = "cart-021";
      client.createCart(cartId);

      // Access at 4 minutes
      jest.advanceTimersByTime(4 * 60 * 1000);
      client.addItem(cartId, { id: "item-1", quantity: 1 });

      // Access at 8 minutes from creation (but 4 minutes from last access)
      jest.advanceTimersByTime(4 * 60 * 1000);

      expect(() => {
        const cart = client.getCart(cartId);
        expect(cart.items).toHaveLength(1);
      }).not.toThrow();
    });

    it("should extend expiry on every access", () => {
      const cartId = "cart-022";
      client.createCart(cartId);

      // Access every 4 minutes for 20 minutes total
      for (let i = 0; i < 5; i++) {
        jest.advanceTimersByTime(4 * 60 * 1000);
        expect(() => {
          client.getCart(cartId);
        }).not.toThrow();
      }
    });
  });

  describe("Invalid input", () => {
    it("should handle item with missing id", () => {
      const cartId = "cart-023";
      client.createCart(cartId);

      // TypeScript would catch this at compile time, but testing runtime behavior
      const invalidItem = { quantity: 5 } as CartItem;

      client.addItem(cartId, invalidItem);
      const cart = client.getCart(cartId);

      // Item is added but with undefined id
      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.id).toBeUndefined();
    });

    it("should handle item with missing quantity", () => {
      const cartId = "cart-024";
      client.createCart(cartId);

      const invalidItem = { id: "item-1" } as CartItem;

      client.addItem(cartId, invalidItem);
      const cart = client.getCart(cartId);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.quantity).toBeUndefined();
    });

    it("should handle item with quantity not a number", () => {
      const cartId = "cart-025";
      client.createCart(cartId);

      const invalidItem = { id: "item-1", quantity: "five" as any };

      client.addItem(cartId, invalidItem);
      const cart = client.getCart(cartId);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.quantity).toBe("five");
    });

    it("should handle negative quantity", () => {
      const cartId = "cart-026";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: -5 });
      const cart = client.getCart(cartId);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.quantity).toBe(-5);
    });

    it("should handle zero quantity", () => {
      const cartId = "cart-027";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: 0 });
      const cart = client.getCart(cartId);

      expect(cart.items).toHaveLength(1);
      expect(cart.items[0]!.quantity).toBe(0);
    });

    it("should handle adding negative quantity to existing item", () => {
      const cartId = "cart-028";
      client.createCart(cartId);

      client.addItem(cartId, { id: "item-1", quantity: 10 });
      client.addItem(cartId, { id: "item-1", quantity: -3 });

      const cart = client.getCart(cartId);
      expect(cart.items[0]!.quantity).toBe(7);
    });
  });

  describe("Edge timing cases", () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(() => {
      jest.useRealTimers();
    });

    it("should update lastAccessedAt correctly with rapid operations", () => {
      const cartId = "cart-029";
      client.createCart(cartId);

      const initialCart = client.getCart(cartId);
      const initialTime = initialCart.lastAccessedAt;

      // Rapid operations
      jest.advanceTimersByTime(10);
      client.addItem(cartId, { id: "item-1", quantity: 1 });
      const afterAdd = client.getCart(cartId).lastAccessedAt;

      jest.advanceTimersByTime(10);
      client.addItem(cartId, { id: "item-2", quantity: 2 });
      const afterAdd2 = client.getCart(cartId).lastAccessedAt;

      jest.advanceTimersByTime(10);
      client.removeItem(cartId, "item-1");
      const afterRemove = client.getCart(cartId).lastAccessedAt;

      expect(afterAdd).toBeGreaterThanOrEqual(initialTime);
      expect(afterAdd2).toBeGreaterThanOrEqual(afterAdd);
      expect(afterRemove).toBeGreaterThanOrEqual(afterAdd2);
    });

    it("should ensure expiry works with very fast operations", () => {
      const cartId = "cart-030";
      client.createCart(cartId);

      // Perform 100 operations in quick succession
      for (let i = 0; i < 100; i++) {
        jest.advanceTimersByTime(1);
        client.addItem(cartId, { id: `item-${i}`, quantity: 1 });
      }

      // All operations took 100ms total, cart should not be expired
      expect(() => {
        client.getCart(cartId);
      }).not.toThrow();

      // Now advance past expiry
      jest.advanceTimersByTime(5 * 60 * 1000 + 1);

      expect(() => {
        client.getCart(cartId);
      }).toThrow("Cart expired");
    });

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

      // Advance 1ms more — now exactly at 5 minutes
      jest.advanceTimersByTime(1);

      // Now cart 2 should be expired
      expect(() => {
        client.getCart(cartId2);
      }).toThrow("Cart expired");

    });
  });

  describe("Large quantities", () => {
    it("should handle very large quantity values", () => {
      const cartId = "cart-032";
      client.createCart(cartId);

      const largeQuantity = Number.MAX_SAFE_INTEGER;
      client.addItem(cartId, { id: "item-1", quantity: largeQuantity });

      const cart = client.getCart(cartId);
      expect(cart.items[0]!.quantity).toBe(largeQuantity);
    });

    it("should handle adding large quantities multiple times", () => {
      const cartId = "cart-033";
      client.createCart(cartId);

      const largeQuantity = 1000000000; // 1 billion
      client.addItem(cartId, { id: "item-1", quantity: largeQuantity });
      client.addItem(cartId, { id: "item-1", quantity: largeQuantity });

      const cart = client.getCart(cartId);
      expect(cart.items[0]!.quantity).toBe(largeQuantity * 2);
    });

    it("should detect overflow with quantities larger than MAX_SAFE_INTEGER", () => {
      const cartId = "cart-034";
      client.createCart(cartId);

      client.addItem(cartId, {
        id: "item-1",
        quantity: Number.MAX_SAFE_INTEGER,
      });
      client.addItem(cartId, { id: "item-1", quantity: 1 });

      const cart = client.getCart(cartId);
      // This will overflow in JavaScript
      expect(cart.items[0]!.quantity).toBeGreaterThan(Number.MAX_SAFE_INTEGER);
    });

    it("should handle many items in a single cart", () => {
      const cartId = "cart-035";
      client.createCart(cartId);

      const itemCount = 10000;
      for (let i = 0; i < itemCount; i++) {
        client.addItem(cartId, { id: `item-${i}`, quantity: 1 });
      }

      const cart = client.getCart(cartId);
      expect(cart.items).toHaveLength(itemCount);
    });
  });
});
