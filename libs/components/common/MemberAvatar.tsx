import React from 'react';
import { getMemberImageSrc } from '../../utils';

interface MemberAvatarProps {
	memberImage?: string | null;
	name?: string | null;
	className?: string;
	alt?: string;
}

const MemberAvatar = ({ memberImage, name, className = '', alt = '' }: MemberAvatarProps) => {
	const image = memberImage?.trim();
	const initial = name?.trim().charAt(0).toUpperCase() || '?';

	const placeholderStyle: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', background: '#e6eef5', color: '#0b2545', fontWeight: 800, lineHeight: 1 };

	return image
		? <img className={className} src={getMemberImageSrc(image)} alt={alt} />
		: <span className={`member-avatar-placeholder ${className}`.trim()} style={placeholderStyle} aria-label={alt || `${name || 'User'} profile`}>{initial}</span>;
};

export default MemberAvatar;
