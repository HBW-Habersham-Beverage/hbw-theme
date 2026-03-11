<?php
/**
 * HBW Theme - Child Theme Functions
 *
 * Custom child theme for Habersham Beverage Warehouse.
 * Built on BB Theme by CNR.
 *
 * @package HBW_Theme
 * @version 1.0.0
 */

// Enqueue parent + child styles
add_action( 'wp_enqueue_scripts', 'hbw_enqueue_styles' );
function hbw_enqueue_styles() {
    wp_enqueue_style( 'bb-theme', get_template_directory_uri() . '/style.css' );
    wp_enqueue_style(
        'hbw-theme',
        get_stylesheet_uri(),
        array( 'bb-theme' ),
        wp_get_theme()->get( 'Version' )
    );
}
