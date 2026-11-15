import React, { useEffect, useMemo, useState } from 'react';
import { Button, CircularProgress, Stack, Typography } from '@mui/material';
import withLayoutFull from '../../libs/components/layout/LayoutFull';
import { NextPage } from 'next';
import { Swiper, SwiperSlide } from 'swiper/react';
import SwiperCore, { Navigation, Pagination } from 'swiper';
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import WestIcon from '@mui/icons-material/West';
import EastIcon from '@mui/icons-material/East';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ShareOutlinedIcon from '@mui/icons-material/ShareOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ArrowOutwardRoundedIcon from '@mui/icons-material/ArrowOutwardRounded';
import { useMutation, useQuery, useReactiveVar } from '@apollo/client';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { Property } from '../../libs/types/property/property';
import { BACKEND_STATIC_BASE_URL } from '../../libs/config';
import { userVar } from '../../apollo/store';
import { T } from '../../libs/types/common';
import { Direction, Message } from '../../libs/enums/common.enum';
import { GET_PROPERTIES, GET_PROPERTY } from '../../apollo/user/query';
import { LIKE_TARGET_PROPERTY } from '../../apollo/user/mutation';
import { sweetMixinErrorAlert, sweetTopSmallSuccessAlert } from '../../libs/sweetAlert';
import { toScholarshipCardViewModel } from '../../libs/components/property/ScholarshipCard';
import { formatLocalizedDate } from '../../libs/i18n';
import { useTranslation } from 'next-i18next';

SwiperCore.use([Navigation, Pagination]);

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});

type DestinationPhoto = { src: string; attributionUrl?: string };

