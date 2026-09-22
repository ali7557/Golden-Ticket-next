import type { GetServerSideProps } from 'next';

const BASE_URL = 'https://goldenticket.uz';
const PAGE_SIZE = 100;

const STATIC_ROUTES = ['/', '/about', '/property', '/agent', '/community', '/cs'];

const PUBLIC_CONTENT_QUERY = `
	query SitemapPublicContent($input: PropertiesInquiry!, $mentorInput: MentorProfilesInquiry!, $articleInput: BoardArticlesInquiry!) {
		getProperties(input: $input) {
			list { _id memberId updatedAt }
			metaCounter { total }
		}
		getMentors(input: $mentorInput) {
			list { memberId updatedAt member { _id } }
			metaCounter { total }
		}
		getBoardArticles(input: $articleInput) {
			list { _id articleCategory memberId updatedAt memberData { _id } }
			metaCounter { total }
		}
	}
`;

type PublicRecord = {
	_id?: string;
	memberId?: string;
	updatedAt?: string;
	articleCategory?: string;
	member?: { _id?: string } | null;
	memberData?: { _id?: string } | null;
};

type PublicContentResponse = {
	getProperties?: { list?: PublicRecord[]; metaCounter?: Array<{ total?: number }> };
	getMentors?: { list?: PublicRecord[]; metaCounter?: Array<{ total?: number }> };
	getBoardArticles?: { list?: PublicRecord[]; metaCounter?: Array<{ total?: number }> };
};

type SitemapEntry = { location: string; lastModified?: string };

const escapeXml = (value: string): string =>
	value.replace(/[<>&'\"]/g, (character) => {
		const entities: Record<string, string> = {
			'<': '&lt;',
			'>': '&gt;',
			'&': '&amp;',
			"'": '&apos;',
			'"': '&quot;',
		};
		return entities[character];
	});

const validDate = (value?: string): string | undefined => {
	if (!value) return undefined;
	const date = new Date(value);
	return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
};

const renderSitemap = (entries: SitemapEntry[]): string => {
	const urls = entries
		.map(({ location, lastModified }) => {
			const lastmod = lastModified ? `\n\t\t<lastmod>${escapeXml(lastModified)}</lastmod>` : '';
			return `\t<url>\n\t\t<loc>${escapeXml(location)}</loc>${lastmod}\n\t</url>`;
		})
		.join('\n');

	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`;
};

const fetchPage = async (graphqlUrl: string, page: number): Promise<PublicContentResponse> => {
	const response = await fetch(graphqlUrl, {
		method: 'POST',
		headers: { 'Content-Type': 'application/json' },
		body: JSON.stringify({
			query: PUBLIC_CONTENT_QUERY,
			variables: {
				input: { page, limit: PAGE_SIZE, sort: 'createdAt', direction: 'DESC', search: {} },
				mentorInput: { page, limit: PAGE_SIZE },
				articleInput: { page, limit: PAGE_SIZE, sort: 'createdAt', direction: 'DESC', search: {} },
			},
		}),
	});

	if (!response.ok) throw new Error(`Sitemap GraphQL request failed with status ${response.status}`);

	const payload = (await response.json()) as { data?: PublicContentResponse; errors?: Array<{ message?: string }> };
	if (!payload.data) throw new Error(payload.errors?.[0]?.message || 'Sitemap GraphQL request returned no data');
	return payload.data;
};

const fetchPublicContent = async (graphqlUrl: string): Promise<PublicContentResponse> => {
	const result: Required<PublicContentResponse> = {
		getProperties: { list: [], metaCounter: [] },
		getMentors: { list: [], metaCounter: [] },
		getBoardArticles: { list: [], metaCounter: [] },
	};

	let page = 1;
	let totalPages = 1;
	do {
		const data = await fetchPage(graphqlUrl, page);
		const collections = ['getProperties', 'getMentors', 'getBoardArticles'] as const;

		for (const collection of collections) {
			result[collection].list?.push(...(data[collection]?.list ?? []));
			if (page === 1) result[collection].metaCounter = data[collection]?.metaCounter ?? [];
		}

		if (page === 1) {
			totalPages = Math.max(
				1,
				...collections.map((collection) =>
					Math.ceil((data[collection]?.metaCounter?.[0]?.total ?? 0) / PAGE_SIZE),
				),
			);
		}
		page += 1;
	} while (page <= totalPages);

	return result;
};

export const getServerSideProps: GetServerSideProps = async ({ res }) => {
	const graphqlUrl = process.env.NEXT_PUBLIC_API_GRAPHQL_URL || process.env.REACT_APP_API_GRAPHQL_URL;
	const entries = new Map<string, SitemapEntry>();
	const addEntry = (path: string, updatedAt?: string) => {
		const location = `${BASE_URL}${path}`;
		entries.set(location, { location, lastModified: validDate(updatedAt) });
	};

	STATIC_ROUTES.forEach((route) => addEntry(route));

	if (graphqlUrl) {
		try {
			const data = await fetchPublicContent(graphqlUrl);
			const memberIds = new Set<string>();

			for (const scholarship of data.getProperties?.list ?? []) {
				if (scholarship._id) addEntry(`/property/detail?id=${encodeURIComponent(scholarship._id)}`, scholarship.updatedAt);
				if (scholarship.memberId) memberIds.add(scholarship.memberId);
			}

			for (const mentor of data.getMentors?.list ?? []) {
				const memberId = mentor.memberId || mentor.member?._id;
				if (!memberId) continue;
				addEntry(`/agent/detail?agentId=${encodeURIComponent(memberId)}`, mentor.updatedAt);
				memberIds.add(memberId);
			}

			for (const article of data.getBoardArticles?.list ?? []) {
				if (article._id && article.articleCategory) {
					addEntry(
						`/community/detail?articleCategory=${encodeURIComponent(article.articleCategory)}&id=${encodeURIComponent(article._id)}`,
						article.updatedAt,
					);
				}
				const memberId = article.memberId || article.memberData?._id;
				if (memberId) memberIds.add(memberId);
			}

			memberIds.forEach((memberId) => addEntry(`/member?memberId=${encodeURIComponent(memberId)}`));
		} catch (error) {
			console.error('Failed to load dynamic sitemap entries:', error);
		}
	}

	res.setHeader('Content-Type', 'application/xml; charset=utf-8');
	res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
	res.write(renderSitemap(Array.from(entries.values())));
	res.end();

	return { props: {} };
};

const Sitemap = () => null;

export default Sitemap;
