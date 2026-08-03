import { NextPage } from 'next';
import useDeviceDetect from '../libs/hooks/useDeviceDetect';
import withLayoutMain from '../libs/components/layout/LayoutHome';
import CommunityBoards from '../libs/components/homepage/CommunityBoards';
import TopAgents from '../libs/components/homepage/TopAgents';
import Events from '../libs/components/homepage/Events';
import { Stack } from '@mui/material';
import DiscoverFuture from '../libs/components/homepage/DiscoverFuture';
import FeaturedScholarships from '../libs/components/homepage/FeaturedScholarships';
import LeadingUniversities from '../libs/components/homepage/LeadingUniversities';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';

export const getStaticProps = async ({ locale }: any) => ({
	props: {
		...(await serverSideTranslations(locale, ['common'])),
	},
});

const Home: NextPage = () => {
	const device = useDeviceDetect();
	const leadingUniversities = <LeadingUniversities />;

	if (device === 'mobile') {
		return (
			<Stack className={'home-page'}>
				<FeaturedScholarships />
				<DiscoverFuture />
				{leadingUniversities}
				<TopAgents />
				<Events />
				<CommunityBoards />
			</Stack>
		);
	} else {
		return (
			<Stack className={'home-page'}>
				<FeaturedScholarships />
				<DiscoverFuture />
				{leadingUniversities}
				<TopAgents />
				<Events />
				<CommunityBoards />
			</Stack>
		);
	}
};

export default withLayoutMain(Home);
