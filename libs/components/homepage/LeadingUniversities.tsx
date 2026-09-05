import React from 'react';
import { Box } from '@mui/material';
import Image from 'next/image';

const universities = [
	{ name: 'Harvard University', image: '/img/univers/harvard.png' },
	{ name: 'Stanford University', image: '/img/univers/stanford.png' },
	{ name: 'Columbia University', image: '/img/univers/columbia.png' },
	{ name: 'University of Sydney', image: '/img/univers/Sydney.png' },
	{ name: 'Howard University', image: '/img/univers/howard.png' },
	{ name: 'University of Washington', image: '/img/univers/washington.png' },
	{ name: 'Seoul National University', image: '/img/univers/seoul.webp' },
];

const LeadingUniversities = () => {
	const renderUniversityGroup = (isDuplicate: boolean) => (
		<div className="university-group" aria-hidden={isDuplicate || undefined}>
			{universities.map((university) => (
				<div className="university-logo-card" key={university.name + (isDuplicate ? '-duplicate' : '-primary')} tabIndex={isDuplicate ? -1 : 0}>
					<Image className="university-logo-image" src={university.image} alt={university.name} width={140} height={60} />
				</div>
			))}
		</div>
	);

	return (
		<Box
			component="section"
			className="leading-universities"
			id="leading-universities"
		>
			<div className="university-marquee" tabIndex={0} aria-label="Leading universities">
				<div className="university-track">
					{renderUniversityGroup(false)}
					{renderUniversityGroup(true)}
				</div>
			</div>
		</Box>
	);
};

export default LeadingUniversities;
