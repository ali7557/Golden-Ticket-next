import React, { CSSProperties, PointerEvent, useCallback, useEffect, useRef, useState } from 'react';

export interface HeroCarouselSlide {
	src: string;
	alt: string;
	background: string;
	width: number;
	height: number;
	presentation?: {
		objectPosition?: string;
		scale?: number;
	};
}

export interface HeroCarouselProps {
	slides?: HeroCarouselSlide[];
	autoplayInterval?: number;
	transitionDuration?: number;
}

type SlideRole = 'active' | 'previous' | 'next' | 'far-previous' | 'far-next';
type HeroImageProps = React.ImgHTMLAttributes<HTMLImageElement> & {
	fetchpriority?: 'high' | 'low' | 'auto';
};

const DEFAULT_SLIDES: HeroCarouselSlide[] = [
	{
		src: '/img/hero/main1.webp',
		alt: 'Student holding notebooks and a passport',
		background: '#d38a00',
		width: 780,
		height: 1280,
	},
	{
		src: '/img/hero/main2.webp',
		alt: 'Student holding a yellow folder',
		background: '#075b8b',
		width: 780,
		height: 1280,
	},
	{
		src: '/img/hero/main3.webp',
		alt: 'Student holding notebooks and raising a pencil',
		background: '#8ccfe0',
		width: 600,
		height: 600,
	},
	{
		src: '/img/hero/main4.webp',
		alt: 'Student wearing a hijab and carrying study folders',
		background: '#96515a',
		width: 780,
		height: 1280,
	},
	{
		src: '/img/hero/main5.webp',
		alt: 'Student holding notebooks and a laptop',
		background: '#33346e',
		width: 780,
		height: 1280,
	},
];

const getSlideRole = (slideIndex: number, activeIndex: number, slideCount: number): SlideRole => {
	const forwardDistance = (slideIndex - activeIndex + slideCount) % slideCount;

	if (forwardDistance === 0) return 'active';
	if (forwardDistance === 1) return 'next';
	if (forwardDistance === slideCount - 1) return 'previous';
	if (forwardDistance <= Math.floor(slideCount / 2)) return 'far-next';
	return 'far-previous';
};

