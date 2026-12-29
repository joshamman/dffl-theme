<form role="search" class="tide-form" method="get" action="<?php echo esc_url( home_url( '/' ) ); ?>">
	<label><span class="screen-reader-text"><?php esc_html_e( 'Search for', 'dffl' ); ?></span>
	<input type="search" placeholder="<?php esc_attr_e( 'Search articles…', 'dffl' ); ?>" value="<?php echo get_search_query(); ?>" name="s" required></label>
	<button type="submit" class="button"><?php echo dffl_icon( 'search' ); ?><?php esc_html_e( 'Search', 'dffl' ); ?></button>
</form>
