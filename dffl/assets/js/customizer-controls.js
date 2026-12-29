/* Enhance only the DFFL panel. WordPress owns preview refresh, changesets and publishing. */
( function ( api, config ) {
	'use strict';

	const { defaults, labels } = config;

	function element( tag, className, text ) {
		const node = document.createElement( tag );
		node.className = className;
		if ( text ) node.textContent = text;
		return node;
	}

	function addSearch( panel, controls ) {
		const pane = panel.contentContainer[ 0 ];
		const box = element( 'li', 'dffl-finder' );
		const search = element( 'input', 'widefat' );
		const output = element( 'div', 'dffl-matches' );
		const status = element( 'div', 'screen-reader-text' );
		search.type = 'search';
		search.placeholder = labels.find;
		search.setAttribute( 'aria-label', labels.find );
		search.autocomplete = 'off';
		status.setAttribute( 'role', 'status' );
		box.append( search, status, output );
		pane.querySelector( '.panel-meta' ).after( box );

		const core = [ 'blogname', 'blogdescription', 'site_icon', 'custom_logo', 'custom_css', 'show_on_front' ]
			.map( id => api.control( id ) ).filter( control => control && control.active.get() && api.section( control.section() ) );
		const items = controls.concat( core ).map( control => {
			const title = api.section( control.section() ).params.title;
			const label = control.params.label;
			const keywords = [ label, title, control.params.description, control.id.replace( /^dffl_/, '' ).replace( /_/g, ' ' ) ].join( ' ' ).toLocaleLowerCase();
			return { control, title, label, keywords };
		} );

		function find() {
			const query = search.value.toLocaleLowerCase().trim().split( /\s+/ );
			const active = Boolean( query[ 0 ] );
			pane.classList.toggle( 'dffl-filtering', active );
			output.replaceChildren();
			status.textContent = '';
			if ( ! active ) return;
			const matches = items.filter( item => ! item.control.container[ 0 ].hidden && query.every( word => item.keywords.includes( word ) ) );
			status.textContent = matches.length ? labels.matches.replace( '%d', matches.length ) : labels.empty;
			if ( ! matches.length ) output.append( element( 'p', '', labels.empty ) );
			matches.forEach( item => {
				const button = element( 'button', 'dffl-result', item.label );
				button.type = 'button';
				button.append( element( 'small', '', item.title ) );
				button.addEventListener( 'click', () => {
					search.value = '';
					find();
					item.control.focus();
				} );
				output.append( button );
			} );
		}

		search.addEventListener( 'input', find );
		search.addEventListener( 'keydown', event => {
			if ( 'Enter' === event.key ) {
				event.preventDefault();
				output.querySelector( 'button' )?.click();
			} else if ( 'Escape' === event.key && search.value ) {
				event.stopPropagation();
				event.preventDefault();
				search.value = '';
				find();
			}
		} );
	}

	// Move only the preview frame, preserving WordPress's draft and URL checks.
	function addPreviewLinks( section ) {
		const id = section.id.slice( 5 );
		const options = section.contentContainer[ 0 ].querySelector( '.customize-section-description' );
		const destinations = [];
		if ( [ 'cover', 'journal', 'dives', 'colors', 'layout', 'motion' ].includes( id ) ) destinations.push( 'journal' );
		if ( [ 'articles', 'colors', 'layout' ].includes( id ) ) destinations.push( 'article' );
		destinations.forEach( key => {
			if ( ! config[ key ] ) return;
			const button = element( 'button', 'button dffl-preview-link', labels[ key ] );
			const current = api.previewer.previewUrl;
			const update = value => { button.hidden = value === config[ key ]; };
			button.type = 'button';
			button.addEventListener( 'click', () => current.set( config[ key ] ) );
			current.bind( update );
			update( current.get() );
			options.append( button );
		} );
	}

	function addReset( section, controls ) {
		const button = element( 'button', 'button-link dffl-restore', labels.restore );
		button.type = 'button';
		const changed = control => {
			const expected = defaults[ control.id ];
			const current = control.setting.get();
			if ( 'media' === control.params.type && ! current ) return false;
			if ( 'color' === control.params.type ) return current.toUpperCase() !== expected.toUpperCase();
			return String( expected ) !== String( current );
		};
		const update = () => {
			button.disabled = ! controls.some( changed );
		};
		button.addEventListener( 'click', () => {
			if ( ! window.confirm( labels.confirm.replace( '%s', section.params.title ) ) ) return;
			controls.filter( changed ).forEach( control => control.setting.set( defaults[ control.id ] ) );
		} );
		controls.forEach( control => control.setting.bind( update ) );
		section.contentContainer[ 0 ].querySelector( '.customize-section-description' ).append( button );
		update();
	}

	// Keep the native number input available for exact values and validation.
	function addRange( control ) {
		const number = control.container[ 0 ].querySelector( 'input[type="number"]' );
		if ( ! number ) return;
		const range = element( 'input', 'dffl-range' );
		range.type = 'range';
		range.min = number.min;
		range.max = number.max;
		range.step = number.step;
		range.value = number.value;
		range.setAttribute( 'aria-label', control.params.label );
		range.addEventListener( 'input', () => control.setting.set( range.value ) );
		control.setting.bind( value => { range.value = value; } );
		const wrapper = element( 'div', 'dffl-number' );
		number.before( wrapper );
		wrapper.append( number, range );
	}

	// Relative luminance for opaque sRGB colors.
	function luminance( hex ) {
		const full = hex.length === 4 ? hex.slice( 1 ).split( '' ).map( digit => digit + digit ).join( '' ) : hex.slice( 1 );
		const [ r, g, b ] = full.match( /../g ).map( pair => {
			const channel = parseInt( pair, 16 ) / 255;
			return channel <= 0.04045 ? channel / 12.92 : ( ( channel + 0.055 ) / 1.055 ) ** 2.4;
		} );
		return 0.2126 * r + 0.7152 * g + 0.0722 * b;
	}

	function addContrast( section ) {
		const info = element( 'li', 'dffl-ratios' );
		info.append( element( 'strong', '', labels.contrast ) );
		const status = element( 'div', 'dffl-rating' );
		status.setAttribute( 'aria-live', 'polite' );
		info.append( status );
		section.contentContainer[ 0 ].querySelector( '.section-meta' ).after( info );
		const pairs = [
			[ 'abyss', 'paper', labels.text ],
			[ 'deep_teal', 'paper', labels.light ],
			[ 'shallow_water', 'abyss', labels.dark ],
			[ 'abyss', 'signal', labels.button ],
		];
		const color = key => {
			const id = 'dffl_' + key;
			const hex = api( id ).get();
			return /^#(?:[a-f0-9]{3}){1,2}$/i.test( hex ) ? hex : defaults[ id ];
		};
		function update() {
			status.replaceChildren();
			pairs.forEach( ( [ foreground, background, label ] ) => {
				const ink = color( foreground );
				const fill = color( background );
				const a = luminance( ink );
				const b = luminance( fill );
				const ratio = ( Math.max( a, b ) + 0.05 ) / ( Math.min( a, b ) + 0.05 );
				const row = element( 'div', 'dffl-pair' );
				const sample = element( 'span', 'dffl-sample', 'Aa' );
				sample.setAttribute( 'aria-hidden', 'true' );
				sample.style.color = ink;
				sample.style.backgroundColor = fill;
				const value = element( 'strong', '', ( Math.floor( ratio * 100 ) / 100 ).toFixed( 2 ) + '∶1' );
				if ( ratio < 4.5 ) {
					value.classList.add( 'dffl-low' );
					value.prepend( labels.low + ' ' );
				}
				row.append( sample, document.createTextNode( label ), value );
				status.append( row );
			} );
		}
		[ ...new Set( pairs.flatMap( pair => pair.slice( 0, 2 ) ) ) ].forEach( key => api( 'dffl_' + key ).bind( update ) );
		update();
	}

	api.bind( 'ready', () => {
		const panel = api.panel( 'dffl_tides' );
		if ( ! panel ) return;
		api( 'dffl_show_dive_strip', setting => {
			const showDetails = visible => {
				[ 'dffl_show_profile', 'dffl_use_live_dives' ].forEach( id => {
					api.control( id, control => control.container.prop( 'hidden', ! visible ) );
				} );
			};
			showDetails( setting.get() );
			setting.bind( showDetails );
		} );
		const icons = {
			header: 'menu', cover: 'cover-image', journal: 'screenoptions', dives: 'location-alt',
			articles: 'media-document', colors: 'art', layout: 'editor-textcolor', motion: 'controls-play', footer: 'align-full-width',
		};
		const all = [];
		panel.sections().forEach( section => {
			const controls = section.controls().filter( control => Object.prototype.hasOwnProperty.call( defaults, control.id ) );
			if ( ! controls.length ) return;
			all.push( ...controls );
			const name = icons[ section.id.slice( 5 ) ];
			if ( name ) {
				const icon = element( 'span', 'dashicons dashicons-' + name );
				icon.setAttribute( 'aria-hidden', 'true' );
				const head = section.headContainer[ 0 ];
				const title = head.querySelector( '.accordion-trigger' ) || head.querySelector( '.accordion-section-title' );
				title?.prepend( icon );
			}
			section.contentContainer.addClass( 'dffl-options' );
			addPreviewLinks( section );
			addReset( section, controls );
			if ( 'dffl_colors' === section.id ) addContrast( section );
			controls.filter( control => control.params.type === 'number' ).forEach( addRange );
		} );
		addSearch( panel, all );
	} );
} )( wp.customize, window.dfflControls );
