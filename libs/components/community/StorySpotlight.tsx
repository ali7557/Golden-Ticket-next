import LocalizedDate from '../common/LocalizedDate';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { Avatar, Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import RemoveRedEyeOutlinedIcon from '@mui/icons-material/RemoveRedEyeOutlined';
import { BACKEND_STATIC_BASE_URL } from '../../config';
import { BoardArticle } from '../../types/board-article/board-article';
import { getMemberImageSrc } from '../../utils';

interface StorySpotlightProps {
	article?: BoardArticle;
	loading: boolean;
	error: boolean;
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

const StorySpotlight = ({ article, loading, error }: StorySpotlightProps) => {
	const router = useRouter();
	const [imageSrc, setImageSrc] = useState(getArticleImageSrc(article?.articleImage));

	useEffect(() => {
		setImageSrc(getArticleImageSrc(article?.articleImage));
	}, [article?._id, article?.articleImage]);

	if (loading) {
		return (
			<Stack
				className="story-spotlight story-spotlight-placeholder story-spotlight-loading"
				aria-label="Loading story spotlight"
			>
				<div className="spotlight-placeholder-icon">
					<AutoStoriesOutlinedIcon aria-hidden="true" />
				</div>
				<Stack>
					<span className="spotlight-placeholder-line spotlight-placeholder-label" />
					<span className="spotlight-placeholder-line spotlight-placeholder-title" />
					<span className="spotlight-placeholder-line spotlight-placeholder-copy" />
				</Stack>
			</Stack>
		);
	}

	if (error || !article) {
		return (
			<Stack className="story-spotlight story-spotlight-placeholder">
				<div className="spotlight-placeholder-icon">
					<AutoStoriesOutlinedIcon aria-hidden="true" />
				</div>
				<Stack>
					<Typography className="spotlight-kicker">Story Spotlight</Typography>
					<Typography component="h2">{error ? 'Spotlight unavailable' : 'Student journeys belong here'}</Typography>
					<Typography>
						{error
							? 'The community story spotlight could not be loaded.'
							: 'Shared experiences will appear here as students add their stories.'}
					</Typography>
				</Stack>
			</Stack>
		);
	}

	const authorName = article.memberData?.memberFullName || article.memberData?.memberNick;
	const excerpt = getExcerpt(article.articleContent);

	const openArticle = () =>
		router.push({
			pathname: '/community/detail',
			query: { articleCategory: article.articleCategory, id: article._id },
		});

	return (
		<article
			className="story-spotlight"
			role="link"
			tabIndex={0}
			aria-label={`Read ${article.articleTitle}`}
			onClick={openArticle}
			onKeyDown={(event) => {
				if (event.currentTarget === event.target && (event.key === 'Enter' || event.key === ' ')) {
					event.preventDefault();
					openArticle();
				}
			}}
		>
			<div className="spotlight-image">
				<img
					src={imageSrc}
					alt={article.articleImage ? article.articleTitle : ''}
					onError={(event) => {
						event.currentTarget.onerror = null;
						setImageSrc('/img/community/communityImg.png');
					}}
				/>
			</div>
			<div className="spotlight-content">
				<div className="spotlight-heading-row">
					<div>
						<span className="spotlight-kicker">Story Spotlight</span>
						<span className="spotlight-topic">{categoryLabels[article.articleCategory]}</span>
					</div>
					<ArrowForwardRoundedIcon aria-hidden="true" />
				</div>
				<h2>{article.articleTitle}</h2>
				{excerpt && <p className="spotlight-excerpt">{excerpt}</p>}
				<div className="spotlight-footer">
					<div className="spotlight-author">
						{authorName && <Avatar src={getMemberImageSrc(article.memberData?.memberImage)} alt="" />}
						<span>{authorName || 'Community member'}</span>
						<span aria-hidden="true">·</span>
						<LocalizedDate value={article.createdAt} format="short" />
					</div>
					<div className="spotlight-metrics" aria-label="Story engagement">
						<span>
							<RemoveRedEyeOutlinedIcon /> {article.articleViews}
						</span>
						<span>
							<ChatBubbleOutlineRoundedIcon /> {article.articleComments}
						</span>
						<span>
							<FavoriteBorderRoundedIcon /> {article.articleLikes}
						</span>
					</div>
				</div>
			</div>
		</article>
	);
};

export default StorySpotlight;
