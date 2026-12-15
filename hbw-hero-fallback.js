/*
 * HBW hero video fallback.
 *
 * Beaver Builder injects the homepage background <video> (63MB MP4) via JS
 * unless its UA regex thinks the device is mobile. iPadOS Safari sends a
 * desktop Macintosh UA, so _isMobile() is false on iPad and the video
 * downloads/plays even though the row is set to "video on mobile: no".
 *
 * This script (enqueued in <head>, before BB's footer scripts) removes
 * any injected background video on touch-primary / iPad / reduced-motion
 * devices and tags <html> with .hbw-hero-photo-fallback so style.css
 * section 8 shows the photo hero row instead. No-op on desktop.
 */
(function () {
  'use strict';

  var coarse = window.matchMedia('(hover: none) and (pointer: coarse)');
  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // iPadOS 13+ sends a desktop UA; a "Mac" with multi-touch is an iPad.
  function isIPadWithDesktopUA() {
    return navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  }

  function fallbackActive() {
    return coarse.matches || reducedMotion.matches || isIPadWithDesktopUA();
  }

  function stripBgVideos() {
    if (!fallbackActive()) {
      return;
    }
    document.documentElement.classList.add('hbw-hero-photo-fallback');

    var wraps = document.querySelectorAll('.fl-bg-video');
    Array.prototype.forEach.call(wraps, function (wrap) {
      var videos = wrap.querySelectorAll('video');
      Array.prototype.forEach.call(videos, function (video) {
        try { video.pause(); } catch (e) { /* already stopped */ }
        video.removeAttribute('src');
        Array.prototype.forEach.call(
          video.querySelectorAll('source'),
          function (source) { source.removeAttribute('src'); }
        );
        if (video.parentNode) {
          video.parentNode.removeChild(video);
        }
      });
      var playPause = wrap.querySelector('.fl-bg-video-play-pause');
      if (playPause) {
        playPause.style.display = 'none';
      }
    });
  }

  function mutationAddsVideo(mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var added = mutations[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var node = added[j];
        if (node.nodeType !== 1) {
          continue;
        }
        if (node.tagName === 'VIDEO' ||
            (node.querySelector && node.querySelector('video'))) {
          return true;
        }
      }
    }
    return false;
  }

  // BB appends the <video> on jQuery ready, which can run just before or
  // just after window load. Strip it as soon as it appears, and keep
  // watching for a while after load so a late insert is still caught.
  var WATCH_AFTER_LOAD_MS = 10000;
  var observer = null;
  if ('MutationObserver' in window && document.documentElement) {
    observer = new MutationObserver(function (mutations) {
      if (fallbackActive() && mutationAddsVideo(mutations)) {
        stripBgVideos();
      }
    });
    observer.observe(document.documentElement, { childList: true, subtree: true });
  }

  function stopWatching() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
    stripBgVideos();
  }

  stripBgVideos();
  document.addEventListener('DOMContentLoaded', stripBgVideos);
  window.addEventListener('load', function () {
    stripBgVideos();
    window.setTimeout(stopWatching, WATCH_AFTER_LOAD_MS);
  });

  // Rotation / settings change (e.g. iPad gains/loses a trackpad).
  [coarse, reducedMotion].forEach(function (mq) {
    if (mq.addEventListener) {
      mq.addEventListener('change', stripBgVideos);
    } else if (mq.addListener) {
      mq.addListener(stripBgVideos);
    }
  });
})();
