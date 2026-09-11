import React, { useState } from 'react';
import { IconButton, Stack } from '@mui/material';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import SearchOffRoundedIcon from '@mui/icons-material/SearchOffRounded';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper';
import { useMutation, useQuery } from '@apollo/client';
import PopularPropertyCard from './PopularPropertyCard';
import { Property } from '../../types/property/property';
import { PropertiesInquiry } from '../../types/property/property.input';
import { GET_PROPERTIES } from '../../../apollo/user/query';
import { LIKE_TARGET_PROPERTY } from '../../../apollo/user/mutation';
import { T } from '../../types/common';
import { Message } from '../../enums/common.enum';
import { isNoDataFoundError } from '../../utils';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../sweetAlert';

interface PopularPropertiesProps {
	initialInput: PropertiesInquiry;
	embedded?: boolean;
}

const PopularProperties = ({ initialInput, embedded }: PopularPropertiesProps) => {
	const [properties, setProperties] = useState<Property[]>([]);
	const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);
	const { loading, error, refetch } = useQuery(GET_PROPERTIES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		context: { allowNoDataFound: true },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => setProperties(data?.getProperties?.list || []),
	});

	const queryError = isNoDataFoundError(error) ? undefined : error;

	const likePropertyHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProperty({ variables: { input: id } });
			await refetch({ input: initialInput });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			sweetMixinErrorAlert(err.message).then();
		}
	};

	return (
		<Stack className={`popular-properties${embedded ? ' scholarship-panel-section' : ''}`}>
			<Stack className="container">
				{loading && properties.length === 0 ? (
					<div className="scholarship-panel-empty" role="status">Loading scholarships…</div>
				) : queryError || properties.length === 0 ? (
					<div className="scholarship-panel-empty" role="status">
						<SearchOffRoundedIcon aria-hidden="true" />
						<span>{queryError ? 'Scholarships could not be loaded.' : 'No scholarships found in this category.'}</span>
					</div>
				) : (
					<>
						<Stack className="card-box">
							<Swiper
								className="popular-property-swiper"
								slidesPerView={1}
								spaceBetween={18}
								autoHeight
								modules={[Autoplay, Navigation, Pagination]}
								observer
								observeParents
								watchOverflow
								breakpoints={{
									768: { slidesPerView: 2 },
									1100: { slidesPerView: 3 },
									1400: { slidesPerView: 4, spaceBetween: 24 },
								}}
								navigation={{ nextEl: '.swiper-popular-next', prevEl: '.swiper-popular-prev' }}
								pagination={{ el: '.swiper-popular-pagination', clickable: true }}
							>
								{properties.map((property) => (
									<SwiperSlide key={property._id} className="popular-property-slide">
										<PopularPropertyCard property={property} likePropertyHandler={likePropertyHandler} />
									</SwiperSlide>
								))}
							</Swiper>
						</Stack>
						{properties.length > 0 && (
							<Stack className="pagination-box">
								<IconButton className="swiper-popular-prev" aria-label="Previous scholarships"><WestIcon /></IconButton>
								<div className="swiper-popular-pagination" />
								<IconButton className="swiper-popular-next" aria-label="Next scholarships"><EastIcon /></IconButton>
							</Stack>
						)}
					</>
				)}
			</Stack>
		</Stack>
	);
};

export default PopularProperties;
