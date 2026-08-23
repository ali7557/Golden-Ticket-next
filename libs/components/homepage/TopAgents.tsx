import React, { useMemo, useState } from 'react';
import { Stack, Box } from '@mui/material';
import Link from 'next/link';
import TopAgentCard from './TopAgentCard';
import { PublicMentorProfile } from '../../types/mentor/mentor';
import { GET_MENTORS } from '../../../apollo/user/query';
import { useQuery } from '@apollo/client';
import { T } from '../../types/common';

interface TopAgentsProps {
	initialInput: { page: number; limit: number };
}

const TopAgents = ({ initialInput }: TopAgentsProps) => {
	const [mentorProfiles, setMentorProfiles] = useState<PublicMentorProfile[]>([]);
	const { loading } = useQuery(GET_MENTORS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setMentorProfiles(data?.getMentors?.list || []),
	});
	const mentors = useMemo(
		() => Array.from(new Map(mentorProfiles.filter(Boolean).map((mentor) => [mentor.memberId, mentor])).values()).slice(0, 4),
		[mentorProfiles],
	);

	if (loading && !mentors.length) return null;
	if (!mentors.length) return null;

	return (
		<Stack component="section" className="top-agents" aria-labelledby="top-mentors-title">
			<Stack className="container">
				<Stack className="info-box">
					<Box component="div" className="left">
						<span className="section-eyebrow">MENTOR COMMUNITY</span>
						<h2 id="top-mentors-title">Real guidance from people who've been there.</h2>
						<p className="mentor-description">Connect with scholarship recipients and international students studying around the world.</p>
					</Box>
					<Link href="/agent" className="mentors-link">View all mentors</Link>
				</Stack>
				<div className="mentor-spotlight">
					<TopAgentCard mentor={mentors[0]} />
					{mentors.length > 1 && (
						<div className="mentor-supporting-grid">
							{mentors.slice(1).map((mentor) => <TopAgentCard mentor={mentor} key={mentor._id} />)}
						</div>
					)}
				</div>
			</Stack>
		</Stack>
	);
};

TopAgents.defaultProps = {
	initialInput: { page: 1, limit: 10 },
};

export default TopAgents;
