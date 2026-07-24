import React from 'react';
import Link from 'next/link';
import { Box, Stack } from '@mui/material';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import { MotionConfig, motion, useReducedMotion } from 'motion/react';
import LeadingUniversities from './LeadingUniversities';

const features = [
	{
		title: 'Verified Scholarships',
		description: 'Explore thousands of trusted scholarships worldwide.',
		Icon: VerifiedRoundedIcon,
	},
	{
		title: 'Global Universities',
		description: 'Compare top universities across multiple countries.',
		Icon: PublicRoundedIcon,
	},
	{
		title: 'Country Explorer',
		description: 'Discover funding opportunities by destination.',
		Icon: TravelExploreRoundedIcon,
	},
	{
		title: 'Expert Mentors',
		description: 'Receive guidance from students and professionals.',
		Icon: SupportAgentRoundedIcon,
	},
];

const statistics = [
	{ icon: '🌍', value: '180+', label: 'Countries', className: 'stat-countries' },
	{ icon: '🎓', value: '12,000+', label: 'Scholarships', className: 'stat-scholarships' },
	{ icon: '🏫', value: '3,500+', label: 'Universities', className: 'stat-universities' },
	{ icon: '👨‍🎓', value: '40,000+', label: 'Students', className: 'stat-students' },
];

const sectionVariants = {
	hidden: { opacity: 0, y: 34 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.1 },
	},
};

const featureVariants = {
	hidden: { opacity: 0, y: 16 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
};

const DiscoverFuture = () => {
	const shouldReduceMotion = useReducedMotion();
	const floatingTransition = (delay: number) => ({
		duration: 5.5,
		delay,
		repeat: Infinity,
		repeatType: 'mirror' as const,
		ease: 'easeInOut' as const,
	});

	return (
		<MotionConfig reducedMotion="user">
			<Box component="section" className="discover-future" aria-labelledby="discover-future-title">
				<motion.div
					className="discover-future-container"
					variants={sectionVariants}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.18 }}
				>
					<Stack className="discover-copy">
						<span className="discover-eyebrow">Discover your future</span>
						<h2 id="discover-future-title">Everything You Need To Study Abroad</h2>
						<p className="discover-intro">
							Discover verified scholarships, compare universities, explore countries, and receive guidance from
							experienced mentors—all in one place.
						</p>

						<motion.div className="discover-features" variants={sectionVariants}>
							{features.map(({ title, description, Icon }) => (
								<motion.div className="discover-feature" variants={featureVariants} key={title}>
									<span className="discover-feature-icon" aria-hidden="true">
										<Icon />
									</span>
									<span>
										<strong>{title}</strong>
										<small>{description}</small>
									</span>
								</motion.div>
							))}
						</motion.div>

						<motion.div
							className="discover-cta-wrap"
							variants={featureVariants}
							whileHover={
								shouldReduceMotion
									? undefined
									: { y: -2, boxShadow: '0 15px 34px rgba(105, 65, 186, 0.32)' }
							}
							whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
						>
							<Link href="/property" className="discover-cta">
								Explore Opportunities
								<span aria-hidden="true">→</span>
							</Link>
						</motion.div>
					</Stack>

					<Box component="div" className="discover-visual">
						<div className="discover-visual-glow" aria-hidden="true" />
						<motion.div
							className="student-card"
							animate={shouldReduceMotion ? undefined : { y: [0, -7] }}
							transition={floatingTransition(0)}
						>
							<img
								src="/img/student-discovery.png"
								alt="International student smiling while holding a notebook"
								width="1024"
								height="1792"
							/>
							<div className="student-card-shine" aria-hidden="true" />
						</motion.div>

						{statistics.map((stat, index) => (
							<motion.div
								className={`floating-stat ${stat.className}`}
								key={stat.label}
								animate={shouldReduceMotion ? undefined : { y: [0, index % 2 === 0 ? -6 : 6] }}
								transition={floatingTransition(index * 0.35)}
							>
								<span className="floating-stat-icon" aria-hidden="true">
									{stat.icon}
								</span>
								<span className="floating-stat-copy">
									<strong>{stat.value}</strong>
									<small>{stat.label}</small>
								</span>
							</motion.div>
						))}
					</Box>
				</motion.div>
			</Box>

			<LeadingUniversities />
		</MotionConfig>
	);
};

export default DiscoverFuture;
