import LocalizedDate from '../../libs/components/common/LocalizedDate';
import React, { useEffect, useState } from 'react';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { Backdrop, Button, IconButton, Pagination, Stack, Typography } from '@mui/material';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import EditIcon from '@mui/icons-material/Edit';
import ThumbUpAltIcon from '@mui/icons-material/ThumbUpAlt';
import ThumbUpOffAltIcon from '@mui/icons-material/ThumbUpOffAlt';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { userVar } from '../../apollo/store';
import { CommentInput, CommentsInquiry } from '../../libs/types/comment/comment.input';
import { Comment } from '../../libs/types/comment/comment';
import { CommentGroup, CommentStatus } from '../../libs/enums/comment.enum';
import { T } from '../../libs/types/common';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { BoardArticle } from '../../libs/types/board-article/board-article';
import { CREATE_COMMENT, LIKE_TARGET_BOARD_ARTICLE, UPDATE_COMMENT } from '../../apollo/user/mutation';
import { GET_BOARD_ARTICLE, GET_COMMENTS } from '../../apollo/user/query';
import { BACKEND_STATIC_BASE_URL, Messages } from '../../libs/config';
import { getMemberImageSrc, isNoDataFoundError } from '../../libs/utils';
import {
	sweetConfirmAlert,
	sweetMixinErrorAlert,
	sweetMixinSuccessAlert,
	sweetTopSmallSuccessAlert,
} from '../../libs/sweetAlert';
import { CommentUpdate } from '../../libs/types/comment/comment.update';
import { BOARD_ARTICLE_STORY_TOPIC_LABELS, BoardArticleStoryTopic } from '../../libs/enums/board-article.enum';

const ToastViewerComponent = dynamic(() => import('../../libs/components/community/TViewer'), { ssr: false });

const categoryLabels: Record<string, string> = {
	FREE: 'Free',
	RECOMMEND: 'Recommendation',
	NEWS: 'News',
	HUMOR: 'Humor',
};

const getArticleImageSrc = (image?: string | null) => {
	const value = image?.trim();
	if (!value) return '';
	if (value.startsWith('https://') || value.startsWith('http://')) return value;
	return BACKEND_STATIC_BASE_URL.replace(/[/]+$/, '') + '/' + value.replace(/^[/]+/, '');
};

const getYoutubeVideoId = (youtubeUrl?: string | null) => {
	if (!youtubeUrl) return null;

	try {
		const url = new URL(youtubeUrl);
		if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;

		let videoId: string | null = null;
		if (url.hostname === 'youtu.be') {
			const pathParts = url.pathname.split('/').filter(Boolean);
			videoId = pathParts.length === 1 ? pathParts[0] : null;
		} else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname) && url.pathname === '/watch') {
			videoId = url.searchParams.get('v')?.trim() || null;
		}

		return videoId && /^[A-Za-z0-9_-]+$/.test(videoId) ? videoId : null;
	} catch {
		return null;
	}
};

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});

