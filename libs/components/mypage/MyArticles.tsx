import LocalizedDate from '../common/LocalizedDate';
import React, { useState } from 'react';
import { NextPage } from 'next';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Pagination, Stack, Typography } from '@mui/material';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useRouter } from 'next/router';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import { userVar } from '../../../apollo/store';
import { T } from '../../types/common';
import { BoardArticle } from '../../types/board-article/board-article';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { UPDATE_BOARD_ARTICLE } from '../../../apollo/user/mutation';
import { BACKEND_STATIC_BASE_URL } from '../../config';
import { BOARD_ARTICLE_STORY_TOPIC_LABELS, BoardArticleStatus } from '../../enums/board-article.enum';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../sweetAlert';

const legacyCategoryLabels = {
	FREE: 'Free Board',
	RECOMMEND: 'Recommendation',
	NEWS: 'News',
	HUMOR: 'Humor',
};

const getArticleImageSrc = (articleImage?: string) => {
	const image = articleImage?.trim();
	if (!image) return '';
	if (image.startsWith('http://') || image.startsWith('https://')) return image;
	const baseUrl = BACKEND_STATIC_BASE_URL.replace(/[/]+$/, '');
	const path = image.replace(/^[/]+/, '');
	return baseUrl ? baseUrl + '/' + path : '/' + path;
};

const getExcerpt = (content?: string) =>
	(content ?? '')
		.replace(/<[^>]*>/g, ' ')
		.replace(/&nbsp;/gi, ' ')
		.replace(/&amp;/gi, '&')
		.split(String.fromCharCode(10)).join(' ')
		.split(String.fromCharCode(13)).join(' ')
		.split(String.fromCharCode(9)).join(' ')
		.replace(/ +/g, ' ')
		.trim();

const MyArticleCard = ({ article, onDelete }: { article: BoardArticle; onDelete: (article: BoardArticle) => void }) => {
	const router = useRouter();
	const [imageSrc, setImageSrc] = useState(getArticleImageSrc(article.articleImage));
	const topicLabel = article.storyTopic
		? BOARD_ARTICLE_STORY_TOPIC_LABELS[article.storyTopic]
		: legacyCategoryLabels[article.articleCategory];
	const excerpt = getExcerpt(article.articleContent);
	const viewArticle = () => router.push({
		pathname: '/community/detail',
		query: { articleCategory: article.articleCategory, id: article._id },
	});
	const editArticle = () => router.push({
		pathname: '/mypage',
		query: { category: 'writeArticle', articleId: article._id },
	});

	return (
		<article className="my-article-card">
			<div className="my-article-thumbnail">
				{imageSrc ? (
					<img src={imageSrc} alt={article.articleTitle} onError={() => setImageSrc('')} />
				) : (
					<span>No cover image</span>
				)}
			</div>
			<div className="my-article-content">
				<div className="my-article-heading">
					<span className="my-article-topic">{topicLabel}</span>
					<span className={'my-article-status status-' + article.articleStatus.toLowerCase()}>{article.articleStatus}</span>
				</div>
				<Typography component="h3" className="my-article-title">{article.articleTitle}</Typography>
				{excerpt && <Typography className="my-article-excerpt">{excerpt}</Typography>}
				<div className="my-article-footer">
					<div className="my-article-meta">
						<LocalizedDate value={article.createdAt} format="short" />
						<span><VisibilityOutlinedIcon />{article.articleViews}</span>
						<span><ChatBubbleOutlineRoundedIcon />{article.articleComments}</span>
						<span><FavoriteBorderRoundedIcon />{article.articleLikes}</span>
					</div>
					<div className="my-article-actions">
						<Button size="small" onClick={viewArticle}>View →</Button>
						<Button size="small" onClick={editArticle}>Edit</Button>
						<Button className="delete-action" size="small" onClick={() => onDelete(article)}>Delete</Button>
					</div>
				</div>
			</div>
		</article>
	);
};

