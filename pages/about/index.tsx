import React from 'react';
import { NextPage } from 'next';
import Link from 'next/link';
import withLayoutBasic from '../../libs/components/layout/LayoutBasic';
import { Stack, Box } from '@mui/material';

const About: NextPage = () => {
	return (
			<Stack className={'about-page'}>
				<Stack className={'intro'}>
					<Stack className={'container'}>
						<Stack className={'left'}>
							<span className={'eyebrow'}>About Golden Ticket</span>
							<strong>Helping students find clearer paths to global education.</strong>
						</Stack>
						<Stack className={'right'}>
							<p>
								Golden Ticket helps international students discover scholarships, understand opportunities, and
								connect with guidance that makes studying abroad more accessible.
							</p>
							<Stack className={'boxes'}>
								<div className={'box'}>
									<div>
										<img src="/img/icons/garden.svg" alt="" />
									</div>
									<span>Discover scholarships</span>
									<p>Explore opportunities and review the details that matter.</p>
								</div>
								<div className={'box'}>
									<div>
										<img src="/img/icons/keywording.svg" alt="" />
									</div>
									<span>Understand next steps</span>
									<p>Compare requirements and prepare for the application journey.</p>
								</div>
								<div className={'box'}>
									<div>
										<img src="/img/icons/security.svg" alt="" />
									</div>
									<span>Learn from experience</span>
									<p>Find practical guidance from mentors and student stories.</p>
								</div>
							</Stack>
						</Stack>
					</Stack>
				</Stack>
				<Stack className={'statistics'}>
					<Stack className={'container'}>
						<Stack className={'info'}>
							<Box component={'div'}>
								<strong>Clear</strong>
								<p>Opportunity information</p>
							</Box>
							<Box component={'div'}>
								<strong>Practical</strong>
								<p>Guidance for next steps</p>
							</Box>
							<Box component={'div'}>
								<strong>Student-first</strong>
								<p>Discovery designed around learners</p>
							</Box>
						</Stack>
					</Stack>
				</Stack>
				<Stack className={'options'}>
					<Stack className={'container'}>
						<strong>What guides our work</strong>
						<Stack className={'box'}>
							<div className={'icon-box'}>
								<img src="/img/icons/security.svg" alt="" />
							</div>
							<div className={'text-box'}>
								<span>Clear opportunity information</span>
								<p>Present useful details in a format students can explore and compare.</p>
							</div>
						</Stack>
						<Stack className={'box'}>
							<div className={'icon-box'}>
								<img src="/img/icons/keywording.svg" alt="" />
							</div>
							<div className={'text-box'}>
								<span>Practical guidance</span>
								<p>Connect discovery with understandable steps and shared experience.</p>
							</div>
						</Stack>
						<Stack className={'box'}>
							<div className={'icon-box'}>
								<img src="/img/icons/investment.svg" alt="" />
							</div>
							<div className={'text-box'}>
								<span>Student-first discovery</span>
								<p>Keep the search focused on the questions students need to answer.</p>
							</div>
						</Stack>
						<Link className={'btn'} href={'/property'}>
							Explore Scholarships
							<img src="/img/icons/rightup.svg" alt="" />
						</Link>
					</Stack>
				</Stack>
				<Stack className={'help'}>
					<Stack className={'container'}>
						<Box component={'div'} className={'left'}>
							<strong>Ready to explore?</strong>
							<p>Browse current opportunities or visit the Help Center for guidance.</p>
						</Box>
						<Box component={'div'} className={'right'}>
							<Link className={'white'} href={'/cs'}>
								Visit Help Center
								<img src="/img/icons/rightup.svg" alt="" />
							</Link>
							<Link className={'black'} href={'/property'}>Explore Scholarships</Link>
						</Box>
					</Stack>
				</Stack>
			</Stack>
		);
};

export default withLayoutBasic(About);
