import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useReactiveVar } from '@apollo/client';
import { ForumRounded, HomeRounded, PersonRounded, SchoolRounded } from '@mui/icons-material';
import { userVar } from '../../apollo/store';
import BackToTop from './BackToTop';
import Chat from './Chat';
import { useTranslation } from 'next-i18next';

const PublicFloatingControls = () => {
	const controlsRef = useRef<HTMLDivElement>(null);
	const router = useRouter();
	const user = useReactiveVar(userVar);
	const { t } = useTranslation('common');
	const [novaOpen, setNovaOpen] = useState(false);
	const profileHref = user?._id ? '/mypage' : '/account/join';
	const isActive = (pathname: string) =>
		pathname === '/' ? router.pathname === '/' : router.pathname === pathname || router.pathname.startsWith(`${pathname}/`);

	useEffect(() => setNovaOpen(false), [router.pathname]);

	useEffect(() => {
		const controls = controlsRef.current;
		const footer = document.getElementById('footer');
		if (!controls || !footer) return undefined;

		let animationFrame = 0;
		const updateFooterLift = () => {
			animationFrame = 0;
			const footerTop = footer.getBoundingClientRect().top;
			const visibleFooterHeight = Math.max(0, window.innerHeight - footerTop);
			controls.style.setProperty('--floating-footer-lift', `${visibleFooterHeight}px`);
		};
		const scheduleUpdate = () => {
			if (!animationFrame) animationFrame = window.requestAnimationFrame(updateFooterLift);
		};

		scheduleUpdate();
		window.addEventListener('scroll', scheduleUpdate, { passive: true });
		window.addEventListener('resize', scheduleUpdate);

		const resizeObserver = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(scheduleUpdate) : null;
		resizeObserver?.observe(footer);

		return () => {
			window.removeEventListener('scroll', scheduleUpdate);
			window.removeEventListener('resize', scheduleUpdate);
			resizeObserver?.disconnect();
			if (animationFrame) window.cancelAnimationFrame(animationFrame);
		};
	}, []);

	return (
		<>
			<div className="public-floating-actions" ref={controlsRef}>
				<BackToTop />
				<Chat mobileOpen={novaOpen} onMobileOpenChange={setNovaOpen} />
			</div>
			<nav className={`mobile-bottom-navigation ${novaOpen ? 'is-hidden' : ''}`} aria-label={t('Mobile navigation')} aria-hidden={novaOpen}>
				<Link href="/" className={isActive('/') ? 'is-active' : undefined}><HomeRounded /><span>{t('Home')}</span></Link>
				<Link href="/property" className={isActive('/property') ? 'is-active' : undefined}><SchoolRounded /><span>{t('Scholarships')}</span></Link>
				<button type="button" className="mobile-nova-action" onClick={() => setNovaOpen(true)} aria-label={t('Open Nova chat')} aria-expanded={novaOpen}><img className="mobile-nova-icon" src="/img/hero/Ai robot.svg" alt="" aria-hidden="true" /><span>Nova</span></button>
				<Link href="/community" className={isActive('/community') ? 'is-active' : undefined}><ForumRounded /><span>{t('Community')}</span></Link>
				<Link href={profileHref} className={isActive('/mypage') || isActive('/member') || isActive('/account') ? 'is-active' : undefined}><PersonRounded /><span>{t('Profile')}</span></Link>
			</nav>
		</>
	);
};

export default PublicFloatingControls;
