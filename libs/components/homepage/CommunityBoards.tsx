import React, { useState } from 'react';
import Link from 'next/link';
import { Stack, Typography } from '@mui/material';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard, Pagination } from 'swiper';
import CommunityCard from './CommunityCard';
import { BoardArticle } from '../../types/board-article/board-article';
import { GET_BOARD_ARTICLES } from '../../../apollo/user/query';
import { useQuery } from '@apollo/client';
import { T } from '../../types/common';
import { BoardArticleCategory } from '../../enums/board-article.enum';

const CommunityBoards = () => {
	const [articles, setArticles] = useState<BoardArticle[]>([]);
	const [activeIndex, setActiveIndex] = useState(1);
	const { loading, error } = useQuery(GET_BOARD_ARTICLES, {
		fetchPolicy: 'network-only',
		variables: {
			input: { page: 1, limit: 3, sort: 'articleViews', direction: 'DESC', search: { articleCategory: BoardArticleCategory.FREE } },
		},
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setArticles(data?.getBoardArticles?.list || []),
	});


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
				{loading && !articles.length ? (
					<div className="homepage-data-state" aria-live="polite">Loading student stories...</div>
				) : error && !articles.length ? (
					<div className="homepage-data-state" role="alert">Student stories are temporarily unavailable.</div>
				) : !articles.length ? (
					<div className="homepage-data-state">No student stories are available yet.</div>
				) : <div className="stories-carousel">
					<Swiper
						className="stories-swiper"
						initialSlide={1}
						slidesPerView="auto"
						centeredSlides
						spaceBetween={20}
						speed={500}
						modules={[Keyboard, Pagination]}
						keyboard={{ enabled: true, onlyInViewport: true }}
						pagination={{ el: '.stories-pagination', clickable: true }}
						watchOverflow
						observer
						observeParents
						breakpoints={{ 769: { spaceBetween: 22 } }}
						onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
					>
						{articles.slice(0, 3).map((article, index) => (
							<SwiperSlide className="story-slide" key={article._id}>
								<CommunityCard article={article} isActive={index === activeIndex} />
							</SwiperSlide>
						))}
					</Swiper>
					{articles.length > 1 && <div className="stories-pagination" aria-label="Choose a story" />}
				</div>}
			</Stack>
		</Stack>
	);
};

export default CommunityBoards;
