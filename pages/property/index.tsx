import React, { ChangeEvent, MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { NextPage } from 'next';
import { Button, Menu, MenuItem, Pagination } from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowLeftRoundedIcon from '@mui/icons-material/KeyboardArrowLeftRounded';
import KeyboardArrowRightRoundedIcon from '@mui/icons-material/KeyboardArrowRightRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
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

export const getStaticProps = async ({ locale }: any) => ({ props: { ...(await serverSideTranslations(locale, ['common'])) } });

const destinations: ScholarshipDestination[] = [
	{ country: 'Australia', code: 'AU', image: '/img/location/australia.jpg', imagePosition: 'center 58%' },
	{ country: 'China', code: 'CN', image: '/img/location/china.jpg', imagePosition: 'center 50%' },
	{ country: 'Egypt', code: 'EG', image: '/img/location/egypt.jpg', imagePosition: 'center 54%' },
	{ country: 'United Kingdom', code: 'GB', image: '/img/location/england.jpg', imagePosition: 'center 46%' },
	{ country: 'France', code: 'FR', image: '/img/location/france.jpg', imagePosition: 'center 52%' },
	{ country: 'Germany', code: 'DE', image: '/img/location/germany.jpg', imagePosition: 'center 50%' },
	{ country: 'India', code: 'IN', image: '/img/location/india.jpg', imagePosition: 'center 50%' },
	{ country: 'Japan', code: 'JP', image: '/img/location/japan.jpg', imagePosition: 'center 55%' },
	{ country: 'Spain', code: 'ES', image: '/img/location/spain.jpg', imagePosition: 'center 50%' },
	{ country: 'Türkiye', code: 'TR', image: '/img/location/turkey.jpg', imagePosition: 'center 54%' },
	{ country: 'United States', code: 'US', image: '/img/location/usa.png', imagePosition: 'center 48%' },
	{ country: 'Uzbekistan', code: 'UZ', image: '/img/location/uzbekistan.jpg', imagePosition: 'center 52%' },
];
const universities = [
	{ file: 'bristol.jpg', name: 'University of Bristol' }, { file: 'cambridge.jpg', name: 'University of Cambridge' },
	{ file: 'columbia.jpg', name: 'Columbia University' }, { file: 'harvard.jpg', name: 'Harvard University' },
	{ file: 'howard.jpg', name: 'Howard University' }, { file: 'korea.jpg', name: 'Korea University' },
	{ file: 'queensland.jpg', name: 'University of Queensland' }, { file: 'sejong.jpg', name: 'Sejong University' },
	{ file: 'seoul.jpg', name: 'Seoul National University' }, { file: 'stanford.jpg', name: 'Stanford University' },
	{ file: 'toronto.jpg', name: 'University of Toronto' }, { file: 'washburn.jpg', name: 'Washburn University' },
	{ file: 'yale.jpg', name: 'Yale University' }, { file: 'yonsei.jpg', name: 'Yonsei University' },
];
const parseFilterInput = (input: string | string[] | undefined, fallback: PropertiesInquiry): PropertiesInquiry => {
	if (typeof input !== 'string') return fallback;
	try { return JSON.parse(input) as PropertiesInquiry; } catch { return fallback; }
};

const PropertyList: NextPage = ({ initialInput }: any) => {
	const router = useRouter();
	const [searchFilter, setSearchFilter] = useState<PropertiesInquiry>(() => parseFilterInput(router.query.input, initialInput));
	const [properties, setProperties] = useState<Property[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [sortingOpen, setSortingOpen] = useState(false);
	const [filterSortName, setFilterSortName] = useState('Newest');
	const [canScrollDestinationsLeft, setCanScrollDestinationsLeft] = useState(false);
	const [canScrollDestinationsRight, setCanScrollDestinationsRight] = useState(true);
	const [canScrollUniversitiesLeft, setCanScrollUniversitiesLeft] = useState(false);
	const [canScrollUniversitiesRight, setCanScrollUniversitiesRight] = useState(true);
	const destinationRowRef = useRef<HTMLDivElement | null>(null);
	const universityRowRef = useRef<HTMLDivElement | null>(null);
	const universityAutoResumeAtRef = useRef(0);
	const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);
	const { loading, error, refetch } = useQuery(GET_PROPERTIES, {
		fetchPolicy: 'network-only', variables: { input: searchFilter }, notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => { setProperties(data?.getProperties?.list || []); setTotal(data?.getProperties?.metaCounter[0]?.total || 0); },
	});
	const scholarshipCards = useMemo(() => properties.map(toScholarshipCardViewModel), [properties]);

	useEffect(() => {
		if (!router.isReady) return;
		const next = parseFilterInput(router.query.input, initialInput);
		setSearchFilter(next); setCurrentPage(next.page || 1); setFilterSortName(next.direction === Direction.ASC ? 'Oldest' : 'Newest');
	}, [initialInput, router.isReady, router.query.input]);
	useEffect(() => {
		const row = destinationRowRef.current;
		if (!row) return;
		row.scrollTo({ left: 0, behavior: 'auto' });
		const syncNavigation = () => {
			setCanScrollDestinationsLeft(row.scrollLeft > 2);
			setCanScrollDestinationsRight(row.scrollLeft < row.scrollWidth - row.clientWidth - 2);
		};
		syncNavigation();
		row.addEventListener('scroll', syncNavigation, { passive: true });
		window.addEventListener('resize', syncNavigation);
		return () => { row.removeEventListener('scroll', syncNavigation); window.removeEventListener('resize', syncNavigation); };
	}, []);
	useEffect(() => {
		const row = universityRowRef.current;
		if (!row) return;
		const syncNavigation = () => {
			setCanScrollUniversitiesLeft(row.scrollLeft > 2);
			setCanScrollUniversitiesRight(row.scrollLeft < row.scrollWidth - row.clientWidth - 2);
		};
		syncNavigation();
		row.addEventListener('scroll', syncNavigation, { passive: true });
		window.addEventListener('resize', syncNavigation);
		return () => { row.removeEventListener('scroll', syncNavigation); window.removeEventListener('resize', syncNavigation); };
	}, []);
	useEffect(() => {
		const row = universityRowRef.current;
		const sequence = row?.querySelector<HTMLElement>('.partner-sequence');
		if (!row || !sequence) return;
		const duplicate = sequence.cloneNode(true) as HTMLElement;
		duplicate.setAttribute('aria-hidden', 'true');
		duplicate.querySelectorAll('img').forEach((image) => image.setAttribute('alt', ''));
		sequence.parentElement?.appendChild(duplicate);
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
		let frame = 0;
		let previousTime = 0;
		let paused = false;
		const pause = () => { paused = true; };
		const resume = () => { paused = false; previousTime = 0; };
		const pauseBriefly = () => { universityAutoResumeAtRef.current = performance.now() + 1800; previousTime = 0; };
		const tick = (time: number) => {
			const cycleWidth = sequence.offsetWidth;
			if (!reducedMotion.matches && !paused && time >= universityAutoResumeAtRef.current && cycleWidth) {
				if (previousTime) row.scrollLeft += (cycleWidth / 40000) * (time - previousTime);
				if (row.scrollLeft >= cycleWidth) row.scrollLeft -= cycleWidth;
			}
			previousTime = time;
			frame = requestAnimationFrame(tick);
		};
		row.addEventListener('mouseenter', pause);
		row.addEventListener('mouseleave', resume);
		row.addEventListener('focusin', pause);
		row.addEventListener('focusout', resume);
		row.addEventListener('pointerdown', pauseBriefly);
		row.addEventListener('wheel', pauseBriefly, { passive: true });
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			duplicate.remove();
			row.removeEventListener('mouseenter', pause);
			row.removeEventListener('mouseleave', resume);
			row.removeEventListener('focusin', pause);
			row.removeEventListener('focusout', resume);
			row.removeEventListener('pointerdown', pauseBriefly);
			row.removeEventListener('wheel', pauseBriefly);
		};
	}, []);

	const pushFilter = async (next: PropertiesInquiry) => {
		setSearchFilter(next); setCurrentPage(next.page || 1); setFilterSortName(next.direction === Direction.ASC ? 'Oldest' : 'Newest');
		await router.push({ pathname: '/property', query: { input: JSON.stringify(next) } }, undefined, { scroll: false });
	};
	const likePropertyHandler = async (user: T, id: string) => {
		try {
			if (!id) return; if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProperty({ variables: { input: id } }); await refetch({ input: searchFilter }); await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) { sweetMixinErrorAlert(err.message).then(); }
	};
	const sortingHandler = async (event: React.MouseEvent<HTMLLIElement>) => {
		const oldest = event.currentTarget.id === 'oldest'; setSortingOpen(false); setAnchorEl(null);
		await pushFilter({ ...searchFilter, page: 1, sort: 'createdAt', direction: oldest ? Direction.ASC : Direction.DESC });
	};
	const handleExploreCountry = async (code: string) => {
		const active = searchFilter.search.hostCountries?.[0] === code;
		const search = { ...searchFilter.search };
		if (active) delete search.hostCountries; else search.hostCountries = [code];
		await pushFilter({ ...searchFilter, page: 1, search });
	};
	const scrollDestinationRail = (direction: -1 | 1) => {
		const row = destinationRowRef.current;
		if (!row) return;
		const card = row.querySelector<HTMLElement>('.destination-card');
		const styles = window.getComputedStyle(row);
		const gap = Number.parseFloat(styles.columnGap || styles.gap) || 0;
		const cardStep = (card?.getBoundingClientRect().width || row.clientWidth) + gap;
		const cardsPerStep = window.matchMedia('(max-width: 600px)').matches ? 1 : window.matchMedia('(max-width: 1024px)').matches ? 1.5 : 2;
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		row.scrollBy({ left: direction * cardStep * cardsPerStep, behavior: reducedMotion ? 'auto' : 'smooth' });
	};
	const scrollUniversityRail = (direction: -1 | 1) => {
		const row = universityRowRef.current;
		if (!row) return;
		universityAutoResumeAtRef.current = performance.now() + 1800;
		row.scrollBy({ left: direction * Math.max(380, row.clientWidth * 0.72), behavior: 'smooth' });
	};

	return <main id="property-list-page">
		<section className="scholarship-hero" aria-labelledby="scholarship-page-title">
			<img className="hero-background" src="/img/hero/scholarship.jpg" alt="" />
			<div className="hero-content"><div className="hero-copy"><span className="hero-eyebrow">Scholarships</span><h1 id="scholarship-page-title">Find scholarships<br /><span>that shape your future.</span></h1><p>Discover funding from universities and institutions around the world, built around your ambitions.</p><a className="hero-cta" href="#scholarship-discovery">Explore scholarships <ArrowForwardRoundedIcon /></a></div></div>
		</section>
		<section className="scholarship-page-shell" id="scholarship-discovery">
			<section className="top-destinations" aria-labelledby="top-destinations-title">
				<div className="section-heading"><div><span>Global opportunities</span><h2 id="top-destinations-title">Explore opportunities by country</h2><p>Discover scholarships by destination.</p></div><button type="button" onClick={() => scrollDestinationRail(1)}>View all countries <ArrowForwardRoundedIcon /></button></div>
				<div className={`destination-row-wrap ${canScrollDestinationsLeft ? 'has-left-overflow' : ''} ${canScrollDestinationsRight ? 'has-right-overflow' : ''}`}><button className="destination-row-nav destination-row-prev" type="button" aria-label="Previous countries" disabled={!canScrollDestinationsLeft} onClick={() => scrollDestinationRail(-1)}><KeyboardArrowLeftRoundedIcon /></button><div className="destination-row" ref={destinationRowRef}>{destinations.map((item) => <button type="button" className={`destination-card ${searchFilter.search.hostCountries?.[0] === item.code ? 'is-selected' : ''}`} key={item.code} onClick={() => handleExploreCountry(item.code)} aria-pressed={searchFilter.search.hostCountries?.[0] === item.code}><img src={item.image} alt="" loading="lazy" style={{ '--destination-image-position': item.imagePosition } as React.CSSProperties} /><span className="destination-overlay"><span className="country-flag-badge" aria-hidden="true"><i className={`fi fi-${item.code.toLowerCase()}`} /></span><span className="destination-card-copy"><strong>{item.country}</strong><small>Explore opportunities <span aria-hidden="true">&rarr;</span></small></span></span></button>)}</div><button className="destination-row-nav destination-row-next" type="button" aria-label="Next countries" disabled={!canScrollDestinationsRight} onClick={() => scrollDestinationRail(1)}><KeyboardArrowRightRoundedIcon /></button></div>
			</section>
			<ScholarshipFilter currentInput={searchFilter} onFilterChange={pushFilter} destinations={destinations} />
			<section className="featured-results" aria-labelledby="scholarship-results-title">
				<div className="results-toolbar"><div><span>Curated opportunities</span><h2 id="scholarship-results-title">Featured Scholarships</h2><p>{loading ? 'Refreshing opportunities…' : `${total} opportunities available`}</p></div><div className="sort-control"><span>Sort by</span><Button onClick={(event: MouseEvent<HTMLElement>) => { setAnchorEl(event.currentTarget); setSortingOpen(true); }} endIcon={<KeyboardArrowDownRoundedIcon />}>{filterSortName}</Button><Menu anchorEl={anchorEl} open={sortingOpen} onClose={() => { setSortingOpen(false); setAnchorEl(null); }}><MenuItem onClick={sortingHandler} id="newest">Newest</MenuItem><MenuItem onClick={sortingHandler} id="oldest">Oldest</MenuItem></Menu></div></div>
				{loading && !properties.length ? <div className="scholarship-grid">{Array.from({ length: 6 }).map((_, i) => <div className="scholarship-skeleton" key={i}><div /><span /><span /><span /></div>)}</div> : error ? <div className="results-state" role="alert"><ErrorOutlineRoundedIcon /><h3>We couldn’t load scholarships</h3><p>Please check your connection and try again.</p><button type="button" onClick={() => refetch({ input: searchFilter })}>Try again</button></div> : !properties.length ? <div className="results-state"><SearchRoundedIcon /><h3>No scholarships found</h3><p>Try another search or reset your filters.</p></div> : <div className="scholarship-grid" aria-busy={loading}>{scholarshipCards.map((item) => <ScholarshipCard scholarship={item} likePropertyHandler={likePropertyHandler} key={item.id} />)}</div>}
				{!!properties.length && <div className="scholarship-pagination"><Pagination page={currentPage} count={Math.ceil(total / searchFilter.limit)} onChange={(_event: ChangeEvent<unknown>, page) => pushFilter({ ...searchFilter, page })} shape="rounded" color="primary" /><span>Page {currentPage} of {Math.max(1, Math.ceil(total / searchFilter.limit))}</span></div>}
			</section>
			<section className="university-partners" aria-labelledby="institutions-title"><div className="partner-heading"><h2 id="institutions-title">Universities &amp; Institutions</h2><p>Explore universities represented across scholarship opportunities.</p></div><div className="partner-rail-wrap"><button className="partner-rail-nav partner-rail-prev" type="button" aria-label="Previous universities" disabled={!canScrollUniversitiesLeft} onClick={() => scrollUniversityRail(-1)}><KeyboardArrowLeftRoundedIcon /></button><div className="partner-marquee" role="region" aria-label="Universities and institutions" tabIndex={0} ref={universityRowRef}><div className="partner-track"><div className="partner-sequence">{universities.map((university) => <div className="partner-logo" key={university.file}><img src={`/img/univers/${university.file}`} alt={university.name} loading="lazy" /><span>{university.name}</span></div>)}</div></div></div><button className="partner-rail-nav partner-rail-next" type="button" aria-label="Next universities" disabled={!canScrollUniversitiesRight} onClick={() => scrollUniversityRail(1)}><KeyboardArrowRightRoundedIcon /></button></div></section>
		</section>
	</main>;
};
PropertyList.defaultProps = { initialInput: { page: 1, limit: 9, sort: 'createdAt', direction: 'DESC', search: {} } };
export default withLayoutBasic(PropertyList);