const CommunityDetail: NextPage = ({ initialInput }: T) => {
	const router = useRouter();
	const articleId = router.query?.id as string;
	const articleCategory = router.query?.articleCategory as string;
	const routeStoryTopic = router.query?.storyTopic as BoardArticleStoryTopic | undefined;
	const user = useReactiveVar(userVar);

	const [comment, setComment] = useState('');
	const [wordsCnt, setWordsCnt] = useState(0);
	const [updatedCommentWordsCnt, setUpdatedCommentWordsCnt] = useState(0);
	const [comments, setComments] = useState<Comment[]>([]);
	const [total, setTotal] = useState(0);
	const [searchFilter, setSearchFilter] = useState<CommentsInquiry>({ ...initialInput });
	const [memberImage, setMemberImage] = useState(getMemberImageSrc());
	const [openBackdrop, setOpenBackdrop] = useState(false);
	const [updatedComment, setUpdatedComment] = useState('');
	const [updatedCommentId, setUpdatedCommentId] = useState('');
	const [likeLoading, setLikeLoading] = useState(false);
	const [boardArticle, setBoardArticle] = useState<BoardArticle>();
	const [articleExpanded, setArticleExpanded] = useState(false);

	const [likeTargetBoardArticle] = useMutation(LIKE_TARGET_BOARD_ARTICLE);
	const [createComment] = useMutation(CREATE_COMMENT);
	const [updateComment] = useMutation(UPDATE_COMMENT);

	const { loading: articleLoading, error: articleError, refetch: boardArticleRefetch } = useQuery(GET_BOARD_ARTICLE, {
		fetchPolicy: 'network-only',
		variables: { input: articleId },
		skip: !router.isReady || !articleId,
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: any) => {
			setBoardArticle(data?.getBoardArticle);
			setMemberImage(getMemberImageSrc(data?.getBoardArticle?.memberData?.memberImage));
		},
	});

	const { loading: commentsLoading, error: commentsError, refetch: getCommentsRefetch } = useQuery(GET_COMMENTS, {
		fetchPolicy: 'cache-and-network',
		variables: { input: searchFilter },
		skip: !router.isReady || !articleId || !searchFilter.search?.commentRefId,
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: any) => {
			setComments(data?.getComments?.list ?? []);
			setTotal(data?.getComments?.metaCounter?.[0]?.total || 0);
		},
	});

	useEffect(() => {
		setArticleExpanded(false);
		if (articleId) setSearchFilter((current) => ({ ...current, search: { commentRefId: articleId } }));
	}, [articleId]);


	const likeBoardArticleHandler = async (member: any, id: string) => {
		try {
			if (likeLoading || !id) return;
			if (!member._id) throw new Error(Messages.error2);
			setLikeLoading(true);
			await likeTargetBoardArticle({ variables: { input: id } });
			await boardArticleRefetch({ input: articleId });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error: likeArticleHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		} finally {
			setLikeLoading(false);
		}
	};

	const createCommentHandler = async () => {
		if (!comment) return;
		try {
			if (!user._id) throw new Error(Messages.error2);
			const input: CommentInput = {
				commentGroup: CommentGroup.ARTICLE,
				commentRefId: articleId,
				commentContent: comment,
			};
			await createComment({ variables: { input } });
			await getCommentsRefetch({ input: searchFilter });
			await boardArticleRefetch({ input: articleId });
			setComment('');
			setWordsCnt(0);
			await sweetMixinSuccessAlert('Successfully commented');
		} catch (err: any) {
			await sweetMixinErrorAlert(err.message);
		}
	};

	const updateButtonHandler = async (commentId: string, commentStatus?: CommentStatus.DELETE) => {
		try {
			if (!user._id) throw new Error(Messages.error2);
			if (!commentId) throw new Error('Select a comment to update');
			if (updatedComment === comments.find((item) => item._id === commentId)?.commentContent) return;
			const input: CommentUpdate = {
				_id: commentId,
				...(commentStatus && { commentStatus }),
				...(updatedComment && { commentContent: updatedComment }),
			};
			if (!input.commentContent && !input.commentStatus) throw new Error('Provide data to update your comment!');
			if (commentStatus && !(await sweetConfirmAlert('Do you want to delete the comment'))) return;
			await updateComment({ variables: { input } });
			await getCommentsRefetch({ input: searchFilter });
			await boardArticleRefetch({ input: articleId });
			await sweetMixinSuccessAlert(commentStatus ? 'Successfully deleted!' : 'Successfully updated!');
		} catch (error: any) {
			await sweetMixinErrorAlert(error.message);
		} finally {
			setOpenBackdrop(false);
			setUpdatedComment('');
			setUpdatedCommentWordsCnt(0);
			setUpdatedCommentId('');
		}
	};

	const goMemberPage = (id: string) => {
		if (!id) return;
		router.push(id === user?._id ? '/mypage' : `/member?memberId=${id}`).then();
	};

	const detailNotFound = router.isReady && ((!articleLoading && !articleError && !boardArticle) || isNoDataFoundError(articleError));
	const detailUnavailable = Boolean(articleError) && !detailNotFound;

	if (((!router.isReady || articleLoading) && !boardArticle) || detailNotFound || detailUnavailable) {
		const stateTitle = detailNotFound ? 'Story not found' : detailUnavailable ? 'Unable to load this story' : 'Loading story...';
		const stateMessage = detailNotFound
			? 'This story may have been removed or is no longer available.'
			: detailUnavailable
				? 'Please try again in a moment.'
				: 'Getting the latest story details.';

		return (
			<div id="community-detail-page">
				<section className="story-detail-hero">
					<img src="/img/hero/community2.jpg" alt="" />
					<div className="story-detail-hero-overlay" />
					<div className="container story-detail-hero-content">
						<Typography component="h1">Student Story Detail</Typography>
						<Typography className="story-detail-breadcrumb">
							<span onClick={() => router.push('/')}>Home</span><b>&rsaquo;</b>
							<span onClick={() => router.push('/community')}>Student Stories</span><b>&rsaquo;</b>
							<strong>Story</strong>
						</Typography>
					</div>
				</section>
				<div className="container story-detail-workspace">
					<main className="story-detail-main">
						<article className="article-card community-detail-state" role={detailUnavailable ? 'alert' : undefined} aria-live="polite">
							<Typography component="h2">{stateTitle}</Typography>
							<Typography>{stateMessage}</Typography>
							{detailUnavailable && <Button onClick={() => boardArticleRefetch()}>Try again</Button>}
						</article>
					</main>
				</div>
			</div>
		);
	}

	const category = boardArticle?.articleCategory || articleCategory;
	const storyTopic = boardArticle?.storyTopic || routeStoryTopic;
	const categoryLabel = storyTopic ? BOARD_ARTICLE_STORY_TOPIC_LABELS[storyTopic] : categoryLabels[category] || category;
	const memberName = boardArticle?.memberData?.memberFullName || boardArticle?.memberData?.memberNick || 'Golden Ticket Member';
	const coverImageSrc = getArticleImageSrc(boardArticle?.articleImage);
	const youtubeVideoId = getYoutubeVideoId(boardArticle?.youtubeUrl);
	const toggleArticleExpanded = () => {
		if (articleExpanded && typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches) {
			setArticleExpanded(false);
			window.requestAnimationFrame(() => document.querySelector('#community-detail-page .article-body')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
			return;
		}
		setArticleExpanded((expanded) => !expanded);
	};

	return (
		<div id="community-detail-page">
			<section className="story-detail-hero">
				<img src="/img/hero/community2.jpg" alt="" />
				<div className="story-detail-hero-overlay" />
				<div className="container story-detail-hero-content">
					<Typography component="h1">Student Story Detail</Typography>
					<Typography className="story-detail-breadcrumb">
						<span onClick={() => router.push('/')}>Home</span><b>&rsaquo;</b>
						<span onClick={() => router.push('/community')}>Student Stories</span><b>&rsaquo;</b>
						<strong>{boardArticle?.articleTitle || 'Story'}</strong>
					</Typography>
				</div>
			</section>

			<div className="container story-detail-workspace">

				<main className="story-detail-main">
					<article className="article-card">
						<header className="article-header">
							<div className="article-heading-copy">
								<Typography className="article-category-badge">{categoryLabel}</Typography>
								<Typography component="h2" className="article-title">{boardArticle?.articleTitle}</Typography>
							</div>
							<IconButton className="article-top-like" disabled={likeLoading} onClick={() => likeBoardArticleHandler(user, boardArticle?._id as string)} aria-label="Like this story">
								{boardArticle?.meLiked?.[0]?.myFavorite ? <ThumbUpAltIcon /> : <ThumbUpOffAltIcon />}<span>{boardArticle?.articleLikes || 0}</span>
							</IconButton>
						</header>
						<div className="article-author-meta">
							<button type="button" className="article-author" onClick={() => goMemberPage(boardArticle?.memberData?._id as string)}><img src={memberImage} alt="" /><strong>{memberName}</strong></button>
							<span className="meta-separator">&bull;</span><LocalizedDate value={boardArticle?.createdAt} format="short" />
							<span className="meta-separator">&bull;</span><span><VisibilityIcon />{boardArticle?.articleViews || 0}</span>
							<span className="meta-separator">&bull;</span><span><ChatBubbleOutlineRoundedIcon />{total}</span>
						</div>
						<div className="article-divider" />
						{coverImageSrc && (
							<div className="article-cover">
								<img src={coverImageSrc} alt={boardArticle?.articleTitle || 'Story cover'} />
							</div>
						)}
						<div className={`article-body${articleExpanded ? ' is-expanded' : ''}`}><ToastViewerComponent markdown={boardArticle?.articleContent} className="ytb_play" /></div>
						<button type="button" className="article-expand-toggle" aria-expanded={articleExpanded} onClick={toggleArticleExpanded}>
							{articleExpanded ? 'Show less \u2191' : 'Read full story \u2193'}
						</button>
						{boardArticle?.youtubeUrl && (
							<section className={'article-video' + (youtubeVideoId ? '' : ' article-video--link-only')}>
								{youtubeVideoId && (
									<>
										<Typography component="h3">Video</Typography>
										<div className="article-video-frame">
											<iframe
												src={'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(youtubeVideoId) + '?playsinline=1'}
												title={(boardArticle.articleTitle || 'Student story') + ' video'}
												loading="lazy"
												allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
												allowFullScreen
											/>
										</div>
									</>
								)}
								<Button className="article-video-link" component="a" href={boardArticle.youtubeUrl} target="_blank" rel="noopener noreferrer">
									Watch on YouTube ↗
								</Button>
							</section>
						)}
						<div className="article-bottom-like">
							<Button disabled={likeLoading} onClick={() => likeBoardArticleHandler(user, boardArticle?._id as string)}>
								{boardArticle?.meLiked?.[0]?.myFavorite ? <ThumbUpAltIcon /> : <ThumbUpOffAltIcon />}{boardArticle?.articleLikes || 0}
							</Button>
						</div>
					</article>

					<section className="comments-card">
						<Typography component="h2" className="comments-card-title">Comments ({total})</Typography>
						<Stack className="leave-comment">
							<textarea placeholder="Leave a comment..." value={comment} onChange={(event) => {
								if (event.target.value.length > 100) return;
								setWordsCnt(event.target.value.length);
								setComment(event.target.value);
							}} />
							<Stack className="button-box"><Typography>{wordsCnt}/100</Typography><Button onClick={createCommentHandler}>Comment</Button></Stack>
						</Stack>
						<div className="comments-list">
							{commentsLoading && !comments.length ? (
								<Typography className="comments-data-state" aria-live="polite">Loading comments...</Typography>
							) : commentsError && !isNoDataFoundError(commentsError) ? (
								<Typography className="comments-data-state" role="alert">Comments are temporarily unavailable.</Typography>
							) : !comments.length ? (
								<Typography className="comments-data-state">No comments yet.</Typography>
							) : comments.map((commentData) => (
								<article className="comment-item" key={commentData._id}>
									<header>
										<button type="button" className="comment-author" onClick={() => goMemberPage(commentData.memberData?._id as string)}>
											<img src={getMemberImageSrc(commentData.memberData?.memberImage)} alt="" />
											<span><strong>{commentData.memberData?.memberNick}</strong><LocalizedDate value={commentData.createdAt} format="dateTime" /></span>
										</button>
										{commentData.memberId === user?._id && <div className="comment-actions">
											<IconButton aria-label="Delete comment" onClick={() => { setUpdatedCommentId(commentData._id); updateButtonHandler(commentData._id, CommentStatus.DELETE); }}><DeleteForeverIcon /></IconButton>
											<IconButton aria-label="Edit comment" onClick={() => { setUpdatedComment(commentData.commentContent); setUpdatedCommentWordsCnt(commentData.commentContent.length); setUpdatedCommentId(commentData._id); setOpenBackdrop(true); }}><EditIcon /></IconButton>
										</div>}
									</header>
									<Typography>{commentData.commentContent}</Typography>
								</article>
							))}
						</div>
						{total > 0 && <Stack className="pagination-box"><Pagination count={Math.ceil(total / searchFilter.limit) || 1} page={searchFilter.page} shape="circular" color="primary" onChange={(_event, value) => setSearchFilter({ ...searchFilter, page: value })} /></Stack>}
					</section>
				</main>

				<aside className="story-detail-right">
					<section className="detail-sidebar-card article-info-card">
						<Typography className="sidebar-heading">Article Info</Typography><span className="heading-accent" />
						<dl>
							<div><dt>Category</dt><dd><span className="info-category">{categoryLabel}</span></dd></div>
							<div><dt>Views</dt><dd>{boardArticle?.articleViews || 0}</dd></div>
							<div><dt>Comments</dt><dd>{total}</dd></div>
							<div><dt>Likes</dt><dd>{boardArticle?.articleLikes || 0}</dd></div>
							<div><dt>Posted</dt><dd><LocalizedDate value={boardArticle?.createdAt} format="short" /></dd></div>
						</dl>
					</section>
					<section className="detail-sidebar-card author-card">
						<Typography className="sidebar-heading">About the Author</Typography><span className="heading-accent" />
						<img className="author-avatar" src={memberImage} alt="" />
						<Typography className="author-name">{memberName}</Typography>
						<Typography className="author-role">Golden Ticket Member</Typography>
						{boardArticle?.memberData?.memberDesc && <Typography className="author-description">{boardArticle.memberData.memberDesc}</Typography>}
						<Button onClick={() => goMemberPage(boardArticle?.memberData?._id as string)}>View all stories</Button>
					</section>
				</aside>
			</div>

			<Backdrop className="comment-edit-backdrop" open={openBackdrop}>
				<div className="comment-edit-dialog">
					<Typography component="h2">Update comment</Typography>
					<input autoFocus value={updatedComment} onChange={(event) => {
						if (event.target.value.length > 100) return;
						setUpdatedCommentWordsCnt(event.target.value.length);
						setUpdatedComment(event.target.value);
					}} />
					<div className="comment-edit-footer"><span>{updatedCommentWordsCnt}/100</span><div><Button onClick={() => { setOpenBackdrop(false); setUpdatedComment(''); setUpdatedCommentWordsCnt(0); }}>Cancel</Button><Button onClick={() => updateButtonHandler(updatedCommentId)}>Update</Button></div></div>
				</div>
			</Backdrop>
		</div>
	);
};

CommunityDetail.defaultProps = {
	initialInput: { page: 1, limit: 5, sort: 'createdAt', direction: 'DESC', search: { commentRefId: '' } },
};

export default withLayoutBasic(CommunityDetail);
