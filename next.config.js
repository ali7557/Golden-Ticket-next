/** @type {import('next').NextConfig} */
const graphqlUrl = process.env.NEXT_PUBLIC_API_GRAPHQL_URL || process.env.REACT_APP_API_GRAPHQL_URL || '';
const backendStaticBaseUrl = (process.env.REACT_APP_API_URL || graphqlUrl.replace(/\/graphql\/?$/, '')).replace(
	/\/+$/,
	'',
);

const assertProductionUrl = (name, value) => {
	if (!value) throw new Error(`${name} is required for a production build.`);

	let parsed;
	try {
		parsed = new URL(value);
	} catch {
		throw new Error(`${name} must be an absolute URL.`);
	}

	if (parsed.protocol !== 'https:') throw new Error(`${name} must use HTTPS in production.`);
	if (['localhost', '127.0.0.1', '::1'].includes(parsed.hostname)) {
		throw new Error(`${name} cannot point to localhost in production.`);
	}
};

if (process.env.npm_lifecycle_event === 'build') {
	assertProductionUrl('NEXT_PUBLIC_API_GRAPHQL_URL', graphqlUrl);
	assertProductionUrl('REACT_APP_API_URL', backendStaticBaseUrl);
}

const nextConfig = {
	reactStrictMode: true,
	async headers() {
		return [
			{
				source: '/account/join',
				headers: [
					{
						key: 'Cross-Origin-Opener-Policy',
						value: 'same-origin-allow-popups',
					},
				],
			},
		];
	},
	devIndicators: {
		buildActivity: false,
	},
	env: {
		REACT_APP_API_URL: backendStaticBaseUrl,
		REACT_APP_API_GRAPHQL_URL: graphqlUrl,
	},
};

const { i18n } = require('./next-i18next.config');
nextConfig.i18n = i18n;

module.exports = nextConfig;
