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
	country?: string;
	countryCode?: string;
	degrees?: string[];
	provider?: string;
	funding?: string;
	description?: string;
	image: string;
	imageFallback: string;
	logo?: string;
	views?: number;
	liked: boolean;
	original: Property;
};

interface ScholarshipCardProps {
	scholarship: ScholarshipCardViewModel;
	likePropertyHandler: (user: any, id: string) => Promise<void>;
}

const destinationImages: Record<string, string> = {
	KR: '/img/location/seoul.jpg',
	'SOUTH KOREA': '/img/location/seoul.jpg',
	KOREA: '/img/location/seoul.jpg',
	DE: '/img/location/germany.jpg',
	GERMANY: '/img/location/germany.jpg',
	GB: '/img/location/england.jpg',
	UK: '/img/location/england.jpg',
	'UNITED KINGDOM': '/img/location/england.jpg',
	CN: '/img/location/china.jpg',
	CHINA: '/img/location/china.jpg',
	AU: '/img/location/australia.jpg',
	AUSTRALIA: '/img/location/australia.jpg',
	FR: '/img/location/france.jpg',
	FRANCE: '/img/location/france.jpg',
	IN: '/img/location/india.jpg',
	INDIA: '/img/location/india.jpg',
	JP: '/img/location/japan.jpg',
	JAPAN: '/img/location/japan.jpg',
	TR: '/img/location/turkey.jpg',
	TURKEY: '/img/location/turkey.jpg',
	'TÜRKIYE': '/img/location/turkey.jpg',
	ES: '/img/location/spain.jpg',
	SPAIN: '/img/location/spain.jpg',
	US: '/img/location/usa.png',
	'UNITED STATES': '/img/location/usa.png',
	UZ: '/img/location/uzbekistan.jpg',
	UZBEKISTAN: '/img/location/uzbekistan.jpg',
	EG: '/img/location/egypt.jpg',
	EGYPT: '/img/location/egypt.jpg',
	PS: '/img/location/al aqsa.jpg',
	PALESTINE: '/img/location/al aqsa.jpg',
};

const destinationImage = (country?: string) =>
	destinationImages[country?.trim().toUpperCase() || ''] || '/img/hero/scholarship.jpg';

const scholarshipLogo = (title?: string, provider?: string) => {
	const identity = `${title || ''} ${provider || ''}`.toLowerCase();
	if (/global korea|\bgks(?:-|\b)/.test(identity)) return '/img/schoolarship/gks.jpg';
	if (/\bdaad\b/.test(identity)) return '/img/schoolarship/daad.jpg';
	if (/chevening/.test(identity)) return '/img/schoolarship/chevening.jpg';
	if (/chinese government|\bcsc\b/.test(identity)) return '/img/schoolarship/china scholarshi[p.jpg';
	if (/australia awards/.test(identity)) return '/img/schoolarship/australia.jpg';
	if (/erasmus mundus|\berasmus\b/.test(identity)) return '/img/schoolarship/erasmus.jpg';
	if (/fulbright/.test(identity)) return '/img/schoolarship/fulbright.jpg';
	if (/stipendium hungaricum|hungary/.test(identity)) return '/img/schoolarship/hungary.jpg';
	if (/\bmext\b/.test(identity)) return '/img/schoolarship/mext.png';
	if (/türkiye scholarships|turkiye scholarships|turkey scholarships/.test(identity)) return '/img/schoolarship/turkiye.jpg';
	return undefined;
};

const formatValue = (value?: string) =>
	value?.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());

const countryName = (country?: string) => {
	if (!country) return undefined;
	if (!/^[A-Za-z]{2}$/.test(country)) return formatValue(country);
	try {
		return new Intl.DisplayNames(['en'], { type: 'region' }).of(country.toUpperCase()) || country.toUpperCase();
	} catch {
		return country.toUpperCase();
	}
};

const descriptionExcerpt = (description?: string) => {
	if (!description) return undefined;
	return description.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim() || undefined;
};

export const toScholarshipCardViewModel = (property: Property): ScholarshipCardViewModel => {
	const localDestinationImage = destinationImage(property.hostCountry);
	const scholarshipImage = property.scholarshipImages?.[0] || property.propertyImages?.[0];

	return {
		id: property._id,
		title: property.scholarshipTitle || property.propertyTitle,
		country: countryName(property.hostCountry),
		countryCode: /^[A-Za-z]{2}$/.test(property.hostCountry || '') ? property.hostCountry?.toLowerCase() : undefined,
		degrees: property.degreeLevels?.map((degree) => formatValue(degree) || degree),
		provider: property.providerName || property.propertyAddress,
		funding: formatValue(property.fundingCoverage),
		description: descriptionExcerpt(property.description),
		image: scholarshipImage ? `${REACT_APP_API_URL}/${scholarshipImage}` : localDestinationImage,
		imageFallback: localDestinationImage,
		logo: scholarshipLogo(property.scholarshipTitle || property.propertyTitle, property.providerName || property.propertyAddress),
		views: property.propertyViews,
		liked: Boolean(property.meLiked?.[0]?.myFavorite),
		original: property,
	};
};

const ScholarshipCard = ({ scholarship, likePropertyHandler }: ScholarshipCardProps) => {
	const user = useReactiveVar(userVar);

	return (
		<article className="scholarship-card">
			<Link className="scholarship-card-image" href={{ pathname: '/property/detail', query: { id: scholarship.id } }} aria-label={`View ${scholarship.title}`}>
				<img
					src={scholarship.image}
					alt=""
					loading="lazy"
					onError={(event) => {
						if (event.currentTarget.src.endsWith(scholarship.imageFallback)) return;
						event.currentTarget.src = scholarship.imageFallback;
					}}
				/>
				{scholarship.logo ? (
					<span className="scholarship-logo-tile"><img src={scholarship.logo} alt={`${scholarship.title} logo`} /></span>
				) : scholarship.provider ? <span className="scholarship-provider-overlay">{scholarship.provider}</span> : null}
				{typeof scholarship.views === 'number' && <span className="view-count"><VisibilityOutlinedIcon aria-hidden="true" />{scholarship.views}</span>}
			</Link>
			<div className="scholarship-card-body">
				{scholarship.funding && <span className="funding-badge">{scholarship.funding}</span>}
				<Link className="scholarship-title" href={{ pathname: '/property/detail', query: { id: scholarship.id } }}>
					{scholarship.title}
				</Link>
				{(scholarship.country || scholarship.degrees?.length) && (
					<p className="scholarship-metadata">
						{scholarship.country && <span>{scholarship.countryCode && <span className={`fi fi-${scholarship.countryCode}`} aria-hidden="true" />}{scholarship.country}</span>}
						{scholarship.country && scholarship.degrees?.length ? <i aria-hidden="true" /> : null}
						{scholarship.degrees?.length ? <span>{scholarship.degrees.join(', ')}</span> : null}
					</p>
				)}
				{scholarship.description && <p className="scholarship-description">{scholarship.description}</p>}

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
