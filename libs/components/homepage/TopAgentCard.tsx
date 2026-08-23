import React from 'react';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { PublicMentorProfile } from '../../types/mentor/mentor';
import { getMemberImageSrc } from '../../utils';
import { isCountryCode } from '../../constants/countries';

interface TopAgentProps {
	mentor: PublicMentorProfile;
}

const TopAgentCard = ({ mentor }: TopAgentProps) => {
	const { member } = mentor;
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
				<img src={image} alt={`${member.memberFullName?.trim() || member.memberNick || 'Mentor'} profile`} loading="lazy" />
			</div>
			<div className="mentor-card-copy">
				<div>
					<strong>{member.memberFullName?.trim() || member.memberNick}</strong>
					{address && <span className="mentor-address">{code && <i className={`fi fi-${code}`} aria-hidden="true" />}{address}</span>}
				</div>
				<div className="mentor-card-footer">
					<span className="mentor-status status-active">Active</span>
					<span className="mentor-profile-link">View profile <ArrowForwardRoundedIcon /></span>
				</div>
			</div>
		</Link>
	);
};

export default TopAgentCard;
