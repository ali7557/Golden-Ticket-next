import React from 'react';
import Image from 'next/image';
import { Box, Stack } from '@mui/material';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import LanguageRoundedIcon from '@mui/icons-material/LanguageRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';

type EventItem = {
	id: string;
	title: string;
	type: string;
	date: string;
	time: string;
	location: string;
	description: string;
	image: string;
	imageAlt: string;
	cta: string;
	featured?: boolean;
};

const events: EventItem[] = [
	{
		id: 'scholarship-application-workshop',
		title: 'Global Scholarship Application Workshop',
		type: 'Online Workshop',
		date: '12 August 2026',
		time: '19:00 KST',
		location: 'Online',
		description: 'Learn how to prepare a strong scholarship application, personal statement, and document checklist.',
		image: '/img/hero/photo7.jpg',
		imageAlt: 'A diverse group of university students walking together on campus',
		cta: 'Reserve Your Seat',
		featured: true,
	},
	{
		id: 'study-in-korea-university-fair',
		title: 'Study in Korea University Fair',
		type: 'University Fair',
		date: '18 August 2026',
		time: '14:00 KST',
		location: 'Busan, South Korea',
		description:
			'Meet university representatives and explore scholarships, admissions, and student-life opportunities in Korea.',
		image: '/img/events/university-fair-editorial.webp',
		imageAlt: 'Two university students reviewing study materials together',
		cta: 'View Event',
	},
	{
		id: 'ask-an-international-student',
		title: 'Ask an International Student',
		type: 'Live Q&A',
		date: '23 August 2026',
		time: '20:00 KST',
		location: 'Online',
		description: 'Join a live conversation with international students and ask questions about studying abroad.',
		image: '/img/events/student-qa-editorial.webp',
		imageAlt: 'University students raising their hands during a question and answer session',
		cta: 'Join Q&A',
	},
	{
		id: 'study-in-europe-funding-session',
		title: 'Study in Europe Funding Session',
		type: 'Scholarship Webinar',
		date: '30 August 2026',
		time: '18:30 KST',
		location: 'Online',
		description: 'Discover scholarships, tuition support, and application routes for leading European destinations.',
		image: '/img/events/scholarship-webinar-editorial.webp',
		imageAlt: 'A student taking notes while attending an online webinar',
		cta: 'Learn More',
	},
];

const sectionVariants = {
	hidden: { opacity: 0, y: 28 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
	},
};

const gridVariants = {
	hidden: {},
	visible: { transition: { staggerChildren: 0.1, delayChildren: 0.12 } },
};

const cardVariants = {
	hidden: { opacity: 0, y: 20 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] } },
	hover: { y: -5, transition: { duration: 0.22, ease: 'easeOut' } },
};

