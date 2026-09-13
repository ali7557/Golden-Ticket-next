import React from 'react';
import { Box } from '@mui/material';
import Image from 'next/image';
import Link from 'next/link';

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
		displayName: 'South Korea',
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

const homepageDestinationIds = new Set([
	'australia',
	'united-kingdom',
	'france',
	'india',
	'uzbekistan',
	'south-korea',
]);

const PopularStudyDestinations = () => {
	return (
		<Box component="section" className="popular-study-destinations" aria-labelledby="popular-destinations-title">
			<div className="popular-destinations-heading">
				<h2 id="popular-destinations-title">Popular Study Destinations</h2>
				<p>Discover scholarship opportunities in leading study destinations around the world.</p>
			</div>

			<div className="popular-destinations-grid" role="list" aria-label="Popular study destinations">
				{destinations.filter((destination) => homepageDestinationIds.has(destination.id)).map((destination) => (
					<div className="popular-destination-card" role="listitem" key={destination.id}>
						<div className="popular-destination-photo">
							<Image
								className="popular-destination-image"
								src={destination.imagePath}
								alt={`${destination.displayName} study destination`}
								fill
								sizes="(max-width: 767px) calc((100vw - 44px) / 2), (max-width: 1024px) calc((100vw - 60px) / 2), 428px"
								style={{ objectPosition: destination.imagePosition }}
							/>
						</div>
						<div className="popular-destination-content">
							<span className="popular-destination-flag-badge" aria-hidden="true">
								<Image src={destination.flagPath} alt="" width={32} height={22} />
							</span>
							<span className="popular-destination-name">{destination.displayName}</span>
						</div>
					</div>
				))}
			</div>

			<Link href="/property" className="popular-destinations-cta">
				View all destinations
			</Link>
		</Box>
	);
};

export default PopularStudyDestinations;
