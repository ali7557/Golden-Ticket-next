import Link from 'next/link';
import { Button, Stack } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import moment from 'moment';
import { useTranslation } from 'next-i18next';
import { motion, useReducedMotion } from 'motion/react';

type FooterProps = {
	variant?: 'default' | 'home';
};

type FooterLinkItem = {
	label: string;
	href?: string;
};

const footerColumns: { title: string; links: FooterLinkItem[] }[] = [
	{
		title: 'Explore',
		links: [
			{ label: 'Scholarships', href: '/property' },
			{ label: 'Universities' },
			{ label: 'Countries' },
			{ label: 'Mentors', href: '/agent' },
			{ label: 'Events' },
		],
	},
	{
		title: 'Resources',
		links: [
			{ label: 'Scholarship Guide' },
			{ label: 'Application Tips', href: '/community' },
			{ label: 'FAQ', href: '/cs' },
			{ label: 'Help Center', href: '/cs' },
			{ label: 'Contact', href: '/cs' },
		],
	},
	{
		title: 'Company',
		links: [
			{ label: 'About', href: '/about' },
			{ label: 'Blog', href: '/community' },
			{ label: 'Privacy Policy' },
			{ label: 'Terms' },
			{ label: 'Careers' },
		],
	},
];

const socialItems = [
	{ label: 'Instagram', Icon: InstagramIcon },
	{ label: 'LinkedIn', Icon: LinkedInIcon },
	{ label: 'GitHub', Icon: GitHubIcon },
	{ label: 'YouTube', Icon: YouTubeIcon },
];

const bottomLinks = ['Privacy', 'Terms', 'Cookies', 'Sitemap'];

const footerVariants = {
	hidden: { opacity: 0, y: 28 },
	visible: {
		opacity: 1,
		y: 0,
		transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1], staggerChildren: 0.08 },
	},
};

const columnVariants = {
	hidden: { opacity: 0, y: 14 },
	visible: { opacity: 1, y: 0, transition: { duration: 0.42, ease: [0.22, 1, 0.36, 1] } },
};

const LegacyFooter = () => {
	const { t } = useTranslation('common');

	return (
		<Stack className="footer-container">
			<div className="footer-main">
				<div className="footer-brand">
					<Link href="/" aria-label="Golden Ticket home">
						<img src="/img/logo/golden-ticket-logo-dark.svg" alt="Golden Ticket" className="logo" />
					</Link>
					<p>
						{t(
							'Helping students discover scholarships, connect with mentors, and take the next step toward studying abroad.',
						)}
					</p>
				</div>
				<nav className="footer-links" aria-label="Footer navigation">
					<div>
						<strong>{t('Explore')}</strong>
						<Link href="/">{t('Home')}</Link>
						<Link href="/property">{t('Scholarships')}</Link>
						<Link href="/agent">{t('Mentors')}</Link>
						<Link href="/community?articleCategory=FREE">{t('Community')}</Link>
					</div>
					<div>
						<strong>{t('Resources')}</strong>
						<Link href="/cs">{t('Help & Customer Service')}</Link>
					</div>
					<div>
						<strong>{t('Company')}</strong>
						<Link href="/about">{t('About')}</Link>
					</div>
				</nav>
				<div className="footer-newsletter" aria-label="Newsletter coming soon">
					<strong>{t('Stay in the know')}</strong>
					<p>{t('Scholarship news and student guidance, delivered thoughtfully.')}</p>
					<div className="newsletter-preview">
						<input type="email" placeholder={t('Email address')} aria-label={t('Email address')} disabled />
						<button type="button" disabled>
							{t('Coming soon')}
						</button>
					</div>
				</div>
			</div>
			<div className="footer-legal">
				<span>
					© Golden Ticket - {t('All rights reserved.')} Golden Ticket {moment().year()}
				</span>
				<span>
					{t('Privacy')} · {t('Terms')} · {t('Sitemap')}
				</span>
			</div>
		</Stack>
	);
};

