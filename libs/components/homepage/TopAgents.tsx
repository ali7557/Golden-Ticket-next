import React, { useMemo, useState } from 'react';
import { Stack, Box } from '@mui/material';
import Link from 'next/link';
import TopAgentCard from './TopAgentCard';
import { Member } from '../../types/member/member';
import { AgentsInquiry } from '../../types/member/member.input';
import { GET_AGENTS } from '../../../apollo/user/query';
import { useQuery } from '@apollo/client';
import { T } from '../../types/common';

interface TopAgentsProps {
	initialInput: AgentsInquiry;
}

const TopAgents = ({ initialInput }: TopAgentsProps) => {
	const [topAgents, setTopAgents] = useState<Member[]>([]);
	const { loading } = useQuery(GET_AGENTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setTopAgents(data?.getAgents?.list || []),
	});
	const mentors = useMemo(
		() => Array.from(new Map(topAgents.filter(Boolean).map((agent) => [agent._id, agent])).values()).slice(0, 4),
		[topAgents],
	);

	if (loading && !mentors.length) return null;
	if (!mentors.length) return null;

	return (
		<Stack component="section" className="top-agents" aria-labelledby="top-mentors-title">
			<Stack className="container">
				<Stack className="info-box">
					<Box component="div" className="left">
						<span className="section-eyebrow">Mentor community</span>
						<h2 id="top-mentors-title">Meet mentors who’ve been there.</h2>
						<p>Connect with people who understand the study-abroad journey.</p>
					</Box>
					<Link href="/agent" className="mentors-link">View all mentors</Link>
				</Stack>
				<div className="mentor-spotlight">
					<TopAgentCard agent={mentors[0]} featured />
					{mentors.length > 1 && (
						<div className="mentor-supporting-grid">
							{mentors.slice(1).map((agent) => <TopAgentCard agent={agent} key={agent._id} />)}
						</div>
					)}
				</div>
			</Stack>
		</Stack>
	);
};

TopAgents.defaultProps = {
	initialInput: { page: 1, limit: 10, sort: 'memberRank', direction: 'DESC', search: {} },
};

export default TopAgents;
