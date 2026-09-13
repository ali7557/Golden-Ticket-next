import React, { useState } from 'react';
import { Stack, Box, Button } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Select from '@mui/material/Select';
import MenuItem from '@mui/material/MenuItem';
import { DegreeLevel, FundingCoverage } from '../../enums/property.enum';
import { PropertiesInquiry } from '../../types/property/property.input';
import { useRouter } from 'next/router';
import { useTranslation } from 'next-i18next';

interface HeaderFilterProps {
	initialInput: PropertiesInquiry;
}

const scholarshipFilterOptions = {
	country: ['USA', 'UK', 'Canada', 'Australia'],
	degree: ["Bachelor's", "Master's", 'PhD'],
	field: ['Engineering', 'Business', 'Medicine', 'Arts & Humanities'],
	funding: ['Fully Funded', 'Tuition Only', 'Partial Funding'],
};

const countryValues: Record<string, string> = {
	USA: 'US',
	UK: 'GB',
	Canada: 'CA',
	Australia: 'AU',
};

const degreeValues: Record<string, DegreeLevel> = {
	"Bachelor's": DegreeLevel.UNDERGRADUATE,
	"Master's": DegreeLevel.MASTERS,
	PhD: DegreeLevel.PHD,
};

const fundingValues: Record<string, FundingCoverage> = {
	'Fully Funded': FundingCoverage.FULLY_FUNDED,
	'Tuition Only': FundingCoverage.TUITION_ONLY,
	'Partial Funding': FundingCoverage.PARTIALLY_FUNDED,
};

const HeaderFilter = (props: HeaderFilterProps) => {
	const { initialInput } = props;
	const { t, i18n } = useTranslation('common');
	const [searchFilter, setSearchFilter] = useState<PropertiesInquiry>(initialInput);
	const router = useRouter();
	const [scholarshipUiFilters, setScholarshipUiFilters] = useState({
		country: '',
		degree: '',
		field: '',
		funding: '',
	});

	/** HANDLERS **/
	const scholarshipFilterChangeHandler = (key: keyof typeof scholarshipUiFilters, value: string) => {
		setScholarshipUiFilters((current) => ({ ...current, [key]: value }));

		if (key === 'field') return;

		setSearchFilter((current) => {
			const search = { ...current.search };

			if (key === 'country') {
				if (value) search.hostCountries = [countryValues[value]];
				else delete search.hostCountries;
			}

			if (key === 'degree') {
				if (value) search.degreeLevels = [degreeValues[value]];
				else delete search.degreeLevels;
			}

			if (key === 'funding') {
				if (value) search.fundingCoverages = [fundingValues[value]];
				else delete search.fundingCoverages;
			}

			return { ...current, search };
		});
	};

	const pushSearchHandler = async () => {
		try {
			if (searchFilter?.search?.locationList?.length == 0) {
				delete searchFilter.search.locationList;
			}

			if (searchFilter?.search?.typeList?.length == 0) {
				delete searchFilter.search.typeList;
			}

			if (searchFilter?.search?.roomsList?.length == 0) {
				delete searchFilter.search.roomsList;
			}

			if (searchFilter?.search?.options?.length == 0) {
				delete searchFilter.search.options;
			}

			if (searchFilter?.search?.bedsList?.length == 0) {
				delete searchFilter.search.bedsList;
			}

			await router.push(
				`/property?input=${JSON.stringify(searchFilter)}`,
				`/property?input=${JSON.stringify(searchFilter)}`,
			);
		} catch (err: any) {
			console.log('ERROR, pushSearchHandler:', err);
		}
	};

	const scholarshipSearchBox = (
		<Stack className={'scholarship-search-box'}>
			<Box component="div" className={'scholarship-keyword-field'}>
				<img src={'/img/icons/search_white.svg'} alt={''} />
				<input
					value={searchFilter?.search?.text ?? ''}
					type={'search'}
					placeholder={t('Search scholarships...')}
					aria-label={t('Search scholarships...')}
					onChange={(event) =>
						setSearchFilter({
							...searchFilter,
							search: { ...searchFilter.search, text: event.target.value },
						})
					}
				/>
			</Box>
			<Stack className={'scholarship-select-box'}>
				{[
					{ key: 'country', label: 'Country', placeholder: 'Any Country' },
					{ key: 'degree', label: 'Degree', placeholder: 'Any Degree' },
					{ key: 'field', label: 'Field of Study', placeholder: 'Any Field' },
					{ key: 'funding', label: 'Funding', placeholder: 'Any Funding' },
				].map((filter) => (
					<Box component="div" className={'scholarship-filter-field'} key={filter.key}>
						<span className={'filter-label'}>{t(filter.label)}</span>
						<Select
							value={scholarshipUiFilters[filter.key as keyof typeof scholarshipUiFilters]}
							onChange={(event) =>
								scholarshipFilterChangeHandler(
									filter.key as keyof typeof scholarshipUiFilters,
									event.target.value,
								)
							}
							displayEmpty
							IconComponent={ExpandMoreIcon}
							inputProps={{ 'aria-label': t(filter.label) }}
						>
							<MenuItem value={''}>{t(filter.placeholder)}</MenuItem>
							{scholarshipFilterOptions[filter.key as keyof typeof scholarshipFilterOptions].map((option) => (
								<MenuItem value={option} key={option}>
									{t(option)}
								</MenuItem>
							))}
						</Select>
					</Box>
				))}
			</Stack>
			<Button className={'scholarship-search-button'} onClick={pushSearchHandler}>
				<img src={'/img/icons/search.svg'} alt={''} />
				<span>{t('Search')}</span>
			</Button>
		</Stack>
	);

	return scholarshipSearchBox;
};

HeaderFilter.defaultProps = {
	initialInput: {
		page: 1,
		limit: 9,
		search: {},
	},
};

export default HeaderFilter;
