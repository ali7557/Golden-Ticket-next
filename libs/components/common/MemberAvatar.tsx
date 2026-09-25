import React, { useEffect, useState } from 'react';
import { getMemberImageSrc } from '../../utils';

interface MemberAvatarProps {
	memberImage?: string | null;
	name?: string | null;
	className?: string;
	alt?: string;
}

const DEFAULT_MEMBER_IMAGE = '/img/icons/user.svg';

const MemberAvatar = ({ memberImage, name, className = '', alt = '' }: MemberAvatarProps) => {
	const image = memberImage?.trim();
	const imageSrc = image && image !== DEFAULT_MEMBER_IMAGE ? getMemberImageSrc(image) : '';
	const [imageFailed, setImageFailed] = useState(false);

	useEffect(() => setImageFailed(false), [imageSrc]);

	if (imageSrc && !imageFailed) {
		return (
			<img
				className={`member-avatar-image ${className}`.trim()}
				src={imageSrc}
				alt={alt}
				onError={() => setImageFailed(true)}
			/>
		);
	}

	return (
		<span className={`member-avatar-placeholder ${className}`.trim()} aria-label={alt || `${name || 'User'} profile`}>
			<img src={DEFAULT_MEMBER_IMAGE} alt="" aria-hidden="true" />
		</span>
	);
};

export default MemberAvatar;
