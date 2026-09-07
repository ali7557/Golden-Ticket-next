/** @type {import('next').NextConfig} */
const graphqlUrl = process.env.NEXT_PUBLIC_API_GRAPHQL_URL || process.env.REACT_APP_API_GRAPHQL_URL || '';
const backendStaticBaseUrl = (process.env.REACT_APP_API_URL || graphqlUrl.replace(/\/graphql\/?$/, '')).replace(
	/\/+$/,
	'',
);

const nextConfig = {
	reactStrictMode: true,
	devIndicators: {
		buildActivity: false,
	},
	env: {
		REACT_APP_API_URL: backendStaticBaseUrl,
		REACT_APP_API_GRAPHQL_URL: graphqlUrl,
		REACT_APP_API_WS: process.env.REACT_APP_API_WS || process.env.NEXT_PUBLIC_API_WS || '',
	},
};

const { i18n } = require('./next-i18next.config');
nextConfig.i18n = i18n;

module.exports = nextConfig;
