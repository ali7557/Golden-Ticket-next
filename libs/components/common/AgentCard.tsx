import React from 'react';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import { PublicMentorProfile } from '../../types/mentor/mentor';
import { getMemberImageSrc } from '../../utils';
import { isCountryCode } from '../../constants/countries';

interface AgentCardProps {
	mentor: PublicMentorProfile;
	index?: number;
}

const regionNames = typeof Intl !== 'undefined' && 'DisplayNames' in Intl
	? new Intl.DisplayNames(['en'], { type: 'region' })
	: null;

const AgentCard = ({ mentor, index = 0 }: AgentCardProps) => {
	const imagePath = getMemberImageSrc(mentor.member.memberImage);
	const mentorName = mentor.member.memberFullName?.trim() || mentor.member.memberNick;
	const address = mentor.homeCountry?.trim();
	const countryCode = address && isCountryCode(address.toUpperCase()) ? address.toUpperCase() : undefined;
	const locationName = countryCode ? regionNames?.of(countryCode) ?? countryCode : address;
	const description = mentor.biography?.trim();
	const profileTags = [...(mentor.expertise || []), ...(mentor.languages || [])];
	const visibleTags = profileTags.slice(0, 2);
	const hiddenTagCount = Math.max(profileTags.length - visibleTags.length, 0);
	const profileHref = {
		pathname: '/agent/detail',
		query: { agentId: mentor.member._id },
	};

	return (
		<article className="mentor-story-card" style={{ '--mentor-card-index': index } as React.CSSProperties}>
			<Link href={profileHref} className="mentor-card-image-link" aria-label={`View ${mentorName}'s profile`}>
				<img className="mentor-card-image" src={imagePath} alt="" loading="lazy" />
				<span className="mentor-card-image-shade" aria-hidden="true" />
				<span className={`mentor-card-image-status${mentor.availableForMentoring ? ' is-available' : ''}`}>
					{mentor.availableForMentoring ? 'Available' : 'Unavailable'}
				</span>
			</Link>

			<div className="mentor-card-content">
				<div className="mentor-card-heading">
					<div>
						<div className="mentor-card-name-row">
							<Link href={profileHref} className="mentor-card-name">
								{mentorName}
							</Link>
							{locationName && <span className="mentor-card-location">
								{countryCode
									? <span className={`mentor-country-flag fi fi-${countryCode.toLowerCase()}`} aria-hidden="true" />
									: <PlaceOutlinedIcon aria-hidden="true" />}
								{locationName}
							</span>}
						</div>
						<span className="mentor-card-role">Mentor</span>
					</div>
				</div>

				{description && <p className="mentor-card-description">{description}</p>}
				{visibleTags.length > 0 && <div className="mentor-card-tags">
					{visibleTags.map((tag, tagIndex) => <span key={`${tag}-${tagIndex}`}>{tag}</span>)}
					{hiddenTagCount > 0 && <span>+{hiddenTagCount}</span>}
				</div>}

				<div className="mentor-card-footer">
					<Link href={profileHref} className="mentor-profile-link">
						View Profile
						<ArrowForwardRoundedIcon aria-hidden="true" />
					</Link>
				</div>
			</div>
		</article>
	);
};

export default AgentCard;
