import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartService } from '../../services';

export const fetchCart = createAsyncThunk('cart/fetchCart', async (_, { rejectWithValue }) => {
  try {
    const res = await cartService.getCart();
    return res.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const addToCart = createAsyncThunk('cart/addToCart', async (data, { rejectWithValue }) => {
  try {
    const res = await cartService.addToCart(data);
    return res.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const updateCartItem = createAsyncThunk('cart/updateItem', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const res = await cartService.updateItem(itemId, { quantity });
    return res.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const removeFromCart = createAsyncThunk('cart/removeItem', async (itemId, { rejectWithValue }) => {
  try {
    const res = await cartService.removeItem(itemId);
    return res.data.cart;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const clearCart = createAsyncThunk('cart/clearCart', async (_, { rejectWithValue }) => {
  try {
    await cartService.clearCart();
    return { items: [], discountAmount: 0, couponApplied: null };
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const applyCoupon = createAsyncThunk('cart/applyCoupon', async (code, { rejectWithValue }) => {
  try {
    const res = await cartService.applyCoupon(code);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    cart: null,
    isOpen: false,
    loading: false,
    error: null,
  },
  reducers: {
    toggleCart: (state) => { state.isOpen = !state.isOpen; },
    openCart: (state) => { state.isOpen = true; },
    closeCart: (state) => { state.isOpen = false; },
    clearError: (state) => { state.error = null; },
  },
  extraReducers: (builder) => {
    const handlePending = (state) => { state.loading = true; state.error = null; };
    const handleCart = (state, action) => {
      state.loading = false;
      state.cart = action.payload;
    };
    const handleRejected = (state, action) => { state.loading = false; state.error = action.payload; };

    builder
      .addCase(fetchCart.pending, handlePending)
      .addCase(fetchCart.fulfilled, handleCart)
      .addCase(fetchCart.rejected, handleRejected)
      .addCase(addToCart.pending, handlePending)
      .addCase(addToCart.fulfilled, handleCart)
      .addCase(addToCart.rejected, handleRejected)
      .addCase(updateCartItem.pending, handlePending)
      .addCase(updateCartItem.fulfilled, handleCart)
      .addCase(updateCartItem.rejected, handleRejected)
      .addCase(removeFromCart.pending, handlePending)
      .addCase(removeFromCart.fulfilled, handleCart)
      .addCase(removeFromCart.rejected, handleRejected)
      .addCase(clearCart.fulfilled, (state, action) => {
        state.cart = action.payload;
      })
      .addCase(applyCoupon.fulfilled, (state, action) => {
        if (state.cart) {
          state.cart.discountAmount = action.payload.discount;
        }
      });
  },
});

export const { toggleCart, openCart, closeCart, clearError } = cartSlice.actions;
export default cartSlice.reducer;

// Selectors
export const selectCart = (state) => state.cart.cart;
export const selectCartIsOpen = (state) => state.cart.isOpen;
export const selectCartItemCount = (state) =>
  state.cart.cart?.items?.filter((i) => !i.savedForLater).reduce((sum, i) => sum + i.quantity, 0) || 0;
export const selectCartSubtotal = (state) =>
  state.cart.cart?.items?.filter((i) => !i.savedForLater).reduce((sum, i) => sum + i.price * i.quantity, 0) || 0;
