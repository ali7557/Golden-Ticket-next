import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { Stack, Box } from '@mui/material';
import { serverSideTranslations } from 'next-i18next/serverSideTranslations';
import { useTranslation } from 'next-i18next';

export const getStaticProps = async ({ locale }: any) => ({
	props: { ...(await serverSideTranslations(locale, ['common'])) },
});

const About: NextPage = () => {
	const { t } = useTranslation('common');
	return (
			<Stack className={'about-page'}>
				<Stack className={'intro'}>
					<Stack className={'container'}>
						<Stack className={'left'}>
							<span className={'eyebrow'}>{t('About Golden Ticket')}</span>
							<strong>{t('Helping students find clearer paths to global education.')}</strong>
						</Stack>
						<Stack className={'right'}>
							<p>
								{t('Golden Ticket helps international students discover scholarships, understand opportunities, and connect with guidance that makes studying abroad more accessible.')}
							</p>
							<Stack className={'boxes'}>
								<div className={'box'}>
									<div>
										<img src="/img/icons/garden.svg" alt="" />
									</div>
								<span>{t('Discover scholarships')}</span>
								<p>{t('Explore opportunities and review the details that matter.')}</p>
								</div>
								<div className={'box'}>
									<div>
										<img src="/img/icons/keywording.svg" alt="" />
									</div>
								<span>{t('Understand next steps')}</span>
								<p>{t('Compare requirements and prepare for the application journey.')}</p>
								</div>
								<div className={'box'}>
									<div>
										<img src="/img/icons/security.svg" alt="" />
									</div>
								<span>{t('Learn from experience')}</span>
								<p>{t('Find practical guidance from mentors and student stories.')}</p>
								</div>
							</Stack>
						</Stack>
					</Stack>
				</Stack>
				<Stack className={'statistics'}>
					<Stack className={'container'}>
						<Stack className={'info'}>
							<Box component={'div'}>
								<strong>{t('Clear')}</strong>
								<p>{t('Opportunity information')}</p>
							</Box>
							<Box component={'div'}>
								<strong>{t('Practical')}</strong>
								<p>{t('Guidance for next steps')}</p>
							</Box>
							<Box component={'div'}>
								<strong>{t('Student-first')}</strong>
								<p>{t('Discovery designed around learners')}</p>
							</Box>
						</Stack>
					</Stack>
				</Stack>
				<Stack className={'options'}>
					<Stack className={'container'}>
						<strong>{t('What guides our work')}</strong>
						<Stack className={'box'}>
							<div className={'icon-box'}>
								<img src="/img/icons/security.svg" alt="" />
							</div>
							<div className={'text-box'}>
								<span>{t('Clear opportunity information')}</span>
								<p>{t('Present useful details in a format students can explore and compare.')}</p>
							</div>
						</Stack>
						<Stack className={'box'}>
							<div className={'icon-box'}>
								<img src="/img/icons/keywording.svg" alt="" />
							</div>
							<div className={'text-box'}>
								<span>{t('Practical guidance')}</span>
								<p>{t('Connect discovery with understandable steps and shared experience.')}</p>
							</div>
						</Stack>
						<Stack className={'box'}>
							<div className={'icon-box'}>
								<img src="/img/icons/investment.svg" alt="" />
							</div>
							<div className={'text-box'}>
								<span>{t('Student-first discovery')}</span>
								<p>{t('Keep the search focused on the questions students need to answer.')}</p>
							</div>
						</Stack>
						<Link className={'btn'} href={'/property'}>
							{t('Explore Scholarships')}
							<img src="/img/icons/rightup.svg" alt="" />
						</Link>
					</Stack>
				</Stack>
				<Stack className={'help'}>
					<Stack className={'container'}>
						<Box component={'div'} className={'left'}>
							<strong>{t('Ready to explore?')}</strong>
							<p>{t('Browse current opportunities or visit the Help Center for guidance.')}</p>
						</Box>
						<Box component={'div'} className={'right'}>
							<Link className={'white'} href={'/cs'}>
								{t('Visit Help Center')}
								<img src="/img/icons/rightup.svg" alt="" />
							</Link>
							<Link className={'black'} href={'/property'}>{t('Explore Scholarships')}</Link>
						</Box>
					</Stack>
				</Stack>
			</Stack>
		);
};

export default withLayoutBasic(About);
