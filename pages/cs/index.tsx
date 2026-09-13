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
		title: 'Browse help topics',
	},
	contact: {
		title: 'Still need help?',
		description: "Can't find what you're looking for? Our support team is here to help.",
		primaryAction: 'Contact Support',
	},
} as const;

const quickHelpCards: ResourceCard[] = [
	{
		title: 'Scholarships',
		icon: SchoolOutlinedIcon,
		action: { href: '/property' },
	},
	{
		title: 'Applications',
		icon: DescriptionOutlinedIcon,
		action: { topic: 'Applications' },
	},
	{
		title: 'Mentors',
		icon: Diversity3OutlinedIcon,
		action: { href: '/agent' },
	},
	{
		title: 'Student Stories',
		icon: AutoStoriesOutlinedIcon,
		action: { href: '/community' },
	},
	{
		title: 'Account',
		icon: PersonOutlineRoundedIcon,
		action: { topic: 'Account' },
	},
	{
		title: 'Technical Support',
		icon: SupportAgentRoundedIcon,
		action: { topic: 'Technical' },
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

	return (
		<main className="resources-page">
			<div className="resources-shell">
				<section className="resources-hero" aria-labelledby="resources-page-title">
					<img className="resources-hero-image" src="/img/hero/helppage.png" alt="" />
					<div className="resources-hero-shade" aria-hidden="true" />
					<div className="resources-hero-copy">
						<nav className="resources-breadcrumb" aria-label="Breadcrumb">
							<Link href="/">{resourcesCopy.hero.breadcrumbHome}</Link>
							<span aria-hidden="true">/</span>
							<span>{resourcesCopy.hero.breadcrumbCurrent}</span>
						</nav>
						<span className="resources-eyebrow">{resourcesCopy.hero.eyebrow}</span>
						<h1 id="resources-page-title"><span className="desktop-hero-copy">{resourcesCopy.hero.title}</span><span className="mobile-hero-copy">How Can We Help?</span></h1>
						<p><span className="desktop-hero-copy">{resourcesCopy.hero.description}</span><span className="mobile-hero-copy">We’re here to help.</span></p>
					</div>
				</section>

				<section className="resources-section" id="browse-resources" aria-labelledby="quick-help-title">
					<div className="resources-section-heading">
						<h2 id="quick-help-title">{resourcesCopy.quickHelp.title}</h2>
					</div>
					<div className="resources-category-grid">
						{quickHelpCards.map((card) => renderCard(card, 'resources-category-card'))}
					</div>
				</section>

				<Faq requested={faqRequest} />

				<section className="resources-contact" aria-labelledby="contact-support-title">
					<span className="resources-contact-icon" aria-hidden="true">
						<SupportAgentRoundedIcon />
					</span>
					<div className="resources-contact-copy">
						<h2 id="contact-support-title">{resourcesCopy.contact.title}</h2>
						<p>{resourcesCopy.contact.description}</p>
					</div>
					<div className="resources-contact-actions">
						<a className="resources-primary-button" href="mailto:support@goldenticket.uz">
							{resourcesCopy.contact.primaryAction}
							<ArrowForwardRoundedIcon aria-hidden="true" />
						</a>
					</div>
				</section>
			</div>
		</main>
	);
};

export default withLayoutBasic(CS);
