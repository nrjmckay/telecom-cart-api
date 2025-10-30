import Fastify from 'fastify';
import { SalesforceCartClient } from './salesforceCartClient';

const fastify = Fastify({ logger: true });
const cartClient = new SalesforceCartClient();

interface CreateCartBody {
  cartId: string;
}

interface AddItemBody {
  cartId: string;
  item: {
    id: string;
    quantity: number;
  };
}

interface RemoveItemBody {
  cartId: string;
  itemId: string;
}

interface GetCartQuery {
  cartId: string;
}

fastify.post<{ Body: CreateCartBody }>('/cart/create', async (request, reply) => {
  const { cartId } = request.body;
  
  if (!cartId) {
    return reply.code(400).send({ error: 'cartId is required' });
  }

  try {
    cartClient.createCart(cartId);
    return { success: true };
  } catch (error) {
    return reply.code(500).send({ error: 'Failed to create cart' });
  }
});

fastify.post<{ Body: AddItemBody }>('/cart/add', async (request, reply) => {
  const { cartId, item } = request.body;
  
  if (!cartId || !item?.id || typeof item?.quantity !== 'number') {
    return reply.code(400).send({ error: 'cartId, item.id, and item.quantity are required' });
  }

  try {
    cartClient.addItem(cartId, item);
    return { success: true };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return reply.code(404).send({ error: error.message });
      }
      if (error.message.includes('expired')) {
        return reply.code(410).send({ error: error.message });
      }
    }
    return reply.code(500).send({ error: 'Failed to add item' });
  }
});

fastify.post<{ Body: RemoveItemBody }>('/cart/remove', async (request, reply) => {
  const { cartId, itemId } = request.body;
  
  if (!cartId || !itemId) {
    return reply.code(400).send({ error: 'cartId and itemId are required' });
  }

  try {
    cartClient.removeItem(cartId, itemId);
    return { success: true };
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('not found')) {
        return reply.code(404).send({ error: error.message });
      }
      if (error.message.includes('expired')) {
        return reply.code(410).send({ error: error.message });
      }
    }
    return reply.code(500).send({ error: 'Failed to remove item' });
  }
});

fastify.get<{ Querystring: GetCartQuery }>('/cart', async (request, reply) => {
  const { cartId } = request.query;
  
  if (!cartId) {
    return reply.code(400).send({ error: 'cartId query parameter is required' });
  }

  try {
    const cart = cartClient.getCart(cartId);
    return { ...cart }; // return cartId, items, createdAt, lastAccessedAt
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('not found')) return reply.code(404).send({ error: error.message });
      if (error.message.includes('expired')) return reply.code(410).send({ error: error.message });
    }
    return reply.code(500).send({ error: 'Failed to get cart' });
  }
});

const start = async () => {
  try {
    await fastify.listen({ port: 3000, host: '0.0.0.0' });
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();