const MyArticles: NextPage = ({ initialInput, ...props }: T) => {
	const user = useReactiveVar(userVar);
	const [searchCommunity, setSearchCommunity] = useState({
		...initialInput,
		search: { memberId: user._id },
	});
	const [boardArticles, setBoardArticles] = useState<BoardArticle[]>([]);
	const [totalCount, setTotalCount] = useState<number>(0);
	const [articleToDelete, setArticleToDelete] = useState<BoardArticle | null>(null);
	const [deleteLoading, setDeleteLoading] = useState(false);
	const [updateBoardArticle] = useMutation(UPDATE_BOARD_ARTICLE);

	const { refetch: refetchBoardArticles } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'network-only',
		variables: { input: searchCommunity },
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setBoardArticles(data?.getBoardArticles?.list);
			setTotalCount(data?.getBoardArticles?.metaCounter[0]?.total);
		},
	});

	/** HANDLERS **/
	const paginationHandler = (e: T, value: number) => {
		setSearchCommunity({ ...searchCommunity, page: value });
	};

	const deleteArticleHandler = async () => {
		if (!articleToDelete || deleteLoading) return;
		try {
			setDeleteLoading(true);
			await updateBoardArticle({
				variables: {
					input: {
						_id: articleToDelete._id,
						articleStatus: BoardArticleStatus.DELETE,
					},
				},
			});
			setArticleToDelete(null);
			await refetchBoardArticles({ input: searchCommunity });
			await sweetTopSmallSuccessAlert('Story deleted successfully', 800);
		} catch (error: any) {
			await sweetErrorHandling(error);
		} finally {
			setDeleteLoading(false);
		}
	};

	return (
			<div id="my-articles-page">
				<Stack className="main-title-box">
					<Stack className="right-box">
						<Typography className="main-title">Article</Typography>
						<Typography className="sub-title">We are glad to see you again!</Typography>
					</Stack>
				</Stack>
				<Stack className="article-list-box">
					{boardArticles?.length > 0 ? (
						boardArticles.map((boardArticle) => (
							<MyArticleCard article={boardArticle} onDelete={setArticleToDelete} key={boardArticle._id} />
						))
					) : (
						<div className={'no-data'}>
							<img src="/img/icons/icoAlert.svg" alt="" />
							<p>No Articles found!</p>
						</div>
					)}
				</Stack>

				{boardArticles?.length > 0 && (
					<Stack className="pagination-conf">
						<Stack className="pagination-box">
							<Pagination
								count={Math.ceil(totalCount / searchCommunity.limit)}
								page={searchCommunity.page}
								shape="circular"
								color="primary"
								onChange={paginationHandler}
							/>
						</Stack>
						<Stack className="total">
							<Typography>Total {totalCount ?? 0} article(s) available</Typography>
						</Stack>
					</Stack>
				)}

				<Dialog
					open={Boolean(articleToDelete)}
					onClose={() => !deleteLoading && setArticleToDelete(null)}
					aria-labelledby="delete-story-title"
					PaperProps={{ className: 'delete-story-dialog' }}
				>
					<DialogTitle id="delete-story-title">Delete this story?</DialogTitle>
					<DialogContent>
						<DialogContentText>This story will no longer appear in Student Stories.</DialogContentText>
					</DialogContent>
					<DialogActions>
						<Button disabled={deleteLoading} onClick={() => setArticleToDelete(null)}>Cancel</Button>
						<Button className="confirm-delete-action" disabled={deleteLoading} onClick={deleteArticleHandler}>
							{deleteLoading ? 'Deleting...' : 'Delete story'}
						</Button>
					</DialogActions>
				</Dialog>
			</div>
		);
};

MyArticles.defaultProps = {
	initialInput: {
		page: 1,
		limit: 6,
		sort: 'createdAt',
		direction: 'DESC',
		search: {},
	},
};

export default MyArticles;
