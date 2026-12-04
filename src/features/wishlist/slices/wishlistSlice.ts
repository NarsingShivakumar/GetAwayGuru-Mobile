import {createSlice, type PayloadAction} from '@reduxjs/toolkit';
import type {ProductType} from '../../catalog/types/catalog.types';
import type {Listing} from '../../catalog/utils/listing';

/** Snapshot of a card so the Saved tab renders offline without refetching. */
export type WishItem = Pick<Listing, 'type' | 'id' | 'title' | 'location' | 'imageUrl' | 'price'> & {key: string};

type WishlistState = Record<'items' | 'recent', WishItem[]>;
const initialState: WishlistState = {items: [], recent: []};

export const wishKey = (type: ProductType, id: number) => `${type}:${id}`;

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState,
  reducers: {
    wishlistRestored(_s, action: PayloadAction<WishlistState>) {
      return action.payload;
    },
    toggleWish(state, action: PayloadAction<WishItem>) {
      const i = state.items.findIndex(x => x.key === action.payload.key);
      if (i >= 0) state.items.splice(i, 1);
      else state.items.unshift(action.payload);
    },
    viewed(state, action: PayloadAction<WishItem>) {
      state.recent = [action.payload, ...state.recent.filter(x => x.key !== action.payload.key)].slice(0, 10);
    },
  },
});

export const {wishlistRestored, toggleWish, viewed} = wishlistSlice.actions;
export default wishlistSlice.reducer;
