import numeral from 'numeral';
import { sweetMixinErrorAlert } from './sweetAlert';
import { BACKEND_STATIC_BASE_URL } from './config';

const DEFAULT_MEMBER_IMAGE = '/img/profile/defaultUser.svg';

export const getMemberImageSrc = (memberImage?: string | null): string => {
	const image = memberImage?.trim();

	if (!image) return DEFAULT_MEMBER_IMAGE;
	if (/^https?:\/\//i.test(image)) return image;

	const baseUrl = BACKEND_STATIC_BASE_URL.replace(/\/+$/, '');
	const imagePath = image.replace(/^\/+/, '');

	return baseUrl ? `${baseUrl}/${imagePath}` : `/${imagePath}`;
};

export const isNoDataFoundError = (error?: any): boolean => Boolean(error && (
	error.graphQLErrors?.some(({ message, extensions }: any) =>
		extensions?.code === 'NO_DATA_FOUND' || message === 'No data found!')
	|| error.message === 'No data found!'
));

export const formatterStr = (value: number | undefined): string => {
	return numeral(value).format('0,0') != '0' ? numeral(value).format('0,0') : '';
};

export const likeTargetPropertyHandler = async (likeTargetProperty: any, id: string) => {
	try {
		await likeTargetProperty({
			variables: {
				input: id,
			},
		});
	} catch (err: any) {
		console.log('ERROR, likeTargetPropertyHandler:', err.message);
		sweetMixinErrorAlert(err.message).then();
	}
};

export const likeTargetBoardArticleHandler = async (likeTargetBoardArticle: any, id: string) => {
	try {
		await likeTargetBoardArticle({
			variables: {
				input: id,
			},
		});
	} catch (err: any) {
		console.log('ERROR, likeTargetBoardArticleHandler:', err.message);
		sweetMixinErrorAlert(err.message).then();
	}
};

export const likeTargetMemberHandler = async (likeTargetMember: any, id: string) => {
	try {
		await likeTargetMember({
			variables: {
				input: id,
			},
		});
	} catch (err: any) {
		console.log('ERROR, likeTargetMemberHandler:', err.message);
		sweetMixinErrorAlert(err.message).then();
	}
};