const HomeFooter = () => {
	const { t } = useTranslation('common');
	const shouldReduceMotion = useReducedMotion();
	const currentYear = new Date().getFullYear();
	const lift = shouldReduceMotion ? undefined : { y: -3 };

	return (
		<motion.footer
			className="home-footer"
			aria-label={t('Golden Ticket footer')}
			variants={footerVariants}
			initial={shouldReduceMotion ? false : 'hidden'}
			whileInView="visible"
			viewport={{ once: true, amount: 0.08 }}
		>
			<div className="home-footer-inner">
				<motion.section className="footer-cta-banner" variants={columnVariants} aria-labelledby="footer-cta-title">
					<div className="footer-cta-copy">
						<span className="footer-eyebrow">{t('Ready to start?')}</span>
						<h2 id="footer-cta-title">{t('Find Your Perfect Scholarship Today')}</h2>
						<p>{t('Explore scholarships, universities, and mentors from around the world.')}</p>
					</div>
					<div className="footer-cta-actions">
						<motion.div whileHover={lift} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
							<Button component={Link} href="/property" className="footer-cta-primary">
								{t('Explore Scholarships')}
								<ArrowForwardRoundedIcon aria-hidden="true" />
							</Button>
						</motion.div>
						<motion.div whileHover={lift} whileTap={shouldReduceMotion ? undefined : { scale: 0.98 }}>
							<Button component={Link} href="/agent" className="footer-cta-secondary">
								{t('Become a Mentor')}
							</Button>
						</motion.div>
					</div>
				</motion.section>

				<motion.div className="home-footer-columns" variants={footerVariants}>
					<motion.div className="home-footer-brand" variants={columnVariants}>
						<Link href="/" className="home-footer-logo-link" aria-label={t('Golden Ticket home')}>
							<img src="/img/logo/golden-ticket-logo-light.svg" alt="Golden Ticket" className="home-footer-logo" />
						</Link>
						<p>
							{t('Helping students discover scholarships, connect with mentors, and study abroad with confidence.')}
						</p>
						<div className="home-footer-socials" aria-label={t('Social profiles coming soon')}>
							{socialItems.map(({ label, Icon }) => (
								<span
									className="footer-social-disabled"
									role="img"
									aria-label={t(`${label} profile coming soon`)}
									key={label}
								>
									<Icon aria-hidden="true" />
								</span>
							))}
						</div>
					</motion.div>

					{footerColumns.map((column) => (
						<motion.nav
							className="home-footer-nav"
							aria-label={t(column.title)}
							variants={columnVariants}
							key={column.title}
						>
							<h3>{t(column.title)}</h3>
							{column.links.map((item) =>
								item.href ? (
									<motion.div
										className="home-footer-link-wrap"
										whileHover={shouldReduceMotion ? undefined : { x: 3 }}
										key={item.label}
									>
										<Link href={item.href}>{t(item.label)}</Link>
									</motion.div>
								) : (
									<span className="home-footer-link-disabled" aria-disabled="true" key={item.label}>
										{t(item.label)}
									</span>
								),
							)}
						</motion.nav>
					))}

					<motion.section
						className="home-footer-newsletter"
						aria-labelledby="footer-newsletter-title"
						variants={columnVariants}
						whileHover={lift}
					>
						<h3 id="footer-newsletter-title">{t('Stay Updated')}</h3>
						<p>{t('Join our newsletter for scholarship updates and study abroad opportunities.')}</p>
						<div className="home-newsletter-preview" aria-label={t('Newsletter coming soon')}>
							<input type="email" placeholder={t('Email address')} aria-label={t('Email address')} disabled />
							<Button type="button" disabled>
								{t('Coming Soon')}
							</Button>
						</div>
					</motion.section>
				</motion.div>

				<motion.div className="home-footer-bottom" variants={columnVariants}>
					<div>
						<strong>© {currentYear} Golden Ticket.</strong>
						<span>{t('Helping students achieve their global education goals.')}</span>
					</div>
					<div className="home-footer-legal-links" aria-label={t('Legal links coming soon')}>
						{bottomLinks.map((label) => (
							<span aria-disabled="true" key={label}>
								{t(label)}
							</span>
						))}
					</div>
				</motion.div>
			</div>
		</motion.footer>
	);
};

const Footer = ({ variant = 'default' }: FooterProps) => {
	if (variant === 'home') return <HomeFooter />;

	return <LegacyFooter />;
};

export default Footer;
