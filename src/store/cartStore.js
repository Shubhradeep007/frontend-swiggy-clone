import { create } from 'zustand';

const isClient = typeof window !== 'undefined';

export const useCartStore = create((set, get) => ({
  items: [],
  restaurantId: null,
  restaurantName: '',
  userId: null,

  loadCart: (userId) => {
    if (!isClient) return;
    if (!userId) {
      set({ items: [], restaurantId: null, restaurantName: '', userId: null });
      return;
    }

    try {
      const items = JSON.parse(localStorage.getItem(`cartItems_${userId}`)) || [];
      const restaurantId = localStorage.getItem(`cartRestaurantId_${userId}`) || null;
      const restaurantName = localStorage.getItem(`cartRestaurantName_${userId}`) || '';
      set({ items, restaurantId, restaurantName, userId });
    } catch (e) {
      set({ items: [], restaurantId: null, restaurantName: '', userId });
    }
  },

  addToCart: (item, restId, restName) => {
    const { items, restaurantId, userId } = get();
    if (!userId) return { success: false, loginRequired: true };

    // Swiggy rule: Only order from one restaurant at a time
    if (restaurantId && restaurantId !== restId) {
      return { success: false, clearRequired: true };
    }

    let newItems = [...items];
    const existingIndex = items.findIndex((i) => i.foodItemId === item.foodItemId);

    if (existingIndex > -1) {
      newItems[existingIndex].quantity += 1;
    } else {
      newItems.push({
        foodItemId: item.foodItemId || item._id,
        name: item.name,
        price: item.price,
        imageUrl: item.imageUrl,
        quantity: 1,
      });
    }

    if (isClient && userId) {
      localStorage.setItem(`cartItems_${userId}`, JSON.stringify(newItems));
      localStorage.setItem(`cartRestaurantId_${userId}`, restId);
      localStorage.setItem(`cartRestaurantName_${userId}`, restName);
    }

    set({ items: newItems, restaurantId: restId, restaurantName: restName });
    return { success: true };
  },

  removeFromCart: (foodItemId) => {
    const { items, userId } = get();
    const newItems = items.filter((i) => i.foodItemId !== foodItemId);

    if (newItems.length === 0) {
      get().clearCart();
    } else {
      if (isClient && userId) {
        localStorage.setItem(`cartItems_${userId}`, JSON.stringify(newItems));
      }
      set({ items: newItems });
    }
  },

  updateQuantity: (foodItemId, quantity) => {
    const { items, userId } = get();
    if (quantity <= 0) {
      get().removeFromCart(foodItemId);
      return;
    }

    const newItems = items.map((i) =>
      i.foodItemId === foodItemId ? { ...i, quantity: parseInt(quantity) } : i
    );

    if (isClient && userId) {
      localStorage.setItem(`cartItems_${userId}`, JSON.stringify(newItems));
    }
    set({ items: newItems });
  },

  clearCart: () => {
    const { userId } = get();
    if (isClient && userId) {
      localStorage.removeItem(`cartItems_${userId}`);
      localStorage.removeItem(`cartRestaurantId_${userId}`);
      localStorage.removeItem(`cartRestaurantName_${userId}`);
    }
    set({ items: [], restaurantId: null, restaurantName: '' });
  },

  getTotalPrice: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  },

  getTotalItems: () => {
    const { items } = get();
    return items.reduce((sum, item) => sum + item.quantity, 0);
  },
}));
