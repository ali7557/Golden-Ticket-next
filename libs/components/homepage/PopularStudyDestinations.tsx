import React, { useEffect } from 'react';
import { Box, useMediaQuery } from '@mui/material';
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import Image from 'next/image';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';

interface StudyDestination {
	id: string;
	displayName: string;
	description?: string;
	imagePath: string;
	flagPath: string;
	imagePosition: string;
}

const destinations: StudyDestination[] = [
	{
		id: 'australia',
		displayName: 'Australia',
		imagePath: '/img/location/australia.jpg',
		flagPath: '/img/countries/australia.jpg',
		imagePosition: 'center 58%',
	},
	{
		id: 'china',
		displayName: 'China',
		imagePath: '/img/location/china.jpg',
		flagPath: '/img/countries/chine.jpg',
		imagePosition: 'center 50%',
	},
	{
		id: 'egypt',
		displayName: 'Egypt',
		imagePath: '/img/location/egypt.jpg',
		flagPath: '/img/countries/egypt.jpg',
		imagePosition: 'center 54%',
	},
	{
		id: 'united-kingdom',
		displayName: 'United Kingdom',
		imagePath: '/img/location/england.jpg',
		flagPath: '/img/countries/uk.jpg',
		imagePosition: 'center 46%',
	},
	{
		id: 'france',
		displayName: 'France',
		imagePath: '/img/location/france.jpg',
		flagPath: '/img/countries/france.jpg',
		imagePosition: 'center 52%',
	},
	{
		id: 'india',
		displayName: 'India',
		imagePath: '/img/location/india.jpg',
		flagPath: '/img/countries/india.jpg',
		imagePosition: 'center 50%',
	},
	{
		id: 'japan',
		displayName: 'Japan',
		imagePath: '/img/location/japan.jpg',
		flagPath: '/img/countries/japan.jpg',
		imagePosition: 'center 55%',
	},
	{
		id: 'turkiye',
		displayName: 'Türkiye',
		imagePath: '/img/location/turkey.jpg',
		flagPath: '/img/countries/turkey.jpg',
		imagePosition: 'center 54%',
	},
	{
		id: 'united-states',
		displayName: 'United States',
		imagePath: '/img/location/usa.png',
		flagPath: '/img/countries/usa.jpg',
		imagePosition: 'center 48%',
	},
	{
		id: 'uzbekistan',
		displayName: 'Uzbekistan',
		imagePath: '/img/location/uzbekistan.jpg',
		flagPath: '/img/countries/uzbek.jpg',
		imagePosition: 'center 52%',
	},
	{
		id: 'south-korea',
		displayName: 'Seoul',
		description: 'Innovation meets tradition.',
		imagePath: '/img/location/seoul.jpg',
		flagPath: '/img/countries/korea.jpg',
		imagePosition: 'center 50%',
	},
	{
		id: 'palestine',
		displayName: 'Al Aqsa',
		description: 'A legacy of knowledge.',
		imagePath: '/img/location/al aqsa.jpg',
		flagPath: '/img/countries/palastine.jpg',
		imagePosition: 'center 50%',
	},
	{
		id: 'russia',
		displayName: 'Moscow',
		description: 'Excellence in education.',
		imagePath: '/img/location/moscov.jpg',
		flagPath: '/img/countries/russia.jpg',
		imagePosition: 'center 50%',
	},
	{
		id: 'germany',
		displayName: 'Germany',
		description: 'Experience. Learn. Grow.',
		imagePath: '/img/location/germany.jpg',
		flagPath: '/img/countries/germany.jpg',
		imagePosition: 'center 50%',
	},
	{
		id: 'spain',
		displayName: 'Spain',
		description: 'Learn in inspiring places.',
		imagePath: '/img/location/spain.jpg',
		flagPath: '/img/countries/spain.jpg',
		imagePosition: 'center 50%',
	},
];

const DESTINATION_CAPACITY = 15;
const DESTINATION_MARQUEE_DURATION = 41;
const destinationPlaceholders = Array.from(
	{ length: Math.max(0, DESTINATION_CAPACITY - destinations.length) },
	(_, index) => ({ id: `future-destination-${index + 1}` }),
);

