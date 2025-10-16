(function ($) {
  "use strict";

  /* -----------------------------------------------------------------
   * NAV LIST
   * -----------------------------------------------------------------
   * Generates an indented list of links from a navigation element.
   * Example use: $('#nav').navList();
   * ----------------------------------------------------------------- */
  $.fn.navList = function () {
    const links = $(this).find("a");
    const output = [];

    links.each(function () {
      const $link = $(this);
      const indent = Math.max(0, $link.parents("li").length - 1);
      const href = $link.attr("href");
      const target = $link.attr("target");

      output.push(`
        <a class="link depth-${indent}"
           ${target ? `target="${target}"` : ""}
           ${href ? `href="${href}"` : ""}>
          <span class="indent-${indent}"></span>
          ${$link.text()}
        </a>
      `);
    });

    return output.join("");
  };

  /* -----------------------------------------------------------------
   * PANEL
   * -----------------------------------------------------------------
   * Converts an element into a sliding panel (sidebar, menu, etc.)
   * ----------------------------------------------------------------- */
  $.fn.panel = function (userConfig) {
    if (this.length === 0) return this;

    // If multiple elements, apply to each
    if (this.length > 1) {
      this.each(function () {
        $(this).panel(userConfig);
      });
      return this;
    }

    const $panel = $(this);
    const $body = $("body");
    const $window = $(window);
    const id = $panel.attr("id");

    const config = $.extend(
      {
        delay: 0,
        hideOnClick: false,
        hideOnEscape: false,
        hideOnSwipe: false,
        resetScroll: false,
        resetForms: false,
        side: null,
        target: $panel,
        visibleClass: "visible",
      },
      userConfig
    );

    if (typeof config.target !== "jQuery") config.target = $(config.target);

    /* --- Hide method --- */
    $panel._hide = function (event) {
      if (!config.target.hasClass(config.visibleClass)) return;

      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }

      config.target.removeClass(config.visibleClass);

      setTimeout(() => {
        if (config.resetScroll) $panel.scrollTop(0);

        if (config.resetForms) {
          $panel.find("form").each(function () {
            this.reset();
          });
        }
      }, config.delay);
    };

    /* --- Vendor fixes --- */
    $panel
      .css("-ms-overflow-style", "-ms-autohiding-scrollbar")
      .css("-webkit-overflow-scrolling", "touch");

    /* --- Hide on click --- */
    if (config.hideOnClick) {
      $panel.find("a").css("-webkit-tap-highlight-color", "rgba(0,0,0,0)");

      $panel.on("click", "a", function (event) {
        const $a = $(this);
        const href = $a.attr("href");
        const target = $a.attr("target");

        if (!href || href === "#" || href === `#${id}`) return;

        event.preventDefault();
        event.stopPropagation();

        $panel._hide();

        setTimeout(() => {
          if (target === "_blank") window.open(href);
          else window.location.href = href;
        }, config.delay + 10);
      });
    }

    /* --- Touch Events (for swipe and scroll control) --- */
    $panel.on("touchstart", (e) => {
      const touch = e.originalEvent.touches[0];
      $panel.touchPosX = touch.pageX;
      $panel.touchPosY = touch.pageY;
    });

    $panel.on("touchmove", (e) => {
      if ($panel.touchPosX === null || $panel.touchPosY === null) return;

      const touch = e.originalEvent.touches[0];
      const diffX = $panel.touchPosX - touch.pageX;
      const diffY = $panel.touchPosY - touch.pageY;
      const panelHeight = $panel.outerHeight();
      const scrollBottom =
        $panel.get(0).scrollHeight - $panel.scrollTop();

      // Swipe hide logic
      if (config.hideOnSwipe) {
        const boundary = 20;
        const delta = 50;
        let shouldHide = false;

        switch (config.side) {
          case "left":
            shouldHide = Math.abs(diffY) < boundary && diffX > delta;
            break;
          case "right":
            shouldHide = Math.abs(diffY) < boundary && diffX < -delta;
            break;
          case "top":
            shouldHide = Math.abs(diffX) < boundary && diffY > delta;
            break;
          case "bottom":
            shouldHide = Math.abs(diffX) < boundary && diffY < -delta;
            break;
        }

        if (shouldHide) {
          $panel.touchPosX = $panel.touchPosY = null;
          $panel._hide();
          return false;
        }
      }

      // Prevent scroll bounce
      if (
        ($panel.scrollTop() < 0 && diffY < 0) ||
        (scrollBottom > panelHeight - 2 &&
          scrollBottom < panelHeight + 2 &&
          diffY > 0)
      ) {
        e.preventDefault();
        e.stopPropagation();
      }
    });

    // Prevent event bubbling inside panel
    $panel.on("click touchend touchstart touchmove", (e) => e.stopPropagation());

    // Hide panel if a link pointing to its ID is clicked
    $panel.on("click", `a[href="#${id}"]`, (e) => {
      e.preventDefault();
      e.stopPropagation();
      config.target.removeClass(config.visibleClass);
    });

    /* --- Body Events --- */
    $body.on("click touchend", (e) => $panel._hide(e));

    // Toggle visibility on click
    $body.on("click", `a[href="#${id}"]`, (e) => {
      e.preventDefault();
      e.stopPropagation();
      config.target.toggleClass(config.visibleClass);
    });

    // Hide on Escape key
    if (config.hideOnEscape) {
      $window.on("keydown", (e) => {
        if (e.keyCode === 27) $panel._hide(e);
      });
    }

    return $panel;
  };

  /* -----------------------------------------------------------------
   * PLACEHOLDER POLYFILL
   * -----------------------------------------------------------------
   * Simulates placeholder attribute for older browsers.
   * ----------------------------------------------------------------- */
  $.fn.placeholder = function () {
    // Skip if browser supports placeholder natively
    if ("placeholder" in document.createElement("input")) return $(this);
    if (this.length === 0) return this;

    if (this.length > 1) {
      this.each(function () {
        $(this).placeholder();
      });
      return this;
    }

    const $form = $(this);

    // Text & Textarea
    $form
      .find("input[type=text], textarea")
      .each(function () {
        const $input = $(this);
        if (!$input.val() || $input.val() === $input.attr("placeholder")) {
          $input
            .addClass("polyfill-placeholder")
            .val($input.attr("placeholder"));
        }
      })
      .on("blur", function () {
        const $input = $(this);
        if (!$input.val()) {
          $input
            .addClass("polyfill-placeholder")
            .val($input.attr("placeholder"));
        }
      })
      .on("focus", function () {
        const $input = $(this);
        if ($input.val() === $input.attr("placeholder")) {
          $input.removeClass("polyfill-placeholder").val("");
        }
      });

    // Password fields
    $form.find('input[type=password]').each(function () {
      const $input = $(this);
      const $clone = $(
        $("<div>")
          .append($input.clone())
          .remove()
          .html()
          .replace(/type="?password"?/i, 'type="text"')
      );

      if ($input.attr("id"))
        $clone.attr("id", `${$input.attr("id")}-polyfill-field`);
      if ($input.attr("name"))
        $clone.attr("name", `${$input.attr("name")}-polyfill-field`);

      $clone
        .addClass("polyfill-placeholder")
        .val($clone.attr("placeholder"))
        .insertAfter($input);

      if ($input.val()) $clone.hide();
      else $input.hide();

      $input.on("blur", () => {
        if (!$input.val()) {
          $input.hide();
          $clone.show();
        }
      });

      $clone
        .on("focus", () => {
          $clone.hide();
          $input.show().focus();
        })
        .on("keypress", () => $clone.val(""));
    });

    // Submit & reset behavior
    $form
      .on("submit", function () {
        $(this)
          .find("input[type=text], input[type=password], textarea")
          .each(function () {
            const $input = $(this);
            if ($input.val() === $input.attr("placeholder")) {
              $input.removeClass("polyfill-placeholder").val("");
            }
          });
      })
      .on("reset", function (e) {
        e.preventDefault();

        $(this)
          .find("select")
          .val($("option:first").val());

        $(this)
          .find("input, textarea")
          .each(function () {
            const $input = $(this);
            $input.removeClass("polyfill-placeholder");

            switch (this.type) {
              case "password":
                const $clone = $(
                  `input[name=${$input.attr("name")}-polyfill-field]`
                );
                $input.val($input.attr("defaultValue"));
                if (!$input.val()) {
                  $input.hide();
                  $clone.show();
                } else {
                  $input.show();
                  $clone.hide();
                }
                break;

              case "text":
              case "textarea":
                $input.val($input.attr("defaultValue"));
                if (!$input.val()) {
                  $input
                    .addClass("polyfill-placeholder")
                    .val($input.attr("placeholder"));
                }
                break;
            }
          });
      });

    return $form;
  };

  /* -----------------------------------------------------------------
   * PRIORITIZE
   * -----------------------------------------------------------------
   * Moves selected elements to the top of their parent containers.
   * Example: $.prioritize('.important', true);
   * ----------------------------------------------------------------- */
  $.prioritize = function ($elements, condition) {
    const key = "__prioritize";
    if (typeof $elements !== "jQuery") $elements = $($elements);

    $elements.each(function () {
      const $el = $(this);
      const $parent = $el.parent();
      if (!$parent.length) return;

      if (!$el.data(key)) {
        if (!condition) return;
        const $prev = $el.prev();
        if (!$prev.length) return;
        $el.prependTo($parent);
        $el.data(key, $prev);
      } else if (!condition) {
        const $prev = $el.data(key);
        $el.insertAfter($prev);
        $el.removeData(key);
      }
    });
  };
})(jQuery);
