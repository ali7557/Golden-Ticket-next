import React, { useState } from 'react';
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

const HOMEPAGE_MENTOR_IDS = [
	'6a81a188b68d390aa7f9eb5d', // Guzal
	'6a84430395fdaacf68aff6e9', // Emre Yildiz
	'6a84367d95fdaacf68aff6be', // Amina Rahman
	'6a843c7995fdaacf68aff6cc', // Arjun Mehta
];

const TopAgents = ({ initialInput }: TopAgentsProps) => {
	const [mentorProfiles, setMentorProfiles] = useState<PublicMentorProfile[]>([]);
	const { loading, error } = useQuery(GET_MENTORS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setMentorProfiles(data?.getMentors?.list || []),
	});
	const mentorsByMemberId = new Map(
		mentorProfiles.filter(Boolean).map((mentor) => [mentor.memberId, mentor]),
	);
	const mentors = HOMEPAGE_MENTOR_IDS
		.map((memberId) => mentorsByMemberId.get(memberId))
		.filter((mentor): mentor is PublicMentorProfile => Boolean(mentor));

	return (
		<Stack component="section" className="top-agents" aria-labelledby="top-mentors-title">
			<Stack className="container">
				<Stack className="info-box">
					<Box component="div" className="left">
						<span id="top-mentors-title" className="section-eyebrow">MENTOR COMMUNITY</span>

						<p className="mentor-description">Get guidance from students who've been through the process.</p>
					</Box>
					<Link href="/agent" className="mentors-link">View all mentors</Link>
				</Stack>
				{loading && !mentors.length ? (
					<div className="homepage-data-state" aria-live="polite">Loading mentors...</div>
				) : error && !mentors.length ? (
					<div className="homepage-data-state" role="alert">Mentors are temporarily unavailable.</div>
				) : !mentors.length ? (
					<div className="homepage-data-state">No mentors are available yet.</div>
				) : <div className="mentor-spotlight">
					<TopAgentCard mentor={mentors[0]} />
					{mentors.length > 1 && (
						<div className="mentor-supporting-grid">
							{mentors.slice(1).map((mentor) => <TopAgentCard mentor={mentor} key={mentor._id} />)}
						</div>
					)}
				</div>}
			</Stack>
		</Stack>
	);
};

TopAgents.defaultProps = {
	initialInput: { page: 1, limit: 10 },
};

export default TopAgents;
