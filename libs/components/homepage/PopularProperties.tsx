import React, { useState } from 'react';
import { Stack, Box, IconButton } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Autoplay, Navigation, Pagination } from 'swiper';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import PopularPropertyCard from './PopularPropertyCard';
import { Property } from '../../types/property/property';
import Link from 'next/link';
import { PropertiesInquiry } from '../../types/property/property.input';
import { useQuery } from '@apollo/client';
import { GET_PROPERTIES } from '../../../apollo/user/query';
import { T } from '../../types/common';
import { useTranslation } from 'next-i18next';

interface PopularPropertiesProps {
	initialInput: PropertiesInquiry;
	embedded?: boolean;
}

const PopularProperties = (props: PopularPropertiesProps) => {
	const { initialInput, embedded } = props;
	const device = useDeviceDetect();
	const { t } = useTranslation('common');
	const [popularProperties, setPopularProperties] = useState<Property[]>([]);

	/** APOLLO REQUESTS **/
	const {
		loading: getPropertiesLoading,
		data: getPropertiesData,
		error: getPropertiesError,
		refetch: getPropertiesRefetch,
	} = useQuery(GET_PROPERTIES, {
		fetchPolicy: 'cache-and-network',
		variables: { input: initialInput },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setPopularProperties(data?.getProperties?.list);
		},
	});

	/** HANDLERS **/

	if (!popularProperties) return null;

	if (device === 'mobile') {
		return (
			<Stack className={`popular-properties${embedded ? ' scholarship-panel-section' : ''}`}>
				<Stack className={'container'}>
					{!embedded && (
						<Stack className={'info-box'}>
							<div className={'popular-heading'}>
								<span>{t('Most Popular Scholarships')}</span>
								<p>{t('Explore top fully funded opportunities around the world.')}</p>
							</div>
						</Stack>
					)}
					<Stack className={'card-box'}>
						<Swiper
							className={'popular-property-swiper'}
							slidesPerView={'auto'}
							centeredSlides={true}
							spaceBetween={25}
							modules={[Autoplay]}
							observer={true}
							observeParents={true}
						>
							{popularProperties.map((property: Property) => {
								return (
									<SwiperSlide key={property._id} className={'popular-property-slide'}>
										<PopularPropertyCard property={property} />
									</SwiperSlide>
								);
							})}
						</Swiper>
					</Stack>
				</Stack>
			</Stack>
		);
	} else {
		return (
			<Stack className={`popular-properties${embedded ? ' scholarship-panel-section' : ''}`}>
				<Stack className={'container'}>
					{!embedded && (
						<Stack className={'info-box'}>
							<Box component={'div'} className={'left'}>
								<span>{t('Most Popular Scholarships')}</span>
								<p>{t('Explore top fully funded opportunities around the world.')}</p>
							</Box>
							<Box component={'div'} className={'right'}>
								<div className={'more-box'}>
									<Link href={'/property'}>
										<span>See All Categories</span>
									</Link>
									<img src="/img/icons/rightup.svg" alt="" />
								</div>
							</Box>
						</Stack>
					)}
					<Stack className={'card-box'}>
						<Swiper
							className={'popular-property-swiper'}
							slidesPerView={'auto'}
							spaceBetween={25}
							modules={[Autoplay, Navigation, Pagination]}
							observer={true}
							observeParents={true}
							navigation={{
								nextEl: '.swiper-popular-next',
								prevEl: '.swiper-popular-prev',
							}}
							pagination={{
								el: '.swiper-popular-pagination',
							}}
						>
							{popularProperties.map((property: Property) => {
								return (
									<SwiperSlide key={property._id} className={'popular-property-slide'}>
										<PopularPropertyCard property={property} />
									</SwiperSlide>
								);
							})}
						</Swiper>
					</Stack>
					<Stack className={'pagination-box'}>
						<IconButton className={'swiper-popular-prev'} aria-label="Previous popular scholarships">
							<WestIcon />
						</IconButton>
						<div className={'swiper-popular-pagination'}></div>
						<IconButton className={'swiper-popular-next'} aria-label="Next popular scholarships">
							<EastIcon />
						</IconButton>
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

PopularProperties.defaultProps = {
	initialInput: {
		page: 1,
		limit: 7,
		sort: 'propertyViews',
		direction: 'DESC',
		search: {},
	},
};

export default PopularProperties;
