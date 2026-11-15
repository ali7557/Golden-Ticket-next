import React from 'react';
import { Box, IconButton, Stack } from '@mui/material';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import RemoveRedEyeIcon from '@mui/icons-material/RemoveRedEye';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { Property } from '../../types/property/property';
import { T } from '../../types/common';
import { toScholarshipCardViewModel } from '../property/ScholarshipCard';
import { formatLocalizedDate } from '../../i18n';

interface PopularPropertyCardProps {
	property: Property;
	likePropertyHandler: (user: T, id: string) => Promise<void>;
}

const formatValue = (value?: string) =>
	value?.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());

const getHomepageScholarshipTitle = (title: string) => {
	const normalizedTitle = title.toLowerCase();
	if (normalizedTitle.includes('fulbright foreign student')) return 'Fulbright Scholarship';
	if (/t(?:u|ü|체)rkiye scholarships|turkey scholarships/.test(normalizedTitle)) return 'Türkiye Scholarships';
	if (normalizedTitle.includes('japanese government') && normalizedTitle.includes('mext')) return 'MEXT Scholarship';
	if (normalizedTitle.includes('iccr scholarship')) return 'ICCR Scholarship';
	if (normalizedTitle.includes('global korea scholarship')) return 'Global Korea Scholarship';
	if (normalizedTitle.includes('daad study scholarship')) return 'DAAD Scholarship';
	if (normalizedTitle.includes('france excellence eiffel')) return 'Eiffel Scholarship';
	if (normalizedTitle.includes('chinese government scholarship')) return 'Chinese Government Scholarship';
	return title;
};

const getHomepageProviderName = (provider: string) => {
	const normalizedProvider = provider.toLowerCase();
	if (normalizedProvider.includes('u.s. department of state') || normalizedProvider.includes('us department of state')) {
		return 'U.S. Department of State';
	}
	if (normalizedProvider.includes('presidency for turks abroad') || normalizedProvider.includes('ytb')) {
		return 'YTB · Government of Türkiye';
	}
	if (
		normalizedProvider.includes('ministry of education, culture, sports, science and technology') ||
		normalizedProvider.includes('ministry of education culture sports science and technology')
	) return 'MEXT · Government of Japan';
	if (normalizedProvider.includes('indian council for cultural relations')) return 'ICCR · Government of India';
	if (normalizedProvider.includes('spanish agency for international development cooperation')) {
		return 'AECID · Government of Spain';
	}
	if (normalizedProvider.includes('german academic exchange service')) return 'DAAD';
	if (normalizedProvider.includes('national institute for international education')) {
		return 'NIIED · Korean Government';
	}
	if (
		normalizedProvider.includes('french ministry for europe and foreign affairs') ||
		normalizedProvider.includes('campus france')
	) return 'French Government / Campus France';
	return provider;
};

const deadlineLabel = (deadline?: Date, locale?: string) => {
	if (!deadline) return 'Varies';
	return formatLocalizedDate(deadline, locale);
};

const PopularPropertyCard = ({ property, likePropertyHandler }: PopularPropertyCardProps) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const scholarship = toScholarshipCardViewModel(property, router.locale);
	const scholarshipType = formatValue(scholarship.original.scholarshipType);
	const homepageTitle = getHomepageScholarshipTitle(scholarship.title);
	const homepageProvider = scholarship.provider ? getHomepageProviderName(scholarship.provider) : undefined;
	const primaryDegree = scholarship.degrees?.[0];
	const additionalDegreeCount = Math.max((scholarship.degrees?.length || 0) - 1, 0);

	const pushDetailHandler = async () => {
		await router.push({ pathname: '/property/detail', query: { id: scholarship.id } });
	};

	return (
		<Stack component="article" className="popular-card-box scholarship-home-card">
			<Box component="div" className="card-img" onClick={pushDetailHandler}>
				<img
					className="scholarship-home-image"
					src={scholarship.imageFallback}
					alt=""
					loading="lazy"
					onError={(event) => {
						if (event.currentTarget.src.endsWith(scholarship.imageFallback)) return;
						event.currentTarget.src = scholarship.imageFallback;
					}}
				/>
				{scholarship.funding && <span className="scholarship-home-funding">{scholarship.funding}</span>}
				<IconButton
					className="scholarship-home-favorite"
					onClick={(event) => {
						event.stopPropagation();
						likePropertyHandler(user, scholarship.id);
					}}
					aria-label={scholarship.liked ? `Remove ${scholarship.title} from saved` : `Save ${scholarship.title}`}
				>
					{scholarship.liked ? <FavoriteRoundedIcon /> : <FavoriteBorderRoundedIcon />}
				</IconButton>
				{scholarship.country && (
					<span className="scholarship-home-country">
						{scholarship.countryCode && <span className={`fi fi-${scholarship.countryCode}`} aria-hidden="true" />}
						{scholarship.country}
					</span>
				)}
				{scholarship.logo && (
					<span className="scholarship-home-logo">
						<img
							src={scholarship.logo}
							alt={`${scholarship.title} logo`}
							onError={(event) => { event.currentTarget.parentElement?.setAttribute('hidden', ''); }}
						/>
					</span>
				)}
			</Box>

			<Box component="div" className="info">
				<strong className="title" onClick={pushDetailHandler}>{homepageTitle}</strong>
				{homepageProvider && (
					<div className="scholarship-home-provider-body">
						<AccountBalanceOutlinedIcon aria-hidden="true" />
						<span>{homepageProvider}</span>
					</div>
				)}
				<div className="scholarship-home-chips">
					{primaryDegree && <span>{primaryDegree}</span>}
					{additionalDegreeCount > 0 && <span>+{additionalDegreeCount}</span>}
					{scholarshipType && <span>{scholarshipType}</span>}
				</div>
				{scholarship.description && <p className="scholarship-home-description">{scholarship.description}</p>}
				<div className="scholarship-home-footer">
					<div className="scholarship-home-stats">
						<span><CalendarMonthOutlinedIcon aria-hidden="true" />{deadlineLabel(scholarship.original.applicationDeadline, router.locale)}</span>
						<span><RemoveRedEyeIcon aria-hidden="true" />{scholarship.views || 0}</span>
					</div>
					<button type="button" className="scholarship-cta" onClick={pushDetailHandler}>
						View Details <ArrowForwardRoundedIcon aria-hidden="true" />
					</button>
				</div>
			</Box>
		</Stack>
	);
};

export default PopularPropertyCard;
