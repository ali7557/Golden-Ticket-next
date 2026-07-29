import React, { ChangeEvent, FormEvent, MouseEvent, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Alert, AlertTitle, Button, Menu, MenuItem, Pagination, Snackbar, Tooltip } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ManageSearchRoundedIcon from '@mui/icons-material/ManageSearchRounded';
import PublicOutlinedIcon from '@mui/icons-material/PublicOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import VerifiedUserOutlinedIcon from '@mui/icons-material/VerifiedUserOutlined';
import { useMutation, useQuery } from '@apollo/client';
import AgentCard from '../../libs/components/common/AgentCard';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { Member } from '../../libs/types/member/member';
import { AgentsInquiry } from '../../libs/types/member/member.input';
import { Direction } from '../../libs/enums/common.enum';
import { Messages } from '../../libs/config';
import { LIKE_TARGET_MEMBER } from '../../apollo/user/mutation';
import { GET_AGENTS } from '../../apollo/user/query';
import { T } from '../../libs/types/common';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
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

const parseInquiry = (value: string | string[] | undefined, fallback: AgentsInquiry): AgentsInquiry => {
	if (typeof value !== 'string') return fallback;

	try {
		return JSON.parse(value) as AgentsInquiry;
	} catch {
		return fallback;
	}
};

const sortLabelFor = (input: AgentsInquiry) => {
	if (input.sort === 'memberLikes') return 'Likes';
	if (input.sort === 'memberViews') return 'Views';
	if (input.direction === Direction.ASC) return 'Oldest';
	return 'Recent';
};

interface AgentListProps {
	initialInput: AgentsInquiry;
}

