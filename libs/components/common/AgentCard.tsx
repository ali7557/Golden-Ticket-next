import React from 'react';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import LanguageOutlinedIcon from '@mui/icons-material/LanguageOutlined';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import { PublicMentorProfile } from '../../types/mentor/mentor';
import { getMemberImageSrc } from '../../utils';

interface AgentCardProps {
	mentor: PublicMentorProfile;
	index?: number;
}

const AgentCard = ({ mentor, index = 0 }: AgentCardProps) => {
	const imagePath = getMemberImageSrc(mentor.member.memberImage);
	const mentorName = mentor.member.memberFullName?.trim() || mentor.member.memberNick;
	const address = mentor.homeCountry?.trim();
	const description = mentor.biography?.trim();
	const expertiseCount = mentor.expertise?.length || 0;
	const languageCount = mentor.languages?.length || 0;
	const profileHref = {
		pathname: '/agent/detail',
		query: { agentId: mentor.member._id },
	};

	return (
		<article className="mentor-story-card" style={{ '--mentor-card-index': index } as React.CSSProperties}>
			<Link href={profileHref} className="mentor-card-image-link" aria-label={`View ${mentorName}'s profile`}>
				<img className="mentor-card-image" src={imagePath} alt="" loading="lazy" />
				<span className="mentor-card-image-shade" aria-hidden="true" />
			</Link>

			<div className="mentor-card-content">
				<div className="mentor-card-heading">
					<div>
						<Link href={profileHref} className="mentor-card-name">
							{mentorName}
						</Link>
						<span className="mentor-card-role">Mentor</span>
					</div>
				</div>

				{address && (
					<p className="mentor-card-location">
						<PlaceOutlinedIcon aria-hidden="true" />
						{address}
					</p>
				)}

				{description && <p className="mentor-card-description">{description}</p>}

				<div className="mentor-card-footer">
					<div
						className="mentor-card-metrics"
						aria-label={`${expertiseCount} expertise areas and ${languageCount} languages`}
					>
						<span>
							<PsychologyOutlinedIcon aria-hidden="true" />
							{expertiseCount}
						</span>
						<span>
							<LanguageOutlinedIcon aria-hidden="true" />
							{languageCount}
						</span>
					</div>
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
