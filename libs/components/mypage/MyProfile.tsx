import React, { useCallback, useEffect, useState } from 'react';
import { NextPage } from 'next';
import { Button } from '@mui/material';
import { CameraAltOutlined } from '@mui/icons-material';
import axios from 'axios';
import { Messages } from '../../config';
import { getJwtToken, updateStorage, updateUserInfo } from '../../auth';
import { QueryResult, useMutation, useReactiveVar } from '@apollo/client';
import { userVar } from '../../../apollo/store';
import { MemberUpdate } from '../../types/member/member.update';
import { UPDATE_MEMBER } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetMixinSuccessAlert } from '../../sweetAlert';
import MemberAvatar from '../common/MemberAvatar';
import MentorWorkspace from './MentorWorkspace';
import { MentorProfile } from '../../types/mentor/mentor';

const emptyProfile: MemberUpdate = {
	_id: '', memberImage: '', memberNick: '', memberFullName: '', memberPhone: '', memberAddress: '',
};

const MyProfile: NextPage<{ mentorProfileQuery: QueryResult<{ getMyMentorProfile: MentorProfile }> }> = ({ mentorProfileQuery }) => {
	const token = getJwtToken();
	const user = useReactiveVar(userVar);
	const [updateData, setUpdateData] = useState<MemberUpdate>(emptyProfile);
	const [uploading, setUploading] = useState(false);
	const [saving, setSaving] = useState(false);
	const [updateMember] = useMutation(UPDATE_MEMBER);

	useEffect(() => {
		setUpdateData({
			_id: user._id,
			memberNick: user.memberNick ?? '',
			memberFullName: user.memberFullName ?? '',
			memberPhone: user.memberPhone ?? '',
			memberAddress: user.memberAddress ?? '',
			memberImage: user.memberImage ?? '',
		});
	}, [user._id, user.memberNick, user.memberFullName, user.memberPhone, user.memberAddress, user.memberImage]);

	const setField = (field: keyof MemberUpdate, value: string) => setUpdateData((current) => ({ ...current, [field]: value }));

	const uploadImage = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const image = event.target.files?.[0];
		if (!image) return;
		setUploading(true);
		try {
			const uploadUrl = process.env.NEXT_PUBLIC_API_GRAPHQL_URL?.trim();
			if (!uploadUrl) throw new Error('Profile upload endpoint is not configured.');
			const formData = new FormData();
			formData.append('operations', JSON.stringify({
				query: 'mutation ImageUploader($file: Upload!, $target: String!) { imageUploader(file: $file, target: $target) }',
				variables: { file: null, target: 'member' },
			}));
			formData.append('map', JSON.stringify({ '0': ['variables.file'] }));
			formData.append('0', image);
			const response = await axios.post(uploadUrl, formData, {
				headers: { 'Content-Type': 'multipart/form-data', 'apollo-require-preflight': true, Authorization: `Bearer ${token}` },
			});
			if (response.data.errors?.length) throw new Error(response.data.errors[0].message);
			setField('memberImage', response.data.data.imageUploader);
		} catch (error: any) {
			await sweetErrorHandling(error);
		} finally {
			setUploading(false);
			event.target.value = '';
		}
	};

	const updateProfile = useCallback(async () => {
		try {
			if (!user._id) throw new Error(Messages.error2);
			setSaving(true);
			const result = await updateMember({ variables: { input: { ...updateData, _id: user._id } } });
			const jwtToken = result.data.updateMember?.accessToken;
			await updateStorage({ jwtToken });
			updateUserInfo(jwtToken);
			await sweetMixinSuccessAlert('Profile updated successfully');
		} catch (error: any) {
			await sweetErrorHandling(error);
		} finally {
			setSaving(false);
		}
	}, [updateData, updateMember, user._id]);

	const disabled = !updateData.memberNick?.trim() || !updateData.memberPhone?.trim()
		|| !updateData.memberAddress?.trim() || !updateData.memberImage || uploading || saving;

	const personalInformation = (
		<section className="profile-information-card" aria-labelledby="personal-information-title">
			<header className="profile-card-heading">
				<div><span className="profile-eyebrow">ACCOUNT</span><h2 id="personal-information-title">Personal Information</h2><p>Keep your identity and contact details current.</p></div>
			</header>
			<div className="profile-photo-row">
				<div className="profile-photo"><MemberAvatar memberImage={updateData.memberImage} name={updateData.memberFullName || updateData.memberNick} alt="Your profile" /></div>
				<div className="profile-photo-copy">
					<strong>Profile photo</strong><span>JPG, JPEG or PNG. Your current upload flow is preserved.</span>
					<input type="file" hidden id="profile-image-input" onChange={uploadImage} accept="image/jpg,image/jpeg,image/png" />
					<label htmlFor="profile-image-input" className={uploading ? 'is-disabled' : ''}><CameraAltOutlined />{uploading ? 'Uploading…' : 'Change photo'}</label>
				</div>
			</div>
			<div className="profile-field-grid">
				<label><span>Full name</span><input value={updateData.memberFullName ?? ''} placeholder="Your full name" onChange={(event) => setField('memberFullName', event.target.value)} /></label>
				<label><span>Username</span><input value={updateData.memberNick ?? ''} placeholder="Your username" onChange={(event) => setField('memberNick', event.target.value)} /></label>
				<label><span>Phone</span><input value={updateData.memberPhone ?? ''} placeholder="Your phone number" onChange={(event) => setField('memberPhone', event.target.value)} /></label>
				<label className="profile-wide-field"><span>Address</span><input value={updateData.memberAddress ?? ''} placeholder="Your address" onChange={(event) => setField('memberAddress', event.target.value)} /></label>
			</div>
			<div className="profile-save-row"><Button variant="contained" disabled={disabled} onClick={updateProfile}>{saving ? 'Saving…' : 'Save Changes'}</Button></div>
		</section>
	);

	return <MentorWorkspace personalInformation={personalInformation} profileQuery={mentorProfileQuery} />;
};

export default MyProfile;
