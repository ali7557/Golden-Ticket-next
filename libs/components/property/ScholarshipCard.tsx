import React from 'react';
import Link from 'next/link';
import { IconButton } from '@mui/material';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { BACKEND_STATIC_BASE_URL, REACT_APP_API_URL } from '../../config';
import { Property } from '../../types/property/property';
import { formatLocalizedDate } from '../../i18n';
import { useTranslation } from 'next-i18next';

export type ScholarshipCardViewModel = {
	id: string; title: string; country?: string; countryCode?: string; degrees?: string[]; provider?: string;
	funding?: string; type?: string; fields?: string[]; deadline?: string; description?: string;
	image: string; imageFallback: string; initials: string; logo?: string; logoFallback?: string; views?: number; liked: boolean; original: Property;
};
interface ScholarshipCardProps {
	scholarship: ScholarshipCardViewModel;
	likePropertyHandler: (user: any, id: string) => Promise<void>;
}
const destinationImages: Record<string, string> = {
	KR: '/img/location/seoul.jpg', DE: '/img/location/germany.jpg', GB: '/img/location/england.jpg',
	CN: '/img/location/china.jpg', AU: '/img/location/australia.jpg', FR: '/img/location/france.jpg',
	IN: '/img/location/india.jpg', JP: '/img/location/japan.jpg', TR: '/img/location/turkey.jpg',
	ES: '/img/location/spain.jpg', US: '/img/location/usa.png', UZ: '/img/location/uzbekistan.jpg',
	EG: '/img/location/egypt.jpg', PS: '/img/location/al aqsa.jpg',
};
export const resolveScholarshipLogo = (title?: string, provider?: string) => {
	const identity = `${title || ''} ${provider || ''}`.toLowerCase();
	if (/el-yurt umidi|el yurt umidi|el-yurt umidi foundation|\bel-yurt\b/.test(identity)) return `${BACKEND_STATIC_BASE_URL}/uploads/property/75ee047a-35fc-4fad-9804-8a9208888099.jpg`;
	if (/maec-aecid|\baecid\b|spanish agency for international development cooperation/.test(identity)) return `${BACKEND_STATIC_BASE_URL}/uploads/property/3512432f-6448-4b54-b269-945dbd73aa77.png`;
	if (/\biccr\b|indian council for cultural relations/.test(identity)) return `${BACKEND_STATIC_BASE_URL}/uploads/property/c3c3336b-fe04-4bf4-b733-e2e590708803.png`;
	if (/france excellence eiffel|eiffel scholarship|campus france/.test(identity)) return `${BACKEND_STATIC_BASE_URL}/uploads/property/b9bf0df7-6e6c-4e85-850a-d36f7e97fb2d.jpg`;
	if (/commonwealth (?:master'?s )?scholarships?|commonwealth scholarship commission/.test(identity)) return `${BACKEND_STATIC_BASE_URL}/uploads/property/a3423e6a-b68d-4780-85f1-41443e3d30b6.jpg`;
	if (/president.?s scholarship.*palestine|palestinian students scholarship fund|\bpssf\b/.test(identity)) return `${BACKEND_STATIC_BASE_URL}/uploads/property/972710dd-e23b-4e15-afe9-33d67730fff8.jpg`;
	if (/global korea scholarship|\bgks(?:-|\b)|\bniied\b|national institute for international education/.test(identity)) return '/img/schoolarship/gks.jpg';
	if (/\bdaad\b|german academic exchange service|\bepos\b|helmut-schmidt/.test(identity)) return '/img/schoolarship/daad.jpg';
	if (/chevening/.test(identity)) return '/img/schoolarship/chevening.jpg';
	if (/chinese government scholarship|china scholarship council|\bcsc\b/.test(identity)) return '/img/schoolarship/china scholarshi[p.jpg';
	if (/australia awards|\bdfat\b/.test(identity)) return '/img/schoolarship/australia.jpg';
	if (/erasmus mundus|\berasmus\b/.test(identity)) return '/img/schoolarship/erasmus.jpg';
	if (/fulbright/.test(identity)) return '/img/schoolarship/fulbright.jpg';
	if (/stipendium hungaricum|hungary/.test(identity)) return '/img/schoolarship/hungary.jpg';
	if (/\bmext\b|japanese government scholarship|ministry of education.*culture.*sports.*science.*technology/.test(identity)) return '/img/schoolarship/mext.png';
	if (/türkiye scholarships|turkiye scholarships|turkey scholarships|türkiye bursları|turkiye burslari|\bytb\b/.test(identity)) return '/img/schoolarship/turkiye.jpg';
	return undefined;
};
const formatValue = (value?: string) => value?.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const countryName = (country?: string, locale?: string) => {
	if (!country) return undefined;
	if (!/^[A-Za-z]{2}$/.test(country)) return formatValue(country);
	try { return new Intl.DisplayNames([locale === 'kr' ? 'ko-KR' : locale === 'uz' ? 'uz-UZ' : locale === 'ru' ? 'ru-RU' : locale === 'tr' ? 'tr-TR' : 'en-US'], { type: 'region' }).of(country.toUpperCase()) || country; }
	catch { return country.toUpperCase(); }
};
const cleanDescription = (value?: string) => value?.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
const providerInitials = (provider?: string) => {
	const parts = (provider || 'Scholarship').trim().split(/\s+/).filter(Boolean);
	return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase();
};
const formatDeadline = (value?: Date, locale?: string) => {
	if (!value) return undefined;
	const formatted = formatLocalizedDate(value, locale);
	return formatted || undefined;
};

export const toScholarshipCardViewModel = (property: Property, locale?: string): ScholarshipCardViewModel => {
	const code = /^[A-Za-z]{2}$/.test(property.hostCountry || '') ? property.hostCountry!.toUpperCase() : undefined;
	const fallback = destinationImages[code || ''] || '/img/hero/scholarship.jpg';
	const provider = property.providerName || property.propertyAddress;
	const logoImage = property.scholarshipLogo
		? `${REACT_APP_API_URL}/${property.scholarshipLogo.replace(/^\/+/, '')}`
		: undefined;
	const existingScholarshipLogo = resolveScholarshipLogo(property.scholarshipTitle || property.propertyTitle, provider);
	return {
		id: property._id, title: property.scholarshipTitle || property.propertyTitle, provider,
		country: countryName(property.hostCountry, locale), countryCode: code?.toLowerCase(),
		degrees: property.degreeLevels?.map((value) => formatValue(value) || value),
		funding: formatValue(property.fundingCoverage), type: formatValue(property.scholarshipType),
		fields: property.fieldOfStudy, deadline: formatDeadline(property.applicationDeadline, locale),
		description: cleanDescription(property.description),
		image: fallback,
		imageFallback: fallback, initials: providerInitials(provider),
		logo: logoImage || existingScholarshipLogo, logoFallback: logoImage ? existingScholarshipLogo : undefined, views: property.propertyViews,
		liked: Boolean(property.meLiked?.[0]?.myFavorite), original: property,
	};
};

const ScholarshipCard = ({ scholarship, likePropertyHandler }: ScholarshipCardProps) => {
	const user = useReactiveVar(userVar);
	const { t } = useTranslation('common');
	return <article className="scholarship-card">
		<Link className="scholarship-card-image" href={{ pathname: '/property/detail', query: { id: scholarship.id } }} aria-label={t('View {{title}}', { title: scholarship.title })}>
			<img src={scholarship.image} alt="" loading="lazy" onError={(event) => { if (!event.currentTarget.src.endsWith(scholarship.imageFallback)) event.currentTarget.src = scholarship.imageFallback; }} />
			{scholarship.country && <span className="scholarship-country-badge">{scholarship.countryCode && <i className={`fi fi-${scholarship.countryCode}`} />}<span>{scholarship.country}</span></span>}
		</Link>
		<div className="scholarship-card-body">
			<div className="scholarship-identity-row"><span className="scholarship-logo-tile" aria-hidden="true"><span className="scholarship-logo-fallback">{scholarship.initials}</span>{scholarship.logo && <img src={scholarship.logo} alt="" loading="lazy" onError={(event) => { if (scholarship.logoFallback && event.currentTarget.src !== scholarship.logoFallback) event.currentTarget.src = scholarship.logoFallback; else event.currentTarget.remove(); }} />}</span><div className="scholarship-identity-copy"><Link className="scholarship-title" href={{ pathname: '/property/detail', query: { id: scholarship.id } }}>{scholarship.title}</Link>{scholarship.provider && <p className="scholarship-organization">{scholarship.provider}</p>}</div><IconButton className="save-scholarship" onClick={() => likePropertyHandler(user, scholarship.id)} aria-label={scholarship.liked ? t('Remove {{title}} from saved', { title: scholarship.title }) : t('Save {{title}}', { title: scholarship.title })}>{scholarship.liked ? <FavoriteIcon /> : <FavoriteBorderRoundedIcon />}</IconButton></div>
			<div className="scholarship-badges">{scholarship.funding && <span>{scholarship.funding}</span>}{scholarship.type && <span>{scholarship.type}</span>}</div>
			<div className="scholarship-card-bottom-row">{scholarship.deadline && <p className="scholarship-deadline"><CalendarMonthOutlinedIcon /> {t('Deadline {{date}}', { date: scholarship.deadline })}</p>}<div className="scholarship-card-actions"><Link className="details-link" href={{ pathname: '/property/detail', query: { id: scholarship.id } }}>{t('View details')}<ArrowOutwardRoundedIcon /></Link></div></div>
		</div>
	</article>;
};
export default ScholarshipCard;
