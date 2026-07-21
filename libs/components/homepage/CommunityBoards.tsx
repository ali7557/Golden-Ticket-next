import React, { useState } from 'react';
import Link from 'next/link';
import { Stack, Typography } from '@mui/material';
import CommunityCard from './CommunityCard';
import { BoardArticle } from '../../types/board-article/board-article';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { useQuery } from '@apollo/client';
import { T } from '../../types/common';
import { BoardArticleCategory } from '../../enums/board-article.enum';

const CommunityBoards = () => {
	const [searchCommunity, setSearchCommunity] = useState({
		page: 1,
		sort: 'articleViews',
		direction: 'DESC',
	});
	const [newsArticles, setNewsArticles] = useState<BoardArticle[]>([]);
	const [freeArticles, setFreeArticles] = useState<BoardArticle[]>([]);

	/** APOLLO REQUESTS **/
	const {
		loading: getNewsArticlesLoading,
		data: getNewsArticlesData,
		error: getNewsArticlesError,
		refetch: getNewsArticlesRefetch,
	} = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'network-only',
		variables: { input: { ...searchCommunity, limit: 6, search: { articleCategory: BoardArticleCategory.NEWS } } },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setNewsArticles(data?.getBoardArticles?.list);
		},
	});

	const {
		loading: getFreeArticlesLoading,
		data: getFreeArticlesData,
		error: getFreeArticlesError,
		refetch: getFreeArticlesRefetch,
	} = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'network-only',
		variables: { input: { ...searchCommunity, limit: 3, search: { articleCategory: BoardArticleCategory.FREE } } },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setFreeArticles(data?.getBoardArticles?.list);
		},
	});

	return (
		<Stack component="section" className={'community-board'} aria-labelledby="student-stories-title">
			<Stack className={'container'}>
				<Stack className="stories-heading">
					<div>
						<Typography id="student-stories-title" variant={'h2'}>
							Student Success Stories
						</Typography>
						<p>Real journeys and advice from the Golden Ticket community</p>
					</div>
					<Link href={'/community?articleCategory=FREE'} className="stories-link">
						Explore community
					</Link>
				</Stack>
				<Stack className="community-main">
					{newsArticles.map((article, index) => (
						<CommunityCard vertical={true} article={article} index={index} key={article?._id} />
					))}
					{freeArticles.map((article, index) => (
						<CommunityCard vertical={false} article={article} index={index} key={article?._id} />
					))}
				</Stack>
			</Stack>
		</Stack>
	);
};

export default CommunityBoards;
