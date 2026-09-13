import React, { KeyboardEvent, useMemo, useState } from 'react';
import { Stack } from '@mui/material';
import PopularProperties from './PopularProperties';
import { PropertiesInquiry } from '../../types/property/property.input';
import { Direction } from '../../enums/common.enum';
import { FundingCoverage } from '../../enums/property.enum';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';

const scholarshipTabs = [
	{ id: 'all-scholarships', label: 'All Scholarships', icon: PublicRoundedIcon },
	{ id: 'fully-funded', label: 'Fully Funded', icon: ShieldOutlinedIcon },
	{ id: 'closing-soon', label: 'Closing Soon', icon: ScheduleRoundedIcon },
] as const;

type ScholarshipTab = typeof scholarshipTabs[number]['id'];

const FeaturedScholarships = () => {
	const [activeTab, setActiveTab] = useState<ScholarshipTab>('all-scholarships');
	const activeInquiry = useMemo<PropertiesInquiry>(() => {
		const inquiry: PropertiesInquiry = {
			page: 1,
			limit: 6,
			sort: 'createdAt',
			direction: Direction.DESC,
			search: {},
		};

		if (activeTab === 'fully-funded') inquiry.search.fundingCoverages = [FundingCoverage.FULLY_FUNDED];
		if (activeTab === 'closing-soon') {
			inquiry.sort = 'applicationDeadline';
			inquiry.direction = Direction.ASC;
			inquiry.search.deadlineAfter = new Date();
			inquiry.search.includeClosed = false;
		}

		return inquiry;
	}, [activeTab]);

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
						<h2 id="featured-scholarships-title">Explore Scholarships Worldwide</h2>
						<p>Discover and apply for life-changing opportunities<br />{' '}from around the world.</p>
					</div>
					<div className="scholarship-tabs" role="tablist" aria-label="Featured scholarship categories">
						{scholarshipTabs.map((tab, index) => {
							const Icon = tab.icon;
							return (
							<button
								key={tab.id}
								id={`scholarship-tab-${tab.id}`}
								type="button"
								role="tab"
								aria-selected={activeTab === tab.id}
								aria-controls="scholarship-panel-active"
								tabIndex={activeTab === tab.id ? 0 : -1}
								className={activeTab === tab.id ? 'active' : ''}
								onClick={() => setActiveTab(tab.id)}
								onKeyDown={(event) => handleTabKeyDown(event, index)}
							>
								<Icon aria-hidden="true" />
								{tab.label}
							</button>
							);
						})}
					</div>
				</div>

				<div className="scholarship-panels">
					<div
						id="scholarship-panel-active"
						role="tabpanel"
						aria-labelledby={`scholarship-tab-${activeTab}`}
					>
						<PopularProperties key={activeTab} embedded initialInput={activeInquiry} />
					</div>
				</div>
			</Stack>
		</Stack>
	);
};

export default FeaturedScholarships;
