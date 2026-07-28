import React, { useMemo, useState } from 'react';
import { Checkbox } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import TranslateRoundedIcon from '@mui/icons-material/TranslateRounded';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import ApartmentOutlinedIcon from '@mui/icons-material/ApartmentOutlined';
import CardGiftcardOutlinedIcon from '@mui/icons-material/CardGiftcardOutlined';
import { PropertyLocation } from '../../enums/property.enum';
import { PropertiesInquiry } from '../../types/property/property.input';

interface ScholarshipFilterProps {
	searchFilter: PropertiesInquiry;
	initialInput: PropertiesInquiry;
	onFilterChange: (nextFilter: PropertiesInquiry) => Promise<void>;
}

const destinationLabels: Record<PropertyLocation, string> = {
	[PropertyLocation.SEOUL]: 'Seoul',
	[PropertyLocation.BUSAN]: 'Busan',
	[PropertyLocation.INCHEON]: 'Incheon',
	[PropertyLocation.DAEGU]: 'Daegu',
	[PropertyLocation.GYEONGJU]: 'Gyeongju',
	[PropertyLocation.GWANGJU]: 'Gwangju',
	[PropertyLocation.CHONJU]: 'Jeonju',
	[PropertyLocation.DAEJON]: 'Daejeon',
	[PropertyLocation.JEJU]: 'Jeju',
};

const futureFilters = [
	{ label: 'Funding Coverage', icon: AccountBalanceWalletOutlinedIcon },
	{ label: 'Field of Study', icon: SchoolOutlinedIcon },
	{ label: 'Language Requirement', icon: TranslateRoundedIcon },
	{ label: 'Eligible Nationality', icon: BadgeOutlinedIcon },
	{ label: 'Application Deadline', icon: EventOutlinedIcon },
	{ label: 'Scholarship Provider', icon: ApartmentOutlinedIcon },
	{ label: 'Benefits', icon: CardGiftcardOutlinedIcon },
];

const ScholarshipFilter = ({ searchFilter, initialInput, onFilterChange }: ScholarshipFilterProps) => {
	const [destinationSearch, setDestinationSearch] = useState('');
	const visibleDestinations = useMemo(
		() =>
			Object.values(PropertyLocation).filter((location) =>
				destinationLabels[location].toLowerCase().includes(destinationSearch.trim().toLowerCase()),
			),
		[destinationSearch],
	);

	const toggleDestination = async (location: PropertyLocation, checked: boolean) => {
		const currentLocations = searchFilter.search?.locationList || [];
		const locationList = checked
			? Array.from(new Set([...currentLocations, location]))
			: currentLocations.filter((item) => item !== location);
		const nextSearch = { ...searchFilter.search };
		if (locationList.length) nextSearch.locationList = locationList;
		else delete nextSearch.locationList;
		await onFilterChange({ ...searchFilter, page: 1, search: nextSearch });
	};

	const resetFilters = async () => {
		setDestinationSearch('');
		await onFilterChange({ ...initialInput, search: { ...initialInput.search } });
	};

	return (
		<aside className="scholarship-filter" aria-label="Scholarship filters">
			<div className="filter-heading">
				<h2>Filter Scholarships</h2>
				<button type="button" className="reset-filter" onClick={resetFilters}>
					Clear all
				</button>
			</div>

			<section className="filter-section" aria-labelledby="destination-filter-title">
				<div className="filter-section-title">
					<PublicRoundedIcon aria-hidden="true" />
					<h3 id="destination-filter-title">Study Destination</h3>
				</div>
				<p className="availability-note">Available now · South Korea</p>
				<label className="destination-search">
					<span className="sr-only">Search available destinations</span>
					<SearchRoundedIcon aria-hidden="true" />
					<input
						value={destinationSearch}
						onChange={(event) => setDestinationSearch(event.target.value)}
						placeholder="Search available cities"
					/>
				</label>
				<div className="destination-options">
					{visibleDestinations.map((location) => (
						<label className="destination-option" key={location}>
							<span className="destination-copy">
								<span className="fi fi-kr" aria-hidden="true" />
								<span>{destinationLabels[location]}</span>
							</span>
							<Checkbox
								checked={Boolean(searchFilter.search?.locationList?.includes(location))}
								onChange={(event) => toggleDestination(location, event.target.checked)}
								inputProps={{ 'aria-label': `Filter by ${destinationLabels[location]}` }}
							/>
						</label>
					))}
					{visibleDestinations.length === 0 && <p className="no-destination-match">No available city matches.</p>}
				</div>
			</section>

			<div className="future-filter-group" aria-label="Future scholarship filters">
				{futureFilters.map(({ label, icon: Icon }) => (
					<button className="future-filter" type="button" key={label} disabled>
						<span>
							<Icon aria-hidden="true" />
							{label}
						</span>
						<small>Coming soon</small>
					</button>
				))}
			</div>
		</aside>
	);
};

export default ScholarshipFilter;
