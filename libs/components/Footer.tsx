import { Fragment } from 'react';
import Link from 'next/link';
import { Button } from '@mui/material';
import GitHubIcon from '@mui/icons-material/GitHub';
import InstagramIcon from '@mui/icons-material/Instagram';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import YouTubeIcon from '@mui/icons-material/YouTube';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { useTranslation } from 'next-i18next';
import { motion, useReducedMotion } from 'motion/react';

type FooterProps = {
	variant?: 'marketing' | 'minimal';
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
			{ label: 'Partner with Golden Ticket', href: '/mypage?category=myProfile&section=provider' },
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

const Footer = ({ variant = 'marketing' }: FooterProps) => {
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
				{variant === 'marketing' && (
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
				)}

				<motion.div className="home-footer-columns" variants={footerVariants}>
					<motion.div className="home-footer-brand" variants={columnVariants}>
						<Link href="/" className="home-footer-logo-link" aria-label={t('Golden Ticket home')}>
							<img src="/img/logo/logo1.png" alt="Golden Ticket" className="home-footer-logo" />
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
						<Fragment key={column.title}>
							<motion.details className="home-footer-accordion" variants={columnVariants}>
								<summary>
									<span>{t(column.title)}</span>
									<KeyboardArrowDownRoundedIcon aria-hidden="true" />
								</summary>
								<nav className="home-footer-accordion-content" aria-label={t(column.title)}>
									{column.links.map((item) =>
										item.href ? (
											<div className="home-footer-link-wrap" key={item.label}>
												<Link href={item.href}>{t(item.label)}</Link>
											</div>
										) : (
											<span className="home-footer-link-disabled" aria-disabled="true" key={item.label}>
												{t(item.label)}
											</span>
										),
									)}
								</nav>
							</motion.details>

							<motion.nav
								className="home-footer-nav"
								aria-label={t(column.title)}
								variants={columnVariants}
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
						</Fragment>
					))}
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

export default Footer;
