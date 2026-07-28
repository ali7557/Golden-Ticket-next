import React, { ChangeEvent, FormEvent, MouseEvent, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { Alert, Button, Menu, MenuItem, Pagination, Snackbar, useMediaQuery } from '@mui/material';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import StarBorderRoundedIcon from '@mui/icons-material/StarBorderRounded';
import PublicRoundedIcon from '@mui/icons-material/PublicRounded';
import AccountBalanceOutlinedIcon from '@mui/icons-material/AccountBalanceOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useMutation, useQuery } from '@apollo/client';
import ScholarshipCard, {
	toScholarshipCardViewModel,
} from '../../libs/components/property/ScholarshipCard';
import ScholarshipFilter from '../../libs/components/property/ScholarshipFilter';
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

const quickSuggestions = ['Fully Funded', 'Bachelor', 'Master', 'PhD', 'No IELTS', 'More Filters'];

const marketingStats = [
	{ value: '15,000+', label: 'Scholarships', icon: StarBorderRoundedIcon },
	{ value: '120+', label: 'Countries', icon: PublicRoundedIcon },
	{ value: '2,500+', label: 'Universities', icon: AccountBalanceOutlinedIcon },
	{ value: '50K+', label: 'Students Helped', icon: GroupsOutlinedIcon },
];

const destinations = [
	{ country: 'United States', image: '/img/countries/usa.jpg', flag: 'us' },
	{ country: 'Canada', image: '/img/countries/canada.jpg', flag: 'ca' },
	{ country: 'United Kingdom', image: '/img/countries/uk.jpg', flag: 'gb' },
	{ country: 'Australia', image: '/img/countries/australia.jpg', flag: 'au' },
	{ country: 'Germany', image: '/img/countries/germany.jpg', flag: 'de' },
];

const supportingStories = [
	{
		title: 'Student Stories',
		copy: 'Read inspiring stories from scholarship recipients around the world.',
		image: '/img/schoolarship/rasm3.avif',
		href: '/community?articleCategory=FREE',
		linkLabel: 'Explore stories',
	},
	{
		title: 'Mentors',
		copy: 'Connect with mentors who can guide you on your scholarship journey.',
		image: '/img/schoolarship/rasm6.jpg',
		href: '/agent',
		linkLabel: 'Find a mentor',
	},
	{
		title: 'Resources',
		copy: 'Guides, tips and tools to help you find and win scholarships.',
		image: '/img/schoolarship/rasm4.webp',
		href: '/cs',
		linkLabel: 'Browse resources',
	},
	{
		title: 'About Us',
		copy: 'Empowering students to access the best education opportunities worldwide.',
		image: '/img/schoolarship/rasm8.jpg',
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
		await router.push(
			{ pathname: '/property', query: { input: JSON.stringify(nextFilter) } },
			undefined,
			{ scroll: false },
		);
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

	return (
		<main id="property-list-page">
			<section className="scholarship-hero" aria-labelledby="scholarship-page-title">
				<div className="scholarship-shell hero-content">
					<div className="hero-copy">
						<span className="hero-eyebrow">Global scholarship opportunities</span>
						<h1 id="scholarship-page-title">
							Find Scholarships
							<br />
							That <span>Shape Your Future</span>
						</h1>
						<p>Discover and apply for scholarships from leading universities and institutions around the world.</p>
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
							{quickSuggestions.map((suggestion, index) => (
								<span className="suggestion-pill" key={suggestion}>
									{index === quickSuggestions.length - 1 && <TuneRoundedIcon aria-hidden="true" />}
									{suggestion}
								</span>
							))}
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
				</div>
			</section>

			<section className="scholarship-results-section" aria-label="Scholarship discovery">
				<div className="scholarship-shell results-layout">
					<details
						className="filter-disclosure"
						open={!compactFilters || mobileFiltersOpen}
						onToggle={(event) => compactFilters && setMobileFiltersOpen(event.currentTarget.open)}
					>
						<summary>
							<TuneRoundedIcon aria-hidden="true" />
							Filter Scholarships
							<KeyboardArrowDownRoundedIcon aria-hidden="true" />
						</summary>
						<ScholarshipFilter
							searchFilter={searchFilter}
							initialInput={initialInput}
							onFilterChange={pushFilter}
						/>
					</details>

					<div className="results-content">
						<section className="top-destinations" aria-labelledby="top-destinations-title">
							<div className="compact-section-heading">
								<h2 id="top-destinations-title">Top Study Destinations</h2>
								<span>View all <ArrowForwardRoundedIcon aria-hidden="true" /></span>
							</div>
							<div className="destination-grid">
								{destinations.map((destination) => (
									<button
										type="button"
										className="destination-card"
										key={destination.country}
										onClick={() => setDestinationNoticeOpen(true)}
										aria-label={`Learn about upcoming scholarships for ${destination.country}`}
									>
										<img src={destination.image} alt="" loading="lazy" />
										<span className="coming-soon-badge">Coming Soon</span>
										<span className="destination-overlay">
											<span className={`fi fi-${destination.flag}`} aria-hidden="true" />
											<strong>{destination.country}</strong>
											<span className="destination-action" aria-hidden="true">
												<ArrowForwardRoundedIcon />
											</span>
										</span>
									</button>
								))}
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
										<MenuItem onClick={sortingHandler} id="newest">Newest</MenuItem>
										<MenuItem onClick={sortingHandler} id="oldest">Oldest</MenuItem>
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
									<button type="button" onClick={() => getPropertiesRefetch({ input: searchFilter })}>Try again</button>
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
									<span>Page {currentPage} of {Math.max(1, Math.ceil(total / searchFilter.limit))}</span>
								</div>
							)}
						</section>

						<section className="supporting-grid" aria-label="Scholarship guidance">
							{supportingStories.map((story) => (
								<article className="supporting-card" key={story.title}>
									<img src={story.image} alt="" loading="lazy" />
									<div>
										<h2>{story.title}</h2>
										<p>{story.copy}</p>
										<Link href={story.href}>{story.linkLabel} <ArrowForwardRoundedIcon aria-hidden="true" /></Link>
									</div>
								</article>
							))}
						</section>
					</div>
				</div>

				<section className="scholarship-shell university-partners" aria-labelledby="partner-title">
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
											<img
												src={`/img/univers/${partner.file}`}
												alt={duplicate ? '' : partner.name}
												loading="lazy"
											/>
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
					Scholarships for this destination will become available after the international scholarship database is released.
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
