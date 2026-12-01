/*
 * Main-gallery-only enhancement for P025.
 *
 * The native <video> remains the playback source so selected-paper.js keeps
 * ownership of motion preferences, visibility handling, playback rate, and
 * loading.  This file draws a lightweight canvas view over it for the first,
 * mostly-white line-art section.  The modal intentionally keeps its native
 * video element and controls.
 */
(function () {
  'use strict';

  var state = null;
  var FRAME_INTERVAL = 1000 / 12;
  var MAX_WIDTH = 480;

  function isNearWhite(data, offset) {
    var r = data[offset];
    var g = data[offset + 1];
    var b = data[offset + 2];
    return r >= 245 && g >= 245 && b >= 245 && Math.max(r, g, b) - Math.min(r, g, b) < 15;
  }

  function positionRatio(value, fallback) {
    var match = String(value || '').match(/([-+]?[\d.]+)%/);
    return match ? Math.min(1, Math.max(0, Number(match[1]) / 100)) : fallback;
  }

  function drawMediaCover(context, source, sourceWidth, sourceHeight, width, height, fit, objectPosition) {
    if (!sourceWidth || !sourceHeight) throw new Error('Media dimensions are not ready.');

    var sourceRatio = sourceWidth / sourceHeight;
    var targetRatio = width / height;
    var sx = 0;
    var sy = 0;
    var sw = sourceWidth;
    var sh = sourceHeight;

    // Match the gallery video’s existing object-fit behavior before its CSS
    // transform is applied to the canvas.
    if (fit === 'contain') {
      var containScale = Math.min(width / sourceWidth, height / sourceHeight);
      var containWidth = sourceWidth * containScale;
      var containHeight = sourceHeight * containScale;
      var containX = positionRatio(String(objectPosition || '').split(/\s+/)[0], 0.5);
      var containY = positionRatio(String(objectPosition || '').split(/\s+/)[1], 0.5);
      context.drawImage(source, (width - containWidth) * containX, (height - containHeight) * containY, containWidth, containHeight);
      return;
    }
    var position = String(objectPosition || '50% 50%').split(/\s+/);
    var positionX = positionRatio(position[0], 0.5);
    var positionY = positionRatio(position[1], 0.5);
    if (sourceRatio > targetRatio) {
      sw = sourceHeight * targetRatio;
      sx = (sourceWidth - sw) * positionX;
    } else if (sourceRatio < targetRatio) {
      sh = sourceWidth / targetRatio;
      sy = (sourceHeight - sh) * positionY;
    }
    context.drawImage(source, sx, sy, sw, sh, 0, 0, width, height);
  }

  function edgeConnectedWhiteToAlpha(imageData) {
    var data = imageData.data;
    var width = imageData.width;
    var height = imageData.height;
    var pixels = width * height;
    var queue = new Int32Array(pixels);
    var queued = new Uint8Array(pixels);
    var head = 0;
    var tail = 0;

    function enqueue(index) {
      if (queued[index] || !isNearWhite(data, index * 4)) return;
      queued[index] = 1;
      queue[tail++] = index;
    }

    for (var x = 0; x < width; x++) {
      enqueue(x);
      enqueue((height - 1) * width + x);
    }
    for (var y = 1; y < height - 1; y++) {
      enqueue(y * width);
      enqueue(y * width + width - 1);
    }

    while (head < tail) {
      var index = queue[head++];
      var offset = index * 4;
      data[offset + 3] = 0;
      var px = index % width;
      var py = (index - px) / width;
      if (px > 0) enqueue(index - 1);
      if (px + 1 < width) enqueue(index + 1);
      if (py > 0) enqueue(index - width);
      if (py + 1 < height) enqueue(index + width);
    }
    return imageData;
  }

  function fallback(reason) {
    if (!state || state.fallback) return;
    state.fallback = true;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    state.canvas.remove();
    state.source.classList.remove('paper-video-source');
    state.source.classList.add('media');
    Object.assign(state.source.style, state.previousStyle);
    // Keep a useful diagnostic for the owner without disrupting visitors.
    state.source.dataset.paperFallback = reason || 'true';
  }

  function currentMedia() {
    if (state.source.readyState >= 2 && state.source.videoWidth && state.source.videoHeight) {
      return { node: state.source, width: state.source.videoWidth, height: state.source.videoHeight };
    }
    if (state.poster && state.poster.complete && state.poster.naturalWidth && state.poster.naturalHeight) {
      return { node: state.poster, width: state.poster.naturalWidth, height: state.poster.naturalHeight };
    }
    return null;
  }

  function currentPresentation() {
    // The editor updates inline styles on canvas.media. Read them each time
    // instead of keeping the initial video fit/position snapshot.
    var canvasStyle = getComputedStyle(state.canvas);
    var sourceStyle = getComputedStyle(state.source);
    var fit = state.canvas.style.objectFit || state.source.style.objectFit || canvasStyle.objectFit || sourceStyle.objectFit || 'cover';
    if (fit === 'fill') fit = 'cover';
    return {
      fit: fit,
      position: state.canvas.style.objectPosition || canvasStyle.objectPosition || state.source.style.objectPosition || sourceStyle.objectPosition || '50% 50%'
    };
  }

  function renderFrame() {
    if (!state || state.destroyed || state.fallback) return false;
    var media = currentMedia();
    if (!media) return false;
    var rect = state.frame.getBoundingClientRect();
    var displayWidth = Math.max(1, Math.round(rect.width));
    var displayHeight = Math.max(1, Math.round(rect.height));
    var width = Math.min(MAX_WIDTH, displayWidth);
    var height = Math.max(1, Math.round(displayHeight * (width / displayWidth)));
    if (state.canvas.width !== width || state.canvas.height !== height) {
      state.canvas.width = width;
      state.canvas.height = height;
    }
    var context = state.context;
    var presentation = currentPresentation();
    context.clearRect(0, 0, width, height);
    drawMediaCover(context, media.node, media.width, media.height, width, height, presentation.fit, presentation.position);
    var frame = context.getImageData(0, 0, width, height);
    var white = 0;
    for (var offset = 0; offset < frame.data.length; offset += 4) {
      if (isNearWhite(frame.data, offset)) white++;
    }
    // Actual footage often contains white clothing or objects. Only make
    // alpha when the frame is overwhelmingly white, as in the line art.
    if (white / (width * height) > 0.60) {
      state.canvas.dataset.paperAlpha = 'lineart';
      context.clearRect(0, 0, width, height);
      context.putImageData(edgeConnectedWhiteToAlpha(frame), 0, 0);
    } else {
      state.canvas.dataset.paperAlpha = 'footage';
    }
    return true;
  }

  function drawOnce() {
    if (!state || state.destroyed || state.fallback || document.hidden || state.raf) return;
    state.once = true;
    state.raf = requestAnimationFrame(function () {
      if (!state) return;
      state.raf = 0;
      state.once = false;
      try {
        renderFrame();
        if (state && !state.source.paused) schedule();
      } catch (error) {
        fallback(error && error.message);
      }
    });
  }

  function paintFrame(now) {
    if (!state || state.destroyed || state.fallback || document.hidden || state.source.paused) {
      if (state) state.raf = 0;
      return;
    }
    if (now - state.lastFrame >= FRAME_INTERVAL) {
      state.lastFrame = now;
      try {
        renderFrame();
      } catch (error) {
        fallback(error && error.message);
        return;
      }
    }
    state.raf = requestAnimationFrame(paintFrame);
  }

  function schedule() {
    if (!state || state.destroyed || state.fallback || state.raf || document.hidden || state.source.paused) return;
    state.raf = requestAnimationFrame(paintFrame);
  }

  function init() {
    if (state && !state.destroyed) return state;
    var tile = document.querySelector('.work[data-work="P025"]');
    var frame = tile && tile.querySelector('.cover');
    var source = frame && frame.querySelector('video.media');
    if (!tile || !frame || !source) return null;

    try {
      var canvas = document.createElement('canvas');
      var context = canvas.getContext('2d', { alpha: true });
      if (!context) throw new Error('Canvas 2D context is unavailable.');
      canvas.className = 'media paper-video-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      canvas.style.cssText = 'display:block;width:100%;height:100%;pointer-events:none;background:transparent;';

      var previousStyle = {
        position: source.style.position,
        width: source.style.width,
        height: source.style.height,
        opacity: source.style.opacity,
        pointerEvents: source.style.pointerEvents,
        clipPath: source.style.clipPath,
        inset: source.style.inset
      };
      source.classList.remove('media');
      source.classList.add('paper-video-source');
      Object.assign(source.style, {
        position: 'absolute', inset: '0', width: '1px', height: '1px',
        opacity: '0', pointerEvents: 'none', clipPath: 'inset(50%)'
      });
      frame.insertBefore(canvas, source);
      var poster = new Image();
      poster.decoding = 'async';
      poster.src = source.poster;

      state = {
        tile: tile,
        frame: frame,
        source: source,
        canvas: canvas,
        context: context,
        poster: poster,
        previousStyle: previousStyle,
        raf: 0,
        lastFrame: -FRAME_INTERVAL,
        destroyed: false,
        fallback: false,
        once: false,
        resize: null
      };
      ['playing', 'timeupdate'].forEach(function (eventName) {
        source.addEventListener(eventName, schedule);
      });
      ['loadeddata', 'loadedmetadata', 'seeked'].forEach(function (eventName) {
        source.addEventListener(eventName, drawOnce);
      });
      poster.addEventListener('load', drawOnce);
      source.addEventListener('pause', function () {
        if (state && state.raf) {
          cancelAnimationFrame(state.raf);
          state.raf = 0;
        }
        drawOnce();
      });
      state.resize = new ResizeObserver(drawOnce);
      state.resize.observe(frame);
      document.addEventListener('visibilitychange', function () {
        if (document.hidden && state && state.raf) {
          cancelAnimationFrame(state.raf);
          state.raf = 0;
        } else {
          if (state && state.source.paused) drawOnce();
          else schedule();
        }
      });
      canvas.dataset.paperAlpha = 'footage';
      drawOnce();
      schedule();
      return state;
    } catch (error) {
      if (state) fallback(error && error.message);
      return null;
    }
  }

  function teardown() {
    if (!state) return;
    state.destroyed = true;
    if (state.raf) cancelAnimationFrame(state.raf);
    if (state.resize) state.resize.disconnect();
    if (!state.fallback && state.canvas.isConnected) {
      state.canvas.remove();
      state.source.classList.remove('paper-video-source');
      state.source.classList.add('media');
      Object.assign(state.source.style, state.previousStyle);
    }
    state = null;
  }

  window.PortfolioVideoPaper = { init: init, teardown: teardown };
}());
