import React from 'react';
import Link from 'next/link';
import { BoardArticle } from '../../types/board-article/board-article';
import { getMemberImageSrc } from '../../utils';

interface CommunityCardProps {
	vertical: boolean;
	article: BoardArticle;
	index: number;
}

const CommunityCard = (props: CommunityCardProps) => {
	const { article } = props;
	const articleImage = article?.articleImage
		? `${process.env.REACT_APP_API_URL}/${article?.articleImage}`
		: '/img/event.svg';
	const studentName = article?.memberData?.memberFullName?.trim() || article?.memberData?.memberNick?.trim();
	const studentImage = getMemberImageSrc(article?.memberData?.memberImage);
	const plainTextContent = article?.articleContent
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
		.trim();
	const quoteSource = plainTextContent || article?.articleTitle?.trim() || '';
	const quote =
		quoteSource.length > 180
			? `${quoteSource
					.slice(0, 180)
					.replace(/\s+\S*$/, '')
					.trim()}…`
			: quoteSource;

	return (
		<Link
			href={`/community/detail?articleCategory=${article?.articleCategory}&id=${article?._id}`}
			className="story-card"
		>
			<div className="story-cover">
				<img src={articleImage} alt="" loading="lazy" />
			</div>
			<div className="story-body">
				{quote && <blockquote>“{quote}”</blockquote>}
				<div className="story-student">
					<img src={studentImage} alt="" loading="lazy" />
					<div>
						{studentName && <strong>{studentName}</strong>}
						<span>{article?.articleTitle}</span>
					</div>
				</div>
			</div>
		</Link>
	);
};

export default CommunityCard;
