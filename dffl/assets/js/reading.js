/* Native links, details and scrollable tables work independently of this file. */
(() => {
	'use strict';

	const article = document.querySelector('.dffl-reading > article');
	if (!article) return;

	// A film's still picture can weigh more than the article. It comes when the reader is a screen and a half away.
	const films = article.querySelectorAll('video[data-poster]'), still = v => { v.poster = v.dataset.poster; v.removeAttribute('data-poster'); };
	if (window.IntersectionObserver) {
		const near = new IntersectionObserver(all => all.forEach(e => { if (e.isIntersecting) { still(e.target); near.unobserve(e.target); } }), {rootMargin: '150% 0px'});
		films.forEach(v => near.observe(v));
	} else films.forEach(still);

	const sharing = article.querySelector('.dffl-share');
	if (sharing) {
		const copy = sharing.querySelector('[data-copy]');
		const share = sharing.querySelector('[data-share]');
		const field = sharing.querySelector('input');
		const label = copy.querySelector('span');
		const original = label.textContent;
		const url = sharing.dataset.link;
		let timer;

		const selectLink = () => {
			field.hidden = false;
			field.focus();
			field.select();
		};
		copy.addEventListener('click', async () => {
			try {
				await navigator.clipboard.writeText(url);
				field.hidden = true;
				label.textContent = copy.dataset.done;
				clearTimeout(timer);
				timer = setTimeout(() => { label.textContent = original; }, 2200);
			} catch {
				selectLink();
			}
		});
		if (navigator.share) {
			share.hidden = false;
			share.addEventListener('click', async () => {
				try {
					await navigator.share({ title: article.querySelector('h1').textContent, url });
				} catch (error) {
					if (error.name !== 'AbortError') selectLink();
				}
			});
		}
		sharing.hidden = false;
	}

	// Step through real column boundaries, including unequal column widths.
	for (const tools of article.querySelectorAll('.dffl-table-tools')) {
		const [previous, next] = tools.querySelectorAll('button');
		const region = document.getElementById(previous.getAttribute('aria-controls'));
		const table = region?.querySelector('table');
		if (!table?.tHead) continue;

		const direction = getComputedStyle(region).direction === 'rtl' ? -1 : 1;
		let stops = [];
		let max = 0;
		function update() {
			const x = Math.abs(region.scrollLeft);
			previous.setAttribute('aria-disabled', String(x <= 1));
			next.setAttribute('aria-disabled', String(x >= max - 1));
		}
		function measure() {
			const cells = Array.from(table.tHead.rows[0].cells);
			max = Math.max(0, region.scrollWidth - region.clientWidth);
			const gutter = cells[0].offsetWidth;
			region.style.scrollPaddingInlineStart = gutter + 'px';
			let stop = 0;
			stops = [0];
			for (const cell of cells.slice(1)) {
				stop += cell.getBoundingClientRect().width;
				if (stop < max) stops.push(stop);
			}
			stops.push(max);
			tools.hidden = max <= 1;
			update();
		}
		function step(forward) {
			const x = Math.abs(region.scrollLeft);
			const target = forward ? stops.find(n => n > x + 1) : stops.slice().reverse().find(n => n < x - 1);
			if (target !== undefined) region.scrollLeft = direction * target;
		}
		previous.addEventListener('click', () => step(false));
		next.addEventListener('click', () => step(true));
		region.addEventListener('keydown', event => {
			if (event.target !== region || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
			switch (event.key) {
				case 'Home': region.scrollLeft = 0; break;
				case 'End': region.scrollLeft = direction * max; break;
				case 'ArrowLeft': step(direction < 0); break;
				case 'ArrowRight': step(direction > 0); break;
				default: return;
			}
			event.preventDefault();
		});
		region.addEventListener('scroll', update, { passive: true });
		measure();
		if ('ResizeObserver' in window) {
			const observer = new ResizeObserver(measure);
			observer.observe(region);
			observer.observe(table);
		} else {
			window.addEventListener('resize', measure);
		}
	}

	const contents = article.querySelector('.dffl-contents');
	const progress = article.querySelector('.dffl-progress');
	if (!contents && !progress) return;
	const body = article.querySelector('.dffl-reading-body');
	const prose = body.querySelector('.dffl-prose');
	const wide = matchMedia('(min-width: 64rem)');
	const links = Array.from(article.querySelectorAll('.dffl-contents ol a'));
	const headings = links.map(link => document.getElementById(decodeURIComponent(link.hash.slice(1))));
	const nav = contents?.querySelector('nav');
	if (contents) {
		const setOpen = () => { contents.open = wide.matches; };
		setOpen();
		wide.addEventListener('change', setOpen);
		body.classList.add('is-enhanced');
		contents.addEventListener('click', event => {
			if (!wide.matches && event.target.closest('a')) contents.open = false;
		});
		contents.addEventListener('keydown', event => {
			if (event.key !== 'Escape' || !contents.open) return;
			contents.open = false;
			contents.querySelector('summary').focus();
		});
	}
	if (progress) progress.hidden = false;

	let frame = 0;
	let active = -1;
	let start = 0;
	let end = 0;
	let positions = [];
	function paint() {
		frame = 0;
		const y = window.scrollY;
		if (progress) {
			const read = Math.max(0, Math.min(1, (y - start) / Math.max(1, end - start)));
			progress.style.setProperty('--read', read.toFixed(4));
			progress.setAttribute('aria-valuenow', String(Math.round(read * 100)));
		}
		let section = -1;
		for (const position of positions) {
			if (position > y) break;
			section++;
		}
		if (y >= end && links.length) section = links.length - 1;
		if (section === active) return;

		if (links[active]) links[active].removeAttribute('aria-current');
		active = section;
		const link = links[active];
		if (!link) return;
		link.setAttribute('aria-current', 'location');
		if (wide.matches && contents.open && !nav.contains(document.activeElement)) {
			const top = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
			if (top < 0) nav.scrollTop += top;
			else if (top + link.offsetHeight > nav.clientHeight) nav.scrollTop += top + link.offsetHeight - nav.clientHeight;
		}
	}
	function requestPaint() {
		if (!frame) frame = requestAnimationFrame(paint);
	}
	function measureReading() {
		const y = window.scrollY;
		const bounds = prose.getBoundingClientRect();
		const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
		const offset = padding + ((headings[0] && parseFloat(getComputedStyle(headings[0]).scrollMarginTop)) || 0);
		start = Math.max(0, bounds.top + y - Math.max(offset, window.innerHeight * .4));
		end = Math.max(start + 1, bounds.bottom + y - window.innerHeight * .9);
		positions = headings.map(heading => heading ? heading.getBoundingClientRect().top + y - offset - 12 : Infinity);
		requestPaint();
	}
	window.addEventListener('scroll', requestPaint, { passive: true });
	window.addEventListener('resize', measureReading);
	window.addEventListener('load', measureReading);
	if ('ResizeObserver' in window) new ResizeObserver(measureReading).observe(article);
	measureReading();
})();
