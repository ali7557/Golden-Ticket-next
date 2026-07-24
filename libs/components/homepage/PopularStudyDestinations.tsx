import React from 'react';
import { Box } from '@mui/material';
import Image from 'next/image';
import { motion, useReducedMotion } from 'motion/react';

const countries = [
	{ image: '/img/countries/uk.jpg', name: 'United Kingdom' },
	{ image: '/img/countries/uzbek.jpg', name: 'Uzbekistan' },
	{ image: '/img/countries/turkey.jpg', name: 'Türkiye' },
	{ image: '/img/countries/italy.jpg', name: 'Italy' },
	{ image: '/img/countries/germany.jpg', name: 'Germany' },
	{ image: '/img/countries/palastine.jpg', name: 'Palestine' },
	{ image: '/img/countries/korea.jpg', name: 'South Korea' },
	{ image: '/img/countries/france.jpg', name: 'France' },
	{ image: '/img/countries/canada.jpg', name: 'Canada' },
	{ image: '/img/countries/japan.jpg', name: 'Japan' },
	{ image: '/img/countries/russia.jpg', name: 'Russia' },
	{ image: '/img/countries/chine.jpg', name: 'China' },
	{ image: '/img/countries/spain.jpg', name: 'Spain' },
	{ image: '/img/countries/usa.jpg', name: 'United States' },
	{ image: '/img/countries/australia.jpg', name: 'Australia' },
] as const;

const PopularStudyDestinations = () => {
	const shouldReduceMotion = useReducedMotion();

	return (
		<Box component="section" className="popular-study-destinations" aria-labelledby="popular-destinations-title">
			<div className="popular-destinations-heading">
				<span className="popular-destinations-eyebrow">Explore by country</span>
				<h2 id="popular-destinations-title">Popular Study Destinations</h2>
				<p>Discover scholarship opportunities in leading study destinations around the world.</p>
			</div>

			<div className="popular-destinations-scroll" tabIndex={0} role="region" aria-label="Popular study destinations">
				<div className="popular-destinations-track">
					{countries.map((country) => (
						<motion.div
							className="popular-destination-card"
							key={country.name}
							whileHover={
								shouldReduceMotion
									? undefined
									: {
											y: -3,
											boxShadow: '0 14px 30px rgba(53, 34, 93, 0.14)',
									  }
							}
						>
							<Image
								className="popular-destination-flag"
								src={country.image}
								alt={`Flag of ${country.name}`}
								width={40}
								height={28}
							/>
							<span>{country.name}</span>
						</motion.div>
					))}
				</div>
			</div>
		</Box>
	);
};

export default PopularStudyDestinations;
