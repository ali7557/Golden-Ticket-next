import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Box, Stack } from '@mui/material';
import VerifiedRoundedIcon from '@mui/icons-material/VerifiedRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import TravelExploreRoundedIcon from '@mui/icons-material/TravelExploreRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { MotionConfig, motion, useReducedMotion, useSpring } from 'motion/react';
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
	{ Icon: PublicRoundedIcon, value: '180+', label: 'Countries', className: 'stat-countries' },
	{ Icon: VerifiedRoundedIcon, value: '12,000+', label: 'Scholarships', className: 'stat-scholarships' },
	{ Icon: SchoolRoundedIcon, value: '3,500+', label: 'Universities', className: 'stat-universities' },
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

const headingVariants = {
	hidden: {},
	visible: { transition: { staggerChildren: 0.09, delayChildren: 0.06 } },
};

const headingLineVariants = {
	hidden: { opacity: 0, y: 24 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } },
};

const headingAccentVariants = {
	hidden: { backgroundSize: '0% 0.12em' },
	visible: {
		backgroundSize: '100% 0.12em',
		transition: { duration: 0.7, delay: 0.48, ease: [0.22, 1, 0.36, 1] },
	},
};

const ctaVariants = {
	hidden: { opacity: 0, y: 16 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } },
	hover: {
		y: -5,
		boxShadow: '0 22px 44px rgba(93, 54, 166, 0.3), 0 7px 16px rgba(72, 40, 132, 0.12)',
		transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
	},
};

const ctaArrowVariants = {
	visible: { x: 0 },
	hover: { x: 7, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } },
};

const studentVariants = {
	hidden: { opacity: 0, y: 18 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] } },
};

const statisticsVariants = {
	hidden: {},
	visible: { transition: { staggerChildren: 0.08, delayChildren: 0.18 } },
};

const statisticVariants = {
	hidden: { opacity: 0, y: 12 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};

const DiscoverFuture = () => {
	const shouldReduceMotion = useReducedMotion();
	const studentX = useSpring(0, { stiffness: 90, damping: 22, mass: 0.6 });
	const studentY = useSpring(0, { stiffness: 90, damping: 22, mass: 0.6 });
	const glowX = useSpring(0, { stiffness: 74, damping: 24, mass: 0.7 });
	const glowY = useSpring(0, { stiffness: 74, damping: 24, mass: 0.7 });

	const resetParallax = () => {
		studentX.set(0);
		studentY.set(0);
		glowX.set(0);
		glowY.set(0);
	};

	const handlePointerMove = (event: React.PointerEvent<HTMLElement>) => {
		if (
			shouldReduceMotion ||
			event.pointerType !== 'mouse' ||
			!window.matchMedia('(hover: hover) and (pointer: fine)').matches
		) {
			return;
		}

		const bounds = event.currentTarget.getBoundingClientRect();
		const normalizedX = ((event.clientX - bounds.left) / bounds.width - 0.5) * 2;
		const normalizedY = ((event.clientY - bounds.top) / bounds.height - 0.5) * 2;

		studentX.set(normalizedX * 3);
		studentY.set(normalizedY * 3);
		glowX.set(normalizedX * -5);
		glowY.set(normalizedY * -5);
	};

	return (
		<MotionConfig reducedMotion="user">
			<Box
				component="section"
				className="discover-future"
				aria-labelledby="discover-future-title"
			>
				<motion.div
					className="discover-future-container"
					variants={sectionVariants}
					initial="hidden"
					whileInView="visible"
					viewport={{ once: true, amount: 0.18 }}
				>
					<Stack className="discover-copy">
						<span className="discover-eyebrow">Discover your future</span>
						<motion.h2
							id="discover-future-title"
							className="discover-title"
							aria-label="Everything You Need To Study Abroad"
							variants={shouldReduceMotion ? undefined : headingVariants}
						>
							<motion.span
								className="discover-title-line"
								variants={shouldReduceMotion ? undefined : headingLineVariants}
								aria-hidden="true"
							>
								Everything You
							</motion.span>
							<motion.span
								className="discover-title-line"
								variants={shouldReduceMotion ? undefined : headingLineVariants}
								aria-hidden="true"
							>
								Need To Study
							</motion.span>
							<motion.span
								className="discover-title-line"
								variants={shouldReduceMotion ? undefined : headingLineVariants}
								aria-hidden="true"
							>
								<motion.span
									className="discover-title-accent"
									variants={shouldReduceMotion ? undefined : headingAccentVariants}
								>
									Abroad
								</motion.span>
							</motion.span>
						</motion.h2>
						<p className="discover-intro">
							Discover verified scholarships, compare universities, explore countries, and receive guidance from
							experienced mentors—all in one place.
						</p>

						<motion.div className="discover-features" variants={sectionVariants}>
							{features.map(({ title, description, Icon }) => (
								<motion.div className="discover-feature" variants={featureVariants} key={title}>
									<div className="discover-feature-surface">
										<span className="discover-feature-icon" aria-hidden="true">
											<Icon />
										</span>
										<span className="discover-feature-copy">
											<strong className="discover-feature-title">{title}</strong>
											<small className="discover-feature-description">{description}</small>
										</span>
										<span className="discover-feature-arrow" aria-hidden="true">
											<ArrowForwardRoundedIcon />
										</span>
									</div>
								</motion.div>
							))}
						</motion.div>

						<motion.div
							className="discover-cta-wrap"
							variants={ctaVariants}
							whileHover={shouldReduceMotion ? undefined : 'hover'}
							whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}
						>
							<Link href="/property" className="discover-cta">
								Explore Opportunities
								<motion.span variants={ctaArrowVariants} aria-hidden="true">
									<ArrowForwardRoundedIcon />
								</motion.span>
							</Link>
						</motion.div>
					</Stack>

					<Box
						component="div"
						className="discover-visual"
						onPointerMove={handlePointerMove}
						onPointerLeave={resetParallax}
					>
						<div className="discover-visual-stage">
							<div className="discover-panel-surface" aria-hidden="true">
								<motion.div className="discover-visual-glow" style={{ x: glowX, y: glowY }} />
							</div>

							<motion.div className="student-cutout-layer" variants={studentVariants}>
								<motion.div className="student-parallax" style={{ x: studentX, y: studentY }}>
									<div className="student-cutout">
										<Image
											src="/img/hero/photo1.webp"
											alt="Two international students exploring opportunities on a smartphone"
											width={1016}
											height={720}
											className="student-cutout-image"
											sizes="(max-width: 768px) calc(100vw - 32px), (max-width: 1050px) 60vw, 760px"
										/>
									</div>
								</motion.div>
							</motion.div>

							<motion.div
								className="statistics-layer"
								variants={statisticsVariants}
							>
								{statistics.map(({ Icon, ...stat }) => (
									<motion.div
										className={`floating-stat ${stat.className}`}
										key={stat.label}
										variants={statisticVariants}
									>
										<div className="floating-stat-spread">
											<div className="floating-stat-float">
												<div className="floating-stat-surface">
													<span className="floating-stat-icon" aria-hidden="true">
														<Icon />
													</span>
													<span className="floating-stat-copy">
														<strong>{stat.value}</strong>
														<small>{stat.label}</small>
													</span>
												</div>
											</div>
										</div>
									</motion.div>
								))}
							</motion.div>
						</div>
					</Box>
				</motion.div>
			</Box>

			<LeadingUniversities />
		</MotionConfig>
	);
};

export default DiscoverFuture;
