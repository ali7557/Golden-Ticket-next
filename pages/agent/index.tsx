import React, { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Alert, AlertTitle, Pagination, Snackbar } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ManageSearchRoundedIcon from '@mui/icons-material/ManageSearchRounded';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import FlightTakeoffOutlinedIcon from '@mui/icons-material/FlightTakeoffOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import TranslateOutlinedIcon from '@mui/icons-material/TranslateOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import ScienceOutlinedIcon from '@mui/icons-material/ScienceOutlined';
import { useQuery } from '@apollo/client';
import AgentCard from '../../libs/components/common/AgentCard';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { PublicMentorProfile } from '../../libs/types/mentor/mentor';
import { GET_MENTORS } from '../../apollo/user/query';
import { T } from '../../libs/types/common';
import { getMemberImageSrc } from '../../libs/utils';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const discoveryTopics = [
	{ label: 'Studying Abroad', icon: FlightTakeoffOutlinedIcon },
	{ label: 'Admissions', icon: SchoolOutlinedIcon },
	{ label: 'Language', icon: TranslateOutlinedIcon },
	{ label: 'Career', icon: WorkOutlineOutlinedIcon },
	{ label: 'Research', icon: ScienceOutlinedIcon },
];

const mentorValues = [
	{ title: 'Real experience', copy: 'From people who have been there', icon: AutoStoriesOutlinedIcon },
	{ title: 'Diverse expertise', copy: 'Across many fields and backgrounds', icon: Diversity3OutlinedIcon },
	{ title: 'Personalised guidance', copy: 'Tailored to your goals and situation', icon: HandshakeOutlinedIcon },
	{ title: 'Safe & respectful', copy: 'A trusted community that respects everyone', icon: LockOutlinedIcon },
];

interface MentorListingInquiry {
	page: number;
	limit: number;
}

const parseInquiry = (
	value: string | string[] | undefined,
	fallback: MentorListingInquiry,
): MentorListingInquiry => {
	if (typeof value !== 'string') return fallback;

	try {
		const parsed = JSON.parse(value) as Partial<MentorListingInquiry>;
		return {
			page: typeof parsed.page === 'number' && parsed.page > 0 ? parsed.page : fallback.page,
			limit: typeof parsed.limit === 'number' && parsed.limit > 0 ? parsed.limit : fallback.limit,
		};
	} catch {
		return fallback;
	}
};

interface AgentListProps {
	initialInput: MentorListingInquiry;
}

