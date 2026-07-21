import Link from 'next/link';
import { Stack } from '@mui/material';
import moment from 'moment';

const Footer = () => {
	return (
		<Stack className={'footer-container'}>
			<div className="footer-main">
				<div className="footer-brand">
					<Link href="/" aria-label="Golden Ticket home">
						<img src="/img/logo/logoWhite.svg" alt="Golden Ticket" className="logo" />
					</Link>
					<p>
						Helping students discover scholarships, connect with mentors, and take the next step toward studying abroad.
					</p>
				</div>
				<nav className="footer-links" aria-label="Footer navigation">
					<div>
						<strong>Explore</strong>
						<Link href="/">Home</Link>
						<Link href="/property">Scholarships</Link>
						<Link href="/agent">Mentors</Link>
						<Link href="/community?articleCategory=FREE">Community</Link>
					</div>
					<div>
						<strong>Resources</strong>
						<Link href="/cs">Help &amp; Customer Service</Link>
					</div>
					<div>
						<strong>Company</strong>
						<Link href="/about">About</Link>
					</div>
				</nav>
				<div className="footer-newsletter" aria-label="Newsletter coming soon">
					<strong>Stay in the know</strong>
					<p>Scholarship news and student guidance, delivered thoughtfully.</p>
					<div className="newsletter-preview">
						<input type="email" placeholder="Email address" aria-label="Email address" disabled />
						<button type="button" disabled>
							Coming soon
						</button>
					</div>
				</div>
			</div>
			<div className="footer-legal">
				<span>© Golden Ticket - All rights reserved. Golden Ticket {moment().year()}</span>
				<span>Privacy · Terms · Sitemap</span>
			</div>
		</Stack>
	);
};

export default Footer;
