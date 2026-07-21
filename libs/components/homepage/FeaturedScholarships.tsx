import React, { KeyboardEvent, useState } from 'react';
import { Stack } from '@mui/material';
import PopularProperties from './PopularProperties';
import TrendProperties from './TrendProperties';
import TopProperties from './TopProperties';

const scholarshipTabs = [
	{ id: 'popular', label: 'Popular' },
	{ id: 'trending', label: 'Trending' },
	{ id: 'top-ranked', label: 'Top Ranked' },
] as const;

type ScholarshipTab = typeof scholarshipTabs[number]['id'];

const FeaturedScholarships = () => {
	const [activeTab, setActiveTab] = useState<ScholarshipTab>('popular');

	const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
		if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

		event.preventDefault();
		let nextIndex = index;
		if (event.key === 'ArrowRight') nextIndex = (index + 1) % scholarshipTabs.length;
		if (event.key === 'ArrowLeft') nextIndex = (index - 1 + scholarshipTabs.length) % scholarshipTabs.length;
		if (event.key === 'Home') nextIndex = 0;
		if (event.key === 'End') nextIndex = scholarshipTabs.length - 1;

		const nextTab = scholarshipTabs[nextIndex];
		setActiveTab(nextTab.id);
		document.getElementById(`scholarship-tab-${nextTab.id}`)?.focus();
	};

	return (
		<Stack component="section" className="featured-scholarships" aria-labelledby="featured-scholarships-title">
			<Stack className="container">
				<div className="featured-scholarships-heading">
					<div>
						<span className="section-eyebrow">Golden opportunities</span>
						<h2 id="featured-scholarships-title">Featured Scholarships</h2>
						<p>Explore opportunities selected from the latest Golden Ticket listings.</p>
					</div>
					<div className="scholarship-tabs" role="tablist" aria-label="Featured scholarship categories">
						{scholarshipTabs.map((tab, index) => (
							<button
								key={tab.id}
								id={`scholarship-tab-${tab.id}`}
								type="button"
								role="tab"
								aria-selected={activeTab === tab.id}
								aria-controls={`scholarship-panel-${tab.id}`}
								tabIndex={activeTab === tab.id ? 0 : -1}
								className={activeTab === tab.id ? 'active' : ''}
								onClick={() => setActiveTab(tab.id)}
								onKeyDown={(event) => handleTabKeyDown(event, index)}
							>
								{tab.label}
							</button>
						))}
					</div>
				</div>

				<div className="scholarship-panels">
					<div
						id="scholarship-panel-popular"
						role="tabpanel"
						aria-labelledby="scholarship-tab-popular"
						hidden={activeTab !== 'popular'}
					>
						<PopularProperties embedded />
					</div>
					<div
						id="scholarship-panel-trending"
						role="tabpanel"
						aria-labelledby="scholarship-tab-trending"
						hidden={activeTab !== 'trending'}
					>
						<TrendProperties embedded />
					</div>
					<div
						id="scholarship-panel-top-ranked"
						role="tabpanel"
						aria-labelledby="scholarship-tab-top-ranked"
						hidden={activeTab !== 'top-ranked'}
					>
						<TopProperties embedded />
					</div>
				</div>
			</Stack>
		</Stack>
	);
};

export default FeaturedScholarships;