const AgentList: NextPage<AgentListProps> = ({ initialInput }) => {
	const router = useRouter();
	const initialInquiry = useMemo(
		() => parseInquiry(router.query.input, initialInput),
		[initialInput, router.query.input],
	);
	const [searchFilter, setSearchFilter] = useState<MentorListingInquiry>(initialInquiry);
	const [mentors, setMentors] = useState<PublicMentorProfile[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(initialInquiry.page || 1);
	const [matchingNoticeOpen, setMatchingNoticeOpen] = useState(false);

	const {
		loading: getMentorsLoading,
		error: getMentorsError,
		refetch: getMentorsRefetch,
	} = useQuery(GET_MENTORS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMentors(data?.getMentors?.list || []);
			setTotal(data?.getMentors?.metaCounter?.[0]?.total || 0);
		},
	});

	useEffect(() => {
		if (!router.isReady) return;

		if (typeof router.query.input !== 'string') {
			void router.replace({ pathname: '/agent', query: { input: JSON.stringify(initialInput) } }, undefined, {
				scroll: false,
			});
			return;
		}

		const nextInquiry = parseInquiry(router.query.input, initialInput);
		setSearchFilter(nextInquiry);
		setCurrentPage(nextInquiry.page || 1);
	}, [initialInput, router.isReady, router.query.input]);

	const pushFilter = async (nextFilter: MentorListingInquiry) => {
		setSearchFilter(nextFilter);
		setCurrentPage(nextFilter.page || 1);
		await router.push({ pathname: '/agent', query: { input: JSON.stringify(nextFilter) } }, undefined, {
			scroll: false,
		});
	};

	const paginationChangeHandler = async (_event: ChangeEvent<unknown>, value: number) => {
		await pushFilter({ ...searchFilter, page: value });
	};

	const totalPages = Math.ceil(total / searchFilter.limit);
	const networkAvatarSources = mentors
		.slice(0, 5)
		.map((mentor) => getMemberImageSrc(mentor.member.memberImage));

	return (
		<main className="mentors-page">
			<section className="mentors-shell">
				<section className="mentors-hero" aria-labelledby="mentors-page-title">
					<div className="mentors-hero-visual">
						<img src="/img/hero/mentorhero-wide.jpg" alt="" />
					</div>
					<div className="mentors-hero-copy">
						<nav className="mentors-breadcrumb" aria-label="Breadcrumb">
							<Link href="/">Home</Link>
							<span aria-hidden="true">/</span>
							<span>Mentors</span>
						</nav>
						<h1 id="mentors-page-title">Mentor Directory</h1>
						<p>Learn from people who have already walked the path.</p>
					</div>
				</section>

				<aside className="mentor-network-strip" aria-labelledby="mentor-network-strip-title">
					<div className="mentor-network-strip-copy">
						<span id="mentor-network-strip-title">Mentor Network</span>
						<p>Connect with experienced mentors from around the world.</p>
					</div>
					<div className="mentor-network-avatars" aria-hidden="true">
						{networkAvatarSources.map((source, index) => (
							<span className="mentor-network-avatar" key={`network-avatar-${index}`}>
								<img src={source} alt="" />
							</span>
						))}
					</div>
					<a className="mentor-explore-link" href="#mentor-discovery">
						Explore Mentors
						<ArrowForwardRoundedIcon aria-hidden="true" />
					</a>
				</aside>

				<section className="mentor-discovery-board" id="mentor-discovery" aria-labelledby="mentor-discovery-title">
					<div className="mentor-discovery-heading">
						<div className="mentor-discovery-copy">
							<span>Discover by your goals</span>
							<h2 id="mentor-discovery-title">What do you need guidance on?</h2>
							<p>Choose a goal to see mentors who can help.</p>
						</div>
						<aside className="mentor-search-note" aria-label="Mentor search availability">
							<span className="mentor-search-note-icon" aria-hidden="true"><AutoAwesomeOutlinedIcon /></span>
							<div>
								<strong>Mentor search is coming soon</strong>
								<p>We’re preparing a faster way to find mentors by experience, study goals, language, and field.</p>
							</div>
							<span className="mentor-search-status">Coming soon</span>
						</aside>
					</div>
					<div className="mentor-discovery-topics" aria-label="Mentor guidance topics">
						{discoveryTopics.map(({ label, icon: Icon }) => <span key={label}><Icon aria-hidden="true" /><strong>{label}</strong><small>Get guidance <ArrowForwardRoundedIcon aria-hidden="true" /></small></span>)}
					</div>
				</section>

				<section className="mentor-stories" aria-labelledby="mentor-stories-title">
					<div className="mentor-section-heading">
						<div>
							<span>Guidance grounded in experience</span>
							<h2 id="mentor-stories-title">Stories from our mentors</h2>
							<p>Explore real profiles and find someone whose experience speaks to your next step.</p>
						</div>
					</div>

					{getMentorsLoading && mentors.length === 0 ? (
						<div className="mentor-grid" aria-label="Loading mentors">
							{Array.from({ length: 8 }).map((_, index) => (
								<div className="mentor-card-skeleton" key={index} aria-hidden="true">
									<div />
									<span />
									<span />
									<span />
								</div>
							))}
						</div>
					) : getMentorsError ? (
						<div className="mentor-results-state" role="alert">
							<ErrorOutlineRoundedIcon aria-hidden="true" />
							<h3>We couldn’t load mentors</h3>
							<p>Please check your connection and try again.</p>
							<button type="button" onClick={() => void getMentorsRefetch({ input: searchFilter })}>
								Try again
							</button>
						</div>
					) : mentors.length === 0 ? (
						<div className="mentor-results-state">
							<ManageSearchRoundedIcon aria-hidden="true" />
							<h3>No mentors available yet</h3>
							<p>Verified mentors will appear here when their profiles become active.</p>
						</div>
					) : (
						<div className="mentor-grid" aria-busy={getMentorsLoading}>
							{mentors.map((mentor, index) => (
								<AgentCard mentor={mentor} index={index} key={mentor._id} />
							))}
							<article className="mentor-journey-card">
								<div>
									<span>Your next step</span><h3>Your journey<br />is easier together.</h3>
									<p>We’ll connect you with mentors who have walked the path and can help you reach your goals.</p>
									<button type="button" onClick={() => setMatchingNoticeOpen(true)}>Request a Mentor <ArrowForwardRoundedIcon aria-hidden="true" /></button>
								</div>
							</article>
						</div>
					)}

					{mentors.length > 0 && (
						<div className="mentor-pagination">
							{totalPages > 1 && (
								<Pagination
									page={currentPage}
									count={totalPages}
									onChange={paginationChangeHandler}
									shape="rounded"
									color="primary"
								/>
							)}
							<span>
								{total} mentor{total === 1 ? '' : 's'} available
							</span>
						</div>
					)}
				</section>



				<section className="mentor-value-strip" aria-label="Golden Ticket mentoring values">
					{mentorValues.map(({ title, copy, icon: Icon }) => (
						<div key={title}>
							<Icon aria-hidden="true" />
							<span><strong>{title}</strong><small>{copy}</small></span>
						</div>
					))}
				</section>
			</section>

			<Snackbar
				open={matchingNoticeOpen}
				autoHideDuration={5000}
				onClose={() => setMatchingNoticeOpen(false)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
			>
				<Alert severity="info" onClose={() => setMatchingNoticeOpen(false)}>
					<AlertTitle>Mentor Matching</AlertTitle>
					Mentor requests will be available soon. You can continue exploring mentor profiles.
				</Alert>
			</Snackbar>
		</main>
	);
};

AgentList.defaultProps = {
	initialInput: {
		page: 1,
		limit: 10,
	},
};

export default withLayoutBasic(AgentList);
