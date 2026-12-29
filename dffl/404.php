<?php get_header(); ?>
<main class="wrap tide-feed is-lost" id="main" tabindex="-1">
<p class="eyebrow">404</p>
<h1 class="headline"><?php esc_html_e( 'Off the chart', 'dffl' ); ?></h1>
<p><?php esc_html_e( 'We couldn’t find that page. Search the journal or head back to the latest stories.', 'dffl' ); ?></p>
<?php get_search_form(); ?>
<a href="<?php echo esc_url( dffl_journal_url() ); ?>" class="text-link"><?php echo dffl_icon( 'arrow-left' ); ?> <?php esc_html_e( 'Back to the journal', 'dffl' ); ?></a>
<div class="torch-lost js-only"></div>
</main>
<?php get_footer(); ?>
