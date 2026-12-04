import { Link } from 'react-router-dom';
import { Icon } from './ui';
import WishlistButton from './WishlistButton';
import { averageRating } from '../utils/filters';
import { amenityLabel } from '../utils/amenities';

const CampgroundCard = ({ campground, onWishlistChange }) => {
    const reviewCount = campground.reviews?.length || 0;
    const avgRating = averageRating(campground);
    const amenities = campground.amenities || [];

    return (
        <article className="camp-card">
            <WishlistButton compact campgroundId={campground._id} title={campground.title} onChange={onWishlistChange} />
            <div className="camp-card__media">
                {campground.images?.length ? (
                    <img
                        src={campground.images[0].url.replace('/upload', '/upload/w_640,h_420,c_fill')}
                        alt=""
                        loading="lazy"
                    />
                ) : (
                    <div className="camp-card__placeholder"><Icon name="image" size={28} /><span>No photo yet</span></div>
                )}
            </div>
            <div className="camp-card__body">
                <h2 className="camp-card__title">
                    <Link to={`/campgrounds/${campground._id}`}>{campground.title}</Link>
                </h2>
                <p className="camp-card__loc muted">
                    <Icon name="pin" size={14} /> {[campground.location, campground.district].filter(Boolean).join(', ')}
                    {campground.distanceKm !== undefined && <strong> · {Math.round(campground.distanceKm).toLocaleString()} km</strong>}
                </p>
                <p className="camp-card__desc muted">{campground.description || 'No description provided.'}</p>
                {amenities.length > 0 && (
                    <p className="camp-card__loc muted">
                        {amenities.slice(0, 3).map(amenityLabel).join(' · ')}{amenities.length > 3 && ` +${amenities.length - 3}`}
                    </p>
                )}
                <div className="camp-card__foot">
                    <span className="camp-card__price"><strong>₹{campground.price}</strong> <span className="muted">/ night</span></span>
                    {avgRating !== null ? (
                        <span className="camp-card__rating" aria-label={`Rated ${avgRating.toFixed(1)} from ${reviewCount} review${reviewCount !== 1 ? 's' : ''}`}>
                            <Icon name="star" size={14} filled /> {avgRating.toFixed(1)} <span className="muted">({reviewCount})</span>
                        </span>
                    ) : (
                        <span className="muted">No reviews</span>
                    )}
                </div>
            </div>
        </article>
    );
};

export default CampgroundCard;
