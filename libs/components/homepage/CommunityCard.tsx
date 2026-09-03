import React from 'react';
import Link from 'next/link';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { BoardArticle } from '../../types/board-article/board-article';
import { getMemberImageSrc } from '../../utils';
import { isCountryCode } from '../../constants/countries';

const plainText = (value?: string) => value
	?.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, ' ')
	.replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, ' ')
	.replace(/<[^>]+>/g, ' ')
	.replace(/&nbsp;/gi, ' ')
	.replace(/&amp;/gi, '&')
	.replace(/&quot;/gi, '"')
	.replace(/&#39;|&apos;/gi, "'")
	.replace(/&lt;/gi, '<')
	.replace(/&gt;/gi, '>')
	.replace(/\s+/g, ' ')
	.trim() || '';

interface CommunityCardProps {
	article: BoardArticle;
	isActive: boolean;
}

const CommunityCard = ({ article, isActive }: CommunityCardProps) => {
	const image = article?.articleImage ? `${process.env.REACT_APP_API_URL}/${article.articleImage}` : '/img/event.svg';
	const author = article?.memberData?.memberFullName?.trim() || article?.memberData?.memberNick?.trim();
	const authorImage = getMemberImageSrc(article?.memberData?.memberImage);
	const address = article?.memberData?.memberAddress?.trim();
	const code = address && isCountryCode(address.toUpperCase()) ? address.toLowerCase() : undefined;
	const excerpt = plainText(article?.articleContent);

	return (
		<Link href={`/community/detail?articleCategory=${article?.articleCategory}&id=${article?._id}`} className="story-card" aria-current={isActive ? 'true' : undefined}>
			<div className="story-image"><img src={image} alt={article?.articleTitle || ''} loading="lazy" sizes="(max-width: 768px) calc(100vw - 36px), (max-width: 1199px) 74vw, 640px" /></div>
			<div className="story-content">
				<span className="story-category">Student journey</span>
				<h3>{article?.articleTitle}</h3>
				{isActive && excerpt && <p className="story-excerpt">{excerpt}</p>}
				<div className="story-footer">
					{(author || address) && <div className="story-student">
						<img src={authorImage} alt="" loading="lazy" />
						<div>{author && <strong>{author}</strong>}{address && <span>{code && <i className={`fi fi-${code}`} aria-hidden="true" />}{address}</span>}</div>
					</div>}
					<span className="story-read">Read story <ArrowForwardRoundedIcon /></span>
				</div>
			</div>
		</Link>
	);
};

export default CommunityCard;
