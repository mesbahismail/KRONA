'use client';

import { KRONA_TITLE_FONT_WEIGHT } from '@/lib/kronaTypography';

import * as React from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Box, IconButton, Sheet, Typography } from '@mui/joy';
import {
	KRONA_MOBILE_BOTTOM_TABS,
	KRONA_MOBILE_MORE_ITEMS,
	KRONA_MOBILE_MORE_TAB,
} from '@/lib/kronaAppNav';
import {
	KRONA_TEAM_MOBILE_BOTTOM_TABS,
	KRONA_TEAM_MOBILE_MORE_ITEMS,
} from '@/lib/teams/nav';
import { useTeamMode } from '@/components/teams/TeamModeContext';
import { kronaActionDrawerSx } from '@/lib/kronaStyles';

function isTabActive(pathname: string, path: string): boolean {
	if (path === '/' || path === '/team') return pathname === path;
	return pathname === path || pathname.startsWith(`${path}/`);
}

const MIN_EXPANDED_TAB_WIDTH_PX = 108;

export default function MobileAppTabBar() {
	const pathname = usePathname();
	const router = useRouter();
	const { mode } = useTeamMode();
	const gradientId = `tab-gradient-${React.useId().replace(/:/g, '')}`;
	const iconStroke = `url(#${gradientId})`;
	const bottomTabs =
		mode === 'team'
			? KRONA_TEAM_MOBILE_BOTTOM_TABS
			: KRONA_MOBILE_BOTTOM_TABS;
	const moreItems =
		mode === 'team'
			? KRONA_TEAM_MOBILE_MORE_ITEMS
			: KRONA_MOBILE_MORE_ITEMS;
	const baseTabSlots = bottomTabs.length + 1;
	const [moreOpen, setMoreOpen] = React.useState(false);
	const [navElement, setNavElement] = React.useState<HTMLElement | null>(null);
	const [availableTabSlots, setAvailableTabSlots] = React.useState(baseTabSlots);
	const navRef = React.useCallback((node: HTMLElement | null) => {
		setNavElement(node);
	}, []);

	React.useEffect(() => {
		setMoreOpen(false);
	}, [pathname]);

	React.useEffect(() => {
		setAvailableTabSlots((previous) =>
			Math.max(previous, baseTabSlots) === previous
				? previous
				: Math.max(previous, baseTabSlots),
		);
	}, [baseTabSlots]);

	React.useEffect(() => {
		if (!navElement) return;
		const updateCapacity = () => {
			const innerWidth = Math.max(0, navElement.clientWidth - 32);
			const slots = Math.max(
				baseTabSlots,
				Math.floor(innerWidth / MIN_EXPANDED_TAB_WIDTH_PX),
			);
			setAvailableTabSlots((previous) => (previous === slots ? previous : slots));
		};
		updateCapacity();
		const observer = new ResizeObserver(updateCapacity);
		observer.observe(navElement);
		return () => observer.disconnect();
	}, [navElement, baseTabSlots]);

	const totalDestinationCount = bottomTabs.length + moreItems.length;
	const needsMoreTab = availableTabSlots < totalDestinationCount;
	const promotedCount = Math.max(
		0,
		Math.min(
			moreItems.length,
			availableTabSlots - bottomTabs.length - (needsMoreTab ? 1 : 0),
		),
	);
	const visibleTabs = [
		...bottomTabs,
		...moreItems.slice(0, promotedCount),
	];
	const hiddenMoreItems = moreItems.slice(promotedCount);
	const moreActive = hiddenMoreItems.some(
		({ path }) => isTabActive(pathname, path),
	);
	const drawerOpen = needsMoreTab && moreOpen;

	/* Shown only at phone widths via `.krona-mobile-tab-bar` in globals.css,
	   so the server render already matches the viewport (no flash). */
	return (
		<div className="krona-mobile-tab-bar">
			{/* Styled like the side rail (`.krona-mobile-tab-nav` / `.krona-mobile-tab`
			    in globals.css): same surface, icons, glow and gradient marker. */}
			<nav ref={navRef} aria-label="App navigation" className="krona-mobile-tab-nav">
				<svg
					width="0"
					height="0"
					aria-hidden="true"
					className="krona-rail-gradient-defs"
				>
					<defs>
						<linearGradient
							id={gradientId}
							gradientUnits="userSpaceOnUse"
							x1="2"
							y1="22"
							x2="22"
							y2="2"
						>
							<stop offset="0%" stopColor="var(--krona-accent-stop-0)" />
							<stop offset="34%" stopColor="var(--krona-accent-stop-34)" />
							<stop offset="68%" stopColor="var(--krona-accent-stop-68)" />
							<stop offset="100%" stopColor="var(--krona-accent-stop-100)" />
						</linearGradient>
					</defs>
				</svg>
				<div
					className="krona-mobile-tab-grid"
					style={{
						gridTemplateColumns: `repeat(${visibleTabs.length + (needsMoreTab ? 1 : 0)}, minmax(0, 1fr))`,
					}}
				>
					{visibleTabs.map(({ path, label, icon: Icon }) => {
						const active = isTabActive(pathname, path);
						return (
							<Link
								key={path}
								href={path}
								className="krona-mobile-tab"
								aria-current={active ? 'page' : undefined}
								data-active={active}
							>
								<Icon
									size={22}
									stroke={active ? iconStroke : 'currentColor'}
									strokeWidth={1.8}
									aria-hidden="true"
								/>
								<span className="krona-mobile-tab-label">{label}</span>
							</Link>
						);
					})}

					{needsMoreTab ? (
						<button
							type="button"
							className="krona-mobile-tab"
							aria-expanded={moreOpen}
							aria-haspopup="dialog"
							data-active={moreActive || moreOpen}
							onClick={() => setMoreOpen(true)}
						>
							<KRONA_MOBILE_MORE_TAB.icon
								size={22}
								stroke={moreActive || moreOpen ? iconStroke : 'currentColor'}
								strokeWidth={1.8}
								aria-hidden="true"
							/>
							<span className="krona-mobile-tab-label">
								{KRONA_MOBILE_MORE_TAB.label}
							</span>
						</button>
					) : null}
				</div>
			</nav>

			{drawerOpen ? (
				<Box
					role="presentation"
					onClick={() => setMoreOpen(false)}
					sx={{
						position: 'fixed',
						left: 0,
						right: 'var(--krona-ai-panel-width, 0px)',
						top: 0,
						bottom: 0,
						zIndex: 1260,
						bgcolor: 'rgba(0,0,0,0.45)',
					}}
				/>
			) : null}

			<Sheet
				role="dialog"
				aria-label="More navigation"
				aria-hidden={!drawerOpen}
				sx={{
					position: 'fixed',
					left: 0,
					right: 'var(--krona-ai-panel-width, 0px)',
					bottom: 0,
					zIndex: 1270,
					borderRadius: '24px 24px 0 0',
					pb: 'calc(16px + env(safe-area-inset-bottom, 0px))',
					pt: 1.5,
					px: 2,
					transform: drawerOpen ? 'translateY(0)' : 'translateY(100%)',
					/* Hidden once closed so its links leave the tab order. */
					visibility: drawerOpen ? 'visible' : 'hidden',
					transition: `transform 0.28s ease, visibility 0s linear ${drawerOpen ? '0s' : '0.28s'}`,
					...kronaActionDrawerSx,
				}}
			>
				<Box
					sx={{
						width: 40,
						height: 4,
						borderRadius: 999,
						bgcolor: 'var(--krona-surface-border)',
						mx: 'auto',
						mb: 1.5,
					}}
				/>
				<Typography level="title-sm" sx={{ mb: 1.5, px: 0.5, fontWeight: KRONA_TITLE_FONT_WEIGHT }}>
					More
				</Typography>
				<Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
					{hiddenMoreItems.map(({ path, label, icon: Icon }) => {
						const active = isTabActive(pathname, path);
						return (
							<Box
								key={path}
								component="button"
								type="button"
								aria-label={label}
								onClick={() => {
									setMoreOpen(false);
									router.push(path);
								}}
								sx={{
									position: 'relative',
									display: 'flex',
									alignItems: 'center',
									gap: 1.25,
									width: '100%',
									border: 'none',
									borderRadius: '16px',
									px: 1.5,
									py: 1.25,
									cursor: 'pointer',
									fontFamily: 'inherit',
									textAlign: 'left',
									color: active ? '#fff' : 'var(--krona-text)',
									background: active
										? 'var(--krona-accent-gradient)'
										: 'transparent',
									'&:hover': {
										background: active
											? 'var(--krona-accent-gradient-hover)'
											: 'var(--krona-secondary-bg)',
									},
								}}
							>
								<Icon
									size={18}
									aria-hidden
									color={active ? '#fff' : 'currentColor'}
									opacity={1}
								/>
								<Typography
									level="body-sm"
									sx={{
										fontWeight: 600,
										color: active ? '#fff' : 'var(--krona-text)',
										opacity: 1,
									}}
								>
									{label}
								</Typography>
							</Box>
						);
					})}
				</Box>
				<IconButton
					aria-label="Close menu"
					onClick={() => setMoreOpen(false)}
					sx={{
						position: 'absolute',
						top: 12,
						right: 12,
						color: 'var(--krona-text-muted)',
					}}
				>
					✕
				</IconButton>
			</Sheet>
		</div>
	);
}
