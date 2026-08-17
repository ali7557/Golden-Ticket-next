import React, { FormEvent, useEffect, useState } from 'react';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import { DegreeLevel, FundingCoverage, ScholarshipType } from '../../enums/property.enum';
import { PropertiesInquiry } from '../../types/property/property.input';

interface ScholarshipFilterProps {
	currentInput: PropertiesInquiry;
	onFilterChange: (nextFilter: PropertiesInquiry) => Promise<void>;
	destinations: ScholarshipDestination[];
}
export interface ScholarshipDestination {
	country: string; code: string; image: string; imagePosition?: string;
}

const ScholarshipFilter = ({ currentInput, onFilterChange, destinations }: ScholarshipFilterProps) => {
	const [keywords, setKeywords] = useState(currentInput.search?.text || '');
	const [destination, setDestination] = useState(currentInput.search?.hostCountries?.[0] || '');
	const [degree, setDegree] = useState(currentInput.search?.degreeLevels?.[0] || '');
	const [field, setField] = useState(currentInput.search?.fieldsOfStudy?.[0] || '');
	const [funding, setFunding] = useState(currentInput.search?.fundingCoverages?.[0] || '');

	useEffect(() => {
		setKeywords(currentInput.search?.text || ''); setDestination(currentInput.search?.hostCountries?.[0] || '');
		setDegree(currentInput.search?.degreeLevels?.[0] || ''); setField(currentInput.search?.fieldsOfStudy?.[0] || '');
		setFunding(currentInput.search?.fundingCoverages?.[0] || '');
	}, [currentInput]);

	const submitFilters = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const search = { ...currentInput.search }, text = keywords.trim(), fieldValue = field.trim();
		if (text) search.text = text; else delete search.text;
		if (destination) search.hostCountries = [destination]; else delete search.hostCountries;
		if (degree) search.degreeLevels = [degree as DegreeLevel]; else delete search.degreeLevels;
		if (fieldValue) search.fieldsOfStudy = [fieldValue]; else delete search.fieldsOfStudy;
		if (funding) search.fundingCoverages = [funding as FundingCoverage]; else delete search.fundingCoverages;
		await onFilterChange({ ...currentInput, page: 1, search });
	};
	const applyQuickFilter = async (kind: 'funding' | 'degree' | 'type', value: string) => {
		const search = { ...currentInput.search };
		if (kind === 'funding') search.fundingCoverages = [value as FundingCoverage];
		if (kind === 'degree') search.degreeLevels = [value as DegreeLevel];
		if (kind === 'type') search.scholarshipTypes = [value as ScholarshipType];
		await onFilterChange({ ...currentInput, page: 1, search });
	};
	const resetFilters = async () => {
		setKeywords(''); setDestination(''); setDegree(''); setField(''); setFunding('');
		await onFilterChange({ ...currentInput, page: 1, search: {} });
	};

	return <section className="scholarship-filter" aria-labelledby="scholarship-search-title">
		<div className="discovery-heading"><div><span>Find your opportunity</span><h2 id="scholarship-search-title">Search scholarships</h2></div><button type="button" className="reset-filter" onClick={resetFilters}>Reset all</button></div>
		<form className="discovery-form" onSubmit={submitFilters}>
			<label><span>Keywords</span><input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="Search scholarships..." /></label>
			<label><span>Destination</span><select value={destination} onChange={(e) => setDestination(e.target.value)}><option value="">Any country</option>{destinations.map((item) => <option value={item.code} key={item.code}>{item.country}</option>)}</select></label>
			<label><span>Degree level</span><select value={degree} onChange={(e) => setDegree(e.target.value)}><option value="">All levels</option>{Object.values(DegreeLevel).map((value) => <option value={value} key={value}>{value.replace('_', ' ')}</option>)}</select></label>
			<label><span>Field of study</span><input value={field} onChange={(e) => setField(e.target.value)} placeholder="All fields" /></label>
			<label><span>Funding type</span><select value={funding} onChange={(e) => setFunding(e.target.value)}><option value="">All funding</option>{Object.values(FundingCoverage).map((value) => <option value={value} key={value}>{value.replace(/_/g, ' ')}</option>)}</select></label>
			<button className="discovery-submit" type="submit"><SearchRoundedIcon />Search</button>
		</form>
		<div className="quick-filters" aria-label="Popular scholarship filters"><span>Popular:</span>
			<button type="button" className={currentInput.search.fundingCoverages?.includes(FundingCoverage.FULLY_FUNDED) ? 'is-active' : ''} aria-pressed={currentInput.search.fundingCoverages?.includes(FundingCoverage.FULLY_FUNDED)} onClick={() => applyQuickFilter('funding', FundingCoverage.FULLY_FUNDED)}>Fully Funded</button><button type="button" className={currentInput.search.degreeLevels?.includes(DegreeLevel.MASTERS) ? 'is-active' : ''} aria-pressed={currentInput.search.degreeLevels?.includes(DegreeLevel.MASTERS)} onClick={() => applyQuickFilter('degree', DegreeLevel.MASTERS)}>Masters</button><button type="button" className={currentInput.search.degreeLevels?.includes(DegreeLevel.PHD) ? 'is-active' : ''} aria-pressed={currentInput.search.degreeLevels?.includes(DegreeLevel.PHD)} onClick={() => applyQuickFilter('degree', DegreeLevel.PHD)}>PhD</button><button type="button" className={currentInput.search.degreeLevels?.includes(DegreeLevel.UNDERGRADUATE) ? 'is-active' : ''} aria-pressed={currentInput.search.degreeLevels?.includes(DegreeLevel.UNDERGRADUATE)} onClick={() => applyQuickFilter('degree', DegreeLevel.UNDERGRADUATE)}>Undergraduate</button><button type="button" className={currentInput.search.scholarshipTypes?.includes(ScholarshipType.RESEARCH) ? 'is-active' : ''} aria-pressed={currentInput.search.scholarshipTypes?.includes(ScholarshipType.RESEARCH)} onClick={() => applyQuickFilter('type', ScholarshipType.RESEARCH)}>Research</button>
		</div>
	</section>;
};
export default ScholarshipFilter;
