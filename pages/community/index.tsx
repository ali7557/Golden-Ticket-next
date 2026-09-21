import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import {
	Button,
	Avatar,
	IconButton,
	Pagination,
	Skeleton,
	Stack,
	Typography,
} from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import Moment from 'react-moment';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { T } from '../../libs/types/common';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { BoardArticlesInquiry } from '../../libs/types/board-article/board-article.input';
import { BOARD_ARTICLE_STORY_TOPIC_LABELS, BoardArticleCategory, BoardArticleStoryTopic } from '../../libs/enums/board-article.enum';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { LIKE_TARGET_BOARD_ARTICLE } from '../../apollo/user/mutation';
import { GET_BOARD_ARTICLES } from '../../apollo/user/query';
import { Messages } from '../../libs/config';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { BACKEND_STATIC_BASE_URL } from '../../libs/config';
import { getMemberImageSrc, isNoDataFoundError } from '../../libs/utils';
import { userVar } from '../../apollo/store';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const categoryValues = Object.values(BoardArticleCategory);
const storyTopicValues = Object.values(BoardArticleStoryTopic);

const categoryLabels = { FREE: 'Free Board', RECOMMEND: 'Recommendation', NEWS: 'News', HUMOR: 'Humor' };
const getStoryLabel = (article: BoardArticle) =>
	article.storyTopic ? BOARD_ARTICLE_STORY_TOPIC_LABELS[article.storyTopic] : categoryLabels[article.articleCategory];
