import React from 'react';
import { Stack, Box } from '@mui/material';
import useDeviceDetect from '../../hooks/useDeviceDetect';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Keyboard } from 'swiper';

interface EventData {
	eventTitle: string;
	city: string;
	description: string;
	imageSrc: string;
}
const eventsData: EventData[] = [
	{
		eventTitle: 'Paradise City Theme Park',
		city: 'Incheon',
		description:
			'Experience magic and wonder in Incheon with a visit to the night-themed indoor theme park Wonderbox at Paradise City!',
		imageSrc: '/img/events/INCHEON.webp',
	},
	{
		eventTitle: 'Taebaeksan Snow Festival',
		city: 'Seoul',
		description: 'If you have the opportunity to travel to South Korea, do not miss the Taebaeksan Snow Festival!',
		imageSrc: '/img/events/SEOUL.webp',
	},
	{
		eventTitle: 'Suseong Lake Event',
		city: 'Daegu',
		description: 'The Suseong Lake Festival is a culture and arts festival held alongside Suseongmot Lake!',
		imageSrc: '/img/events/DAEGU.webp',
	},
	{
		eventTitle: 'Sand Festival',
		city: 'Busan',
		description:
			'Haeundae Sand Festival, the nation’s largest eco-friendly exhibition on sand, is held at Haeundae Beach!',
		imageSrc: '/img/events/BUSAN.webp',
	},
];

const EventCard = ({ event }: { event: EventData }) => {
	return (
		<article className="event-card">
			<div className="event-image-wrap">
				<img src={event.imageSrc} alt="" loading="lazy" />
			</div>
			<Box component={'div'} className={'event-content'}>
				<span className="event-location">{event.city}</span>
				<h3>{event.eventTitle}</h3>
				<p>{event.description}</p>
			</Box>
		</article>
	);
};

const Events = () => {
	const device = useDeviceDetect();

	if (device === 'mobile') {
		return (
			<Stack component="section" className={'events'} aria-labelledby="upcoming-events-title-mobile">
				<Stack className={'container'}>
					<Stack className={'info-box'}>
						<Box component={'div'} className={'left'}>
							<h2 id="upcoming-events-title-mobile">Upcoming Events</h2>
							<p>Discover experiences worth adding to your calendar</p>
						</Box>
					</Stack>
					<Swiper
						className="events-swiper"
						slidesPerView={1.08}
						spaceBetween={16}
						modules={[Keyboard]}
						keyboard={{ enabled: true }}
					>
						{eventsData.map((event) => (
							<SwiperSlide key={event.eventTitle}>
								<EventCard event={event} />
							</SwiperSlide>
						))}
					</Swiper>
				</Stack>
			</Stack>
		);
	} else {
		return (
			<Stack component="section" className={'events'} aria-labelledby="upcoming-events-title">
				<Stack className={'container'}>
					<Stack className={'info-box'}>
						<Box component={'div'} className={'left'}>
							<h2 id="upcoming-events-title">Upcoming Events</h2>
							<p>Discover experiences worth adding to your calendar</p>
						</Box>
					</Stack>
					<Stack className={'card-wrapper'}>
						{eventsData.map((event: EventData) => {
							return <EventCard event={event} key={event?.eventTitle} />;
						})}
					</Stack>
				</Stack>
			</Stack>
		);
	}
};

export default Events;