const unsplash = (id: string): string => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1800&q=86`;

const CURATED_DESTINATIONS: Array<[RegExp, DestinationPhoto]> = [
	[
		/chevening/i,
		{ src: unsplash('photo-1513635269975-59663e0ac1ad'), attributionUrl: 'https://unsplash.com/s/photos/london' },
	],
	[
		/mext|japanese government/i,
		{ src: unsplash('photo-1540959733332-eab4deabeeaf'), attributionUrl: 'https://unsplash.com/s/photos/tokyo' },
	],
	[
		/fulbright/i,
		{ src: unsplash('photo-1485871981521-5b1fd3805eee'), attributionUrl: 'https://unsplash.com/s/photos/new-york' },
	],
	[
		/aecid|spanish agency/i,
		{ src: unsplash('photo-1539037116277-4db20889f2d4'), attributionUrl: 'https://unsplash.com/s/photos/madrid' },
	],
	[
		/t(?:u|ü)rkiye|turkey/i,
		{ src: unsplash('photo-1524231757912-21f4fe3a7200'), attributionUrl: 'https://unsplash.com/s/photos/istanbul' },
	],
	[
		/el[- ]?yurt|uzbek/i,
		{ src: unsplash('photo-1624546203596-df7d4c50b5b2'), attributionUrl: 'https://unsplash.com/s/photos/tashkent' },
	],
	[
		/gks|global korea/i,
		{ src: unsplash('photo-1538485399081-7c897c9e1c9c'), attributionUrl: 'https://unsplash.com/s/photos/seoul' },
	],
	[
		/daad|german/i,
		{ src: unsplash('photo-1560969184-10fe8719e047'), attributionUrl: 'https://unsplash.com/s/photos/berlin' },
	],
	[
		/erasmus/i,
		{ src: unsplash('photo-1499856871958-5b9627545d1a'), attributionUrl: 'https://unsplash.com/s/photos/europe' },
	],
	[
		/australia awards/i,
		{ src: unsplash('photo-1506973035872-a4ec16b8e8d9'), attributionUrl: 'https://unsplash.com/s/photos/sydney' },
	],
	[
		/china scholarship|\bcsc\b/i,
		{ src: unsplash('photo-1508804185872-d7badad00f7d'), attributionUrl: 'https://unsplash.com/s/photos/beijing' },
	],
	[
		/stipendium|hungar/i,
		{ src: unsplash('photo-1549877452-9c387954fbc2'), attributionUrl: 'https://unsplash.com/s/photos/budapest' },
	],
];

const COUNTRY_FALLBACKS: Record<string, string> = {
	GB: '/img/location/england.jpg',
	'United Kingdom': '/img/location/england.jpg',
	England: '/img/location/england.jpg',
	JP: '/img/location/japan.jpg',
	Japan: '/img/location/japan.jpg',
	US: '/img/location/usa.png',
	'United States': '/img/location/usa.png',
	ES: '/img/location/spain.jpg',
	Spain: '/img/location/spain.jpg',
	TR: '/img/location/turkey.jpg',
	Türkiye: '/img/location/turkey.jpg',
	Turkey: '/img/location/turkey.jpg',
	UZ: '/img/location/uzbekistan.jpg',
	Uzbekistan: '/img/location/uzbekistan.jpg',
	PS: '/img/location/al aqsa.jpg',
	Palestine: '/img/location/al aqsa.jpg',
	KR: '/img/location/seoul.jpg',
	'South Korea': '/img/location/seoul.jpg',
	Korea: '/img/location/seoul.jpg',
	DE: '/img/location/germany.jpg',
	Germany: '/img/location/germany.jpg',
	AU: '/img/location/australia.jpg',
	Australia: '/img/location/australia.jpg',
	CN: '/img/location/china.jpg',
	China: '/img/location/china.jpg',
	FR: '/img/location/france.jpg',
	France: '/img/location/france.jpg',
	IN: '/img/location/india.jpg',
	India: '/img/location/india.jpg',
};

const SCHOLARSHIP_FALLBACK = '/img/hero/scholarship.jpg';

const COUNTRY_NAMES: Record<string, string> = {
	PS: 'Palestine',
	UZ: 'Uzbekistan',
	ES: 'Spain',
	GB: 'United Kingdom',
	US: 'United States',
	TR: 'Türkiye',
	JP: 'Japan',
	KR: 'South Korea',
	DE: 'Germany',
	FR: 'France',
	IN: 'India',
	CN: 'China',
	AU: 'Australia',
};

const countryPresentation = (country?: string) => {
	const normalized = country?.trim() ?? '';
	const code = /^[A-Za-z]{2}$/.test(normalized) ? normalized.toUpperCase() : undefined;
	return { code: code?.toLowerCase(), name: (code && COUNTRY_NAMES[code]) || normalized };
};

const KNOWN_LOGO_UPLOADS = new Set([
	'75ee047a-35fc-4fad-9804-8a9208888099.jpg',
	'3512432f-6448-4b54-b269-945dbd73aa77.png',
	'c3c3336b-fe04-4bf4-b733-e2e590708803.png',
	'b9bf0df7-6e6c-4e85-850a-d36f7e97fb2d.jpg',
	'a3423e6a-b68d-4780-85f1-41443e3d30b6.jpg',
	'972710dd-e23b-4e15-afe9-33d67730fff8.jpg',
	'77b2c55d-09b0-4161-b798-c28dbd7d85d9.jpg',
	'10f6d936-9328-47a4-9dad-96158eb3f5ee.png',
]);

const countryFallback = (country?: string): string => {
	const normalized = country?.trim() ?? '';
	return COUNTRY_FALLBACKS[normalized] ?? COUNTRY_FALLBACKS[normalized.toUpperCase()] ?? SCHOLARSHIP_FALLBACK;
};

const staticMediaUrl = (path?: string): string | undefined => {
	if (!path) return undefined;
	if (/^https?:\/\//i.test(path)) return path;
	return `${BACKEND_STATIC_BASE_URL}/${path.replace(/^\//, '')}`;
};

const destinationPhoto = (scholarship?: Property | null): DestinationPhoto => {
	const title = scholarship?.scholarshipTitle ?? scholarship?.propertyTitle ?? '';
	if (scholarship?.scholarshipCoverImage) return { src: staticMediaUrl(scholarship.scholarshipCoverImage)! };
	const uploaded = scholarship?.scholarshipImages?.[0] ?? scholarship?.propertyImages?.[0];
	const filename = uploaded?.split('/').pop() ?? '';
	if (uploaded && !KNOWN_LOGO_UPLOADS.has(filename)) return { src: staticMediaUrl(uploaded)! };
	const curated = CURATED_DESTINATIONS.find(([pattern]) => pattern.test(title));
	if (curated) return curated[1];
	return { src: countryFallback(scholarship?.hostCountry) };
};

const PropertyDetail: NextPage = () => {
	const router = useRouter();
	const { t } = useTranslation('common');
	const user = useReactiveVar(userVar);
	const propertyId = router.isReady && typeof router.query.id === 'string' ? router.query.id : null;
	const [destinationProperties, setDestinationProperties] = useState<Property[]>([]);
	const [heroFailed, setHeroFailed] = useState(false);
	const [likeTargetProperty] = useMutation(LIKE_TARGET_PROPERTY);

	const { data: propertyData, loading, error, refetch: refetchProperty } = useQuery(GET_PROPERTY, {
		fetchPolicy: 'network-only',
		variables: { input: propertyId },
		skip: !propertyId,
		context: { allowNoDataFound: true },
	});
	const property: Property | null = propertyData?.getProperty ?? null;

	const { refetch: refetchRelated } = useQuery(GET_PROPERTIES, {
		fetchPolicy: 'cache-and-network',
		variables: {
			input: {
				page: 1,
				limit: 4,
				sort: 'createdAt',
				direction: Direction.DESC,
				search: { locationList: property?.propertyLocation ? [property.propertyLocation] : [] },
			},
		},
		skip: !property,
		context: { allowNoDataFound: true },
		onCompleted: (data: T) =>
			setDestinationProperties(
				(data?.getProperties?.list ?? []).filter((item: Property) => item._id !== property?._id),
			),
	});

	useEffect(() => setHeroFailed(false), [property?._id]);

	const photo = useMemo(() => destinationPhoto(property), [property]);
	const heroSrc = heroFailed ? countryFallback(property?.hostCountry) : photo.src;

	const likeProperty = async (id?: string) => {
		try {
			if (!id) return;
			if (!user._id) throw new Error(Message.NOT_AUTHENTICATED);
			await likeTargetProperty({ variables: { input: id } });
			if (id === property?._id) await refetchProperty({ input: id });
			else await refetchRelated();
			await sweetTopSmallSuccessAlert('success', 800);
		} catch (err: any) {
			sweetMixinErrorAlert(err.message).then();
		}
	};

	const openOfficialWebsite = () =>
		property?.officialApplicationUrl && window.open(property.officialApplicationUrl, '_blank', 'noopener,noreferrer');
	const shareScholarship = async () => {
		if (navigator.share)
			await navigator.share({
				title: property?.scholarshipTitle ?? property?.propertyTitle,
				url: window.location.href,
			});
		else {
			await navigator.clipboard.writeText(window.location.href);
			await sweetTopSmallSuccessAlert('Link copied', 800);
		}
	};

	if (!router.isReady || (propertyId && loading))
		return (
			<Stack className="scholarship-detail-loading">
				<CircularProgress size="4rem" />
			</Stack>
		);

	if (!propertyId || error || !property)
		return (
			<Stack className="scholarship-detail-loading">
				<Typography>{t('No data found!')}</Typography>
			</Stack>
		);

	const facts = [
		[t('Application deadline'), property.applicationDeadline && formatLocalizedDate(property.applicationDeadline, router.locale)],
		['Degree', property.degreeLevels?.join(', ')],
		['Funding', property.fundingCoverage],
		['Country', property.hostCountry],
	].filter(([, value]) => Boolean(value));

	return (
		<div id="property-detail-page">
			<div className="container scholarship-detail-container">
				<main className="compact-scholarship-detail">
					<section className="compact-hero">
						<img
							className={
								/chevening/i.test(property.scholarshipTitle ?? property.propertyTitle ?? '')
									? 'chevening-destination'
									: ''
							}
							src={heroSrc}
							onError={() => setHeroFailed(true)}
							alt={`${property.hostCountry ?? 'Scholarship'} destination`}
						/>
						<div className="compact-hero-shade" />
										<Button className="hero-save" aria-label={t('Save scholarship')} onClick={() => likeProperty(property._id)}>
							{property.meLiked?.[0]?.myFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
						</Button>
						<div className="hero-copy">
							<div className="hero-eyebrow">
								<span>{property.providerName}</span>
								<span>{property.hostCountry}</span>
							</div>
							<Typography component="h1">{property.scholarshipTitle ?? property.propertyTitle}</Typography>
							{property.providerName && <Typography className="hero-provider">{property.providerName}</Typography>}
							<div className="hero-badges">
								{property.fundingCoverage && <span className="funding">{property.fundingCoverage}</span>}
								{property.degreeLevels?.map((level) => (
									<span key={level}>{level}</span>
								))}
								{property.applicationDeadline && (
									<span>{formatLocalizedDate(property.applicationDeadline, router.locale)}</span>
								)}
								{property.scholarshipType && <span>{property.scholarshipType}</span>}
							</div>
						</div>
						{photo.attributionUrl && (
							<a className="hero-attribution" href={photo.attributionUrl} target="_blank" rel="noreferrer">
											{t('Photo via Unsplash')}
							</a>
						)}
					</section>

											<nav className="detail-nav" aria-label={t('Scholarship sections')}>
												{['Overview', 'Eligibility', 'Benefits', 'Application'].map((label, index) => (
							<a className={index === 0 ? 'active' : ''} href={`#${label.toLowerCase()}`} key={label}>
														{t(label)}
							</a>
						))}
					</nav>

					<div className="detail-columns">
						<div className="detail-content">
							<section id="overview" className="detail-section">
											<Typography component="h2">{t('About the Scholarship')}</Typography>
								<div className="overview-paragraphs">
												{String(property.description ?? property.propertyDesc ?? t('Details will be published soon.'))
										.split(/\n\s*\n/)
										.map((paragraph) => paragraph.trim())
										.filter(Boolean)
										.map((paragraph, index) => (
											<Typography key={index}>{paragraph}</Typography>
										))}
								</div>
							</section>
							<section id="eligibility" className="detail-section">
											<Typography component="h2">{t('Eligibility & Requirements')}</Typography>
								<div className="requirement-list">
									{[
										['Eligible Nationalities', property.eligibleNationalities?.join(', ')],
										['Language Requirement', property.languageRequirement],
										['Degree Level', property.degreeLevels?.join(', ')],
										['Field of Study', property.fieldOfStudy?.join(', ')],
									]
										.filter(([, value]) => Boolean(value))
										.map(([label, value]) => (
											<div className="requirement" key={label as string}>
												<CheckCircleOutlineIcon />
												<span>
														<strong>{t(label as string)}</strong>
													{value}
												</span>
											</div>
										))}
								</div>
							</section>
							<section id="benefits" className="detail-section">
											<Typography component="h2">{t('Benefits / Coverage')}</Typography>
								<Typography>
									{property.fundingCoverage
														? t('This opportunity is listed as {{funding}}. Review the official scholarship page for the complete award package and any conditions.', { funding: property.fundingCoverage })
														: t('Funding details are available on the official scholarship page.')}
								</Typography>
							</section>
							<section id="application" className="detail-section">
										<Typography component="h2">{t('Application Details')}</Typography>
								<div className="timeline-row">
									<span />
									<div>
											<strong>{t('Application deadline')}</strong>
										<Typography>
											{property.applicationDeadline
												? formatLocalizedDate(property.applicationDeadline, router.locale, { month: 'long', day: 'numeric', year: 'numeric' })
												: t('Check the official website')}
										</Typography>
									</div>
								</div>
								<div id="timeline" className="timeline-row">
									<span />
									<div>
										<strong>Official application</strong>
										<Button onClick={openOfficialWebsite} disabled={!property.officialApplicationUrl}>
											Visit official website <OpenInNewIcon />
										</Button>
									</div>
								</div>
							</section>
						</div>

						<aside className="application-sidebar">
							<Typography className="sidebar-kicker">Scholarship application</Typography>
							<Typography component="h2">Ready to apply?</Typography>
							<Button
								className="apply-primary"
								onClick={openOfficialWebsite}
								disabled={!property.officialApplicationUrl}
							>
								Apply Now <OpenInNewIcon />
							</Button>
							<Button
								className="apply-secondary"
								onClick={openOfficialWebsite}
								disabled={!property.officialApplicationUrl}
							>
								Official Website
							</Button>
							<div className="sidebar-facts">
								{facts.map(([label, value]) => (
									<div key={label as string}>
										<span>{label}</span>
										<strong>{value}</strong>
									</div>
								))}
							</div>
							<div className="sidebar-actions">
								<Button onClick={() => likeProperty(property._id)}>
									{property.meLiked?.[0]?.myFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />} Save
								</Button>
								<Button onClick={shareScholarship}>
									<ShareOutlinedIcon /> Share
								</Button>
							</div>
						</aside>
					</div>

					<section className="related-scholarships compact-related">
						<div className="related-heading">
							<div>
								<Typography component="h2">Related Scholarships</Typography>
								<Typography>Explore similar scholarship opportunities.</Typography>
							</div>
							{destinationProperties.length > 3 && (
								<div className="related-controls">
									<WestIcon className="swiper-similar-prev" />
									<div className="swiper-similar-pagination" />
									<EastIcon className="swiper-similar-next" />
								</div>
							)}
						</div>
						{destinationProperties.length ? (
							<Swiper
								slidesPerView={3}
								spaceBetween={22}
								breakpoints={{ 0: { slidesPerView: 1 }, 700: { slidesPerView: 2 }, 1100: { slidesPerView: 3 } }}
								modules={[Navigation, Pagination]}
								navigation={{ nextEl: '.swiper-similar-next', prevEl: '.swiper-similar-prev' }}
								pagination={{ el: '.swiper-similar-pagination' }}
							>
								{destinationProperties.map((item) => {
									const itemPhoto = destinationPhoto(item);
									const itemCountry = countryPresentation(item.hostCountry);
									const itemLogo = toScholarshipCardViewModel(item).logo;
									return (
										<SwiperSlide key={item._id}>
											<article className="compact-related-card">
												<Link href={`/property/detail?id=${item._id}`} className="related-photo">
													<img
														src={itemPhoto.src}
														onError={(event) => {
															event.currentTarget.onerror = null;
															event.currentTarget.src = countryFallback(item.hostCountry);
														}}
														alt={`${item.hostCountry ?? 'Scholarship'} destination`}
													/>
													<span className="country-badge">
														{itemCountry.code && <span className={`fi fi-${itemCountry.code}`} aria-hidden="true" />}
														{itemCountry.name}
													</span>
													{item.fundingCoverage && <span className="funding-badge">{item.fundingCoverage}</span>}
													{itemLogo && (
														<span className="related-logo-tile">
															<img
																src={itemLogo}
																alt={`${item.scholarshipTitle ?? item.propertyTitle} logo`}
																onError={(event) => event.currentTarget.parentElement?.setAttribute('hidden', '')}
															/>
														</span>
													)}
													<Button
														aria-label="Save scholarship"
														onClick={(event) => {
															event.preventDefault();
															likeProperty(item._id);
														}}
													>
														{item.meLiked?.[0]?.myFavorite ? <FavoriteIcon /> : <FavoriteBorderIcon />}
													</Button>
												</Link>
												<div className="related-body">
													<Link href={`/property/detail?id=${item._id}`} className="related-title">
														{item.scholarshipTitle ?? item.propertyTitle}
													</Link>
													<Typography className="related-provider">{item.providerName}</Typography>
													<div className="related-chips">
														{item.degreeLevels?.map((level) => (
															<span key={level}>{level}</span>
														))}
														{item.scholarshipType && <span>{item.scholarshipType}</span>}
													</div>
													<div className="related-footer">
														<span className="related-deadline-meta">
															<CalendarMonthOutlinedIcon />
															{item.applicationDeadline
																? formatLocalizedDate(item.applicationDeadline, router.locale)
																: 'TBA'}
														</span>
														<span className="related-view-meta">
															<VisibilityOutlinedIcon />
															{item.propertyViews ?? 0}
														</span>
													</div>
													<Link className="related-cta" href={`/property/detail?id=${item._id}`}>
														View Scholarship <ArrowOutwardRoundedIcon />
													</Link>
												</div>
											</article>
										</SwiperSlide>
									);
								})}
							</Swiper>
						) : (
							<Typography className="related-empty">No related scholarships available yet.</Typography>
						)}
					</section>
				</main>
			</div>
		</div>
	);
};

export default withLayoutFull(PropertyDetail);
