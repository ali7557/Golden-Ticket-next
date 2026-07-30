import React, { SyntheticEvent, useEffect, useMemo, useState } from 'react';
import MuiAccordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import MuiAccordionSummary from '@mui/material/AccordionSummary';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';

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

interface FaqItem {
	id: string;
	topic: Exclude<FaqTopic, 'All'>;
	question: string;
	answer: string;
}

interface FaqProps {
	searchTerm: string;
	onSearchTermChange: (value: string) => void;
	requestedItem?: { id: string; request: number } | null;
}

const topics: FaqTopic[] = [
	'All',
	'Scholarships',
	'Applications',
	'Eligibility',
	'Documents',
	'Visa',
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

const Faq = ({ searchTerm, onSearchTermChange, requestedItem }: FaqProps) => {
	const [selectedTopic, setSelectedTopic] = useState<FaqTopic>('All');
	const [expanded, setExpanded] = useState<string | false>('scholarship-search');

	useEffect(() => {
		if (!requestedItem || !faqItems.some((item) => item.id === requestedItem.id)) return;

		setSelectedTopic('All');
		onSearchTermChange('');
		setExpanded(requestedItem.id);
		window.requestAnimationFrame(() => {
			document.getElementById(`${requestedItem.id}-header`)?.focus();
			document.getElementById('frequently-asked-questions')?.scrollIntoView({ behavior: 'smooth' });
		});
	}, [onSearchTermChange, requestedItem]);

	const filteredItems = useMemo(() => {
		const query = searchTerm.trim().toLocaleLowerCase();
		return faqItems.filter((item) => {
			const matchesTopic = selectedTopic === 'All' || item.topic === selectedTopic;
			const matchesSearch =
				!query || `${item.topic} ${item.question} ${item.answer}`.toLocaleLowerCase().includes(query);
			return matchesTopic && matchesSearch;
		});
	}, [searchTerm, selectedTopic]);

	const handleChange = (panel: string) => (_event: SyntheticEvent, isExpanded: boolean) => {
		setExpanded(isExpanded ? panel : false);
	};

	return (
		<section className="resources-section resources-faq" id="frequently-asked-questions" aria-labelledby="faq-title">
			<div className="resources-faq-heading">
				<h2 id="faq-title">Frequently Asked Questions</h2>
				<div className="resources-faq-search">
					<SearchRoundedIcon aria-hidden="true" />
					<label className="sr-only" htmlFor="faq-search">
						Search frequently asked questions
					</label>
					<input
						id="faq-search"
						value={searchTerm}
						onChange={(event) => onSearchTermChange(event.target.value)}
						placeholder="Search questions..."
					/>
				</div>
			</div>
			<div className="resources-topic-chips" role="group" aria-label="Filter questions by topic">
				{topics.map((topic) => (
					<button
						type="button"
						className={selectedTopic === topic ? 'active' : ''}
						aria-pressed={selectedTopic === topic}
						onClick={() => setSelectedTopic(topic)}
						key={topic}
					>
						{topic}
					</button>
				))}
			</div>
			<div className="resources-accordion-list" aria-live="polite">
				{filteredItems.length ? (
					filteredItems.map((item) => (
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
					))
				) : (
					<div className="resources-faq-empty">
						<SearchRoundedIcon aria-hidden="true" />
						<h3>No matching questions</h3>
						<p>Try another keyword or select a different topic.</p>
						<button
							type="button"
							onClick={() => {
								onSearchTermChange('');
								setSelectedTopic('All');
							}}
						>
							Clear filters
						</button>
					</div>
				)}
			</div>
		</section>
	);
};

export default Faq;
