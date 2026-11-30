import axiosClient from './axiosClient';

export const getAvailability = async (campgroundId) =>
    (await axiosClient.get(`/campgrounds/${campgroundId}/availability`)).data;
export const createBooking = async (campgroundId, booking) =>
    (await axiosClient.post(`/campgrounds/${campgroundId}/bookings`, { booking })).data;
export const getMyBookings = async () => (await axiosClient.get('/bookings/mine')).data;
export const getReceivedBookings = async () => (await axiosClient.get('/bookings/received')).data;
export const setBookingStatus = async (bookingId, status) =>
    (await axiosClient.put(`/bookings/${bookingId}/status`, { status })).data;
