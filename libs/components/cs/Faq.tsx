import React, { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';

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
	question: string;
	answer: string;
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
		question: 'How do I find scholarships that match my profile?',
		answer:
			'Start with your study level, destination, subject, and eligibility. Compare the official requirements carefully before creating a shortlist.',
	},
	{
		id: 'application-start',
		topic: 'Applications',
		question: 'When should I start preparing my application?',
		answer:
			'Begin several months before the deadline. This gives you enough time to collect documents, request references, and improve your written materials.',
	},
	{
		id: 'eligibility-check',
		topic: 'Eligibility',
		question: 'How can I check whether I am eligible?',
		answer:
			'Review the official programme criteria for nationality, age, academic history, language level, and study field. Requirements can differ by programme.',
	},
	{
		id: 'documents-list',
		topic: 'Documents',
		question: 'Which documents are usually required?',
		answer:
			'Common requirements include transcripts, diplomas, identification, recommendation letters, a study plan, and proof of language ability.',
	},
	{
		id: 'visa-support',
		topic: 'Visa',
		question: 'Does Golden Ticket provide visa advice?',
		answer:
			'Our resources can help you understand common preparation steps, but always confirm current requirements with the official embassy or immigration authority.',
	},
	{
		id: 'mentor-contact',
		topic: 'Mentors',
		question: 'How can a mentor support me?',
		answer:
			'Mentors share first-hand experience, help you think through choices, and offer practical preparation advice. They do not make admissions decisions.',
	},
	{
		id: 'story-submit',
		topic: 'Stories',
		question: 'Can I share my own student story?',
		answer:
			'Yes. Student stories are designed to help others learn from real journeys. Contact the support team if you would like to contribute.',
	},
	{
		id: 'account-access',
		topic: 'Account',
		question: 'What should I do if I cannot access my account?',
		answer:
			'Check that you are using the correct email and password, then try the available recovery option. Contact support if the issue continues.',
	},
	{
		id: 'technical-upload',
		topic: 'Technical',
		question: 'Why is my document not uploading?',
		answer:
			'Confirm that the file type and size are supported, rename files with simple characters, and try again on a stable connection or another browser.',
	},
];

const Faq = ({ requested }: FaqProps) => {
	const [selectedTopic, setSelectedTopic] = useState<VisibleFaqTopic>('All');
	const [expanded, setExpanded] = useState<string | false>('scholarship-search');
	const [focusTarget, setFocusTarget] = useState<string | null>(null);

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
					Frequently Asked Questions
				</h2>
				<p>Clear answers to the questions students ask most often.</p>
			</div>
			<div className="resources-topic-chips" role="group" aria-label="Filter questions by topic">
				{topics.map((topic) => (
					<button
						type="button"
						className={selectedTopic === topic ? 'active' : ''}
						aria-pressed={selectedTopic === topic}
						onClick={() => selectTopic(topic)}
						key={topic}
					>
						{topic}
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
							<span className="resources-faq-topic">{item.topic}</span>
							<h3>{item.question}</h3>
						</MuiAccordionSummary>
						<AccordionDetails id={`${item.id}-content`}>
							<p>{item.answer}</p>
						</AccordionDetails>
					</MuiAccordion>
				))}
			</div>
		</section>
	);
};

export default Faq;
