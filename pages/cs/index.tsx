import React, { useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import Notice from '../../libs/components/cs/Notice';
import Faq from '../../libs/components/cs/Faq';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const popularSearches = ['Applications', 'Eligibility', 'Documents', 'Deadlines'];

const helpCategories = [
	{
		title: 'Scholarships',
		description: 'Explore funding opportunities and find programmes that fit your goals.',
		icon: SchoolOutlinedIcon,
	},
	{
		title: 'Applications',
		description: 'Understand every step, from preparing documents to submitting on time.',
		icon: DescriptionOutlinedIcon,
	},
	{
		title: 'Mentor Support',
		description: 'Learn how mentors can guide your study-abroad journey.',
		icon: Diversity3OutlinedIcon,
	},
	{
		title: 'Student Stories',
		description: 'Read practical advice and honest experiences from other students.',
		icon: AutoStoriesOutlinedIcon,
	},
	{
		title: 'Account',
		description: 'Manage your profile, preferences, saved items, and account access.',
		icon: PersonOutlineRoundedIcon,
	},
	{
		title: 'Technical Support',
		description: 'Get help with access, errors, uploads, and other technical questions.',
		icon: SupportAgentRoundedIcon,
	},
];

const CS: NextPage = () => {
	const [searchTerm, setSearchTerm] = useState('');
	const [requestedFaq, setRequestedFaq] = useState<{ id: string; request: number } | null>(null);

	const openFaqItem = (id: string) => {
		setSearchTerm('');
		setRequestedFaq((current) => ({ id, request: (current?.request ?? 0) + 1 }));
	};

	return (
		<main className="resources-page">
			<div className="resources-shell">
				<section className="resources-hero" aria-labelledby="resources-page-title">
					<img className="resources-hero-image" src="/img/hero/photo4.jpg" alt="" />
					<div className="resources-hero-shade" aria-hidden="true" />
					<div className="resources-hero-copy">
						<nav className="resources-breadcrumb" aria-label="Breadcrumb">
							<Link href="/">Home</Link>
							<span aria-hidden="true">/</span>
							<span>Resources</span>
						</nav>
						<span className="resources-eyebrow">Golden Ticket Support</span>
						<h1 id="resources-page-title">How can we help you?</h1>
						<p>
							Find clear answers about scholarships, applications, studying abroad, mentors, student life, and using
							Golden Ticket.
						</p>
						<div className="resources-hero-search" role="search">
							<SearchRoundedIcon aria-hidden="true" />
							<label className="sr-only" htmlFor="resources-search">
								Search the help center
							</label>
							<input
								id="resources-search"
								type="search"
								value={searchTerm}
								onChange={(event) => setSearchTerm(event.target.value)}
								placeholder="Search guides, FAQs and help articles..."
							/>
							{searchTerm && (
								<button type="button" aria-label="Clear help center search" onClick={() => setSearchTerm('')}>
									<CloseRoundedIcon aria-hidden="true" />
								</button>
							)}
						</div>
						<div className="resources-popular-searches" aria-label="Popular searches">
							<span>Popular:</span>
							{popularSearches.map((search) => (
								<span className="resources-search-chip" key={search}>
									{search}
								</span>
							))}
						</div>
					</div>
				</section>

				<section
					className="resources-section resources-categories"
					id="browse-resources"
					aria-labelledby="help-topics-title"
				>
					<div className="resources-section-heading">
						<h2 id="help-topics-title">Quick Help</h2>
						<p>Choose a topic to find clear, practical guidance for your next step.</p>
					</div>
					<div className="resources-category-grid">
						{helpCategories.map(({ title, description, icon: Icon }) => (
							<a className="resources-category-card" href="#frequently-asked-questions" key={title}>
								<span className="resources-category-icon">
									<Icon aria-hidden="true" />
								</span>
								<span>
									<strong>{title}</strong>
									<small>{description}</small>
								</span>
								<ArrowForwardRoundedIcon className="resources-card-arrow" aria-hidden="true" />
							</a>
						))}
					</div>
				</section>

				<Notice onQuestionSelect={openFaqItem} />

				<Faq searchTerm={searchTerm} onSearchTermChange={setSearchTerm} requestedItem={requestedFaq} />

				<section className="resources-contact" id="contact-support" aria-labelledby="contact-support-title">
					<span className="resources-contact-icon" aria-hidden="true">
						<SupportAgentRoundedIcon />
					</span>
					<div>
						<h2 id="contact-support-title">Still need help?</h2>
						<p>Our support team is here to help through every step of your journey.</p>
					</div>
					<div className="resources-contact-actions">
						<a className="resources-primary-button" href="mailto:support@goldenticket.uz">
							Contact Support
							<ArrowForwardRoundedIcon aria-hidden="true" />
						</a>
						<a className="resources-secondary-button" href="#browse-resources">
							Browse Resources
						</a>
					</div>
				</section>
			</div>
		</main>
	);
};

export default withLayoutBasic(CS);
