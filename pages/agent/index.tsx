import React, { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Alert, AlertTitle, Button, Pagination, Snackbar, Tooltip } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ManageSearchRoundedIcon from '@mui/icons-material/ManageSearchRounded';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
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

const unavailableMentorMetadata =
	'This mentor profile filter will be available when structured mentor metadata is added.';

const discoveryCards = [
	{ title: 'Study Level', copy: 'Bachelor’s · Master’s · PhD', icon: SchoolOutlinedIcon },
	{ title: 'Country', copy: 'Where mentors have studied or lived', icon: PublicOutlinedIcon },
	{ title: 'Guidance Area', copy: 'Admissions · Research · Language · Career', icon: PsychologyOutlinedIcon },
];
const presentationPills = [
	'Bachelor’s',
	'Master’s',
	'PhD',
	'USA',
	'UK',
	'Japan',
	'Australia',
	'Engineering',
	'Business',
	'Research',
];

const trustIndicators = [
	{ label: 'Real experience', icon: AutoStoriesOutlinedIcon },
	{ label: 'Human connection', icon: Diversity3OutlinedIcon },
	{ label: 'Personal guidance', icon: PsychologyOutlinedIcon },
];

const mentorValues = [
	{ title: 'Real experience', icon: AutoStoriesOutlinedIcon },
	{ title: 'Diverse expertise', icon: Diversity3OutlinedIcon },
	{ title: 'Personalised guidance', icon: HandshakeOutlinedIcon },
	{ title: 'Safe and respectful', icon: LockOutlinedIcon },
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
	const networkAvatarSources = Array.from({ length: 6 }, (_, index) =>
		getMemberImageSrc(mentors[index]?.member.memberImage),
	);

	return (
		<main className="mentors-page">
			<section className="mentors-shell">
				<section className="mentors-hero" aria-labelledby="mentors-page-title">
					<div className="mentors-hero-visual">
						<img src="/img/hero/photo0.jpg" alt="" />
					</div>
					<div className="mentors-hero-copy">
						<nav className="mentors-breadcrumb" aria-label="Breadcrumb">
							<Link href="/">Home</Link>
							<span aria-hidden="true">/</span>
							<span>Mentors</span>
						</nav>
						<span className="mentors-hero-eyebrow">Mentor Network</span>
						<h1 id="mentors-page-title">Guidance from people who’ve already taken the journey.</h1>
						<p>
							Discover students, graduates and professionals who can share practical experience and help you move
							forward.
						</p>

						<div className="mentor-trust-list" aria-label="Mentor guidance values">
							{trustIndicators.map(({ label, icon: Icon }) => (
								<span key={label}>
									<Icon aria-hidden="true" />
									{label}
								</span>
							))}
						</div>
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
						<div>
							<span>Discover your fit</span>
							<h2 id="mentor-discovery-title">Find the right mentor</h2>
						</div>
						<p>Search real mentor profiles or explore the kinds of guidance coming as profile data grows.</p>
					</div>

					<div className="mentor-discovery-cards" aria-label="Upcoming mentor discovery filters">
						{discoveryCards.map(({ title, copy, icon: Icon }) => (
							<Tooltip title={unavailableMentorMetadata} arrow key={title}>
								<article
									className="mentor-discovery-card"
									aria-disabled="true"
									aria-label={`${title}. ${copy}. ${unavailableMentorMetadata}`}
									tabIndex={0}
								>
									<span aria-hidden="true">
										<Icon />
									</span>
									<div>
										<strong>{title}</strong>
										<p>{copy}</p>
									</div>
								</article>
							</Tooltip>
						))}
					</div>

					<form className="mentor-discovery-toolbar" onSubmit={(event) => event.preventDefault()}>
						<Tooltip title="Mentor keyword search will be available when the public mentor API supports it." arrow>
							<label className="mentor-keyword-field" aria-disabled="true">
								<span className="sr-only">Search mentors</span>
								<SearchRoundedIcon aria-hidden="true" />
								<input
									type="search"
									value=""
									placeholder="Search mentors by name or keyword"
									disabled
								/>
							</label>
						</Tooltip>
						<div className="mentor-sort-control">
							<span>Sort by</span>
							<Tooltip title="Mentor sorting will be available when the public mentor API supports it." arrow>
								<span>
									<Button disabled>Recent</Button>
								</span>
							</Tooltip>
						</div>
						<button className="mentor-search-button" type="submit" disabled aria-disabled="true">
							<SearchRoundedIcon aria-hidden="true" />
							Search
						</button>
					</form>

					<div className="mentor-editorial-categories" aria-label="Upcoming mentor categories">
						{presentationPills.map((pill) => (
							<Tooltip title={unavailableMentorMetadata} arrow key={pill}>
								<span
									className="mentor-editorial-category"
									aria-disabled="true"
									aria-label={`${pill}. ${unavailableMentorMetadata}`}
									tabIndex={0}
								>
									{pill}
								</span>
							</Tooltip>
						))}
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

				<section className="mentor-matching-cta" aria-labelledby="mentor-matching-title">
					<div>
						<span className="mentor-cta-icon" aria-hidden="true">
							<HandshakeOutlinedIcon />
						</span>
						<div>
							<h2 id="mentor-matching-title">Can’t find the right mentor?</h2>
							<p>Send a request and we’ll help match you with someone suited to your goals.</p>
						</div>
					</div>
					<button type="button" onClick={() => setMatchingNoticeOpen(true)}>
						Request a Mentor
						<ArrowForwardRoundedIcon aria-hidden="true" />
					</button>
				</section>

				<section className="mentor-value-strip" aria-label="Golden Ticket mentoring values">
					{mentorValues.map(({ title, icon: Icon }) => (
						<div key={title}>
							<Icon aria-hidden="true" />
							<strong>{title}</strong>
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
