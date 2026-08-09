import React, { useCallback, useEffect, useRef, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import {
	Button,
	IconButton,
	Pagination,
	Skeleton,
	Stack,
	Typography,
} from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import CommunityCard from '../../libs/components/common/CommunityCard';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { T } from '../../libs/types/common';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { BoardArticlesInquiry } from '../../libs/types/board-article/board-article.input';
import { BoardArticleCategory } from '../../libs/enums/board-article.enum';
import { useMutation, useQuery } from '@apollo/client';
import { LIKE_TARGET_BOARD_ARTICLE } from '../../apollo/user/mutation';
import { GET_BOARD_ARTICLES } from '../../apollo/user/query';
import { Messages } from '../../libs/config';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const categoryValues = Object.values(BoardArticleCategory);

const communityTopics: Record<BoardArticleCategory, string> = {
	[BoardArticleCategory.FREE]: 'Free',
	[BoardArticleCategory.RECOMMEND]: 'Recommendation',
	[BoardArticleCategory.NEWS]: 'News',
	[BoardArticleCategory.HUMOR]: 'Humor',
};

// Frontend-only scholarship programme navigation. Connect selection to backend scholarship metadata and filtering in a later phase.
const scholarshipCategories = [
	{
		id: 'all',
		label: 'All Stories',
		imagePath: '/img/logo/golden-ticket-symbol.svg',
		imageAlt: '',
		title: 'All Stories',
		description: 'Real experiences from government scholarship recipients around the world.',
	},
	{
		id: 'gks',
		label: 'GKS',
		imagePath: '/img/schoolarship/gks.jpg',
		imageAlt: 'GKS logo',
		title: 'GKS Stories',
		description: 'Journeys from students who studied in South Korea through the Global Korea Scholarship.',
	},
	{
		id: 'mext',
		label: 'MEXT',
		imagePath: '/img/schoolarship/mext.png',
		imageAlt: 'MEXT logo',
		title: 'MEXT Stories',
		description: 'Experiences from students who studied in Japan through the MEXT Scholarship.',
	},
	{
		id: 'erasmus',
		label: 'Erasmus+',
		imagePath: '/img/schoolarship/erasmus.jpg',
		imageAlt: 'Erasmus+ logo',
		title: 'Erasmus+ Stories',
		description: 'Student journeys across Europe through Erasmus+.',
	},
	{
		id: 'chevening',
		label: 'Chevening',
		imagePath: '/img/schoolarship/chevening.jpg',
		imageAlt: 'Chevening logo',
		title: 'Chevening Stories',
		description: 'Experiences from scholars who studied in the United Kingdom through Chevening.',
	},
	{
		id: 'fulbright',
		label: 'Fulbright',
		imagePath: '/img/schoolarship/fulbright.jpg',
		imageAlt: 'Fulbright logo',
		title: 'Fulbright Stories',
		description: 'Stories from students and scholars supported by Fulbright.',
	},
	{
		id: 'daad',
		label: 'DAAD',
		imagePath: '/img/schoolarship/daad.jpg',
		imageAlt: 'DAAD logo',
		title: 'DAAD Stories',
		description: 'Experiences from students who studied in Germany through DAAD programmes.',
	},
	{
		id: 'stipendium-hungaricum',
		label: 'Stipendium Hungaricum',
		imagePath: '/img/schoolarship/hungary.jpg',
		imageAlt: 'Stipendium Hungaricum logo',
		title: 'Stipendium Hungaricum Stories',
		description: 'Journeys from students who studied in Hungary.',
	},
	{
		id: 'turkiye-scholarships',
		label: 'Türkiye Scholarships',
		imagePath: '/img/schoolarship/turkiye.jpg',
		imageAlt: 'Türkiye Scholarships logo',
		title: 'Türkiye Scholarships Stories',
		description: 'Experiences from recipients who studied in Türkiye.',
	},
	{
		id: 'csc-scholarship',
		label: 'CSC Scholarship',
		imagePath: '/img/schoolarship/china scholarshi[p.jpg',
		imageAlt: 'CSC Scholarship logo',
		title: 'CSC Scholarship Stories',
		description: 'Journeys from students who studied in China through the Chinese Government Scholarship.',
	},
	{
		id: 'australia-awards',
		label: 'Australia Awards',
		imagePath: '/img/schoolarship/australia.jpg',
		imageAlt: 'Australia Awards logo',
		title: 'Australia Awards Stories',
		description: 'Experiences from students supported by Australia Awards Scholarships.',
	},
	{
		id: 'other-scholarships',
		label: 'Other Scholarships',
		imagePath: '/img/logo/golden-ticket-symbol.svg',
		imageAlt: '',
		title: 'Other Scholarship Stories',
		description: 'Experiences from recipients of other government-funded scholarship programmes.',
	},
] as const;

type ScholarshipId = typeof scholarshipCategories[number]['id'];

interface ScholarshipRailProps {
	selectedScholarship: ScholarshipId;
	onSelect: (scholarship: ScholarshipId) => void;
}

const ScholarshipRail = ({ selectedScholarship, onSelect }: ScholarshipRailProps) => {
	const railRef = useRef<HTMLDivElement>(null);
	const frameRef = useRef<number>();
	const lastFrameRef = useRef<number>();
	const pauseUntilRef = useRef(0);
	const hoveredRef = useRef(false);
	const focusedRef = useRef(false);
	const pointerActiveRef = useRef(false);
	const resettingRef = useRef(false);
	const resetTimersRef = useRef<number[]>([]);
	const [canAutoplay, setCanAutoplay] = useState(false);
	const [hasOverflow, setHasOverflow] = useState(false);
	const [isAtStart, setIsAtStart] = useState(true);
	const [isAtEnd, setIsAtEnd] = useState(false);
	const [isResetting, setIsResetting] = useState(false);

	const updateRailState = useCallback(() => {
		const rail = railRef.current;
		if (!rail) return;

		const maxScroll = Math.max(rail.scrollWidth - rail.clientWidth, 0);
		setHasOverflow(maxScroll > 2);
		setIsAtStart(rail.scrollLeft <= 2);
		setIsAtEnd(maxScroll <= 2 || rail.scrollLeft >= maxScroll - 2);
	}, []);

	const cancelReset = useCallback(() => {
		resetTimersRef.current.forEach((timer) => window.clearTimeout(timer));
		resetTimersRef.current = [];
		resettingRef.current = false;
		setIsResetting(false);
	}, []);

	const pauseAutoplay = useCallback(
		(duration = 2000) => {
			pauseUntilRef.current = Math.max(pauseUntilRef.current, performance.now() + duration);
			lastFrameRef.current = undefined;
			cancelReset();
		},
		[cancelReset],
	);

	useEffect(() => {
		const desktopQuery = window.matchMedia('(min-width: 861px) and (hover: hover) and (pointer: fine)');
		const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		const updateAutoplayEligibility = () => setCanAutoplay(desktopQuery.matches && !reducedMotionQuery.matches);

		updateAutoplayEligibility();
		desktopQuery.addEventListener('change', updateAutoplayEligibility);
		reducedMotionQuery.addEventListener('change', updateAutoplayEligibility);

		return () => {
			desktopQuery.removeEventListener('change', updateAutoplayEligibility);
			reducedMotionQuery.removeEventListener('change', updateAutoplayEligibility);
		};
	}, []);

	useEffect(() => {
		const rail = railRef.current;
		if (!rail) return;

		updateRailState();
		const resizeObserver = new ResizeObserver(updateRailState);
		resizeObserver.observe(rail);
		Array.from(rail.children).forEach((child) => resizeObserver.observe(child));

		return () => resizeObserver.disconnect();
	}, [updateRailState]);

	useEffect(() => {
		if (!canAutoplay || !hasOverflow) return;

		const tick = (timestamp: number) => {
			const rail = railRef.current;
			if (!rail) return;

			const isPaused =
				hoveredRef.current ||
				focusedRef.current ||
				pointerActiveRef.current ||
				timestamp < pauseUntilRef.current ||
				resettingRef.current;

			if (!isPaused) {
				const maxScroll = rail.scrollWidth - rail.clientWidth;

				if (rail.scrollLeft >= maxScroll - 2) {
					resettingRef.current = true;
					const dwellTimer = window.setTimeout(() => {
						if (hoveredRef.current || focusedRef.current || pointerActiveRef.current) {
							cancelReset();
							return;
						}

						setIsResetting(true);
						const fadeTimer = window.setTimeout(() => {
							rail.scrollLeft = 0;
							updateRailState();
							const revealTimer = window.setTimeout(() => {
								resettingRef.current = false;
								setIsResetting(false);
								pauseUntilRef.current = performance.now() + 2000;
							}, 180);
							resetTimersRef.current.push(revealTimer);
						}, 160);
						resetTimersRef.current.push(fadeTimer);
					}, 700);
					resetTimersRef.current.push(dwellTimer);
				} else {
					const elapsed = lastFrameRef.current ? Math.min(timestamp - lastFrameRef.current, 64) : 0;
					rail.scrollLeft += (elapsed / 1000) * 10;
				}
			}

			lastFrameRef.current = timestamp;
			frameRef.current = window.requestAnimationFrame(tick);
		};

		frameRef.current = window.requestAnimationFrame(tick);

		return () => {
			if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
			lastFrameRef.current = undefined;
			cancelReset();
		};
	}, [canAutoplay, cancelReset, hasOverflow, updateRailState]);

	const scrollByCards = (direction: -1 | 1) => {
		const rail = railRef.current;
		const firstCard = rail?.querySelector<HTMLElement>('.scholarship-card');
		if (!rail || !firstCard) return;

		pauseAutoplay();
		const styles = window.getComputedStyle(rail);
		const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		rail.scrollBy({
			left: direction * (firstCard.offsetWidth + gap) * 3,
			behavior: reducedMotion ? 'auto' : 'smooth',
		});
	};

	return (
		<section className="scholarship-rail-section" aria-labelledby="scholarship-rail-title">
			<div className="scholarship-rail-heading">
				<div>
					<Typography component="h3" id="scholarship-rail-title">
						Explore programmes
					</Typography>
				</div>
				{hasOverflow && (
					<div className="scholarship-rail-controls" aria-label="Scholarship programme navigation">
						<IconButton
							type="button"
							aria-label="Previous scholarship programmes"
							disabled={isAtStart}
							onClick={() => scrollByCards(-1)}
						>
							<ChevronLeftRoundedIcon />
						</IconButton>
						<IconButton
							type="button"
							aria-label="Next scholarship programmes"
							disabled={isAtEnd}
							onClick={() => scrollByCards(1)}
						>
							<ChevronRightRoundedIcon />
						</IconButton>
					</div>
				)}
			</div>
			<div
				ref={railRef}
				className={`scholarship-rail${isResetting ? ' is-resetting' : ''}`}
				role="list"
				aria-label="Explore stories by scholarship programme"
				onScroll={updateRailState}
				onMouseEnter={() => {
					hoveredRef.current = true;
					pauseAutoplay();
				}}
				onMouseLeave={() => {
					hoveredRef.current = false;
					pauseAutoplay();
				}}
				onFocusCapture={() => {
					focusedRef.current = true;
					pauseAutoplay();
				}}
				onBlurCapture={(event) => {
					if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
						focusedRef.current = false;
						pauseAutoplay();
					}
				}}
				onPointerDown={() => {
					pointerActiveRef.current = true;
					pauseAutoplay();
				}}
				onPointerUp={() => {
					pointerActiveRef.current = false;
					pauseAutoplay();
				}}
				onPointerCancel={() => {
					pointerActiveRef.current = false;
					pauseAutoplay();
				}}
				onWheel={() => pauseAutoplay()}
				onKeyDown={() => pauseAutoplay()}
			>
				{scholarshipCategories.map((category) => (
					<button
						type="button"
						role="listitem"
						key={category.id}
						className={`scholarship-card${selectedScholarship === category.id ? ' is-active' : ''}`}
						aria-pressed={selectedScholarship === category.id}
						onClick={() => onSelect(category.id)}
					>
						<span className="scholarship-logo-well">
							<img src={category.imagePath} alt={category.imageAlt} />
						</span>
						<span className="scholarship-card-name">{category.label}</span>
					</button>
				))}
			</div>
		</section>
	);
};

