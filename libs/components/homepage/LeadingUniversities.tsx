import React, { useEffect } from 'react';
import { Box } from '@mui/material';
import Image from 'next/image';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';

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
	const controls = useAnimationControls();
	const shouldReduceMotion = useReducedMotion();

	useEffect(() => {
		if (shouldReduceMotion) {
			controls.set({ x: 0 });
			return;
		}

		controls.start({
			x: ['0%', '-50%'],
			transition: { duration: 34, ease: 'linear', repeat: Infinity },
		});
	}, [controls, shouldReduceMotion]);

	const resumeMarquee = () => {
		if (shouldReduceMotion) return;
		controls.start({
			x: ['0%', '-50%'],
			transition: { duration: 34, ease: 'linear', repeat: Infinity },
		});
	};

	return (
		<Box component="section" className="leading-universities" aria-labelledby="leading-universities-title">
			<div className="leading-universities-heading">
				<span className="discover-eyebrow">Global connections</span>
				<h2 id="leading-universities-title">Explore Opportunities At Leading Universities</h2>
				<p>Discover scholarships offered by top universities around the world.</p>
			</div>

			<div className="university-marquee">
				<motion.div
					className="university-track"
					animate={controls}
					onHoverStart={() => controls.stop()}
					onHoverEnd={resumeMarquee}
				>
					{[false, true].map((isDuplicate) => (
						<div className="university-group" aria-hidden={isDuplicate || undefined} key={String(isDuplicate)}>
							{universities.map((university) => (
								<motion.div
									className="university-logo-card"
									key={`${university.name}-${isDuplicate ? 'duplicate' : 'primary'}`}
									whileHover={
										shouldReduceMotion
											? undefined
											: {
													y: -4,
													borderColor: 'rgba(112, 72, 190, 0.7)',
													boxShadow: '0 16px 34px rgba(53, 34, 93, 0.12)',
											  }
									}
								>
									<Image
										className="university-logo-image"
										src={university.image}
										alt={university.name}
										width={140}
										height={60}
									/>
								</motion.div>
							))}
						</div>
					))}
				</motion.div>
			</div>
		</Box>
	);
};

export default LeadingUniversities;
