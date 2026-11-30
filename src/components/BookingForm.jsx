import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FlashContext } from '../context/FlashContext';
import { createBooking, getAvailability } from '../api/bookings';
import { formatDay, localToday, nightsBetween, nextDay } from '../utils/dates';
import { Button, Input, Textarea } from './ui';

const EMPTY = { checkIn: '', checkOut: '', guests: '2', note: '' };

const BookingForm = ({ campgroundId, price }) => {
    const { showFlash } = useContext(FlashContext);
    const [form, setForm] = useState(EMPTY);
    const [booked, setBooked] = useState([]);
    const [error, setError] = useState('');
    const [sent, setSent] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const loadAvailability = useCallback(async () => {
        try {
            setBooked((await getAvailability(campgroundId)).booked);
        } catch {
            setBooked([]);
        }
    }, [campgroundId]);

    useEffect(() => { loadAvailability(); }, [loadAvailability]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
        setError('');
        setSent(false);
    };

    const nights = nightsBetween(form.checkIn, form.checkOut);
    const clash = nights > 0 && booked.some(b => form.checkIn < b.checkOut && form.checkOut > b.checkIn);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const guests = Number(form.guests);
        if (!form.checkIn || !form.checkOut) return setError('Choose check-in and check-out dates.');
        if (form.checkIn < localToday()) return setError('Check-in cannot be in the past.');
        if (nights < 1) return setError('Check-out must be after check-in.');
        if (nights > 30) return setError('A stay can be at most 30 nights.');
        if (!Number.isInteger(guests) || guests < 1 || guests > 20) return setError('Guests must be from 1 to 20.');
        if (clash) return setError('Those dates are already booked.');

        setSubmitting(true);
        try {
            const res = await createBooking(campgroundId, { ...form, guests });
            showFlash('success', res.message);
            setForm(EMPTY);
            setSent(true);
        } catch (err) {
            setError(err.response?.data?.error || 'Could not send the booking request.');
            loadAvailability();
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form className="stack" onSubmit={handleSubmit} noValidate>
            <div className="grid-2 grid-2--tight">
                <Input label="Check-in" id="checkIn" name="checkIn" type="date" min={localToday()}
                    value={form.checkIn} onChange={handleChange} />
                <Input label="Check-out" id="checkOut" name="checkOut" type="date" min={nextDay(form.checkIn || localToday())}
                    value={form.checkOut} onChange={handleChange} />
            </div>
            <Input label="Guests" id="guests" name="guests" type="number" min="1" max="20"
                value={form.guests} onChange={handleChange} />
            <Textarea label="Message to owner" optional id="note" name="note" rows={2} maxLength={500}
                value={form.note} onChange={handleChange} />

            {booked.length > 0 && (
                <div className="booked">
                    <div className="muted">Already booked</div>
                    <ul>
                        {booked.map(b => <li key={b.checkIn}>{formatDay(b.checkIn)} – {formatDay(b.checkOut)}</li>)}
                    </ul>
                </div>
            )}

            {nights > 0 && !clash && (
                <p role="status">
                    ${price} × {nights} night{nights !== 1 ? 's' : ''} = <strong>${Math.round(price * nights * 100) / 100}</strong>
                </p>
            )}
            {(error || clash) && <p className="field__error" role="alert">{error || 'Those dates are already booked.'}</p>}
            {sent && <p role="status">Request sent. Track it in <Link to="/bookings">your bookings</Link>.</p>}

            <div><Button type="submit" variant="primary" loading={submitting}>Request to book</Button></div>
            <p className="muted">No payment is taken. The owner approves or declines your request.</p>
        </form>
    );
};

export default BookingForm;
