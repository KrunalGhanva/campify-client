import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { FlashContext } from '../context/FlashContext';
import { addToWishlist, removeFromWishlist } from '../api/wishlist';
import { Button, Icon } from './ui';

/** Heart toggle. `compact` is the icon-only version shown on top of a card photo. */
const WishlistButton = ({ campgroundId, title, compact = false, onChange }) => {
    const { currentUser, setCurrentUser } = useContext(AuthContext);
    const { showFlash } = useContext(FlashContext);
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);
    const saved = Boolean(currentUser?.wishlist?.includes(campgroundId));

    const toggle = async () => {
        if (!currentUser) {
            showFlash('danger', 'Log in to save campgrounds.');
            navigate('/login');
            return;
        }
        setBusy(true);
        try {
            const res = await (saved ? removeFromWishlist : addToWishlist)(campgroundId);
            setCurrentUser(user => ({ ...user, wishlist: res.wishlist }));
            showFlash('success', res.message);
            onChange?.();
        } catch (err) {
            showFlash('danger', err.response?.data?.error || 'Could not update your wishlist.');
        } finally {
            setBusy(false);
        }
    };

    const label = saved ? `Remove ${title} from wishlist` : `Save ${title} to wishlist`;

    if (compact) {
        return (
            <button type="button" className={`heart${saved ? ' heart--on' : ''}`} onClick={toggle}
                disabled={busy} aria-pressed={saved} aria-label={label}>
                <Icon name="heart" size={18} filled={saved} />
            </button>
        );
    }
    return (
        <Button onClick={toggle} loading={busy} aria-pressed={saved} aria-label={label}>
            <Icon name="heart" size={16} filled={saved} className={saved ? 'heart-icon--on' : ''} />
            {saved ? 'Saved' : 'Save'}
        </Button>
    );
};

export default WishlistButton;
