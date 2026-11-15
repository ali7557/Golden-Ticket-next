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
import FlightTakeoffOutlinedIcon from '@mui/icons-material/FlightTakeoffOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import WorkOutlineOutlinedIcon from '@mui/icons-material/WorkOutlineOutlined';
import { useQuery } from '@apollo/client';
import AgentCard from '../../libs/components/common/AgentCard';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { PublicMentorProfile } from '../../libs/types/mentor/mentor';
import { GET_MENTORS } from '../../apollo/user/query';
import { T } from '../../libs/types/common';
import { getMemberImageSrc, isNoDataFoundError } from '../../libs/utils';
import { useTranslation } from 'next-i18next';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

type MentorGoal = 'all' | 'scholarship' | 'application' | 'study-abroad' | 'career' | 'student-life';

const mentorGoals = [
	{ id: 'all', label: 'All Mentors', icon: Diversity3OutlinedIcon },
	{ id: 'scholarship', label: 'Scholarship Guidance', icon: SchoolOutlinedIcon },
	{ id: 'application', label: 'Application Help', icon: ManageSearchRoundedIcon },
	{ id: 'study-abroad', label: 'Study Abroad', icon: FlightTakeoffOutlinedIcon },
	{ id: 'career', label: 'Career Advice', icon: WorkOutlineOutlinedIcon },
	{ id: 'student-life', label: 'Student Life', icon: AutoStoriesOutlinedIcon },
] as const;

const mentorGoalTerms: Record<Exclude<MentorGoal, 'all'>, string[]> = {
	scholarship: ['scholarship', 'funding', 'fully funded'],
	application: ['application', 'admission', 'personal statement', 'sop', 'essay', 'interview', 'document', 'visa', 'university selection'],
	'study-abroad': ['studying abroad', 'study abroad', 'living abroad', 'cultural adaptation', 'visa', 'academic guidance', 'university selection'],
	career: ['career', 'internship', 'employment', 'professional development'],
	'student-life': ['student life', 'living abroad', 'cultural adaptation', 'campus', 'lifestyle', 'settling abroad'],
};

const mentorMatchesGoal = (mentor: PublicMentorProfile, goal: MentorGoal): boolean => {
	if (goal === 'all') return true;
	const expertise = (mentor.expertise || []).map((value) => value.trim().toLowerCase());
	return expertise.some((value) => mentorGoalTerms[goal].some((term) => value.includes(term)));
};

const mentorValues = [
	{ title: 'Been there before', copy: 'Advice from people with firsthand experience', icon: AutoStoriesOutlinedIcon },
	{ title: 'Different paths', copy: 'Mentors across scholarships, study and careers', icon: Diversity3OutlinedIcon },
	{ title: 'Guidance for you', copy: 'Support shaped around your goals', icon: HandshakeOutlinedIcon },
	{ title: 'A trusted community', copy: 'Connect in a respectful environment', icon: LockOutlinedIcon },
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
	const { t } = useTranslation('common');
	const router = useRouter();
	const initialInquiry = useMemo(
		() => parseInquiry(router.query.input, initialInput),
		[initialInput, router.query.input],
	);
	const [searchFilter, setSearchFilter] = useState<MentorListingInquiry>(initialInquiry);
	const [mentors, setMentors] = useState<PublicMentorProfile[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(initialInquiry.page || 1);
	const [activeGoal, setActiveGoal] = useState<MentorGoal>('all');
	const [matchingNoticeOpen, setMatchingNoticeOpen] = useState(false);

	const {
		loading: getMentorsLoading,
		error: getMentorsError,
		refetch: getMentorsRefetch,
	} = useQuery(GET_MENTORS, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setMentors(data?.getMentors?.list || []);
			setTotal(data?.getMentors?.metaCounter?.[0]?.total || 0);
		},
	});

	const mentorsError = isNoDataFoundError(getMentorsError) ? undefined : getMentorsError;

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
	const filteredMentors = useMemo(
		() => mentors.filter((mentor) => mentorMatchesGoal(mentor, activeGoal)),
		[activeGoal, mentors],
	);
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
						<nav className="mentors-breadcrumb" aria-label={t('Breadcrumb')}>
							<Link href="/">{t('Home')}</Link>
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
						<p>Connect with mentors who have already navigated scholarships and studying abroad.</p>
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
							<h2 id="mentor-discovery-title">Find the right mentor</h2>
						</div>
					</div>
					<div className="mentor-discovery-topics" aria-label="Filter mentors by goal">
						{mentorGoals.map(({ id, label, icon: Icon }) => (
							<button type="button" className={activeGoal === id ? 'is-active' : ''} aria-pressed={activeGoal === id} onClick={() => setActiveGoal(id)} key={id}>
								<Icon aria-hidden="true" /><strong>{label}</strong>
							</button>
						))}
					</div>
				</section>

				<section className="mentor-stories" aria-labelledby="mentor-stories-title">
					<div className="mentor-section-heading">
						<div>
							<h2 id="mentor-stories-title">Meet our mentors</h2>
						</div>
					</div>

					{getMentorsLoading && mentors.length === 0 ? (
						<div className="mentor-grid" aria-label={t('Loading mentors')}>
							{Array.from({ length: 8 }).map((_, index) => (
								<div className="mentor-card-skeleton" key={index} aria-hidden="true">
									<div />
									<span />
									<span />
									<span />
								</div>
							))}
						</div>
					) : mentorsError ? (
						<div className="mentor-results-state" role="alert">
							<ErrorOutlineRoundedIcon aria-hidden="true" />
							<h3>{t('We couldn’t load mentors')}</h3>
							<p>{t('Please check your connection and try again.')}</p>
							<button type="button" onClick={() => void getMentorsRefetch({ input: searchFilter })}>
								{t('Try again')}
							</button>
						</div>
					) : mentors.length === 0 ? (
						<div className="mentor-results-state">
							<ManageSearchRoundedIcon aria-hidden="true" />
							<h3>{t('No mentors available yet')}</h3>
							<p>{t('Verified mentors will appear here when their profiles become active.')}</p>
						</div>
					) : filteredMentors.length === 0 ? (
						<div className="mentor-results-state">
							<ManageSearchRoundedIcon aria-hidden="true" />
							<h3>{t('No mentors match this goal yet')}</h3>
							<p>{t('Try another goal to explore the available mentor expertise.')}</p>
						</div>
					) : (
						<div className="mentor-grid" aria-busy={getMentorsLoading}>
							{filteredMentors.map((mentor, index) => (
								<AgentCard mentor={mentor} index={index} key={mentor._id} />
							))}
							{activeGoal === 'all' && <article className="mentor-journey-card">
								<div>
									<span>{t('Your next step')}</span><h3>{t('Your journey is easier together.')}</h3>
									<p>{t('We’ll connect you with mentors who have walked the path and can help you reach your goals.')}</p>
									<button type="button" onClick={() => setMatchingNoticeOpen(true)}>{t('Request a Mentor')} <ArrowForwardRoundedIcon aria-hidden="true" /></button>
								</div>
							</article>}
						</div>
					)}

					{activeGoal === 'all' && totalPages > 1 && (
						<div className="mentor-pagination">
							<Pagination
								page={currentPage}
								count={totalPages}
								onChange={paginationChangeHandler}
								shape="rounded"
								color="primary"
							/>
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
