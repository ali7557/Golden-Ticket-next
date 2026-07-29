import React from 'react';
import Link from 'next/link';
import IconButton from '@mui/material/IconButton';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { Member } from '../../types/member/member';
import { getMemberImageSrc } from '../../utils';

interface AgentCardProps {
	agent: Member;
	likeMemberHandler: (user: any, id: string) => Promise<void>;
	index?: number;
}

const AgentCard = ({ agent, likeMemberHandler, index = 0 }: AgentCardProps) => {
	const user = useReactiveVar(userVar);
	const imagePath = getMemberImageSrc(agent.memberImage);
	const mentorName = agent.memberFullName?.trim() || agent.memberNick;
	const address = agent.memberAddress?.trim();
	const description = agent.memberDesc?.trim();
	const profileHref = {
		pathname: '/agent/detail',
		query: { agentId: agent._id },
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
					<IconButton
						className="mentor-like-button"
						onClick={() => likeMemberHandler(user, agent._id)}
						aria-label={agent.meLiked?.[0]?.myFavorite ? `Unlike ${mentorName}` : `Like ${mentorName}`}
					>
						{agent.meLiked?.[0]?.myFavorite ? (
							<FavoriteRoundedIcon aria-hidden="true" />
						) : (
							<FavoriteBorderRoundedIcon aria-hidden="true" />
						)}
					</IconButton>
				</div>

				{address && (
					<p className="mentor-card-location">
						<PlaceOutlinedIcon aria-hidden="true" />
						{address}
					</p>
				)}

				{description && <p className="mentor-card-description">{description}</p>}

				<div className="mentor-card-footer">
					<div className="mentor-card-metrics" aria-label={`${agent.memberViews} views and ${agent.memberLikes} likes`}>
						<span>
							<RemoveRedEyeOutlinedIcon aria-hidden="true" />
							{agent.memberViews}
						</span>
						<span>
							<FavoriteBorderRoundedIcon aria-hidden="true" />
							{agent.memberLikes}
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
