import React from 'react';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useTranslation } from 'next-i18next';
import { formatLocalizedDate } from '../../i18n';

const updates = [
	{
		id: 'guide',
		date: '2026-07-18',
	},
	{
		id: 'update',
		date: '2026-07-10',
	},
	{
		id: 'mentors',
		date: '2026-07-02',
	},
];

const topQuestions = [
	{ id: 'scholarship-search' },
	{ id: 'application-start' },
	{ id: 'eligibility-check' },
	{ id: 'documents-list' },
	{ id: 'visa-support' },
];

interface NoticeProps {
	onQuestionSelect: (id: string) => void;
}

const Notice = ({ onQuestionSelect }: NoticeProps) => {
	const { t, i18n } = useTranslation('common');
	return (
	<section className="resources-section resources-editorial-grid" aria-labelledby="latest-updates-title">
		<div className="resources-updates-panel">
			<div className="resources-panel-heading">
				<h2 id="latest-updates-title">{t('Latest Updates')}</h2>
			</div>
			<div className="resources-update-list">
				{updates.map((update) => (
					<article className="resources-update-card" key={update.id}>
						<div className="resources-update-meta">
							<span>{t(`notice.${update.id}.badge`, { keySeparator: false })}</span>
							<time>{formatLocalizedDate(update.date, i18n.language, { day: 'numeric', month: 'long', year: 'numeric' })}</time>
						</div>
						<h3>{t(`notice.${update.id}.title`, { keySeparator: false })}</h3>
						<p>{t(`notice.${update.id}.description`, { keySeparator: false })}</p>
					</article>
				))}
			</div>
		</div>
		<aside className="resources-articles-panel" aria-labelledby="top-questions-title">
			<div className="resources-panel-heading">
				<h2 id="top-questions-title">{t('Top Questions')}</h2>
			</div>
			<div className="resources-question-links">
				{topQuestions.map((item, index) => (
					<button type="button" onClick={() => onQuestionSelect(item.id)} key={item.id}>
						<span>
							<small>{String(index + 1).padStart(2, '0')}</small>
						<strong>{t(`faq.${item.id}.question`, { keySeparator: false })}</strong>
						</span>
						<ArrowForwardRoundedIcon aria-hidden="true" />
					</button>
				))}
			</div>
		</aside>
	</section>
);
};

export default Notice;
