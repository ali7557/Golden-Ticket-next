import React from 'react';
import { useRouter } from 'next/router';
import { Stack } from '@mui/material';
import { Member } from '../../types/member/member';
import { getMemberImageSrc } from '../../utils';
import { MemberStatus } from '../../enums/member.enum';

interface TopAgentProps {
	agent: Member;
}
const TopAgentCard = (props: TopAgentProps) => {
	const { agent } = props;
	const router = useRouter();
	const agentImage = getMemberImageSrc(agent?.memberImage);
	const statusLabels: Record<MemberStatus, string> = {
		[MemberStatus.ACTIVE]: 'Active',
		[MemberStatus.BLOCK]: 'Blocked',
		[MemberStatus.DELETE]: 'Deleted',
	};
	const address = agent?.memberAddress?.trim();

	/** HANDLERS **/

	return (
		<Stack
			className="top-agent-card"
			role="link"
			tabIndex={0}
			onClick={() => router.push(`/agent/detail?agentId=${agent?._id}`)}
			onKeyDown={(event) => {
				if (event.key === 'Enter' || event.key === ' ') {
					event.preventDefault();
					router.push(`/agent/detail?agentId=${agent?._id}`);
				}
			}}
		>
			<div className="mentor-image-wrap">
				<img src={agentImage} alt={`${agent?.memberNick || 'Mentor'} profile`} loading="lazy" />
				<span className={`mentor-status status-${agent?.memberStatus?.toLowerCase()}`}>
					{statusLabels[agent?.memberStatus] || 'Status unavailable'}
				</span>
			</div>
			<strong>{agent?.memberNick}</strong>
			{address && <span className="mentor-address">{address}</span>}
		</Stack>
	);
};

export default TopAgentCard;