const HeroCarousel = ({
	slides = DEFAULT_SLIDES,
	autoplayInterval = 5000,
	transitionDuration = 800,
}: HeroCarouselProps) => {
	const [activeIndex, setActiveIndex] = useState(0);
	const [isHovered, setIsHovered] = useState(false);
	const [isFocused, setIsFocused] = useState(false);
	const [isInteracting, setIsInteracting] = useState(false);
	const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
	const pointerStartX = useRef<number | null>(null);
	const carouselRef = useRef<HTMLDivElement>(null);
	const slideCount = slides.length;

	const showPrevious = useCallback(() => {
		setActiveIndex((current) => (current - 1 + slideCount) % slideCount);
	}, [slideCount]);

	const showNext = useCallback(() => {
		setActiveIndex((current) => (current + 1) % slideCount);
	}, [slideCount]);

	useEffect(() => {
		const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
		const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);

		updateMotionPreference();
		mediaQuery.addEventListener('change', updateMotionPreference);
		return () => mediaQuery.removeEventListener('change', updateMotionPreference);
	}, []);

	useEffect(() => {
		if (slideCount < 2 || isHovered || isFocused || isInteracting || prefersReducedMotion) return;

		const timer = window.setTimeout(showNext, autoplayInterval);
		return () => window.clearTimeout(timer);
	}, [activeIndex, autoplayInterval, isFocused, isHovered, isInteracting, prefersReducedMotion, showNext, slideCount]);

	const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
		if (!event.isPrimary) return;
		pointerStartX.current = event.clientX;
		setIsInteracting(true);
		event.currentTarget.setPointerCapture?.(event.pointerId);
	};

	const finishPointerInteraction = (event: PointerEvent<HTMLDivElement>) => {
		if (!event.isPrimary || pointerStartX.current === null) return;

		const distance = event.clientX - pointerStartX.current;
		pointerStartX.current = null;
		setIsInteracting(false);

		if (Math.abs(distance) < 44) return;
		if (distance > 0) showPrevious();
		else showNext();
	};

	const cancelPointerInteraction = () => {
		pointerStartX.current = null;
		setIsInteracting(false);
	};

	const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
		if (event.key === 'ArrowLeft') {
			event.preventDefault();
			showPrevious();
		}
		if (event.key === 'ArrowRight') {
			event.preventDefault();
			showNext();
		}
	};

	const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
		if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setIsFocused(false);
	};

	if (!slideCount) return null;

	const transitionStyles = {
		'--hero-carousel-duration': `${prefersReducedMotion ? 1 : transitionDuration}ms`,
	} as CSSProperties;

	return (
		<div
			ref={carouselRef}
			className="hero-carousel"
			role="region"
			aria-roledescription="carousel"
			aria-label="Student success stories"
			tabIndex={0}
			style={transitionStyles}
			onKeyDown={handleKeyDown}
			onMouseEnter={() => setIsHovered(true)}
			onMouseLeave={() => setIsHovered(false)}
			onFocusCapture={() => setIsFocused(true)}
			onBlurCapture={handleBlur}
			onPointerDown={handlePointerDown}
			onPointerUp={finishPointerInteraction}
			onPointerCancel={cancelPointerInteraction}
		>
			<div className="hero-carousel-stage">
				{slides.map((slide, index) => {
					const role = getSlideRole(index, activeIndex, slideCount);
					const isActive = role === 'active';
					const imagePriorityProps: HeroImageProps = isActive && index === 0 ? { fetchpriority: 'high' } : {};
					const slidePresentation = {
						'--hero-slide-bg': slide.background,
						'--hero-slide-scale': slide.presentation?.scale ?? 1,
						'--hero-slide-hover-scale': (slide.presentation?.scale ?? 1) * 1.04,
						'--hero-slide-position': slide.presentation?.objectPosition ?? 'center',
					} as CSSProperties;

					return (
						<div
							className={`hero-carousel-slide hero-carousel-slide-${role}`}
							style={slidePresentation}
							aria-hidden={!isActive}
							key={slide.src}
						>
							<img
								src={slide.src}
								alt={isActive ? slide.alt : ''}
								width={slide.width}
								height={slide.height}
								loading={index === 0 ? 'eager' : 'lazy'}
								decoding="async"
								draggable={false}
								{...imagePriorityProps}
							/>
						</div>
					);
				})}
			</div>

			<div className="hero-carousel-stat hero-carousel-stat-scholarships" aria-hidden="true">
				<strong>12,000+</strong>
				<span>Scholarships</span>
			</div>
			<div className="hero-carousel-stat hero-carousel-stat-countries" aria-hidden="true">
				<strong>180+</strong>
				<span>Countries</span>
			</div>

			<div className="hero-carousel-footer">
				<div className="hero-carousel-controls">
					<button type="button" className="hero-carousel-arrow" onClick={showPrevious} aria-label="Previous student">
						<span aria-hidden="true">←</span>
					</button>
					<div className="hero-carousel-pagination" aria-label="Choose a student">
						{slides.map((slide, index) => (
							<button
								type="button"
								className={`hero-carousel-dot${index === activeIndex ? ' is-active' : ''}`}
								onClick={() => setActiveIndex(index)}
								aria-label={`Show student ${index + 1} of ${slideCount}`}
								aria-current={index === activeIndex ? 'true' : undefined}
								key={slide.src}
							/>
						))}
					</div>
					<button type="button" className="hero-carousel-arrow" onClick={showNext} aria-label="Next student">
						<span aria-hidden="true">→</span>
					</button>
				</div>
			</div>

			<p className="hero-carousel-status" aria-live="polite" aria-atomic="true">
				Student {activeIndex + 1} of {slideCount}
			</p>
		</div>
	);
};

export default HeroCarousel;
