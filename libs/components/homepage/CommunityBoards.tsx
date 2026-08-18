import React, { useState } from 'react';
import Link from 'next/link';
import { Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CommunityCard from './CommunityCard';
import { BoardArticle } from '../../types/board-article/board-article';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { useQuery } from '@apollo/client';
import { T } from '../../types/common';
import { BoardArticleCategory } from '../../enums/board-article.enum';

const CommunityBoards = () => {
	const [articles, setArticles] = useState<BoardArticle[]>([]);
	useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'network-only',
		variables: {
			input: { page: 1, limit: 3, sort: 'articleViews', direction: 'DESC', search: { articleCategory: BoardArticleCategory.FREE } },
		},
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setArticles(data?.getBoardArticles?.list || []),
	});

	if (!articles.length) return null;

	return (
		<Stack component="section" className="community-board" aria-labelledby="student-stories-title">
			<Stack className="container">
				<Stack className="stories-heading">
					<div>
						<span className="section-eyebrow">From the community</span>
						<Typography id="student-stories-title" variant="h2">Student Success Stories</Typography>
						<p>Real journeys and practical advice from the Golden Ticket community.</p>
					</div>
					<Link href="/community?articleCategory=FREE" className="stories-link">Explore community <ArrowForwardRoundedIcon /></Link>
				</Stack>
				{articles.length > 0 && (
					<div className="community-main">
						{articles.slice(0, 3).map((article) => <CommunityCard article={article} key={article._id} />)}
					</div>
				)}
			</Stack>
		</Stack>
	);
};

export default CommunityBoards;
