import React, { ElementType, useState } from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import Diversity3OutlinedIcon from '@mui/icons-material/Diversity3Outlined';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import PersonOutlineRoundedIcon from '@mui/icons-material/PersonOutlineRounded';
import SupportAgentRoundedIcon from '@mui/icons-material/SupportAgentRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import Faq, { FaqRequest, VisibleFaqTopic } from '../../libs/components/cs/Faq';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

type ResourceAction = { href: string } | { topic: VisibleFaqTopic } | { itemId: string };

interface ResourceCard {
	title: string;
	description: string;
	icon: ElementType;
	action: ResourceAction;
}

const resourcesCopy = {
	hero: {
		breadcrumbHome: 'Home',
		breadcrumbCurrent: 'Resources',
		eyebrow: 'Golden Ticket Help Center',
		title: 'How can we help you?',
		description:
			'Everything you need to understand scholarships, applications, student life, mentors, accounts and studying abroad.',
	},
	quickHelp: {
		title: 'Quick Help',
		description: 'Choose a topic and find clear guidance for your next step.',
	},
	featuredGuides: {
		title: 'Featured Guides',
		description: 'Start with the essentials, thoughtfully gathered in one place.',
	},
	contact: {
		title: 'Still need help?',
		description: "We're here to help you through every step of your scholarship journey.",
		primaryAction: 'Contact Support',
		secondaryAction: 'Browse Resources',
	},
} as const;

const quickHelpCards: ResourceCard[] = [
	{
		title: 'Scholarships',
		description: 'Explore funding opportunities that match your study goals.',
		icon: SchoolOutlinedIcon,
		action: { href: '/property' },
	},
	{
		title: 'Applications',
		description: 'Prepare documents and understand each application step.',
		icon: DescriptionOutlinedIcon,
		action: { topic: 'Applications' },
	},
	{
		title: 'Mentors',
		description: 'Connect with experienced guides for practical support.',
		icon: Diversity3OutlinedIcon,
		action: { href: '/agent' },
	},
	{
		title: 'Student Stories',
		description: 'Learn from students who have already made the journey.',
		icon: AutoStoriesOutlinedIcon,
		action: { href: '/community' },
	},
	{
		title: 'Account',
		description: 'Get help with access, profiles and saved resources.',
		icon: PersonOutlineRoundedIcon,
		action: { topic: 'Account' },
	},
	{
		title: 'Technical Support',
		description: 'Resolve uploads, errors and other technical issues.',
		icon: SupportAgentRoundedIcon,
		action: { topic: 'Technical' },
	},
];

const featuredGuides: ResourceCard[] = [
	{
		title: 'Scholarship Guide',
		description: 'Everything about government scholarships and finding the right opportunity.',
		icon: SchoolOutlinedIcon,
		action: { href: '/property' },
	},
	{
		title: 'Application Guide',
		description: 'Prepare your documents and application step by step.',
		icon: DescriptionOutlinedIcon,
		action: { topic: 'Applications' },
	},
	{
		title: 'Student Life Guide',
		description: 'Understand practical preparation for visas and life abroad.',
		icon: PublicRoundedIcon,
		action: { itemId: 'visa-support' },
	},
];

const CS: NextPage = () => {
	const [faqRequest, setFaqRequest] = useState<FaqRequest | null>(null);

	const requestFaq = (action: Exclude<ResourceAction, { href: string }>) => {
		setFaqRequest((current) => ({
			request: (current?.request ?? 0) + 1,
			...action,
		}));
	};

	const renderCard = (card: ResourceCard, className: string) => {
		const Icon = card.icon;
		const content = (
			<>
				<span className={`${className}-icon`} aria-hidden="true">
					<Icon />
				</span>
				<span className={`${className}-copy`}>
					<strong>{card.title}</strong>
					<small>{card.description}</small>
				</span>
				<ArrowForwardRoundedIcon className={`${className}-arrow`} aria-hidden="true" />
			</>
		);

		if ('href' in card.action) {
			return (
				<Link className={className} href={card.action.href} key={card.title}>
					{content}
				</Link>
			);
		}

		const faqAction = 'topic' in card.action ? { topic: card.action.topic } : { itemId: card.action.itemId };

		return (
			<button className={className} type="button" onClick={() => requestFaq(faqAction)} key={card.title}>
				{content}
			</button>
		);
	};

	const scrollToQuickHelp = () => {
		const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
		document.getElementById('browse-resources')?.scrollIntoView({ behavior, block: 'start' });
	};

	return (
		<main className="resources-page">
			<div className="resources-shell">
				<section className="resources-hero" aria-labelledby="resources-page-title">
					<img className="resources-hero-image" src="/img/hero/photo4.jpg" alt="" />
					<div className="resources-hero-shade" aria-hidden="true" />
					<div className="resources-hero-copy">
						<nav className="resources-breadcrumb" aria-label="Breadcrumb">
							<Link href="/">{resourcesCopy.hero.breadcrumbHome}</Link>
							<span aria-hidden="true">/</span>
							<span>{resourcesCopy.hero.breadcrumbCurrent}</span>
						</nav>
						<span className="resources-eyebrow">{resourcesCopy.hero.eyebrow}</span>
						<h1 id="resources-page-title">{resourcesCopy.hero.title}</h1>
						<p>{resourcesCopy.hero.description}</p>
					</div>
				</section>

				<section className="resources-section" id="browse-resources" aria-labelledby="quick-help-title">
					<div className="resources-section-heading">
						<h2 id="quick-help-title">{resourcesCopy.quickHelp.title}</h2>
						<p>{resourcesCopy.quickHelp.description}</p>
					</div>
					<div className="resources-category-grid">
						{quickHelpCards.map((card) => renderCard(card, 'resources-category-card'))}
					</div>
				</section>

				<section className="resources-section resources-guides" aria-labelledby="featured-guides-title">
					<div className="resources-section-heading">
						<h2 id="featured-guides-title">{resourcesCopy.featuredGuides.title}</h2>
						<p>{resourcesCopy.featuredGuides.description}</p>
					</div>
					<div className="resources-guide-grid">
						{featuredGuides.map((card) => renderCard(card, 'resources-guide-card'))}
					</div>
				</section>

				<Faq requested={faqRequest} />

				<section className="resources-contact" aria-labelledby="contact-support-title">
					<span className="resources-contact-icon" aria-hidden="true">
						<SupportAgentRoundedIcon />
					</span>
					<h2 id="contact-support-title">{resourcesCopy.contact.title}</h2>
					<p>{resourcesCopy.contact.description}</p>
					<div className="resources-contact-actions">
						<a className="resources-primary-button" href="mailto:support@goldenticket.uz">
							{resourcesCopy.contact.primaryAction}
							<ArrowForwardRoundedIcon aria-hidden="true" />
						</a>
						<button className="resources-secondary-button" type="button" onClick={scrollToQuickHelp}>
							{resourcesCopy.contact.secondaryAction}
						</button>
					</div>
				</section>
			</div>
		</main>
	);
};

export default withLayoutBasic(CS);
