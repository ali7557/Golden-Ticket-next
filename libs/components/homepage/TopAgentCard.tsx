import React from 'react';
import Link from 'next/link';
import { useQuery } from '@apollo/client';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { PublicMentorDetail, PublicMentorProfile } from '../../types/mentor/mentor';
import { getMemberImageSrc } from '../../utils';
import { isCountryCode } from '../../constants/countries';
import { REACT_APP_API_URL } from '../../config';
import { resolveScholarshipLogo } from '../property/ScholarshipCard';
import { GET_MENTOR_DETAIL } from '../../../apollo/user/query';

interface TopAgentProps {
	mentor: PublicMentorProfile;
}

const TopAgentCard = ({ mentor }: TopAgentProps) => {
	const { member } = mentor;
	const { data } = useQuery<{ getMentorDetail: PublicMentorDetail }>(GET_MENTOR_DETAIL, {
		variables: { memberId: member._id },
	});
	const displayName = member.memberFullName?.trim() || member.memberNick;
	const scholarship = data?.getMentorDetail?.experiences?.[0]?.scholarship;
	const scholarshipName = scholarship?.scholarshipTitle?.trim();
	const scholarshipLogo = scholarship?.scholarshipLogo
		? `${REACT_APP_API_URL}/${scholarship.scholarshipLogo.replace(/^\/+/, '')}`
		: resolveScholarshipLogo(scholarshipName, scholarship?.providerName);
	const image = getMemberImageSrc(member.memberImage);
	const address = mentor.homeCountry?.trim();
	const code = address && isCountryCode(address.toUpperCase()) ? address.toLowerCase() : undefined;
	const fallbackImage = !member.memberImage?.trim();
	const expertise = mentor.expertise
		?.map((item) => item.trim())
		.filter(Boolean)
		.slice(0, 2)
		.join(' · ');
	const hasMobileMeta = Boolean(expertise);

	return (
		<Link
			href={`/agent/detail?agentId=${member._id}`}
			className={`top-agent-card top-agent-card-supporting${hasMobileMeta ? ' has-mobile-meta' : ''}`}
		>
			<div className={`mentor-image-wrap${fallbackImage ? ' is-fallback' : ''}`}>
				<img
					src={image}
					alt={`${member.memberFullName?.trim() || member.memberNick || 'Mentor'} profile`}
					loading="lazy"
					style={{ objectPosition: 'center top' }}
				/>
			</div>
			<div className="mentor-card-copy">
				<div className="mentor-card-identity">
					<strong>{displayName}</strong>
					{address && (
						<span className="mentor-address">
							{code && <i className={`fi fi-${code}`} aria-hidden="true" />}
							{address}
						</span>
					)}
				</div>
				{hasMobileMeta && (
					<div className="mentor-mobile-meta">
						{expertise && <span className="mentor-expertise">{expertise}</span>}

					</div>
				)}
				{scholarshipName && scholarshipLogo && (
					<div className="mentor-scholarship-credential">
						<span className="mentor-scholarship-image">
							<img src={scholarshipLogo} alt={`${scholarshipName} logo`} loading="lazy" />
						</span>
						<div>
							<strong>{scholarshipName}</strong>
							<span>Scholarship Recipient</span>
						</div>
					</div>
				)}
				<div className="mentor-card-footer">
					<span className="mentor-profile-link">
						View profile <ArrowForwardRoundedIcon />
					</span>
				</div>
			</div>
		</Link>
	);
};

export default TopAgentCard;