const imageVariants = {
	visible: { scale: 1 },
	hover: { scale: 1.035, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const arrowVariants = {
	visible: { x: 0 },
	hover: { x: 4, transition: { duration: 0.2, ease: 'easeOut' } },
};

const compactTransition = { duration: 0.36, ease: [0.22, 1, 0.36, 1] };

const compactCardVariants = {
	hidden: { opacity: 0, y: 20 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.48, ease: [0.22, 1, 0.36, 1] } },
	hover: { y: -10, transition: compactTransition },
};

const compactImageVariants = {
	visible: { scale: 1 },
	hover: { scale: 1.05, transition: compactTransition },
};

const compactOverlayVariants = {
	visible: { opacity: 0.72 },
	hover: { opacity: 1, transition: compactTransition },
};

const compactBadgeVariants = {
	visible: { scale: 1 },
	hover: { scale: 1.035, transition: compactTransition },
};

const compactArrowVariants = {
	visible: { x: 0 },
	hover: { x: 5, transition: compactTransition },
};

const EventMeta = ({ event }: { event: EventItem }) => {
	const LocationIcon = event.location === 'Online' ? LanguageRoundedIcon : LocationOnRoundedIcon;

	return (
		<div className="event-meta">
			<span>
				<CalendarMonthRoundedIcon aria-hidden="true" />
				{event.date}
			</span>
			<span>
				<AccessTimeRoundedIcon aria-hidden="true" />
				{event.time}
			</span>
			<span>
				<LocationIcon aria-hidden="true" />
				{event.location}
			</span>
		</div>
	);
};

const EventAction = ({ event, featured = false }: { event: EventItem; featured?: boolean }) => (
	<button
		type="button"
		className={featured ? 'event-action event-action-primary' : 'event-action event-action-secondary'}
		onClick={() => {
			// TODO: Connect to event registration or detail navigation when a valid route is available.
		}}
		aria-label={`${event.cta}: ${event.title}`}
	>
		{event.cta}
		<motion.span variants={featured ? arrowVariants : compactArrowVariants} aria-hidden="true">
			<ArrowForwardRoundedIcon />
		</motion.span>
	</button>
);

const FeaturedEventCard = ({ event, shouldReduceMotion }: { event: EventItem; shouldReduceMotion: boolean | null }) => (
	<motion.article
		className="event-card event-card-featured"
		variants={cardVariants}
		whileHover={shouldReduceMotion ? undefined : 'hover'}
	>
		<div className="event-image-wrap">
			<motion.div className="event-featured-image" variants={imageVariants}>
				<Image
					src={event.image}
					alt={event.imageAlt}
					fill
					sizes="(max-width: 768px) calc(100vw - 32px), (max-width: 1100px) 50vw, 820px"
				/>
			</motion.div>
			<div className="event-image-overlay" aria-hidden="true" />
			<span className="featured-event-badge">
				<EventAvailableRoundedIcon aria-hidden="true" />
				Featured Event
			</span>
		</div>
		<div className="event-content">
			<div className="event-copy">
				<span className="event-type">{event.type}</span>
				<h3>{event.title}</h3>
				<p>{event.description}</p>
			</div>
			<div className="event-footer">
				<EventMeta event={event} />
				<EventAction event={event} featured />
			</div>
		</div>
	</motion.article>
);

const CompactEventCard = ({ event, shouldReduceMotion }: { event: EventItem; shouldReduceMotion: boolean | null }) => {
	const [day, month] = event.date.split(' ');
	const presentation =
		event.id === 'study-in-korea-university-fair'
			? 'fair'
			: event.id === 'ask-an-international-student'
			? 'qa'
			: 'webinar';

	return (
		<motion.article
			className={`event-card event-card-compact event-card-compact-${presentation}`}
			variants={compactCardVariants}
			whileHover={shouldReduceMotion ? undefined : 'hover'}
		>
			<div className="event-image-wrap">
				<motion.div className="event-compact-image" variants={compactImageVariants}>
					<Image
						src={event.image}
						alt={event.imageAlt}
						fill
						loading="lazy"
						sizes="(max-width: 420px) calc(100vw - 32px), (max-width: 768px) 42vw, (max-width: 1100px) 18vw, 250px"
					/>
				</motion.div>
				<motion.div className="event-compact-overlay" variants={compactOverlayVariants} aria-hidden="true" />
				<motion.div
					className="event-date-badge"
					variants={compactBadgeVariants}
					aria-label={`${day} ${month}`}
				>
					<strong>{day}</strong>
					<span>{month.slice(0, 3)}</span>
				</motion.div>
			</div>
			<div className="event-content">
				<div className="event-copy">
					<span className="event-type">{event.type}</span>
					<h3>{event.title}</h3>
				</div>
				<div className="event-footer">
					<EventMeta event={event} />
					<EventAction event={event} />
				</div>
			</div>
		</motion.article>
	);
};

const Events = () => {
	const shouldReduceMotion = useReducedMotion();
	const featuredEvent = events.find((event) => event.featured) ?? events[0];
	const compactEvents = events.filter((event) => event.id !== featuredEvent.id);

	return (
		<MotionConfig reducedMotion="user">
			<Stack component="section" className="events" aria-labelledby="upcoming-events-title">
				<motion.div
					className="events-container container"
					variants={sectionVariants}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.15 }}
				>
					<Box component="div" className="events-heading">
						<span className="section-eyebrow">Upcoming events</span>
						<h2 id="upcoming-events-title">Learn, Connect, and Move Closer to Your Goal</h2>
						<p>
							Join scholarship workshops, university fairs, and live sessions designed to help you study abroad with
							confidence.
						</p>
					</Box>

					<motion.div className="events-layout" variants={gridVariants}>
						<FeaturedEventCard event={featuredEvent} shouldReduceMotion={shouldReduceMotion} />
						<div className="compact-events">
							{compactEvents.map((event) => (
								<CompactEventCard event={event} shouldReduceMotion={shouldReduceMotion} key={event.id} />
							))}
						</div>
					</motion.div>
				</motion.div>
			</Stack>
		</MotionConfig>
	);
};

export default Events;