const getStoryExcerpt = (content?: string) =>
	(content ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
const getStoryImage = (image?: string) => {
	const value = image?.trim();
	if (!value) return '/img/community/communityImg.png';
	if (/^https?:\/\//i.test(value)) return value;
	return `${BACKEND_STATIC_BASE_URL.replace(/\/+$/, '')}/${value.replace(/^\/+/, '')}`;
};

interface AcademicStoryProps {
	article: BoardArticle;
	onOpen: (article: BoardArticle) => void;
	onAuthor: (article: BoardArticle) => void;
	onLike: (id: string) => void;
}

const AcademicStory = ({ article, onOpen, onAuthor, onLike }: AcademicStoryProps) => {
	const [imageSrc, setImageSrc] = useState(getStoryImage(article.articleImage));
	const author = article.memberData?.memberFullName || article.memberData?.memberNick;
	const excerpt = getStoryExcerpt(article.articleContent);
	return (
		<article className="community-general-card-config story-card academic-story-card" tabIndex={0} role="link"
			aria-label={`Read ${article.articleTitle}`} onClick={() => onOpen(article)}
			onKeyDown={(event) => {
				if (event.currentTarget === event.target && (event.key === 'Enter' || event.key === ' ')) {
					event.preventDefault(); onOpen(article);
				}
			}}>
			<div className="story-image-box">
				<img src={imageSrc} alt={article.articleImage ? article.articleTitle : ''}
					loading="lazy" onError={() => setImageSrc('/img/community/communityImg.png')} />
			</div>
			<Stack className="story-card-copy">
				<Typography className="story-category">{getStoryLabel(article)}</Typography>
				<Typography component="h3" className="story-title">{article.articleTitle}</Typography>
				{excerpt && <Typography className="story-excerpt">{excerpt}</Typography>}
				<Stack className="story-author-row">
					{author && <button type="button" className="story-author"
						onClick={(event) => { event.stopPropagation(); onAuthor(article); }}>
						<Avatar className="story-avatar" src={getMemberImageSrc(article.memberData?.memberImage)} alt="" /><span>{author}</span>
					</button>}
					<Moment format="MMM D, YYYY">{article.createdAt}</Moment>
				</Stack>
				<Stack className="story-meta" aria-label="Story engagement">
					<button
						type="button"
						className="story-read-action"
						onClick={(event) => {
							event.stopPropagation();
							onOpen(article);
						}}
					>
						<span>Read story</span>
						<span className="story-read-arrow" aria-hidden="true">→</span>
					</button>
					<span><RemoveRedEyeOutlinedIcon /> {article.articleViews}</span>
					<span><ChatBubbleOutlineRoundedIcon /> {article.articleComments}</span>
					<span className="story-like">
						<IconButton aria-label={article.meLiked?.[0]?.myFavorite ? 'Unlike this story' : 'Like this story'}
							onClick={(event) => { event.stopPropagation(); onLike(article._id); }}>
							{article.meLiked?.[0]?.myFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
						</IconButton>{article.articleLikes}
					</span>
				</Stack>
			</Stack>
		</article>
	);
};

type ScholarshipProgram = 'GKS' | 'MEXT' | 'ERASMUS_PLUS' | 'CHEVENING' | 'FULBRIGHT' | 'DAAD' | 'STIPENDIUM_HUNGARICUM' | 'TURKIYE_SCHOLARSHIPS' | 'CSC' | 'AUSTRALIA_AWARDS';

const scholarshipCategories = [
	{
		id: 'gks',
		program: 'GKS',
		label: 'GKS',
		imagePath: '/img/schoolarship/gks.jpg',
		imageAlt: 'GKS logo',
		title: 'GKS Stories',
		description: 'Journeys from students who studied in South Korea through the Global Korea Scholarship.',
	},
	{
		id: 'mext',
		program: 'MEXT',
		label: 'MEXT',
		imagePath: '/img/schoolarship/mext.png',
		imageAlt: 'MEXT logo',
		title: 'MEXT Stories',
		description: 'Experiences from students who studied in Japan through the MEXT Scholarship.',
	},
	{
		id: 'erasmus',
		program: 'ERASMUS_PLUS',
		label: 'Erasmus+',
		imagePath: '/img/schoolarship/erasmus.jpg',
		imageAlt: 'Erasmus+ logo',
		title: 'Erasmus+ Stories',
		description: 'Student journeys across Europe through Erasmus+.',
	},
	{
		id: 'chevening',
		program: 'CHEVENING',
		label: 'Chevening',
		imagePath: '/img/schoolarship/chevening.jpg',
		imageAlt: 'Chevening logo',
		title: 'Chevening Stories',
		description: 'Experiences from scholars who studied in the United Kingdom through Chevening.',
	},
	{
		id: 'fulbright',
		program: 'FULBRIGHT',
		label: 'Fulbright',
		imagePath: '/img/schoolarship/fulbright.jpg',
		imageAlt: 'Fulbright logo',
		title: 'Fulbright Stories',
		description: 'Stories from students and scholars supported by Fulbright.',
	},
	{
		id: 'daad',
		program: 'DAAD',
		label: 'DAAD',
		imagePath: '/img/schoolarship/daad.jpg',
		imageAlt: 'DAAD logo',
		title: 'DAAD Stories',
		description: 'Experiences from students who studied in Germany through DAAD programmes.',
	},
	{
		id: 'stipendium-hungaricum',
		program: 'STIPENDIUM_HUNGARICUM',
		label: 'Stipendium Hungaricum',
		imagePath: '/img/schoolarship/hungary.jpg',
		imageAlt: 'Stipendium Hungaricum logo',
		title: 'Stipendium Hungaricum Stories',
		description: 'Journeys from students who studied in Hungary.',
	},
	{
		id: 'turkiye-scholarships',
		program: 'TURKIYE_SCHOLARSHIPS',
		label: 'Türkiye Scholarships',
		imagePath: '/img/schoolarship/turkiye.jpg',
		imageAlt: 'Türkiye Scholarships logo',
		title: 'Türkiye Scholarships Stories',
		description: 'Experiences from recipients who studied in Türkiye.',
	},
] as const;

type ScholarshipId = 'all' | typeof scholarshipCategories[number]['id'];
type CommunityInquiry = Omit<BoardArticlesInquiry, 'search'> & {
	search: BoardArticlesInquiry['search'] & { scholarshipProgram?: ScholarshipProgram };
};

interface ScholarshipRailProps {
	selectedScholarship: ScholarshipId;
	onSelect: (scholarship: ScholarshipId) => void;
}

const ScholarshipRail = ({ selectedScholarship, onSelect }: ScholarshipRailProps) => (
	<section className="scholarship-rail-section" aria-labelledby="scholarship-rail-title">
		<div className="scholarship-rail-heading">
			<div>
				<Typography component="h3" id="scholarship-rail-title">
					Browse by scholarship
				</Typography>
				<Typography className="scholarship-rail-description">
					Explore student stories from leading scholarship programmes.
				</Typography>
			</div>
		</div>

		<div className="scholarship-rail" role="list" aria-label="Explore stories by scholarship programme">
			{scholarshipCategories.map((category) => (
				<button
					type="button"
					role="listitem"
					key={category.id}
					className={`scholarship-card${selectedScholarship === category.id ? ' is-active' : ''}`}
					aria-label={category.label}
					aria-pressed={selectedScholarship === category.id}
					onClick={() => onSelect(category.id)}
				>
					<span className="scholarship-logo-well">
						<img src={category.imagePath} alt={category.imageAlt} />
					</span>
				</button>
			))}
		</div>
	</section>
);

const Community: NextPage = ({ initialInput }: T) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const routeCategory = router.query?.articleCategory as BoardArticleCategory | undefined;
	const routeStoryTopic = router.query?.storyTopic as BoardArticleStoryTopic | undefined;
	const [searchCommunity, setSearchCommunity] = useState<CommunityInquiry>(initialInput);
	const [boardArticles, setBoardArticles] = useState<BoardArticle[]>([]);
	const [totalCount, setTotalCount] = useState<number>(0);
	const [selectedScholarship, setSelectedScholarship] = useState<ScholarshipId>('all');


	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);

	const { loading, error, refetch } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchCommunity },
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setBoardArticles(data?.getBoardArticles?.list ?? []);
			setTotalCount(data?.getBoardArticles?.metaCounter?.[0]?.total ?? 0);
		},
	});

	const queryError = isNoDataFoundError(error) ? undefined : error;

	useEffect(() => {
		if (!router.isReady) return;

		if (routeStoryTopic && storyTopicValues.includes(routeStoryTopic)) {
			setSearchCommunity((current) => ({
				...current,
				page: 1,
				search: { ...current.search, articleCategory: undefined, storyTopic: routeStoryTopic },
			}));
			return;
		}

		if (routeCategory && categoryValues.includes(routeCategory)) {
			setSearchCommunity((current) => ({
				...current,
				page: 1,
				search: { ...current.search, storyTopic: undefined, articleCategory: routeCategory },
			}));
			return;
		}

		if (searchCommunity.search.articleCategory || searchCommunity.search.storyTopic) {
			setSearchCommunity((current) => ({
				...current, page: 1, search: { ...current.search, articleCategory: undefined, storyTopic: undefined },
			}));
		}
	}, [routeCategory, routeStoryTopic, router.isReady]);

	const writeStoryHandler = () => {
		const writeStoryDestination = '/mypage?category=writeArticle';
		return user._id
			? router.push(writeStoryDestination)
			: router.push({ pathname: '/account/join', query: { referrer: writeStoryDestination } });
	};

	const scholarshipSelectHandler = (scholarship: ScholarshipId) => {
		const scholarshipProgram = scholarshipCategories.find((category) => category.id === scholarship)?.program;
		setSelectedScholarship(scholarship);
		setSearchCommunity((current) => {
			const { scholarshipProgram: _currentProgram, ...search } = current.search;
			return {
				...current, page: 1, search: scholarshipProgram ? { ...search, scholarshipProgram } : search,
			};
		});
	};

	const communityTopicChangeHandler = (value: BoardArticleStoryTopic | '') => {
		if (!value) setSelectedScholarship('all');
		setSearchCommunity((current) => {
			if (value) {
				return {
					...current,
					page: 1,
					search: { ...current.search, articleCategory: undefined, storyTopic: value },
				};
			}

			const { articleCategory: _articleCategory, storyTopic: _storyTopic,
				scholarshipProgram: _scholarshipProgram, ...search } = current.search;
			return { ...current, page: 1, search };
		});
		router
			.push(
				value ? { pathname: '/community', query: { storyTopic: value } } : { pathname: '/community' },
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

	const openArticle = (article: BoardArticle) => router.push({
		pathname: '/community/detail', query: { articleCategory: article.articleCategory, id: article._id },
	});
	const openAuthor = (article: BoardArticle) => {
		const memberId = article.memberData?._id;
		if (memberId) router.push(memberId === user?._id ? '/mypage' : `/member?memberId=${memberId}`).then();
	};

	return (
		<div id="community-list-page">
			<div className="container stories-container">
				<main className="stories-content" id="community-stories">
					<section className="stories-hero" aria-labelledby="student-stories-title">
						<div className="stories-hero-visual">
							<img src="/img/hero/photo0.jpg" alt="" />
						</div>
						<div className="stories-hero-shade" />
						<div className="stories-hero-content">
							<Typography component="span" className="stories-hero-eyebrow">STUDENT COMMUNITY</Typography>
							<Typography component="h1" id="student-stories-title">Student Stories</Typography>
							<Typography className="stories-hero-description">
								<span className="desktop-hero-copy">Scholarship journeys, lessons and life abroad — shared by students who lived them.</span>
								<span className="mobile-hero-copy">Real journeys. Real lessons.</span>
							</Typography>
							<Button className="write-story-button" onClick={writeStoryHandler} endIcon={<ArrowForwardRoundedIcon />}>
								Write a Story
							</Button>
						</div>
					</section>

					<div className="story-browsing-zone">
						<ScholarshipRail selectedScholarship={selectedScholarship} onSelect={scholarshipSelectHandler} />
					</div>

					<div className="story-filter-bar">
						<nav className="story-category-pills" aria-label="Student story categories">
							<button type="button" className={!searchCommunity.search.storyTopic ? 'is-selected' : ''} onClick={() => communityTopicChangeHandler('')}>All Stories</button>
							{Object.values(BoardArticleStoryTopic).map((value) => (
								<button type="button" className={searchCommunity.search.storyTopic === value ? 'is-selected' : ''} onClick={() => communityTopicChangeHandler(value)} key={value}>
									{BOARD_ARTICLE_STORY_TOPIC_LABELS[value]}
								</button>
							))}
						</nav>
					</div>
					<div className="story-results-toolbar">
						<div className="story-results-controls">

							<label className="story-sort-control">
								<span>Sort by</span>
								<select
									aria-label="Sort stories"
									value={searchCommunity.direction}
									onChange={(event) =>
										setSearchCommunity((current) => ({
											...current,
											page: 1,
											direction: event.target.value as CommunityInquiry['direction'],
										}))
									}
								>
									<option value="DESC">Latest</option>
									<option value="ASC">Oldest</option>
								</select>
							</label>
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
					) : queryError ? (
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
							{boardArticles.map((article) => (
								<div className={`story-feed-item category-${article.articleCategory.toLowerCase()}${
									article.articleImage?.trim() ? '' : ' is-image-placeholder'
								}`} key={article._id}>
									<AcademicStory article={article} onOpen={openArticle} onAuthor={openAuthor}
										onLike={(id) => likeArticleHandler(user, id)} />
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
