import React, { useEffect, useRef, useState } from 'react';
import { Autocomplete, Box, Button, FormControl, MenuItem, Stack, Typography, Select, TextField } from '@mui/material';
import { BOARD_ARTICLE_STORY_TOPIC_LABELS, BoardArticleCategory, BoardArticleStoryTopic } from '../../enums/board-article.enum';
import { Editor } from '@toast-ui/react-editor';
import { getJwtToken } from '../../auth';
import { REACT_APP_API_URL } from '../../config';
import { useRouter } from 'next/router';
import axios from 'axios';
import { T } from '../../types/common';
import '@toast-ui/editor/dist/toastui-editor.css';
import { useMutation, useQuery } from '@apollo/client';
import { CREATE_BOARD_ARTICLE, UPDATE_BOARD_ARTICLE } from '../../../apollo/user/mutation';
import { sweetErrorHandling, sweetTopSmallSuccessAlert } from '../../sweetAlert';
import { GET_PROPERTIES } from '../../../apollo/user/query';
import { Property } from '../../types/property/property';
import { BoardArticle } from '../../types/board-article/board-article';
import { useTranslation } from 'next-i18next';

const isValidYoutubeUrl = (value: string) => {
	try {
		const url = new URL(value);
		if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
		if (url.hostname === 'youtu.be') return url.pathname.split('/').filter(Boolean).length === 1;
		return ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)
			&& url.pathname === '/watch' && Boolean(url.searchParams.get('v')?.trim());
	} catch {
		return false;
	}
};

