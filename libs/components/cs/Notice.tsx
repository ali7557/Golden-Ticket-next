import React from 'react';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';

const updates = [
	{
		badge: 'Guide',
		date: '18 July 2026',
		title: 'A clearer way to prepare your scholarship application',
		description: 'Use our updated checklist to organise requirements, documents, and important dates.',
	},
	{
		badge: 'Update',
		date: '10 July 2026',
		title: 'New resources for international students',
		description: 'Explore practical guidance for housing, visas, student life, and arriving in a new country.',
	},
	{
		badge: 'Mentors',
		date: '2 July 2026',
		title: 'Get more from your first mentor conversation',
		description: 'Simple preparation tips to help you ask focused questions and make every conversation count.',
	},
];

const topQuestions = [
	{ id: 'scholarship-search', question: 'How do I find scholarships that match my profile?' },
	{ id: 'application-start', question: 'When should I start preparing my application?' },
	{ id: 'eligibility-check', question: 'How can I check whether I am eligible?' },
	{ id: 'documents-list', question: 'Which documents are usually required?' },
	{ id: 'visa-support', question: 'Does Golden Ticket provide visa advice?' },
];

interface NoticeProps {
	onQuestionSelect: (id: string) => void;
}

const Notice = ({ onQuestionSelect }: NoticeProps) => (
	<section className="resources-section resources-editorial-grid" aria-labelledby="latest-updates-title">
		<div className="resources-updates-panel">
			<div className="resources-panel-heading">
				<h2 id="latest-updates-title">Latest Updates</h2>
			</div>
			<div className="resources-update-list">
				{updates.map((update) => (
					<article className="resources-update-card" key={update.title}>
						<div className="resources-update-meta">
							<span>{update.badge}</span>
							<time>{update.date}</time>
						</div>
						<h3>{update.title}</h3>
						<p>{update.description}</p>
					</article>
				))}
			</div>
		</div>
		<aside className="resources-articles-panel" aria-labelledby="top-questions-title">
			<div className="resources-panel-heading">
				<h2 id="top-questions-title">Top Questions</h2>
			</div>
			<div className="resources-question-links">
				{topQuestions.map((item, index) => (
					<button type="button" onClick={() => onQuestionSelect(item.id)} key={item.id}>
						<span>
							<small>{String(index + 1).padStart(2, '0')}</small>
							<strong>{item.question}</strong>
						</span>
						<ArrowForwardRoundedIcon aria-hidden="true" />
					</button>
				))}
			</div>
		</aside>
	</section>
);

export default Notice;
