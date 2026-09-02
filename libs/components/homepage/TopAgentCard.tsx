import React from 'react';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { PublicMentorProfile } from '../../types/mentor/mentor';
import { getMemberImageSrc } from '../../utils';
import { isCountryCode } from '../../constants/countries';

interface TopAgentProps {
	mentor: PublicMentorProfile;
}

const HOME_MENTOR_SCHOLARSHIPS: Record<string, { name: string; image: string; portraitPosition: string }> = {
	'6a84471f95fdaacf68aff6fe': { name: 'Australia Awards', image: '/img/schoolarship/australia.jpg', portraitPosition: 'center top' },
	'6a7b0268964337395cc211f3': { name: 'Global Korea Scholarship', image: '/img/schoolarship/gks.jpg', portraitPosition: 'center top' },
	'6a81a188b68d390aa7f9eb5d': { name: 'Global Korea Scholarship', image: '/img/schoolarship/gks.jpg', portraitPosition: 'center top' },
	'6a843c7995fdaacf68aff6cc': { name: 'Fulbright', image: '/img/schoolarship/fulbright.jpg', portraitPosition: 'center top' },
};

const TopAgentCard = ({ mentor }: TopAgentProps) => {
	const { member } = mentor;
	const displayName = member.memberFullName?.trim() || member.memberNick;
	const scholarship = HOME_MENTOR_SCHOLARSHIPS[member._id];
	const image = getMemberImageSrc(member.memberImage);
	const address = mentor.homeCountry?.trim();
	const code = address && isCountryCode(address.toUpperCase()) ? address.toLowerCase() : undefined;
	const fallbackImage = !member.memberImage?.trim();

	return (
		<Link
			href={`/agent/detail?agentId=${member._id}`}
			className="top-agent-card top-agent-card-supporting"
		>
			<div className={`mentor-image-wrap${fallbackImage ? ' is-fallback' : ''}`}>
				<img src={image} alt={`${member.memberFullName?.trim() || member.memberNick || 'Mentor'} profile`} loading="lazy" style={{ objectPosition: scholarship?.portraitPosition || 'center top' }} />
			</div>
			<div className="mentor-card-copy">
				<div className="mentor-card-identity">
					<strong>{displayName}</strong>
					{address && <span className="mentor-address">{code && <i className={`fi fi-${code}`} aria-hidden="true" />}{address}</span>}
				</div>
				<div className="mentor-scholarship-credential">
					{scholarship ? (
						<span className="mentor-scholarship-image"><img src={scholarship.image} alt="" /></span>
					) : (
						<span className="mentor-scholarship-mark" aria-hidden="true"><SchoolOutlinedIcon /></span>
					)}
					<div>
						<strong>{scholarship?.name || 'Scholarship recipient'}</strong>
						{scholarship && <span>Scholarship recipient</span>}
					</div>
				</div>
				<div className="mentor-card-footer">
					<span className="mentor-profile-link">View profile <ArrowForwardRoundedIcon /></span>
				</div>
			</div>
		</Link>
	);
};

export default TopAgentCard;
