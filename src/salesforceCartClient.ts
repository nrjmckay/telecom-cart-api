export interface CartItem {
  id: string;
  quantity: number;
}

export interface Cart {
  cartId: string;
  items: CartItem[];
  createdAt: number;
  lastAccessedAt: number;
}

export class SalesforceCartClient {
  private carts: Map<string, Cart> = new Map();
  private readonly EXPIRY_MS = 5 * 60 * 1000; // 5 minutes

  createCart(cartId: string): void {
    const now = Date.now();
    const cart: Cart = {
      cartId,
      items: [],
      createdAt: now,
      lastAccessedAt: now,
    };
    this.carts.set(cartId, cart);
  }

  addItem(cartId: string, item: CartItem): void {
    const cart = this.getCartOrThrow(cartId);

    const existingItem = cart.items.find((i) => i.id === item.id);

    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cart.items.push({ ...item });
    }

    cart.lastAccessedAt = Date.now();
  }

  removeItem(cartId: string, itemId: string): void {
    const cart = this.getCartOrThrow(cartId);

    cart.items = cart.items.filter((item) => item.id !== itemId);
    cart.lastAccessedAt = Date.now();
  }

  getCart(cartId: string): Cart {
    const cart = this.getCartOrThrow(cartId);
    cart.lastAccessedAt = Date.now();
    return { ...cart, items: [...cart.items] };
  }

  private getCartOrThrow(cartId: string): Cart {
    const cart = this.carts.get(cartId);

    if (!cart) {
      throw new Error(`Cart not found: ${cartId}`);
    }

    const now = Date.now();
    const timeSinceLastAccess = now - cart.lastAccessedAt;

    if (timeSinceLastAccess >= this.EXPIRY_MS) {
      this.carts.delete(cartId);
      throw new Error(`Cart expired: ${cartId}`);
    }

    return cart;
  }

  // Utility method for testing/cleanup
  clearAllCarts(): void {
    this.carts.clear();
  }
}
