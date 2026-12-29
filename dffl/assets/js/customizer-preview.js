/* Live CSS only. PHP renders structural changes through the standard preview. */
( function ( api, rules ) {
	'use strict';

	// Keep the same cascade as the published theme, including child styles and Additional CSS.
	const sheet = document.getElementById( 'dffl-site-inline-css' )?.sheet;
	const root = document.documentElement;
	const style = Array.from( sheet?.cssRules || [] ).find( row => row.style?.getPropertyValue( '--dffl-abyss' ) )?.style || root.style;
	const globalCSS = document.getElementById( 'global-styles-inline-css' )?.sheet;
	const presets = Array.from( globalCSS?.cssRules || [] ).filter( row => row.selectorText === ':root' );
	const normalize = value => value.trim().toLowerCase().replace( /'/g, '"' );

	Object.entries( rules ).forEach( ( [ key, rule ] ) => {
		// Respect any preset that a plugin has already customized independently.
		const preset = rule.preset && presets.find( row => row.style.getPropertyValue( rule.preset ) )?.style;
		const current = normalize( style.getPropertyValue( rule.name ) );
		const blockValue = value => key === 'container' && value === '1280px' ? '80rem' : value;
		const linked = preset && normalize( preset.getPropertyValue( rule.preset ) ) === blockValue( current );
		api( 'dffl_' + key, setting => {
			setting.bind( value => {
				let result;
				if ( rule.fonts ) {
					result = Object.prototype.hasOwnProperty.call( rule.fonts, value ) ? rule.fonts[ value ] : rule.fonts[ rule.default ];
				} else if ( rule.unit ) {
					const size = Number( value );
					if ( value === '' || ! Number.isInteger( size ) || size < rule.min || size > rule.max ) {
						return;
					}
					result = ( rule.unit === 'rem' ? size / 16 : size ) + rule.unit;
				} else {
					result = /^#(?:[a-f0-9]{3}){1,2}$/i.test( value ) ? value : rule.default;
				}
				style.setProperty( rule.name, result );
				if ( linked ) preset.setProperty( rule.preset, blockValue( result ) );
			} );
		} );
	} );
} )( wp.customize, window.dfflPreviewRules );
