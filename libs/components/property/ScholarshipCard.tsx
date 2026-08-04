import React from 'react';
import Link from 'next/link';
import { IconButton } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { REACT_APP_API_URL } from '../../config';
import { Property } from '../../types/property/property';

export type ScholarshipCardViewModel = {
	id: string;
	title: string;
	destination?: string;
	provider?: string;
	image: string;
	views?: number;
	liked: boolean;
	original: Property;
};

interface ScholarshipCardProps {
	scholarship: ScholarshipCardViewModel;
	likePropertyHandler: (user: any, id: string) => Promise<void>;
}

const fallbackImages = ['gks.jpg', 'mext.png', 'daad.jpg', 'chevening.jpg', 'erasmus.jpg'];

export const toScholarshipCardViewModel = (property: Property): ScholarshipCardViewModel => {
	const fallbackIndex = property._id
		? property._id.split('').reduce((total, character) => total + character.charCodeAt(0), 0) % fallbackImages.length
		: 0;

	return {
		id: property._id,
		title: property.propertyTitle,
		destination: property.propertyLocation,
		provider: property.propertyAddress,
		image: property.propertyImages?.[0]
			? `${REACT_APP_API_URL}/${property.propertyImages[0]}`
			: `/img/schoolarship/${fallbackImages[fallbackIndex]}`,
		views: property.propertyViews,
		liked: Boolean(property.meLiked?.[0]?.myFavorite),
		original: property,
	};
};

const ScholarshipCard = ({ scholarship, likePropertyHandler }: ScholarshipCardProps) => {
	const user = useReactiveVar(userVar);

	return (
		<article className="scholarship-card">
			<div className="scholarship-card-body">
				<div className="scholarship-identity-row">
					<Link
						className="scholarship-card-image"
						href={{ pathname: '/property/detail', query: { id: scholarship.id } }}
						aria-label={`View ${scholarship.title}`}
					>
						<img src={scholarship.image} alt="" loading="lazy" />
					</Link>
					<div className="scholarship-card-meta">
						<span>{scholarship.provider || 'Scholarship opportunity'}</span>
					</div>
					{typeof scholarship.views === 'number' && (
						<span className="view-count">
							<VisibilityOutlinedIcon aria-hidden="true" />
							{scholarship.views}
						</span>
					)}
				</div>
				<Link className="scholarship-title" href={{ pathname: '/property/detail', query: { id: scholarship.id } }}>
					{scholarship.title}
				</Link>
				{scholarship.destination && (
					<p className="scholarship-destination">
						<span className="fi fi-kr" aria-hidden="true" />
						{scholarship.destination}
					</p>
				)}

				<div className="scholarship-card-actions">
					<Link className="details-link" href={{ pathname: '/property/detail', query: { id: scholarship.id } }}>
						View details
						<ArrowOutwardRoundedIcon aria-hidden="true" />
					</Link>
					<IconButton
						className="save-scholarship"
						onClick={() => likePropertyHandler(user, scholarship.id)}
						aria-label={scholarship.liked ? `Remove ${scholarship.title} from saved` : `Save ${scholarship.title}`}
					>
						{scholarship.liked ? <FavoriteIcon /> : <FavoriteBorderRoundedIcon />}
					</IconButton>
				</div>
			</div>
		</article>
	);
};

export default ScholarshipCard;
