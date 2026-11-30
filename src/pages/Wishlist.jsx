import { useCallback, useEffect, useState } from 'react';
import { getWishlist } from '../api/wishlist';
import CampgroundCard from '../components/CampgroundCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { Button, Alert, EmptyState } from '../components/ui';

const Wishlist = () => {
    const [campgrounds, setCampgrounds] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        try {
            setCampgrounds((await getWishlist()).campgrounds);
            setError('');
        } catch (err) {
            setError(err.response?.data?.error || 'Could not load your wishlist.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    if (loading) return <LoadingSpinner label="Loading your wishlist…" />;

    return (
        <div>
            <div className="page-head">
                <div>
                    <h1>Wishlist</h1>
                    <p>{campgrounds.length} saved campground{campgrounds.length !== 1 ? 's' : ''}</p>
                </div>
            </div>
            {error ? (
                <Alert title="Couldn’t load your wishlist" onRetry={load}>{error}</Alert>
            ) : campgrounds.length === 0 ? (
                <EmptyState icon="heart" title="Nothing saved yet"
                    action={<Button variant="primary" to="/campgrounds">Browse campgrounds</Button>}>
                    Tap the heart on a campground to keep it here.
                </EmptyState>
            ) : (
                <div className="camp-grid">
                    {campgrounds.map(c => <CampgroundCard key={c._id} campground={c} onWishlistChange={load} />)}
                </div>
            )}
        </div>
    );
};

export default Wishlist;
