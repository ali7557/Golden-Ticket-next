import React, { useEffect } from 'react';
import { NextPage } from 'next';
import { CircularProgress, Stack, Typography } from '@mui/material';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { useQuery } from '@apollo/client';
import { GET_MY_BOARD_ARTICLE } from '../../../apollo/user/query';
import { BoardArticle } from '../../types/board-article/board-article';
import { sweetErrorHandling } from '../../sweetAlert';
const TuiEditor = dynamic(() => import('../community/Teditor'), { ssr: false });

const WriteArticle: NextPage = () => {
	const router = useRouter();
	const articleId = typeof router.query.articleId === 'string' ? router.query.articleId : '';
	const { data, loading, error } = useQuery<{ getMyBoardArticle: BoardArticle }>(GET_MY_BOARD_ARTICLE, {
		variables: { articleId },
		skip: !router.isReady || !articleId,
		fetchPolicy: 'network-only',
	});

	useEffect(() => {
		if (error) sweetErrorHandling(error).then();
	}, [error]);

	const isEditMode = Boolean(articleId);

	return (
			<div id="write-article-page">
				<Stack className="main-title-box">
					<Stack className="right-box">
						<Typography className="main-title">{isEditMode ? 'Edit Article' : 'Write an Article'}</Typography>
						<Typography className="sub-title">
							{isEditMode ? 'Update your student story.' : 'Feel free to write your ideas!'}
						</Typography>
					</Stack>
				</Stack>
				{isEditMode && loading ? (
					<Stack minHeight={180} alignItems="center" justifyContent="center"><CircularProgress size={28} /></Stack>
				) : isEditMode && (error || !data?.getMyBoardArticle) ? (
					<Typography color="error">This article could not be loaded for editing.</Typography>
				) : (
					<TuiEditor article={data?.getMyBoardArticle} />
				)}
			</div>
	);
};

export default WriteArticle;