const Community: NextPage = ({ initialInput }: T) => {
	const router = useRouter();
	const storiesHeadingRef = useRef<HTMLElement>(null);
	const routeCategory = router.query?.articleCategory as BoardArticleCategory | undefined;
	const [searchCommunity, setSearchCommunity] = useState<BoardArticlesInquiry>(initialInput);
	const [boardArticles, setBoardArticles] = useState<BoardArticle[]>([]);
	const [totalCount, setTotalCount] = useState<number>(0);
	const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipId>('all');
	const selectedScholarshipContent =
		scholarshipCategories.find((category) => category.id === selectedScholarship) ?? scholarshipCategories[0];
	let selectedTopic: BoardArticleCategory | '' = '';
	if (searchCommunity.search.articleCategory) selectedTopic = searchCommunity.search.articleCategory;
	const isProgrammePreview = selectedScholarship !== 'all';

	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);

	const { loading, error, refetch } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchCommunity },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setBoardArticles(data?.getBoardArticles?.list ?? []);
			setTotalCount(data?.getBoardArticles?.metaCounter?.[0]?.total ?? 0);
		},
	});

	useEffect(() => {
		if (!router.isReady) return;

		if (!routeCategory || !categoryValues.includes(routeCategory)) {
			if (searchCommunity.search.articleCategory) {
				setSearchCommunity((current) => ({ ...current, page: 1, search: {} as BoardArticlesInquiry['search'] }));
			}
			return;
		}

		if (routeCategory !== searchCommunity.search.articleCategory) {
			setSearchCommunity((current) => ({
				...current,
				page: 1,
				search: { articleCategory: routeCategory },
			}));
		}
	}, [routeCategory, router.isReady]);

	const writeStoryHandler = () =>
		router.push({
			pathname: '/mypage',
			query: { category: 'writeArticle' },
		});

	const scholarshipSelectHandler = (scholarship: ScholarshipId) => {
		setSelectedScholarship(scholarship);
		window.requestAnimationFrame(() => {
			const heading = storiesHeadingRef.current;
			if (!heading) return;

			const bounds = heading.getBoundingClientRect();
			if (bounds.top >= 96 && bounds.bottom <= window.innerHeight) return;

			const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
			heading.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
		});
	};

	const communityTopicChangeHandler = (value: BoardArticleCategory | '') => {
		setSearchCommunity((current) => ({
			...current,
			page: 1,
			search: value ? { articleCategory: value } : ({} as BoardArticlesInquiry['search']),
		}));
		router
			.push(
				value ? { pathname: '/community', query: { articleCategory: value } } : { pathname: '/community' },
				router.pathname,
				{ shallow: true },
			)
			.then();
	};

	const likeArticleHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Messages.error2);

			await likeTargetBoardArticle({ variables: { input: id } });
			await refetch({ input: searchCommunity });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error: likeArticleHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};

	return (
		<div id="community-list-page">
			<div className="stories-hero-stage">
				<section className="stories-hero" aria-labelledby="student-stories-title">
					<div className="stories-hero-visual" aria-hidden="true">
						<img src="/img/hero/community2.jpg" alt="" />
					</div>
					<div className="stories-hero-shade" aria-hidden="true" />
					<div className="container stories-hero-content">
						<Typography className="stories-breadcrumb">Home / Student Stories</Typography>
						<Typography component="h1" id="student-stories-title">
							Student Stories
						</Typography>
						<Typography className="stories-kicker">
							Real journeys. <span>Real experiences.</span> Real advice.
						</Typography>
						<Typography className="stories-intro">
							Discover honest experiences from students who studied abroad through government scholarship opportunities.
						</Typography>
					</div>
				</section>
			</div>

			<div className="container stories-container">
				<main className="stories-content" id="community-stories">
					<header className="stories-heading" ref={storiesHeadingRef}>
						<Stack className="stories-heading-copy">
							<Typography component="p" className="section-eyebrow">
								Scholarship journeys
							</Typography>
							<Typography component="h2">{selectedScholarshipContent.title}</Typography>
							<Typography>{selectedScholarshipContent.description}</Typography>
						</Stack>
					</header>

					<div className="story-browsing-zone">
						<ScholarshipRail selectedScholarship={selectedScholarship} onSelect={scholarshipSelectHandler} />
					</div>

					{isProgrammePreview && (
						<Stack className="programme-preview-notice" role="status">
							<InfoOutlinedIcon aria-hidden="true" />
							<Typography>
								Scholarship-specific story filtering will be available as programme data is added.
							</Typography>
						</Stack>
					)}

					<div className="community-results-heading">
						<Stack className="community-results-copy">
							<Typography component="h3">Community Stories</Typography>
							<Typography>Real experiences, practical advice, and inspiring journeys from students around the world.</Typography>
						</Stack>
						<Button className="write-story-button" onClick={writeStoryHandler} endIcon={<ArrowForwardRoundedIcon />}>
							Write a Story
						</Button>
					</div>

					<div className="story-filter-bar" aria-label="Community story filters">
						<div className="story-category-pills">
							<button
								type="button"
								className={selectedTopic === '' ? 'is-selected' : ''}
								onClick={() => communityTopicChangeHandler('')}
							>
								All Stories
							</button>
							{[
								BoardArticleCategory.RECOMMEND,
								BoardArticleCategory.NEWS,
								BoardArticleCategory.FREE,
								BoardArticleCategory.HUMOR,
							].map((category) => (
								<button
									type="button"
									className={selectedTopic === category ? 'is-selected' : ''}
									onClick={() => communityTopicChangeHandler(category)}
									key={category}
								>
									{communityTopics[category]}
								</button>
							))}
						</div>
						<div className="story-sort-control" aria-label="Story sorting: Latest">
							<span>Sort by</span>
							<strong>Latest</strong>
						</div>
					</div>

					{loading && boardArticles.length === 0 ? (
						<div className="stories-grid" aria-label="Loading student stories">
							{Array.from({ length: searchCommunity.limit }).map((_, index) => (
								<Stack className="story-card-skeleton" key={index}>
									<Skeleton variant="rectangular" className="skeleton-image" />
									<Stack className="skeleton-copy">
										<Skeleton width="32%" />
										<Skeleton height={34} />
										<Skeleton />
										<Skeleton width="72%" />
									</Stack>
								</Stack>
							))}
						</div>
					) : error ? (
						<Stack className="stories-state stories-error" role="alert">
							<img src="/img/icons/icoAlert.svg" alt="" />
							<Typography component="h3">Stories could not be loaded</Typography>
							<Typography>Please try again. Your selected scholarship category will be preserved.</Typography>
							<Button onClick={() => refetch({ input: searchCommunity })} startIcon={<RefreshRoundedIcon />}>
								Try again
							</Button>
						</Stack>
					) : boardArticles.length > 0 ? (
						<div className="stories-grid">
							{boardArticles.map((boardArticle) => (
								<div
									className={`story-feed-item category-${boardArticle.articleCategory.toLowerCase()}${
										boardArticle.articleImage?.trim() ? '' : ' is-image-placeholder'
									}`}
									key={boardArticle._id}
								>
									<CommunityCard boardArticle={boardArticle} likeArticleHandler={likeArticleHandler} />
								</div>
							))}
						</div>
					) : boardArticles.length === 0 ? (
						<Stack className="stories-state stories-empty">
							<img src="/img/icons/icoAlert.svg" alt="" />
							<Typography component="h3">No stories found for this category yet.</Typography>
							<Typography>Be the first to share your government scholarship journey.</Typography>
							<Button onClick={writeStoryHandler} endIcon={<ArrowForwardRoundedIcon />}>
								Write a Story
							</Button>
						</Stack>
					) : null}

					{totalCount > 0 && !error && (
						<Stack className="pagination-config">
							<Pagination
								count={Math.ceil(totalCount / searchCommunity.limit)}
								page={searchCommunity.page}
								shape="circular"
								color="primary"
								onChange={(_event, page) => setSearchCommunity((current) => ({ ...current, page }))}
							/>
							<Typography>
								Total {totalCount} article{totalCount > 1 ? 's' : ''} available
							</Typography>
						</Stack>
					)}
				</main>
			</div>
		</div>
	);
};

Community.defaultProps = {
	initialInput: {
		page: 1,
		limit: 6,
		sort: 'createdAt',
		direction: 'DESC',
		search: {},
	},
};

export default withLayoutBasic(Community);
