import React, { useEffect } from 'react';
import { Box } from '@mui/material';
import { motion, useAnimationControls, useReducedMotion } from 'motion/react';

const placeholders = Array.from({ length: 8 }, (_, index) => `university-placeholder-${index + 1}`);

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
							{placeholders.map((placeholder) => (
								<motion.div
									className="university-logo-card"
									key={`${placeholder}-${isDuplicate ? 'duplicate' : 'primary'}`}
									whileHover={
										shouldReduceMotion
											? undefined
											: {
													y: -5,
													borderColor: 'rgba(112, 72, 190, 0.7)',
													boxShadow: '0 16px 34px rgba(53, 34, 93, 0.12)',
											  }
									}
								>
									<span className="university-logo-mark" aria-hidden="true" />
									<span>University Logo</span>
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
