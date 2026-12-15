<?php
/**
 * HBW Theme - Child Theme Functions
 *
 * Custom child theme for Habersham Beverage Warehouse.
 * Built on BB Theme by CNR.
 *
 * @package HBW_Theme
 * @version 1.0.2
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

// Enqueue hero video fallback in <head> (not footer) so it can strip
// Beaver Builder's background <video> before it starts downloading on
// touch devices / iPad. See hbw-hero-fallback.js and style.css section 8.
add_action( 'wp_enqueue_scripts', 'hbw_enqueue_hero_fallback', 20 );
function hbw_enqueue_hero_fallback() {
    wp_enqueue_script(
        'hbw-hero-fallback',
        get_stylesheet_directory_uri() . '/hbw-hero-fallback.js',
        array(),
        wp_get_theme()->get( 'Version' ),
        false
    );
}
