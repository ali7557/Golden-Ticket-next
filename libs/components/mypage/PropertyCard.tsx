import LocalizedDate from '../common/LocalizedDate';
import LocalizedNumber from '../common/LocalizedNumber';
import React from 'react';
import { Button, Chip, Stack, Typography } from '@mui/material';
import { useRouter } from 'next/router';
import { ScholarshipStatus, ScholarshipSubmissionAction } from '../../enums/property.enum';
import { Property } from '../../types/property/property';
import { useTranslation } from 'next-i18next';

interface Props {
	property: Property;
	memberPage?: boolean;
	updatePropertyHandler?: (id: string, action: ScholarshipSubmissionAction) => void;
	disabled?: boolean;
}

const pretty = (value?: string) => value ? value.toLowerCase().replace(/_/g, ' ').replace(/^./, (letter) => letter.toUpperCase()) : '—';

export const PropertyCard = ({ property, memberPage, updatePropertyHandler, disabled }: Props) => {
	const { t } = useTranslation('common');
	const router = useRouter();
	const coverImage = property.scholarshipCoverImage || property.scholarshipImages?.[0];
	const view = () => router.push({ pathname: '/property/detail', query: { id: property._id } });
	const edit = () => router.push({ pathname: '/mypage', query: { category: 'addProperty', propertyId: property._id } });
	return <Stack className="property-card-box scholarship-management-card">
		<button className="image-box" type="button" onClick={view}>{coverImage && <img src={`${process.env.REACT_APP_API_URL}/${coverImage.replace(/^\/+/, '')}`} alt={property.scholarshipTitle} />}</button>
		<Stack className="information-box"><Typography className="name">{property.scholarshipTitle}</Typography><Typography className="address">{property.providerName} · {property.hostCountry}</Typography><Typography className="scholarship-meta">{property.degreeLevels?.map(pretty).join(', ')} · {t(pretty(property.fundingCoverage))}</Typography><Typography className="deadline">{t('Deadline')}: <LocalizedDate value={property.applicationDeadline} format="short" /></Typography></Stack>
		<Stack className="date-box"><Typography className="date">{t('Updated')} <LocalizedDate value={property.updatedAt} format="short" /></Typography></Stack>
		<Stack className="status-box"><Chip label={pretty(property.publicationStatus)} size="small" /></Stack>
		<Stack className="views-box"><Typography className="views"><LocalizedNumber value={property.propertyViews ?? 0} /> {t('views')}</Typography></Stack>
		{!memberPage && <Stack className="action-box">
			<Button size="small" onClick={view}>View</Button>
			{property.publicationStatus && [ScholarshipStatus.DRAFT, ScholarshipStatus.PENDING_REVIEW, ScholarshipStatus.PUBLISHED, ScholarshipStatus.ARCHIVED].includes(property.publicationStatus) && <Button size="small" onClick={edit}>Edit</Button>}
			{property.publicationStatus && [ScholarshipStatus.DRAFT, ScholarshipStatus.PENDING_REVIEW].includes(property.publicationStatus) && <Button size="small" disabled={disabled} onClick={() => updatePropertyHandler?.(property._id, ScholarshipSubmissionAction.PUBLISH)}>Publish</Button>}
			{property.publicationStatus === ScholarshipStatus.PUBLISHED && <Button size="small" disabled={disabled} onClick={() => updatePropertyHandler?.(property._id, ScholarshipSubmissionAction.ARCHIVE)}>Archive</Button>}
			{property.publicationStatus === ScholarshipStatus.ARCHIVED && <Button size="small" disabled={disabled} onClick={() => updatePropertyHandler?.(property._id, ScholarshipSubmissionAction.PUBLISH)}>Restore</Button>}
		</Stack>}
	</Stack>;
};
