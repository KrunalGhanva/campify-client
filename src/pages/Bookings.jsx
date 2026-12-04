import { useCallback, useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FlashContext } from '../context/FlashContext';
import { getMyBookings, getReceivedBookings, setBookingStatus } from '../api/bookings';
import { formatDay, localToday } from '../utils/dates';
import LoadingSpinner from '../components/LoadingSpinner';
import { Button, Alert, EmptyState, Badge, Modal } from '../components/ui';

const TONES = { pending: 'warning', approved: 'forest', rejected: 'danger', cancelled: 'neutral' };
const TABS = [
    { id: 'trips',    label: 'My trips' },
    { id: 'requests', label: 'Requests for my campgrounds' },
];

const BookingRow = ({ booking, children }) => (
    <li className="booking">
        <div className="booking__text">
            {booking.campground
                ? <Link to={`/campgrounds/${booking.campground._id}`}>{booking.campground.title}</Link>
                : <span>Campground removed</span>}
            <span className="muted">
                {formatDay(booking.checkIn)} – {formatDay(booking.checkOut)} · {booking.nights} night{booking.nights !== 1 ? 's' : ''}
                {' '}· {booking.guests} guest{booking.guests !== 1 ? 's' : ''} · ₹{booking.totalPrice}
            </span>
            {booking.guest?.username && <span>Requested by <strong>{booking.guest.username}</strong></span>}
            {booking.note && <span className="muted">“{booking.note}”</span>}
        </div>
        <Badge tone={TONES[booking.status]}>{booking.status}</Badge>
        <div className="row-gap">{children}</div>
    </li>
);

const Bookings = () => {
    const { showFlash } = useContext(FlashContext);
    const [tab, setTab] = useState('trips');
    const [data, setData] = useState({ trips: [], requests: [] });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [busyId, setBusyId] = useState(null);
    const [cancelTarget, setCancelTarget] = useState(null);

    const load = useCallback(async () => {
        try {
            const [mine, received] = await Promise.all([getMyBookings(), getReceivedBookings()]);
            setData({ trips: mine.bookings, requests: received.bookings });
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Could not load bookings.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const update = async (booking, status) => {
        setBusyId(booking._id);
        try {
            const res = await setBookingStatus(booking._id, status);
            showFlash('success', res.message);
        } catch (err) {
            showFlash('danger', err.response?.data?.error || 'Could not update the booking.');
        } finally {
            await load();
            setBusyId(null);
        }
    };

    if (loading) return <LoadingSpinner label="Loading bookings…" />;

    const list = data[tab];
    const waiting = data.requests.filter(b => b.status === 'pending').length;

    return (
        <div>
            <Modal
                open={!!cancelTarget}
                onClose={() => setCancelTarget(null)}
                title="Cancel this booking?"
                footer={
                    <>
                        <Button onClick={() => setCancelTarget(null)}>Keep booking</Button>
                        <Button variant="danger" onClick={() => { update(cancelTarget, 'cancelled'); setCancelTarget(null); }}>
                            Cancel booking
                        </Button>
                    </>
                }
            >
                <p>Your stay at <strong>{cancelTarget?.campground?.title}</strong> will be cancelled. This can’t be undone.</p>
            </Modal>

            <div className="page-head">
                <div>
                    <h1>Bookings</h1>
                    <p>Your trips, and requests from campers for your campgrounds.</p>
                </div>
            </div>

            <div className="tabs" role="tablist" aria-label="Booking lists">
                {TABS.map(t => (
                    <button key={t.id} type="button" role="tab" aria-selected={tab === t.id}
                        className={`tabs__tab${tab === t.id ? ' is-active' : ''}`} onClick={() => setTab(t.id)}>
                        {t.label}{t.id === 'requests' && waiting > 0 && ` (${waiting} new)`}
                    </button>
                ))}
            </div>

            {error ? (
                <Alert title="Couldn’t load bookings" onRetry={load}>{error}</Alert>
            ) : list.length === 0 ? (
                tab === 'trips' ? (
                    <EmptyState title="No trips yet" action={<Button variant="primary" to="/campgrounds">Find a campground</Button>}>
                        Your booking requests will appear here.
                    </EmptyState>
                ) : (
                    <EmptyState title="No requests yet">When someone asks to stay at your campground, it shows up here.</EmptyState>
                )
            ) : (
                <ul className="bookings">
                    {list.map(b => (
                        <BookingRow key={b._id} booking={b}>
                            {tab === 'requests' && b.status === 'pending' && (
                                <>
                                    <Button size="sm" variant="primary" loading={busyId === b._id} disabled={!!busyId}
                                        onClick={() => update(b, 'approved')}>Approve</Button>
                                    <Button size="sm" disabled={!!busyId} onClick={() => update(b, 'rejected')}>Reject</Button>
                                </>
                            )}
                            {tab === 'trips' && ['pending', 'approved'].includes(b.status) && b.checkIn.slice(0, 10) >= localToday() && (
                                <Button size="sm" variant="danger-ghost" disabled={!!busyId} onClick={() => setCancelTarget(b)}>Cancel</Button>
                            )}
                        </BookingRow>
                    ))}
                </ul>
            )}
        </div>
    );
};

export default Bookings;
