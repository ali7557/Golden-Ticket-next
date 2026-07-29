import React from 'react';
import { Tooltip } from '@mui/material';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import { PropertiesInquiry } from '../../types/property/property.input';

interface ScholarshipFilterProps {
	initialInput: PropertiesInquiry;
	onFilterChange: (nextFilter: PropertiesInquiry) => Promise<void>;
	destinations: ScholarshipDestination[];
	onExploreCountry: (country: string) => void;
}

export interface ScholarshipDestination {
	country: string;
	flag: string;
	image?: string;
	placeholder?: boolean;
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
						<small>Explore popular scholarship destinations</small>
					</span>
				</div>
				<p className="country-exploration-note">
					Browse destinations. Country filtering will be available after scholarship metadata is added.
				</p>
				<div className="international-destinations" aria-label="Explore scholarship destinations">
					<div className="international-country-list">
						{destinations.map(({ country, flag }) => (
							<Tooltip
								title="Country filtering will be available after scholarship metadata is added."
								placement="right"
								arrow
								key={country}
							>
								<button
									type="button"
									className="international-country-row"
									onClick={() => onExploreCountry(country)}
									aria-label={`Explore ${country}. Country filtering is not available yet.`}
								>
									<span className="country-identity">
										<span className={`fi fi-${flag}`} aria-hidden="true" />
										<strong>{country}</strong>
									</span>
									<small>Explore</small>
								</button>
							</Tooltip>
						))}
					</div>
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
								<small>Metadata unavailable</small>
							</button>
						</span>
					</Tooltip>
				))}
			</div>
		</aside>
	);
};

export default ScholarshipFilter;