const TuiEditor = ({ article }: { article?: BoardArticle }) => {
	const { t } = useTranslation('common');
	const editorRef = useRef<Editor>(null),
		editorInstanceRef = useRef<any>(null),
		loadedArticleIdRef = useRef<string | null>(null),
		coverInputRef = useRef<HTMLInputElement>(null),
		token = getJwtToken(),
		router = useRouter();
	const isEditMode = Boolean(article?._id);
	const [storyTopic, setStoryTopic] = useState<BoardArticleStoryTopic | ''>(article?.storyTopic ?? '');
	const [relatedScholarship, setRelatedScholarship] = useState<Property | null>(null);
	const [relatedScholarshipId, setRelatedScholarshipId] = useState<string | null>(article?.relatedScholarshipId ?? null);
	const [youtubeUrl, setYoutubeUrl] = useState(article?.youtubeUrl ?? '');
	const [articleTitle, setArticleTitle] = useState(article?.articleTitle ?? '');
	const [articleContent, setArticleContent] = useState(article?.articleContent ?? '');
	const [articleImage, setArticleImage] = useState(article?.articleImage ?? '');
	const [editorReady, setEditorReady] = useState(false);

	/** APOLLO REQUESTS **/
	const [createboardArticle] = useMutation(CREATE_BOARD_ARTICLE);
	const [updateBoardArticle] = useMutation(UPDATE_BOARD_ARTICLE);
	const { data: scholarshipData, loading: scholarshipsLoading } = useQuery(GET_PROPERTIES, {
		variables: { input: { page: 1, limit: 100, sort: 'updatedAt', direction: 'DESC', search: {} } },
		context: { allowNoDataFound: true },
	});
	const scholarships: Property[] = scholarshipData?.getProperties?.list ?? [];

	useEffect(() => {
		if (!relatedScholarshipId || !scholarships.length) return;
		setRelatedScholarship(scholarships.find((scholarship) => scholarship._id === relatedScholarshipId) ?? null);
	}, [relatedScholarshipId, scholarships]);

	useEffect(() => {
		if (!editorReady || !article?._id || !article.articleContent || loadedArticleIdRef.current === article._id) return;
		const editorInstance = editorInstanceRef.current;
		if (!editorInstance) return;
		editorInstance.setHTML(article.articleContent);
		setArticleContent(editorInstance.getHTML());
		loadedArticleIdRef.current = article._id;
	}, [editorReady, article?._id, article?.articleContent]);

	/** HANDLERS **/
	const uploadImage = async (image: any, useAsCover = false) => {
		try {
			const formData = new FormData();
			formData.append(
				'operations',
				JSON.stringify({
					query: `mutation ImageUploader($file: Upload!, $target: String!) {
						imageUploader(file: $file, target: $target) 
				  }`,
					variables: {
						file: null,
						target: 'article',
					},
				}),
			);
			formData.append(
				'map',
				JSON.stringify({
					'0': ['variables.file'],
				}),
			);
			formData.append('0', image);

			const response = await axios.post(`${process.env.REACT_APP_API_GRAPHQL_URL}`, formData, {
				headers: {
					'Content-Type': 'multipart/form-data',
					'apollo-require-preflight': true,
					Authorization: `Bearer ${token}`,
				},
			});

			const responseImage = response.data.data.imageUploader;
			console.log('=responseImage: ', responseImage);
			if (useAsCover) setArticleImage(responseImage);

			return `${REACT_APP_API_URL}/${responseImage}`;
		} catch (err) {
			console.log('Error, uploadImage:', err);
		}
	};

	const coverImageHandler = async (event: React.ChangeEvent<HTMLInputElement>) => {
		const image = event.target.files?.[0];
		if (!image) return;
		await uploadImage(image, true);
		event.target.value = '';
	};

	const articleTitleHandler = (e: T) => {
		setArticleTitle(e.target.value);
	};

	const syncArticleContent = () => {
		setArticleContent(editorRef.current?.getInstance().getHTML() ?? '');
	};

	const handleRegisterButton = async () => {
		try {
			const currentTitle = articleTitle.trim();
			const currentContent = editorRef.current?.getInstance().getHTML() ?? articleContent;
			const currentContentText = currentContent.replace(/<[^>]*>/g, '').replace(/&nbsp;/gi, ' ').trim();

			if (!isEditMode && !storyTopic) throw new Error(t('Please select a story topic.'));
			if (!currentTitle) throw new Error(t('Please enter a title.'));
			if (!currentContentText) throw new Error(t('Please write your article.'));
			const currentYoutubeUrl = youtubeUrl.trim();
			if (currentYoutubeUrl && !isValidYoutubeUrl(currentYoutubeUrl)) throw new Error(t('Please enter a valid YouTube URL.'));

			if (isEditMode) {
				await updateBoardArticle({
					variables: {
						input: {
							_id: article?._id,
							storyTopic: storyTopic || null,
							relatedScholarshipId,
							youtubeUrl: currentYoutubeUrl || null,
							articleTitle: currentTitle,
							articleContent: currentContent,
							articleImage,
						},
					},
				});
			} else {
				await createboardArticle({
					variables: {
						input: {
							articleCategory: BoardArticleCategory.FREE,
							storyTopic,
							...(relatedScholarshipId && { relatedScholarshipId }),
							...(currentYoutubeUrl && { youtubeUrl: currentYoutubeUrl }),
							articleTitle: currentTitle,
							articleContent: currentContent,
							articleImage,
						},
					},
				});
			}
			await sweetTopSmallSuccessAlert(t(isEditMode ? 'Story updated successfully' : 'Article is created successfully'), 700);
			await router.push({
				pathname: '/mypage',
				query: {
					category: 'myArticles',
				},
			});
		} catch (err: any) {
			console.log(err);
			sweetErrorHandling(err).then();
		}
	};

	return (
		<Stack className="article-editor-card">
			<Stack direction="row" className="article-editor-fields">
				<Box component={'div'} className={'form_row article-editor-field'}>
					<Typography className="article-editor-label" variant="h3">
						{t('Story Topic')}
					</Typography>
					<FormControl sx={{ width: '100%', background: 'white' }}>
						<Select
							value={storyTopic}
							onChange={(event) => setStoryTopic(event.target.value as BoardArticleStoryTopic)}
							displayEmpty
							inputProps={{ 'aria-label': t('Story topic') }}
						>
							<MenuItem value="" disabled={!isEditMode}>{isEditMode ? t('No story topic') : t('Select a story topic')}</MenuItem>
							{Object.values(BoardArticleStoryTopic).map((topic) => (
								<MenuItem value={topic} key={topic}>{BOARD_ARTICLE_STORY_TOPIC_LABELS[topic]}</MenuItem>
							))}
						</Select>
					</FormControl>
				</Box>
				<Box component={'div'} className="article-editor-field">
					<Typography className="article-editor-label" variant="h3">{t('Related Scholarship')}</Typography>
					<Autocomplete
						options={scholarships}
						value={relatedScholarship}
						loading={scholarshipsLoading}
						onChange={(_event, value) => {
							setRelatedScholarship(value);
							setRelatedScholarshipId(value?._id ?? null);
						}}
						getOptionLabel={(option) => option.scholarshipTitle ?? ''}
						isOptionEqualToValue={(option, value) => option._id === value._id}
						renderInput={(params) => <TextField {...params} label={t('Search scholarships...')} />}
					/>
				</Box>
			</Stack>
			<Stack direction="row" className="article-editor-fields">
				<Box component={'div'} className="article-editor-field">
					<Typography className="article-editor-label" variant="h3">
						{t('Title')}
					</Typography>
					<TextField
						onChange={articleTitleHandler}
						value={articleTitle}
						id="filled-basic"
						label={t('Type Title')}
						className="article-title-input"
					/>
				</Box>
				<Box component={'div'} className="article-editor-field">
					<Typography className="article-editor-label" variant="h3">{t('YouTube Video URL (optional)')}</Typography>
					<TextField
						value={youtubeUrl}
						onChange={(event) => setYoutubeUrl(event.target.value)}
						label="https://youtube.com/watch?v=..."
						className="article-title-input"
					/>
				</Box>
			</Stack>

			<Box component={'div'} className="cover-image-field">
				<Typography className="article-editor-label" variant="h3">{t('Cover Image')}</Typography>
				<input ref={coverInputRef} type="file" accept="image/*" hidden onChange={coverImageHandler} />
				<div className={'cover-image-upload' + (articleImage ? ' has-image' : '')}>
					{articleImage ? (
						<>
							<img src={REACT_APP_API_URL + '/' + articleImage} alt={t('Story cover preview')} />
							<div className="cover-image-copy">
								<strong>{t('Cover image uploaded')}</strong>
								<span>{t('Used as the story preview')}</span>
							</div>
							<div className="cover-image-actions">
								<Button size="small" onClick={() => coverInputRef.current?.click()}>{t('Replace')}</Button>
								<Button size="small" color="error" onClick={() => setArticleImage('')}>{t('Remove')}</Button>
							</div>
						</>
					) : (
						<>
							<div className="cover-image-copy">
								<strong>{t('Upload cover image')}</strong>
								<span>{t('Used as the story preview')}</span>
							</div>
							<Button size="small" onClick={() => coverInputRef.current?.click()}>{t('Upload')}</Button>
						</>
					)}
				</div>
			</Box>

			<Editor
				initialValue={isEditMode ? '' : t('Type here')}
				placeholder={t('Type here')}
				previewStyle={'vertical'}
				height={'440px'}
				// @ts-ignore
				initialEditType={'WYSIWYG'}
				toolbarItems={[
					['heading', 'bold', 'italic', 'strike'],
					['image', 'table', 'link'],
					['ul', 'ol', 'task'],
				]}
				ref={editorRef}
				hooks={{
					addImageBlobHook: async (image: any, callback: any) => {
						const uploadedImageURL = await uploadImage(image);
						if (uploadedImageURL) callback(uploadedImageURL);
						return false;
					},
				}}
				onLoad={(editorInstance) => {
					editorInstanceRef.current = editorInstance;
					setEditorReady(true);
				}}
				onChange={syncArticleContent}
			/>

			<Stack direction="row" className="article-editor-actions">
				<Button
					variant="contained"
					color="primary"
					className="article-register-button"
					onClick={handleRegisterButton}
				>
					{t(isEditMode ? 'Save Changes' : 'Publish Story')}
				</Button>
			</Stack>
		</Stack>
	);
};

export default TuiEditor;
