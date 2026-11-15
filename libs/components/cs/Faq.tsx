import React, { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { useTranslation } from 'next-i18next';

type FaqTopic =
	| 'All'
	| 'Scholarships'
	| 'Applications'
	| 'Eligibility'
	| 'Documents'
	| 'Visa'
	| 'Mentors'
	| 'Stories'
	| 'Account'
	| 'Technical';

export type VisibleFaqTopic = Exclude<FaqTopic, 'Visa'>;

export type FaqRequest = {
	request: number;
} & ({ topic: VisibleFaqTopic } | { itemId: string });

interface FaqItem {
	id: string;
	topic: Exclude<FaqTopic, 'All'>;
}

interface FaqProps {
	requested?: FaqRequest | null;
}

const topics: VisibleFaqTopic[] = [
	'All',
	'Scholarships',
	'Applications',
	'Eligibility',
	'Documents',
	'Mentors',
	'Stories',
	'Account',
	'Technical',
];

const faqItems: FaqItem[] = [
	{
		id: 'scholarship-search',
		topic: 'Scholarships',
	},
	{
		id: 'application-start',
		topic: 'Applications',
	},
	{
		id: 'eligibility-check',
		topic: 'Eligibility',
	},
	{
		id: 'documents-list',
		topic: 'Documents',
	},
	{
		id: 'visa-support',
		topic: 'Visa',
	},
	{
		id: 'mentor-contact',
		topic: 'Mentors',
	},
	{
		id: 'story-submit',
		topic: 'Stories',
	},
	{
		id: 'account-access',
		topic: 'Account',
	},
	{
		id: 'technical-upload',
		topic: 'Technical',
	},
];

const Faq = ({ requested }: FaqProps) => {
	const [selectedTopic, setSelectedTopic] = useState<VisibleFaqTopic>('All');
	const [expanded, setExpanded] = useState<string | false>('scholarship-search');
	const [focusTarget, setFocusTarget] = useState<string | null>(null);
	const { t } = useTranslation('common');

	const filteredItems = useMemo(
		() => faqItems.filter((item) => selectedTopic === 'All' || item.topic === selectedTopic),
		[selectedTopic],
	);

	useEffect(() => {
		if (!requested) return;

		if ('itemId' in requested) {
			const item = faqItems.find((candidate) => candidate.id === requested.itemId);
			if (!item) return;

			const nextTopic: VisibleFaqTopic = item.topic === 'Visa' ? 'All' : item.topic;
			setSelectedTopic(nextTopic);
			setExpanded(item.id);
			setFocusTarget(`${item.id}-header`);
			return;
		}

		setSelectedTopic(requested.topic);
		setExpanded((current) => {
			if (!current) return false;
			const currentItem = faqItems.find((item) => item.id === current);
			return currentItem && (requested.topic === 'All' || currentItem.topic === requested.topic) ? current : false;
		});
		setFocusTarget('faq-title');
	}, [requested]);

	useEffect(() => {
		if (!focusTarget) return;
		const target = document.getElementById(focusTarget);
		if (!target) return;

		const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
		target.scrollIntoView({ behavior, block: 'start' });
		target.focus({ preventScroll: true });
		setFocusTarget(null);
	}, [filteredItems, expanded, focusTarget]);

	const handleChange = (panel: string) => (_event: SyntheticEvent, isExpanded: boolean) => {
		setExpanded(isExpanded ? panel : false);
	};

	const selectTopic = (topic: VisibleFaqTopic) => {
		setSelectedTopic(topic);
		setExpanded((current) => {
			if (!current) return false;
			const currentItem = faqItems.find((item) => item.id === current);
			return currentItem && (topic === 'All' || currentItem.topic === topic) ? current : false;
		});
	};

	return (
		<section className="resources-section resources-faq" id="frequently-asked-questions" aria-labelledby="faq-title">
			<div className="resources-faq-heading">
				<h2 id="faq-title" tabIndex={-1}>
					{t('Frequently asked questions')}
				</h2>
				<p>{t('Clear answers to the questions students ask most often.')}</p>
			</div>
			<div className="resources-topic-chips" role="group" aria-label={t('Filter questions by topic')}>
				{topics.map((topic) => (
					<button
						type="button"
						className={selectedTopic === topic ? 'active' : ''}
						aria-pressed={selectedTopic === topic}
						onClick={() => selectTopic(topic)}
						key={topic}
					>
						{t(`faqTopic.${topic}`, { keySeparator: false })}
					</button>
				))}
			</div>
			<div className="resources-accordion-list" aria-live="polite">
				{filteredItems.map((item) => (
					<MuiAccordion
						disableGutters
						elevation={0}
						expanded={expanded === item.id}
						onChange={handleChange(item.id)}
						key={item.id}
					>
						<MuiAccordionSummary
							expandIcon={<KeyboardArrowDownRoundedIcon />}
							id={`${item.id}-header`}
							aria-controls={`${item.id}-content`}
						>
							<h3>{t(`faq.${item.id}.question`, { keySeparator: false })}</h3>
						</MuiAccordionSummary>
						<AccordionDetails id={`${item.id}-content`}>
							<p>{t(`faq.${item.id}.answer`, { keySeparator: false })}</p>
						</AccordionDetails>
					</MuiAccordion>
				))}
			</div>
		</section>
	);
};

export default Faq;
