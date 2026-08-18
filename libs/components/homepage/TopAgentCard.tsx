import React from 'react';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Member } from '../../types/member/member';
import { getMemberImageSrc } from '../../utils';
import { MemberStatus } from '../../enums/member.enum';
import { isCountryCode } from '../../constants/countries';

interface TopAgentProps {
	agent: Member;
	featured?: boolean;
}

const TopAgentCard = ({ agent, featured = false }: TopAgentProps) => {
	const image = getMemberImageSrc(agent?.memberImage);
	const address = agent?.memberAddress?.trim();
	const code = address && isCountryCode(address.toUpperCase()) ? address.toLowerCase() : undefined;
	const active = agent?.memberStatus === MemberStatus.ACTIVE;
	const fallbackImage = !agent?.memberImage?.trim();

	return (
		<Link
			href={`/agent/detail?agentId=${agent?._id}`}
			className={`top-agent-card ${featured ? 'top-agent-card-featured' : 'top-agent-card-supporting'}`}
		>
			<div className={`mentor-image-wrap${fallbackImage ? ' is-fallback' : ''}`}>
				<img src={image} alt={`${agent?.memberFullName || agent?.memberNick || 'Mentor'} profile`} loading="lazy" />
				{featured && <span className="featured-mentor-badge">Featured mentor</span>}
			</div>
			<div className="mentor-card-copy">
				<div>
					<strong>{agent?.memberFullName || agent?.memberNick}</strong>
					{address && <span className="mentor-address">{code && <i className={`fi fi-${code}`} aria-hidden="true" />}{address}</span>}
				</div>
				<div className="mentor-card-footer">
					<span className={`mentor-status ${active ? 'status-active' : ''}`}>{active ? 'Active' : 'Status unavailable'}</span>
					<span className="mentor-profile-link">View profile <ArrowForwardRoundedIcon /></span>
				</div>
			</div>
		</Link>
	);
};

export default TopAgentCard;
