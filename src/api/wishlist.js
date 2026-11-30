import axiosClient from './axiosClient';

export const getWishlist = async () => (await axiosClient.get('/wishlist')).data;
export const addToWishlist = async (id) => (await axiosClient.put(`/wishlist/${id}`)).data;
export const removeFromWishlist = async (id) => (await axiosClient.delete(`/wishlist/${id}`)).data;
