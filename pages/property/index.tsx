import React, { ChangeEvent, FormEvent, MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { NextPage } from 'next';
import { Alert, AlertTitle, Button, Menu, MenuItem, Pagination, Snackbar, Tooltip, useMediaQuery } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowRightRoundedIcon from '@mui/icons-material/KeyboardArrowRightRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import RecordVoiceOverOutlinedIcon from '@mui/icons-material/RecordVoiceOverOutlined';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useMutation, useQuery } from '@apollo/client';
import ScholarshipCard, { toScholarshipCardViewModel } from '../../libs/components/property/ScholarshipCard';
import ScholarshipFilter, { ScholarshipDestination } from '../../libs/components/property/ScholarshipFilter';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { PropertiesInquiry } from '../../libs/types/property/property.input';
import { Property } from '../../libs/types/property/property';
import { Direction, Message } from '../../libs/enums/common.enum';
import { GET_PROPERTIES } from '../../apollo/user/query';
import { LIKE_TARGET_PROPERTY } from '../../apollo/user/mutation';
import { T } from '../../libs/types/common';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const quickSuggestions = ['Fully Funded', 'Bachelor', 'Master', 'PhD', 'No IELTS'];
const unavailableMetadataMessage = 'This filter will be available after scholarship metadata is added.';
const countryFilterMessage =
	'Scholarship data for this destination will be available soon. You can continue browsing scholarships using search.';

const marketingStats = [
	{ value: '15,000+', label: 'Scholarships', icon: StarBorderRoundedIcon },
	{ value: '120+', label: 'Countries', icon: PublicRoundedIcon },
	{ value: '2,500+', label: 'Universities', icon: AccountBalanceOutlinedIcon },
	{ value: '50K+', label: 'Students Helped', icon: GroupsOutlinedIcon },
];

const destinations: ScholarshipDestination[] = [
	{
		country: 'Australia',
		image: '/img/location/australia.jpg',
		imagePosition: 'center 58%',
		flagImage: '/img/countries/australia.jpg',
	},
	{
		country: 'China',
		image: '/img/location/china.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/chine.jpg',
	},
	{
		country: 'Egypt',
		image: '/img/location/egypt.jpg',
		imagePosition: 'center 54%',
		flagImage: '/img/countries/egypt.jpg',
	},
	{
		country: 'United Kingdom',
		image: '/img/location/england.jpg',
		imagePosition: 'center 46%',
		flagImage: '/img/countries/uk.jpg',
	},
	{
		country: 'France',
		image: '/img/location/france.jpg',
		imagePosition: 'center 52%',
		flagImage: '/img/countries/france.jpg',
	},
	{
		country: 'India',
		image: '/img/location/india.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/india.jpg',
	},
	{
		country: 'Japan',
		image: '/img/location/japan.jpg',
		imagePosition: 'center 55%',
		flagImage: '/img/countries/japan.jpg',
	},
	{
		country: 'Türkiye',
		image: '/img/location/turkey.jpg',
		imagePosition: 'center 54%',
		flagImage: '/img/countries/turkey.jpg',
	},
	{
		country: 'United States',
		image: '/img/location/usa.png',
		imagePosition: 'center 48%',
		flagImage: '/img/countries/usa.jpg',
	},
	{
		country: 'Uzbekistan',
		image: '/img/location/uzbekistan.jpg',
		imagePosition: 'center 52%',
		flagImage: '/img/countries/uzbek.jpg',
	},
	{
		country: 'Seoul',
		image: '/img/location/seoul.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/korea.jpg',
	},
	{
		country: 'Al Aqsa',
		image: '/img/location/al aqsa.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/palastine.jpg',
	},
	{
		country: 'Moscow',
		image: '/img/location/moscov.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/russia.jpg',
	},
	{
		country: 'Germany',
		image: '/img/location/germany.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/germany.jpg',
	},
	{
		country: 'Spain',
		image: '/img/location/spain.jpg',
		imagePosition: 'center 50%',
		flagImage: '/img/countries/spain.jpg',
	},
];

const supportingStories = [
	{
		title: 'Student Stories',
		copy: 'Read inspiring stories from scholarship recipients around the world.',
		icon: GroupsOutlinedIcon,
		href: '/community?articleCategory=FREE',
		linkLabel: 'Explore stories',
	},
	{
		title: 'Guides',
		copy: 'Practical steps for finding and winning the right scholarship.',
		icon: AutoStoriesOutlinedIcon,
		href: '/cs',
		linkLabel: 'Read guides',
	},
	{
		title: 'Interviews',
		copy: 'Advice and insights from students, mentors, and educators.',
		icon: RecordVoiceOverOutlinedIcon,
		href: '/community?articleCategory=FREE',
		linkLabel: 'View interviews',
	},
	{
		title: 'About Us',
		copy: 'Empowering students to access the best education opportunities worldwide.',
		icon: InfoOutlinedIcon,
		href: '/about',
		linkLabel: 'Learn more',
	},
];

const universityPartners = [
	{ file: 'bristol.jpg', name: 'University of Bristol' },
	{ file: 'cambridge.jpg', name: 'University of Cambridge' },
	{ file: 'columbia.jpg', name: 'Columbia University' },
	{ file: 'harvard.jpg', name: 'Harvard University' },
	{ file: 'howard.jpg', name: 'Howard University' },
	{ file: 'korea.jpg', name: 'Korea University' },
	{ file: 'queensland.jpg', name: 'University of Queensland' },
	{ file: 'sejong.jpg', name: 'Sejong University' },
	{ file: 'seoul.jpg', name: 'Seoul National University' },
	{ file: 'stanford.jpg', name: 'Stanford University' },
	{ file: 'toronto.jpg', name: 'University of Toronto' },
	{ file: 'washburn.jpg', name: 'Washburn University' },
	{ file: 'yale.jpg', name: 'Yale University' },
	{ file: 'yonsei.jpg', name: 'Yonsei University' },
];

const parseFilterInput = (input: string | string[] | undefined, fallback: PropertiesInquiry): PropertiesInquiry => {
	if (typeof input !== 'string') return fallback;

	try {
		return JSON.parse(input) as PropertiesInquiry;
	} catch {
		return fallback;
	}
};

const PropertyList: NextPage = ({ initialInput }: any) => {
	const router = useRouter();
	const compactFilters = useMediaQuery('(max-width:900px)', { noSsr: true });
	const [searchFilter, setSearchFilter] = useState<PropertiesInquiry>(() =>
		parseFilterInput(router.query.input, initialInput),
	);
	const [properties, setProperties] = useState<Property[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [sortingOpen, setSortingOpen] = useState(false);
	const [filterSortName, setFilterSortName] = useState('Newest');
	const [heroSearch, setHeroSearch] = useState(searchFilter.search?.text || '');
	const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
	const [destinationNoticeOpen, setDestinationNoticeOpen] = useState(false);
	const destinationRowRef = useRef<HTMLDivElement | null>(null);
	const filterDisclosureRef = useRef<HTMLDetailsElement | null>(null);

	/** APOLLO REQUESTS **/
	const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);

	const {
		loading: getPropertiesLoading,
		error: getPropertiesError,
		refetch: getPropertiesRefetch,
	} = useQuery(GET_PROPERTIES, {
		fetchPolicy: 'network-only',
		variables: { input: searchFilter },
		notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => {
			setProperties(data?.getProperties?.list || []);
			setTotal(data?.getProperties?.metaCounter[0]?.total || 0);
		},
	});

	const scholarshipCards = useMemo(() => properties.map(toScholarshipCardViewModel), [properties]);

	useEffect(() => {
		if (!router.isReady) return;

		const nextFilter = parseFilterInput(router.query.input, initialInput);
		setSearchFilter(nextFilter);
		setHeroSearch(nextFilter.search?.text || '');
		setCurrentPage(nextFilter.page || 1);
		setFilterSortName(nextFilter.direction === Direction.ASC ? 'Oldest' : 'Newest');
	}, [initialInput, router.isReady, router.query.input]);

	const pushFilter = async (nextFilter: PropertiesInquiry) => {
		setSearchFilter(nextFilter);
		setCurrentPage(nextFilter.page || 1);
		setFilterSortName(nextFilter.direction === Direction.ASC ? 'Oldest' : 'Newest');
		await router.push({ pathname: '/property', query: { input: JSON.stringify(nextFilter) } }, undefined, {
			scroll: false,
		});
	};

	const handleHeroSearch = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const nextSearch = { ...searchFilter.search };
		const trimmedSearch = heroSearch.trim();
		if (trimmedSearch) nextSearch.text = trimmedSearch;
		else delete nextSearch.text;
		await pushFilter({ ...searchFilter, page: 1, search: nextSearch });
	};

	const handlePaginationChange = async (_event: ChangeEvent<unknown>, value: number) => {
		await pushFilter({ ...searchFilter, page: value });
	};

	const likePropertyHandler = async (user: T, id: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProperty({ variables: { input: id } });
			await getPropertiesRefetch({ input: searchFilter });
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			console.log('Error: likePropertyHandler', err.message);
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const sortingClickHandler = (event: MouseEvent<HTMLElement>) => {
		setAnchorEl(event.currentTarget);
		setSortingOpen(true);
	};

	const sortingCloseHandler = () => {
		setSortingOpen(false);
		setAnchorEl(null);
	};

	const sortingHandler = async (event: React.MouseEvent<HTMLLIElement>) => {
		const isOldest = event.currentTarget.id === 'oldest';
		setFilterSortName(isOldest ? 'Oldest' : 'Newest');
		setSortingOpen(false);
		setAnchorEl(null);
		await pushFilter({
			...searchFilter,
			page: 1,
			sort: 'createdAt',
			direction: isOldest ? Direction.ASC : Direction.DESC,
		});
	};

	const showMoreDestinations = () => {
		destinationRowRef.current?.scrollBy({ left: 398, behavior: 'smooth' });
	};

	const handleExploreCountry = (_country: string) => {
		setDestinationNoticeOpen(true);
	};

	const showMoreFilters = () => {
		if (compactFilters) {
			setMobileFiltersOpen(true);
			if (filterDisclosureRef.current) filterDisclosureRef.current.open = true;
		}

		window.requestAnimationFrame(() => {
			document.getElementById('scholarship-filter-panel')?.focus();
			filterDisclosureRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		});
	};

	return (
		<main id="property-list-page">
			<section className="scholarship-page-shell" aria-label="Scholarship discovery">
				<div className="scholarship-content-grid">
					<details
						className="filter-disclosure"
						ref={filterDisclosureRef}
						open={!compactFilters || mobileFiltersOpen}
						onToggle={(event) => compactFilters && setMobileFiltersOpen(event.currentTarget.open)}
					>
						<summary>
							<TuneRoundedIcon aria-hidden="true" />
							Filter Scholarships
							<KeyboardArrowDownRoundedIcon aria-hidden="true" />
						</summary>
						<ScholarshipFilter
							initialInput={initialInput}
							onFilterChange={pushFilter}
							destinations={destinations}
							onExploreCountry={handleExploreCountry}
						/>
					</details>

					<div className="scholarship-main-column">
						<section className="scholarship-hero" aria-labelledby="scholarship-page-title">
							<img className="hero-background" src="/img/hero/scholarship.jpg" alt="" />
							<div className="hero-content">
								<div className="hero-copy">
									<h1 id="scholarship-page-title">
										Find Scholarships
										<br />
										That <span>Shape Your Future</span>
									</h1>
									<p>
										Discover and apply for scholarships from leading universities and institutions around the world.
									</p>
									<form className="hero-search" onSubmit={handleHeroSearch}>
										<SearchRoundedIcon aria-hidden="true" />
										<label className="sr-only" htmlFor="hero-scholarship-search">
											Search scholarships
										</label>
										<input
											id="hero-scholarship-search"
											value={heroSearch}
											onChange={(event) => setHeroSearch(event.target.value)}
											placeholder="Search scholarships, universities, countries..."
										/>
										<button type="submit">Search</button>
									</form>
									<div className="quick-suggestions" aria-label="Popular scholarship topics">
										{quickSuggestions.map((suggestion) => (
											<Tooltip title={unavailableMetadataMessage} arrow key={suggestion}>
												<span className="suggestion-tooltip" tabIndex={0}>
													<button className="suggestion-pill is-unavailable" type="button" disabled>
														{suggestion}
													</button>
												</span>
											</Tooltip>
										))}
										<button className="suggestion-pill more-filters-pill" type="button" onClick={showMoreFilters}>
											<TuneRoundedIcon aria-hidden="true" />
											More Filters
										</button>
									</div>
								</div>
								<div className="marketing-stats" aria-label="Golden Ticket marketing overview">
									{marketingStats.map(({ value, label, icon: Icon }) => (
										<div className="marketing-stat" key={label}>
											<Icon aria-hidden="true" />
											<span>
												<strong>{value}</strong>
												<small>{label}</small>
											</span>
										</div>
									))}
								</div>
							</div>
						</section>

						<section className="top-destinations" aria-labelledby="top-destinations-title">
							<div className="section-heading">
								<h2 id="top-destinations-title">Top Study Destinations</h2>
								<span>
									View all <ArrowForwardRoundedIcon aria-hidden="true" />
								</span>
							</div>
							<div className="destination-row-wrap">
								<div className="destination-row" ref={destinationRowRef}>
									{destinations.map((destination) => (
										<button
											type="button"
											className="destination-card"
											key={destination.country}
											onClick={() => handleExploreCountry(destination.country)}
											aria-label={`Explore ${destination.country}`}
										>
											<img
												src={destination.image}
												alt=""
												loading="lazy"
												style={
													{
														'--destination-image-position': destination.imagePosition,
													} as React.CSSProperties
												}
											/>
											<span className="destination-overlay">
												<span className="country-flag-badge" aria-hidden="true">
													<img src={destination.flagImage} alt="" />
												</span>
												<strong>{destination.country}</strong>
											</span>
											<span className="coming-soon-badge">Explore</span>
										</button>
									))}
								</div>
								<button
									className="destination-row-next"
									type="button"
									aria-label="More destinations"
									onClick={showMoreDestinations}
								>
									<KeyboardArrowRightRoundedIcon aria-hidden="true" />
								</button>
							</div>
						</section>

						<section className="featured-results" aria-labelledby="scholarship-results-title">
							<div className="results-toolbar">
								<div>
									<h2 id="scholarship-results-title">Featured Scholarships</h2>
									<p>{getPropertiesLoading ? 'Refreshing opportunities…' : `${total} opportunities available`}</p>
								</div>
								<div className="sort-control">
									<span>Sort by</span>
									<Button
										onClick={sortingClickHandler}
										endIcon={<KeyboardArrowDownRoundedIcon />}
										aria-haspopup="menu"
										aria-expanded={sortingOpen}
									>
										{filterSortName}
									</Button>
									<Menu anchorEl={anchorEl} open={sortingOpen} onClose={sortingCloseHandler}>
										<MenuItem onClick={sortingHandler} id="newest">
											Newest
										</MenuItem>
										<MenuItem onClick={sortingHandler} id="oldest">
											Oldest
										</MenuItem>
									</Menu>
								</div>
							</div>

							{getPropertiesLoading && properties.length === 0 ? (
								<div className="scholarship-grid" aria-label="Loading scholarships">
									{Array.from({ length: 8 }).map((_, index) => (
										<div className="scholarship-skeleton" key={index} aria-hidden="true">
											<div />
											<span />
											<span />
											<span />
										</div>
									))}
								</div>
							) : getPropertiesError ? (
								<div className="results-state" role="alert">
									<ErrorOutlineRoundedIcon />
									<h3>We couldn’t load scholarships</h3>
									<p>Please check your connection and try again.</p>
									<button type="button" onClick={() => getPropertiesRefetch({ input: searchFilter })}>
										Try again
									</button>
								</div>
							) : properties.length === 0 ? (
								<div className="results-state">
									<SearchRoundedIcon />
									<h3>No scholarships found</h3>
									<p>Try another search or reset your destination filters.</p>
								</div>
							) : (
								<div className="scholarship-grid" aria-busy={getPropertiesLoading}>
									{scholarshipCards.map((scholarship) => (
										<ScholarshipCard
											scholarship={scholarship}
											likePropertyHandler={likePropertyHandler}
											key={scholarship.id}
										/>
									))}
								</div>
							)}

							{properties.length > 0 && (
								<div className="scholarship-pagination">
									<Pagination
										page={currentPage}
										count={Math.ceil(total / searchFilter.limit)}
										onChange={handlePaginationChange}
										shape="rounded"
										color="primary"
									/>
									<span>
										Page {currentPage} of {Math.max(1, Math.ceil(total / searchFilter.limit))}
									</span>
								</div>
							)}
						</section>

						<section className="guidance-section" aria-labelledby="guidance-title">
							<div className="section-heading">
								<h2 id="guidance-title">Guidance &amp; Resources</h2>
							</div>
							<div className="supporting-grid">
								{supportingStories.map(({ title, copy, icon: Icon, href, linkLabel }, index) => (
									<article className={`supporting-card resource-${index + 1}`} key={title}>
										<span className="resource-icon">
											<Icon aria-hidden="true" />
										</span>
										<div>
											<h3>{title}</h3>
											<p>{copy}</p>
											<Link href={href}>
												{linkLabel} <ArrowForwardRoundedIcon aria-hidden="true" />
											</Link>
										</div>
									</article>
								))}
							</div>
						</section>
					</div>
				</div>

				<section className="university-partners" aria-labelledby="partner-title">
					<div className="partner-heading">
						<h2 id="partner-title">Trusted by Universities, Colleges, and Schools Worldwide</h2>
						<p>Explore opportunities from leading institutions across the globe.</p>
					</div>
					<div className="partner-marquee">
						<div className="partner-track">
							{[false, true].map((duplicate) => (
								<div
									className="partner-sequence"
									aria-hidden={duplicate ? 'true' : undefined}
									key={duplicate ? 'duplicate' : 'primary'}
								>
									{universityPartners.map((partner) => (
										<div className="partner-logo" key={`${duplicate ? 'duplicate-' : ''}${partner.file}`}>
											<img src={`/img/univers/${partner.file}`} alt={duplicate ? '' : partner.name} loading="lazy" />
											<span>{partner.name}</span>
										</div>
									))}
								</div>
							))}
						</div>
					</div>
				</section>
			</section>

			<Snackbar
				open={destinationNoticeOpen}
				autoHideDuration={5000}
				onClose={() => setDestinationNoticeOpen(false)}
				anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
			>
				<Alert severity="info" onClose={() => setDestinationNoticeOpen(false)}>
					<AlertTitle>Explore Destination</AlertTitle>
					{countryFilterMessage}
				</Alert>
			</Snackbar>
		</main>
	);
};

PropertyList.defaultProps = {
	initialInput: {
		page: 1,
		limit: 9,
		sort: 'createdAt',
		direction: 'DESC',
		search: {},
	},
};

export default withLayoutBasic(PropertyList);
