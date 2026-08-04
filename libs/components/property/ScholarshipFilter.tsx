import React, { useState } from 'react';
import { Tooltip } from '@mui/material';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import { PropertiesInquiry } from '../../types/property/property.input';

interface ScholarshipFilterProps {
	initialInput: PropertiesInquiry;
	onFilterChange: (nextFilter: PropertiesInquiry) => Promise<void>;
	destinations: ScholarshipDestination[];
	onExploreCountry: (country: string) => void;
}

export interface ScholarshipDestination {
	country: string;
	flagImage: string;
	image: string;
	imagePosition?: string;
}

const unavailableFilterMessage = 'This filter will be available after scholarship metadata is added.';

const futureFilters = [
	{ label: 'Funding Coverage', icon: AccountBalanceWalletOutlinedIcon },
	{ label: 'Field of Study', icon: SchoolOutlinedIcon },
	{ label: 'Language Requirement', icon: TranslateRoundedIcon },
	{ label: 'Eligible Nationality', icon: BadgeOutlinedIcon },
	{ label: 'Application Deadline', icon: EventOutlinedIcon },
	{ label: 'Scholarship Provider', icon: ApartmentOutlinedIcon },
	{ label: 'Benefits', icon: CardGiftcardOutlinedIcon },
];

const ScholarshipFilter = ({
	initialInput,
	onFilterChange,
	destinations,
	onExploreCountry,
}: ScholarshipFilterProps) => {
	const [showAllDestinations, setShowAllDestinations] = useState(false);
	const visibleDestinations = showAllDestinations ? destinations : destinations.slice(0, 6);

	const resetFilters = async () => {
		await onFilterChange({ ...initialInput, search: { ...initialInput.search } });
	};

	return (
		<aside id="scholarship-filter-panel" className="scholarship-filter" aria-label="Scholarship filters" tabIndex={-1}>
			<div className="filter-heading">
				<h2>Filter Scholarships</h2>
				<button type="button" className="reset-filter" onClick={resetFilters}>
					Reset all
				</button>
			</div>

			<section className="filter-section" aria-labelledby="destination-filter-title">
				<div className="filter-section-title">
					<PublicRoundedIcon aria-hidden="true" />
					<span>
						<h3 id="destination-filter-title">Study Destination</h3>
					</span>
				</div>
				<div className="international-destinations" aria-label="Explore scholarship destinations">
					<div className="international-country-list" id="scholarship-destination-list">
						{visibleDestinations.map(({ country, flagImage }) => (
							<Tooltip
								title="Scholarship data for this destination will be available soon."
								placement="right"
								arrow
								key={country}
							>
								<button
									type="button"
									className="international-country-row"
									onClick={() => onExploreCountry(country)}
									aria-label={`Explore ${country}`}
								>
									<span className="country-identity">
										<span className="country-flag-badge" aria-hidden="true">
											<img src={flagImage} alt="" />
										</span>
										<strong>{country}</strong>
									</span>
								</button>
							</Tooltip>
						))}
					</div>
					{destinations.length > 6 && (
						<button
							type="button"
							className="destination-list-toggle"
							onClick={() => setShowAllDestinations((isExpanded) => !isExpanded)}
							aria-expanded={showAllDestinations}
							aria-controls="scholarship-destination-list"
						>
							{showAllDestinations ? 'Show less' : 'Show more'}
						</button>
					)}
				</div>
			</section>

			<div className="future-filter-group" aria-label="Future scholarship filters">
				{futureFilters.map(({ label, icon: Icon }) => (
					<Tooltip title={unavailableFilterMessage} placement="right" arrow key={label}>
						<span className="future-filter-tooltip" tabIndex={0}>
							<button className="future-filter" type="button" disabled>
								<span>
									<Icon aria-hidden="true" />
									{label}
								</span>
								<KeyboardArrowDownRoundedIcon aria-hidden="true" />
							</button>
						</span>
					</Tooltip>
				))}
			</div>
		</aside>
	);
};

export default ScholarshipFilter;
