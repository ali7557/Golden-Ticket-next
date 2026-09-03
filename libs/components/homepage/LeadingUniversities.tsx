import React from 'react';
import { Box } from '@mui/material';
import Image from 'next/image';

const universities = [
	{ name: 'Harvard University', image: '/img/univers/harvard.jpg' },
	{ name: 'Yale University', image: '/img/univers/yale.jpg' },
	{ name: 'Stanford University', image: '/img/univers/stanford.jpg' },
	{ name: 'Columbia University', image: '/img/univers/columbia.jpg' },
	{ name: 'University of Toronto', image: '/img/univers/toronto.jpg' },
	{ name: 'University of Cambridge', image: '/img/univers/cambridge.jpg' },
	{ name: 'University of Bristol', image: '/img/univers/bristol.jpg' },
	{ name: 'University of Queensland', image: '/img/univers/queensland.jpg' },
	{ name: 'Sejong University', image: '/img/univers/sejong.jpg' },
	{ name: 'Seoul National University', image: '/img/univers/seoul.jpg' },
	{ name: 'Yonsei University', image: '/img/univers/yonsei.jpg' },
	{ name: 'Korea University', image: '/img/univers/korea.jpg' },
	{ name: 'Washburn University', image: '/img/univers/washburn.jpg' },
	{ name: 'Howard University', image: '/img/univers/howard.jpg' },
];

const LeadingUniversities = () => {
	const renderUniversityGroup = (isDuplicate: boolean) => (
		<div className="university-group" aria-hidden={isDuplicate || undefined}>
			{universities.map((university) => (
				<div className="university-logo-card" key={university.name + (isDuplicate ? '-duplicate' : '-primary')} tabIndex={isDuplicate ? -1 : 0}>
					<Image className="university-logo-image" src={university.image} alt="" width={140} height={60} />
					<span className="university-name">{university.name}</span>
				</div>
			))}
		</div>
	);

	return (
		<Box
			component="section"
			className="leading-universities"
			id="leading-universities"
			aria-labelledby="leading-universities-title"
		>
			<div className="leading-universities-heading">
				<span className="discover-eyebrow">Leading universities</span>
				<h2 id="leading-universities-title">Explore opportunities at top universities</h2>
			</div>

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
