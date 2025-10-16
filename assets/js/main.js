/*
 * Spectral by HTML5 UP
 * html5up.net | @ajlkn
 * Free for personal and commercial use under the CCA 3.0 license (html5up.net/license)
 */

// ----------------------------------------------------------
// Initialize Materialize Collapsible (Vanilla JS version)
// ----------------------------------------------------------
document.addEventListener("DOMContentLoaded", function () {
  const elems = document.querySelectorAll(".collapsible");
  const instances = M.Collapsible.init(elems, {}); // Added {} as default options
});

// ----------------------------------------------------------
// Initialize Materialize Collapsible (jQuery version)
// ----------------------------------------------------------
$(document).ready(function () {
  $(".collapsible").collapsible();
});

(function ($) {
  // Cached selectors for efficiency
  const $window = $(window);
  const $body = $("body");
  const $wrapper = $("#page-wrapper");
  const $banner = $("#banner");
  const $header = $("#header");

  // ----------------------------------------------------------
  // Define responsive breakpoints
  // ----------------------------------------------------------
  breakpoints({
    xlarge: ["1281px", "1680px"],
    large: ["981px", "1280px"],
    medium: ["737px", "980px"],
    small: ["481px", "736px"],
    xsmall: [null, "480px"],
  });

  // ----------------------------------------------------------
  // Play initial animations on page load
  // ----------------------------------------------------------
  $window.on("load", function () {
    setTimeout(() => {
      $body.removeClass("is-preload");
    }, 100);
  });

  // ----------------------------------------------------------
  // Mobile device handling
  // ----------------------------------------------------------
  if (browser.mobile) {
    $body.addClass("is-mobile");
  } else {
    // Remove mobile class on large screens
    breakpoints.on(">medium", function () {
      $body.removeClass("is-mobile");
    });

    // Add mobile class on smaller screens
    breakpoints.on("<=medium", function () {
      $body.addClass("is-mobile");
    });
  }

  // ----------------------------------------------------------
  // Smooth scrolling for links with .scrolly class
  // ----------------------------------------------------------
  $(".scrolly").scrolly({
    speed: 1500,
    offset: $header.outerHeight(),
  });

  // ----------------------------------------------------------
  // Slide-out Menu Panel
  // ----------------------------------------------------------
  $("#menu")
    .append('<a href="#menu" class="close"></a>') // Add close button
    .appendTo($body)
    .panel({
      delay: 500,
      hideOnClick: true,
      hideOnSwipe: true,
      resetScroll: true,
      resetForms: true,
      side: "right",
      target: $body,
      visibleClass: "is-menu-visible",
    });

  // ----------------------------------------------------------
  // Header behavior (changes style when banner is in/out of view)
  // ----------------------------------------------------------
  if ($banner.length > 0 && $header.hasClass("alt")) {
    // Trigger scroll events when window resizes
    $window.on("resize", function () {
      $window.trigger("scroll");
    });

    // Use Scrollex plugin for header style changes
    $banner.scrollex({
      bottom: $header.outerHeight() + 1,
      terminate: function () {
        $header.removeClass("alt");
      },
      enter: function () {
        $header.addClass("alt");
      },
      leave: function () {
        $header.removeClass("alt");
      },
    });
  }
})(jQuery);
