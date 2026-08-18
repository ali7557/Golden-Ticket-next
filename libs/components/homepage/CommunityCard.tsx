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

const CommunityCard = ({ article }: { article: BoardArticle }) => {
	const image = article?.articleImage ? `${process.env.REACT_APP_API_URL}/${article.articleImage}` : '/img/event.svg';
	const author = article?.memberData?.memberFullName?.trim() || article?.memberData?.memberNick?.trim();
	const authorImage = getMemberImageSrc(article?.memberData?.memberImage);
	const address = article?.memberData?.memberAddress?.trim();
	const code = address && isCountryCode(address.toUpperCase()) ? address.toLowerCase() : undefined;
	const excerpt = plainText(article?.articleContent);

	return (
		<Link href={`/community/detail?articleCategory=${article?.articleCategory}&id=${article?._id}`} className="story-card">
			<div className="story-cover"><img src={image} alt="" loading="lazy" /></div>
			<div className="story-body">
				<span className="story-category">{String(article?.articleCategory || 'Community').replace(/_/g, ' ')}</span>
				<h3>{article?.articleTitle}</h3>
				{excerpt && <p>{excerpt}</p>}
				<div className="story-footer">
					<div className="story-student">
						<img src={authorImage} alt="" loading="lazy" />
						<div>{author && <strong>{author}</strong>}{address && <span>{code && <i className={`fi fi-${code}`} aria-hidden="true" />}{address}</span>}</div>
					</div>
					<span className="story-read">Read story <ArrowForwardRoundedIcon /></span>
				</div>
			</div>
		</Link>
	);
};

export default CommunityCard;
