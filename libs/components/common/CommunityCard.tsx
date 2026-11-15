import LocalizedDate from './LocalizedDate';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { Avatar, IconButton, Stack, Typography } from '@mui/material';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import { useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { BACKEND_STATIC_BASE_URL } from '../../config';
import { BoardArticle } from '../../types/board-article/board-article';
import { getMemberImageSrc } from '../../utils';
import { BOARD_ARTICLE_STORY_TOPIC_LABELS } from '../../enums/board-article.enum';

interface CommunityCardProps {
	boardArticle: BoardArticle;
	size?: string;
	likeArticleHandler: any;
}

const categoryLabels = {
	FREE: 'Free Board',
	RECOMMEND: 'Recommendation',
	NEWS: 'News',
	HUMOR: 'Humor',
};

const getArticleImageSrc = (articleImage?: string) => {
	const image = articleImage?.trim();
	if (!image) return '/img/community/communityImg.png';
	if (/^https?:\/\//i.test(image)) return image;

	const baseUrl = BACKEND_STATIC_BASE_URL.replace(/\/+$/, '');
	const imagePath = image.replace(/^\/+/, '');
	return baseUrl ? `${baseUrl}/${imagePath}` : `/${imagePath}`;
};

const getExcerpt = (content?: string) =>
	(content ?? '')
		.replace(/<[^>]*>/g, ' ')
		.replace(/&nbsp;/gi, ' ')
		.replace(/&amp;/gi, '&')
		.replace(/\s+/g, ' ')
		.trim();

const CommunityCard = ({ boardArticle, likeArticleHandler }: CommunityCardProps) => {
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const [imageSrc, setImageSrc] = useState(getArticleImageSrc(boardArticle.articleImage));
	const authorName = boardArticle.memberData?.memberFullName || boardArticle.memberData?.memberNick;
	const excerpt = getExcerpt(boardArticle.articleContent);

	const openArticle = () =>
		router.push({
			pathname: '/community/detail',
			query: { articleCategory: boardArticle.articleCategory, id: boardArticle._id },
		});

	const goMemberPage = () => {
		const memberId = boardArticle.memberData?._id;
		if (!memberId) return;
		router.push(memberId === user?._id ? '/mypage' : `/member?memberId=${memberId}`).then();
	};

	return (
		<Stack
			component="article"
			className="community-general-card-config story-card"
			role="link"
			tabIndex={0}
			aria-label={`Read ${boardArticle.articleTitle}`}
			onClick={openArticle}
			onKeyDown={(event: React.KeyboardEvent) => {
				if (event.currentTarget === event.target && (event.key === 'Enter' || event.key === ' ')) {
					event.preventDefault();
					openArticle();
				}
			}}
		>
			<div className="story-image-box">
				<img
					src={imageSrc}
					alt={boardArticle.articleImage ? boardArticle.articleTitle : ''}
					onError={(event) => {
						event.currentTarget.onerror = null;
						setImageSrc('/img/community/communityImg.png');
					}}
					loading="lazy"
				/>
			</div>

			<Stack className="story-card-copy">
				<Typography className="story-category">
					{boardArticle.storyTopic
						? BOARD_ARTICLE_STORY_TOPIC_LABELS[boardArticle.storyTopic]
						: categoryLabels[boardArticle.articleCategory]}
				</Typography>
				<Typography component="h3" className="story-title">
					{boardArticle.articleTitle}
				</Typography>
				{excerpt && <Typography className="story-excerpt">{excerpt}</Typography>}

				<Stack className="story-author-row">
					{authorName ? (
						<button
							type="button"
							className="story-author"
							onClick={(event) => {
								event.stopPropagation();
								goMemberPage();
							}}
						>
							<Avatar src={getMemberImageSrc(boardArticle.memberData?.memberImage)} alt="" className="story-avatar" />
							<span>{authorName}</span>
						</button>
					) : (
						<span />
					)}
					<LocalizedDate value={boardArticle.createdAt} format="short" />
				</Stack>

				<Stack className="story-meta" aria-label="Story engagement">
					<span>
						<RemoveRedEyeOutlinedIcon /> {boardArticle.articleViews}
					</span>
					<span>
						<ChatBubbleOutlineRoundedIcon /> {boardArticle.articleComments}
					</span>
					<span className="story-like">
						<IconButton
							aria-label={boardArticle.meLiked?.[0]?.myFavorite ? 'Unlike this story' : 'Like this story'}
							onClick={(event) => {
								event.stopPropagation();
								likeArticleHandler(user, boardArticle._id);
							}}
						>
							{boardArticle.meLiked?.[0]?.myFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
						</IconButton>
						{boardArticle.articleLikes}
					</span>
				</Stack>
			</Stack>
		</Stack>
	);
};

export default CommunityCard;
