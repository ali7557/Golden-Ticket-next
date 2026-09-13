import React, { ChangeEvent, MouseEvent, useEffect, useMemo, useState } from 'react';
import { NextPage } from 'next';
import { Button, Menu, MenuItem, Pagination } from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowLeftRoundedIcon from '@mui/icons-material/KeyboardArrowLeftRounded';
import KeyboardArrowRightRoundedIcon from '@mui/icons-material/KeyboardArrowRightRounded';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import ErrorOutlineRoundedIcon from '@mui/icons-material/ErrorOutlineRounded';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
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
import { isNoDataFoundError } from '../../libs/utils';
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
const parseFilterInput = (input: string | string[] | undefined, fallback: PropertiesInquiry): PropertiesInquiry => {
	if (typeof input !== 'string') return fallback;
	try { return { ...(JSON.parse(input) as PropertiesInquiry), limit: 9 }; } catch { return fallback; }
};

const PropertyList: NextPage = ({ initialInput }: any) => {
	const router = useRouter();
	const [searchFilter, setSearchFilter] = useState<PropertiesInquiry>(() => parseFilterInput(router.query.input, initialInput));
	const [properties, setProperties] = useState<Property[]>([]);
	const [total, setTotal] = useState(0);
	const [currentPage, setCurrentPage] = useState(1);
	const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
	const [sortingOpen, setSortingOpen] = useState(false);
	const [filterSortName, setFilterSortName] = useState('Recently Added');
	const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);
	const { loading, error, refetch } = useQuery(GET_PROPERTIES, {
		fetchPolicy: 'network-only', variables: { input: searchFilter }, context: { allowNoDataFound: true }, notifyOnNetworkStatusChange: true,
		onCompleted: (data: T) => { setProperties(data?.getProperties?.list || []); setTotal(data?.getProperties?.metaCounter[0]?.total || 0); },
	});
	const queryError = isNoDataFoundError(error) ? undefined : error;
	const scholarshipCards = useMemo(() => properties.map(toScholarshipCardViewModel), [properties]);

	useEffect(() => {
		if (!router.isReady) return;
		const next = parseFilterInput(router.query.input, initialInput);
		setSearchFilter(next); setCurrentPage(next.page || 1); setFilterSortName(next.sort === 'applicationDeadline' && next.direction === Direction.ASC ? 'Closing Soon' : 'Recently Added');
	}, [initialInput, router.isReady, router.query.input]);

	const pushFilter = async (next: PropertiesInquiry) => {
		setSearchFilter(next); setCurrentPage(next.page || 1); setFilterSortName(next.sort === 'applicationDeadline' && next.direction === Direction.ASC ? 'Closing Soon' : 'Recently Added');
		await router.push({ pathname: '/property', query: { input: JSON.stringify(next) } }, undefined, { scroll: false });
	};
	const likePropertyHandler = async (user: T, id: string) => {
		try {
			if (!id) return; if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProperty({ variables: { input: id } }); await refetch({ input: searchFilter }); await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) { sweetMixinErrorAlert(err.message).then(); }
	};
	const sortingHandler = async (event: React.MouseEvent<HTMLLIElement>) => {
		const closingSoon = event.currentTarget.id === 'closing-soon'; setSortingOpen(false); setAnchorEl(null);
		await pushFilter({ ...searchFilter, page: 1, sort: closingSoon ? 'applicationDeadline' : 'createdAt', direction: closingSoon ? Direction.ASC : Direction.DESC });
	};
	return <main id="property-list-page">
		<section className="scholarship-hero" aria-labelledby="scholarship-page-title">
			<div className="scholarship-map-decoration" aria-hidden="true" />
			<div className="hero-content">
				<div className="hero-copy"><span className="hero-eyebrow">Explore global opportunities</span><h1 id="scholarship-page-title"><span className="desktop-hero-copy">Find a Scholarship<br />That Takes You Further</span><span className="mobile-hero-copy">Find Scholarships</span></h1><p><span className="desktop-hero-copy">Discover fully funded and merit-based opportunities from universities around the world.</span><span className="mobile-hero-copy">Funding for your future.</span></p><div className="hero-value-points"><span><CheckCircleRoundedIcon />Fully funded opportunities</span><span><CheckCircleRoundedIcon />Global universities</span><span><CheckCircleRoundedIcon />All degree levels</span></div></div>
			</div>
		</section>
		<ScholarshipFilter currentInput={searchFilter} onFilterChange={pushFilter} destinations={destinations} />
		<div className="scholarship-results-spacer" aria-hidden="true" />
		<section className="scholarship-page-shell" id="scholarship-discovery">
			<section className="featured-results" aria-labelledby="scholarship-results-title">
				<div className="results-toolbar"><div><h2 id="scholarship-results-title">Explore Scholarships</h2><p>{loading ? 'Refreshing opportunities…' : `${total} opportunities available`}</p></div><div className="sort-control"><span>Sort by</span><Button onClick={(event: MouseEvent<HTMLElement>) => { setAnchorEl(event.currentTarget); setSortingOpen(true); }} endIcon={<KeyboardArrowDownRoundedIcon />}>{filterSortName}</Button><Menu className="scholarship-sort-menu" anchorEl={anchorEl} open={sortingOpen} onClose={() => { setSortingOpen(false); setAnchorEl(null); }}><MenuItem onClick={sortingHandler} id="closing-soon">Closing Soon</MenuItem><MenuItem onClick={sortingHandler} id="recently-added">Recently Added</MenuItem></Menu></div></div>
				{loading && !properties.length ? <div className="scholarship-grid">{Array.from({ length: 6 }).map((_, i) => <div className="scholarship-skeleton" key={i}><div /><span /><span /><span /></div>)}</div> : queryError ? <div className="results-state" role="alert"><ErrorOutlineRoundedIcon /><h3>We couldn’t load scholarships</h3><p>Please check your connection and try again.</p><button type="button" onClick={() => refetch({ input: searchFilter })}>Try again</button></div> : !properties.length ? <div className="results-state"><SearchRoundedIcon /><h3>No scholarships found</h3><p>Try another search or reset your filters.</p></div> : <div className="scholarship-grid" aria-busy={loading}>{scholarshipCards.map((item) => <ScholarshipCard scholarship={item} likePropertyHandler={likePropertyHandler} key={item.id} />)}</div>}
				{!!properties.length && <div className="scholarship-pagination"><Pagination page={currentPage} count={Math.ceil(total / searchFilter.limit)} onChange={(_event: ChangeEvent<unknown>, page) => pushFilter({ ...searchFilter, page })} shape="rounded" color="primary" /></div>}
			</section>
		</section>
	</main>;
};
PropertyList.defaultProps = { initialInput: { page: 1, limit: 9, sort: 'createdAt', direction: 'DESC', search: {} } };
export default withLayoutBasic(PropertyList);