const PopularStudyDestinations = () => {
	const controls = useAnimationControls();
	const shouldReduceMotion = useReducedMotion();
	const isDesktopMarquee = useMediaQuery('(min-width: 1025px) and (any-hover: hover) and (any-pointer: fine)');
	const isMarqueeActive = isDesktopMarquee && !shouldReduceMotion;

	useEffect(() => {
		if (!isMarqueeActive) {
			controls.set({ x: 0 });
			return;
		}

		controls.start({
			x: ['0%', '-50%'],
			transition: { duration: DESTINATION_MARQUEE_DURATION, ease: 'linear', repeat: Infinity },
		});
	}, [controls, isMarqueeActive]);

	const resumeMarquee = () => {
		if (!isMarqueeActive) return;
		controls.start({
			x: ['0%', '-50%'],
			transition: { duration: DESTINATION_MARQUEE_DURATION, ease: 'linear', repeat: Infinity },
		});
	};

	const renderDestinationGroup = (isDuplicate: boolean) => (
		<ul
			className="popular-destinations-group"
			aria-hidden={isDuplicate || undefined}
			key={isDuplicate ? 'duplicate' : 'primary'}
		>
			{destinations.map((destination) => (
				<motion.li
					className="popular-destination-card"
					key={`${destination.id}-${isDuplicate ? 'duplicate' : 'primary'}`}
					whileHover={
						shouldReduceMotion
							? undefined
							: {
									y: -4,
									boxShadow: '0 19px 40px rgba(53, 34, 93, 0.15), 0 7px 16px rgba(53, 34, 93, 0.08)',
							  }
					}
				>
					<div className="popular-destination-photo">
						<Image
							className="popular-destination-image"
							src={destination.imagePath}
							alt={`${destination.displayName} study destination`}
							fill
							sizes="(max-width: 767px) 178px, (max-width: 1024px) 188px, 204px"
							style={{ objectPosition: destination.imagePosition }}
						/>
						<span className="popular-destination-flag-badge" aria-hidden="true">
							<Image src={destination.flagPath} alt="" width={38} height={26} />
						</span>
					</div>
					<div className="popular-destination-content">
						<span className="popular-destination-name">{destination.displayName}</span>
						<span className="popular-destination-subtitle">
							{destination.description ?? 'Popular study destination'}
						</span>
					</div>
				</motion.li>
			))}
			{destinationPlaceholders.map((placeholder) => (
				<li
					className="popular-destination-card popular-destination-card-placeholder"
					key={`${placeholder.id}-${isDuplicate ? 'duplicate' : 'primary'}`}
				>
					<div className="popular-destination-photo popular-destination-photo-placeholder">
						<TravelExploreRoundedIcon aria-hidden="true" />
					</div>
					<div className="popular-destination-content popular-destination-content-placeholder">
						<span className="popular-destination-name">New destination</span>
					</div>
				</li>
			))}
		</ul>
	);

	return (
		<Box component="section" className="popular-study-destinations" aria-labelledby="popular-destinations-title">
			<div className="popular-destinations-heading">
				<span className="popular-destinations-eyebrow">Explore by country</span>
				<h2 id="popular-destinations-title">Popular Study Destinations</h2>
				<p>Discover scholarship opportunities in leading study destinations around the world.</p>
			</div>

			<div
				className={`popular-destinations-scroll ${isMarqueeActive ? 'is-marquee-active' : 'is-marquee-inactive'}`}
				tabIndex={isMarqueeActive ? -1 : 0}
				role="region"
				aria-label="Popular study destinations"
			>
				<motion.div
					className="popular-destinations-track"
					animate={controls}
					onHoverStart={() => controls.stop()}
					onHoverEnd={resumeMarquee}
				>
					{[false, true].map(renderDestinationGroup)}
				</motion.div>
			</div>
		</Box>
	);
};

export default PopularStudyDestinations;
