import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getCampground } from '../api/campgrounds';
import Icon from './ui/Icon';

// Photo card for a campground the chatbot linked to.
// Renders nothing if the campground cannot be loaded; the text link still works.
const ChatCampgroundCard = ({ id }) => {
    const [campground, setCampground] = useState(null);

    useEffect(() => {
        let active = true;
        getCampground(id)
            .then((data) => { if (active) setCampground(data?.campground || null); })
            .catch(() => {});
        return () => { active = false; };
    }, [id]);

    if (!campground) return null;

    const image = campground.images?.[0]?.url;

    return (
        <Link className="cw-card" to={`/campgrounds/${id}`}>
            {image ? (
                <img src={image.replace('/upload', '/upload/w_200,h_150,c_fill')} alt="" />
            ) : (
                <span className="cw-card-noimg"><Icon name="image" size={20} /></span>
            )}
            <span className="cw-card-text">
                <span className="cw-card-title">{campground.title}</span>
                <span className="cw-card-meta">{campground.location}</span>
                <span className="cw-card-meta">${campground.price} / night</span>
            </span>
        </Link>
    );
};

export default ChatCampgroundCard;
