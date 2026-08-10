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

interface PopularPropertyCardProps {
	property: Property;
	likePropertyHandler: (user: T, id: string) => Promise<void>;
}

const formatValue = (value?: string) =>
	value?.toLowerCase().replace(/_/g, ' ').replace(/\b\w/g, (character) => character.toUpperCase());

const deadlineLabel = (deadline?: Date) => {
	if (!deadline) return 'Varies';
	return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(deadline));
};

const PopularPropertyCard = ({ property, likePropertyHandler }: PopularPropertyCardProps) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const scholarship = toScholarshipCardViewModel(property);
	const scholarshipType = formatValue(scholarship.original.scholarshipType);

	const pushDetailHandler = async () => {
		await router.push({ pathname: '/property/detail', query: { id: scholarship.id } });
	};

	return (
		<Stack component="article" className="popular-card-box scholarship-home-card">
			<Box component="div" className="card-img" onClick={pushDetailHandler}>
				<img
					className="scholarship-home-image"
					src={scholarship.image}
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
				<strong className="title" onClick={pushDetailHandler}>{scholarship.title}</strong>
				{scholarship.provider && (
					<div className="scholarship-home-provider">
						<AccountBalanceOutlinedIcon aria-hidden="true" />
						<span>{scholarship.provider}</span>
					</div>
				)}
				<div className="scholarship-home-chips">
					{scholarship.degrees?.map((degree) => <span key={degree}>{degree}</span>)}
					{scholarshipType && <span>{scholarshipType}</span>}
					{scholarship.funding && <span>{scholarship.funding}</span>}
				</div>
				{scholarship.description && <p className="scholarship-home-description">{scholarship.description}</p>}
				<div className="scholarship-home-footer">
					<div className="scholarship-home-stats">
						<span><CalendarMonthOutlinedIcon aria-hidden="true" />{deadlineLabel(scholarship.original.applicationDeadline)}</span>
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
