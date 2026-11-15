import React, { FormEvent, useEffect, useState } from 'react';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import LocationOnOutlinedIcon from '@mui/icons-material/LocationOnOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import MenuBookOutlinedIcon from '@mui/icons-material/MenuBookOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import { DegreeLevel, FundingCoverage } from '../../enums/property.enum';
import { PropertiesInquiry } from '../../types/property/property.input';
import { useTranslation } from 'next-i18next';

interface ScholarshipFilterProps {
	currentInput: PropertiesInquiry;
	onFilterChange: (nextFilter: PropertiesInquiry) => Promise<void>;
	destinations: ScholarshipDestination[];
}
export interface ScholarshipDestination {
	country: string; code: string; image: string; imagePosition?: string;
}

const ScholarshipFilter = ({ currentInput, onFilterChange, destinations }: ScholarshipFilterProps) => {
	const { t } = useTranslation('common');
	const [keywords, setKeywords] = useState(currentInput.search?.text || '');
	const [destination, setDestination] = useState(currentInput.search?.hostCountries?.[0] || '');
	const [degree, setDegree] = useState(currentInput.search?.degreeLevels?.[0] || '');
	const [field, setField] = useState(currentInput.search?.fieldsOfStudy?.[0] || '');
	const [funding, setFunding] = useState(currentInput.search?.fundingCoverages?.[0] || '');
	const [filtersExpanded, setFiltersExpanded] = useState(false);
	const activeSecondaryFilterCount = [destination, degree, field.trim(), funding].filter(Boolean).length;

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
	const resetFilters = async () => {
		setKeywords(''); setDestination(''); setDegree(''); setField(''); setFunding('');
		await onFilterChange({ ...currentInput, page: 1, search: {} });
	};

	return <section className="scholarship-filter" aria-label={t('Search scholarships')}>
		<form className="discovery-form" onSubmit={submitFilters}>
			<label className="keyword-filter"><SearchRoundedIcon className="filter-field-icon" /><span className="filter-field-copy"><span className="filter-label">{t('Keywords')}</span><input value={keywords} onChange={(e) => setKeywords(e.target.value)} placeholder={t('Search scholarships...')} /></span></label>
			<button type="button" className="filter-toggle" aria-expanded={filtersExpanded} aria-controls="scholarship-secondary-filters" onClick={() => setFiltersExpanded((expanded) => !expanded)}>{`${t('Filters')}${activeSecondaryFilterCount ? ` (${activeSecondaryFilterCount})` : ''}`}</button>
			<div className={`secondary-filters ${filtersExpanded ? 'is-expanded' : ''}`} id="scholarship-secondary-filters">
				<label><LocationOnOutlinedIcon className="filter-field-icon" /><span className="filter-field-copy"><span className="filter-label">{t('Destination')}</span><select value={destination} onChange={(e) => setDestination(e.target.value)}><option value="">{t('Any country')}</option>{destinations.map((item) => <option value={item.code} key={item.code}>{t(`country.${item.code}`, { keySeparator: false })}</option>)}</select></span></label>
				<label><SchoolOutlinedIcon className="filter-field-icon" /><span className="filter-field-copy"><span className="filter-label">{t('Degree level')}</span><select value={degree} onChange={(e) => setDegree(e.target.value)}><option value="">{t('All levels')}</option>{Object.values(DegreeLevel).map((value) => <option value={value} key={value}>{t(`degree.${value}`, { keySeparator: false })}</option>)}</select></span></label>
				<label><MenuBookOutlinedIcon className="filter-field-icon" /><span className="filter-field-copy"><span className="filter-label">{t('Field of study')}</span><input value={field} onChange={(e) => setField(e.target.value)} placeholder={t('All fields')} /></span></label>
				<label><PaymentsOutlinedIcon className="filter-field-icon" /><span className="filter-field-copy"><span className="filter-label">{t('Funding type')}</span><select value={funding} onChange={(e) => setFunding(e.target.value)}><option value="">{t('All funding')}</option>{Object.values(FundingCoverage).map((value) => <option value={value} key={value}>{t(`funding.${value}`, { keySeparator: false })}</option>)}</select></span></label>
			</div>
			<div className="discovery-actions"><button type="button" className="reset-filter" onClick={resetFilters}>{t('Reset all')}</button><button className="discovery-submit" type="submit"><SearchRoundedIcon />{t('Search')}</button></div>
		</form>
	</section>;
};
export default ScholarshipFilter;