const AgentList: NextPage<AgentListProps> = ({ initialInput }) => {
	const router = useRouter();
	const initialInquiry = useMemo(
		() => parseInquiry(router.query.input, initialInput),
		[initialInput, router.query.input],
	);
	const [searchFilter, setSearchFilter] = useState<AgentsInquiry>(initialInquiry);
	const [filterSortName, setFilterSortName] = useState(sortLabelFor(initialInquiry));
	const [sortingOpen, setSortingOpen] = useState(false);
	const [sortAnchor, setSortAnchor] = useState<null | HTMLElement>(null);
	const [agents, setAgents] = useState<Member[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(initialInquiry.page || 1);
	const [searchText, setSearchText] = useState(initialInquiry.search?.text || '');
	const [matchingNoticeOpen, setMatchingNoticeOpen] = useState(false);

	const [likeTargetMember] = useMutation(LIKE_TARGET_MEMBER);

	const {
		loading: getAgentsLoading,
		error: getAgentsError,
		refetch: getAgentsRefetch,
	} = useQuery(GET_AGENTS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setAgents(data?.getAgents?.list || []);
			setTotal(data?.getAgents?.metaCounter?.[0]?.total || 0);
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
		setSearchText(nextInquiry.search?.text || '');
		setCurrentPage(nextInquiry.page || 1);
		setFilterSortName(sortLabelFor(nextInquiry));
	}, [initialInput, router.isReady, router.query.input]);

	const pushFilter = async (nextFilter: AgentsInquiry) => {
		setSearchFilter(nextFilter);
		setCurrentPage(nextFilter.page || 1);
		setFilterSortName(sortLabelFor(nextFilter));
		await router.push({ pathname: '/agent', query: { input: JSON.stringify(nextFilter) } }, undefined, {
			scroll: false,
		});
	};

	const submitSearch = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmedSearch = searchText.trim();
		const nextSearch = { ...searchFilter.search };
		if (trimmedSearch) nextSearch.text = trimmedSearch;
		else delete nextSearch.text;
		await pushFilter({ ...searchFilter, page: 1, search: nextSearch });
	};

	const clearKeywordSearch = async () => {
		const nextSearch = { ...searchFilter.search };
		delete nextSearch.text;
		setSearchText('');
		await pushFilter({ ...searchFilter, page: 1, search: nextSearch });
	};

	const resetSupportedFilters = async () => {
		setSearchText('');
		await pushFilter({
			...initialInput,
			page: 1,
			search: { ...initialInput.search },
		});
	};

	const sortingClickHandler = (event: MouseEvent<HTMLElement>) => {
		setSortAnchor(event.currentTarget);
		setSortingOpen(true);
	};

	const sortingCloseHandler = () => {
		setSortingOpen(false);
		setSortAnchor(null);
	};

	const sortingHandler = async (event: React.MouseEvent<HTMLLIElement>) => {
		const sortOptions: Record<string, Pick<AgentsInquiry, 'sort' | 'direction'>> = {
			recent: { sort: 'createdAt', direction: Direction.DESC },
			old: { sort: 'createdAt', direction: Direction.ASC },
			likes: { sort: 'memberLikes', direction: Direction.DESC },
			views: { sort: 'memberViews', direction: Direction.DESC },
		};
		const selection = sortOptions[event.currentTarget.id];
		sortingCloseHandler();
		if (!selection) return;
		await pushFilter({ ...searchFilter, ...selection, page: 1 });
	};

	const paginationChangeHandler = async (_event: ChangeEvent<unknown>, value: number) => {
		await pushFilter({ ...searchFilter, page: value });
	};

	const likeMemberHandler = async (user: any, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Messages.error2);

			await likeTargetMember({
				variables: { input: id },
			});

			await getAgentsRefetch({ input: searchFilter });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error: likeMemberHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const totalPages = Math.ceil(total / searchFilter.limit);
	const hasKeyword = Boolean(searchFilter.search?.text);
	const networkAvatarSources = Array.from({ length: 6 }, (_, index) => getMemberImageSrc(agents[index]?.memberImage));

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

					<form className="mentor-discovery-toolbar" onSubmit={submitSearch}>
						<label className="mentor-keyword-field">
							<span className="sr-only">Search mentors</span>
							<SearchRoundedIcon aria-hidden="true" />
							<input
								type="search"
								value={searchText}
								onChange={(event) => setSearchText(event.target.value)}
								placeholder="Search mentors by name or keyword"
							/>
						</label>
						<div className="mentor-sort-control">
							<span>Sort by</span>
							<Button
								onClick={sortingClickHandler}
								endIcon={<KeyboardArrowDownRoundedIcon />}
								aria-haspopup="menu"
								aria-expanded={sortingOpen}
							>
								{filterSortName}
							</Button>
							<Menu anchorEl={sortAnchor} open={sortingOpen} onClose={sortingCloseHandler}>
								<MenuItem onClick={sortingHandler} id="recent">
									Recent
								</MenuItem>
								<MenuItem onClick={sortingHandler} id="old">
									Oldest
								</MenuItem>
								<MenuItem onClick={sortingHandler} id="likes">
									Likes
								</MenuItem>
								<MenuItem onClick={sortingHandler} id="views">
									Views
								</MenuItem>
							</Menu>
						</div>
						<button className="mentor-search-button" type="submit">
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
						{hasKeyword && (
							<button type="button" className="mentor-clear-keyword" onClick={() => void clearKeywordSearch()}>
								Clear keyword
							</button>
						)}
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

					{getAgentsLoading && agents.length === 0 ? (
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
					) : getAgentsError ? (
						<div className="mentor-results-state" role="alert">
							<ErrorOutlineRoundedIcon aria-hidden="true" />
							<h3>We couldn’t load mentors</h3>
							<p>Please check your connection and try again.</p>
							<button type="button" onClick={() => void getAgentsRefetch({ input: searchFilter })}>
								Try again
							</button>
						</div>
					) : agents.length === 0 ? (
						<div className="mentor-results-state">
							<ManageSearchRoundedIcon aria-hidden="true" />
							<h3>No mentors match your search</h3>
							<p>Try another keyword or clear your current filters.</p>
							<div>
								{hasKeyword && (
									<button type="button" onClick={() => void clearKeywordSearch()}>
										Clear search
									</button>
								)}
								<button type="button" onClick={() => void resetSupportedFilters()}>
									Reset filters
								</button>
							</div>
						</div>
					) : (
						<div className="mentor-grid" aria-busy={getAgentsLoading}>
							{agents.map((agent, index) => (
								<AgentCard agent={agent} index={index} key={agent._id} likeMemberHandler={likeMemberHandler} />
							))}
						</div>
					)}

					{agents.length > 0 && (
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
		sort: 'createdAt',
		direction: Direction.DESC,
		search: {},
	},
};

export default withLayoutBasic(AgentList);
