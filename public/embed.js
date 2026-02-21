(function () {
  'use strict';

  var APP_URL = 'https://packaging.iluminaalimentos.com';

  // Detect self-hosted URL from script tag
  var scripts = document.getElementsByTagName('script');
  for (var i = 0; i < scripts.length; i++) {
    var src = scripts[i].src || '';
    if (src.indexOf('embed.js') !== -1) {
      APP_URL = src.replace('/embed.js', '').replace(/\/$/, '');
      break;
    }
  }

  var overlay = null;
  var iframe = null;
  var btn = null;

  function createStyles() {
    var style = document.createElement('style');
    style.textContent = [
      '#ilumina-widget-btn {',
      '  position: fixed;',
      '  bottom: 24px;',
      '  right: 24px;',
      '  width: 60px;',
      '  height: 60px;',
      '  border-radius: 50%;',
      '  background: #2D6A4F;',
      '  color: white;',
      '  border: none;',
      '  cursor: pointer;',
      '  box-shadow: 0 4px 20px rgba(45,106,79,0.4);',
      '  z-index: 9998;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  transition: transform 0.2s, box-shadow 0.2s;',
      '  font-size: 24px;',
      '}',
      '#ilumina-widget-btn:hover {',
      '  transform: scale(1.1);',
      '  box-shadow: 0 6px 28px rgba(45,106,79,0.5);',
      '}',
      '#ilumina-widget-overlay {',
      '  position: fixed;',
      '  inset: 0;',
      '  background: rgba(0,0,0,0.5);',
      '  z-index: 9999;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  opacity: 0;',
      '  transition: opacity 0.25s;',
      '  pointer-events: none;',
      '}',
      '#ilumina-widget-overlay.open {',
      '  opacity: 1;',
      '  pointer-events: all;',
      '}',
      '#ilumina-widget-modal {',
      '  background: white;',
      '  border-radius: 16px;',
      '  overflow: hidden;',
      '  width: min(680px, 95vw);',
      '  height: min(720px, 92vh);',
      '  box-shadow: 0 24px 80px rgba(0,0,0,0.3);',
      '  display: flex;',
      '  flex-direction: column;',
      '  position: relative;',
      '}',
      '#ilumina-widget-iframe {',
      '  flex: 1;',
      '  border: none;',
      '  width: 100%;',
      '}',
      '#ilumina-widget-close {',
      '  position: absolute;',
      '  top: 12px;',
      '  right: 12px;',
      '  width: 32px;',
      '  height: 32px;',
      '  border-radius: 50%;',
      '  background: rgba(0,0,0,0.1);',
      '  border: none;',
      '  cursor: pointer;',
      '  font-size: 16px;',
      '  color: #555;',
      '  z-index: 10;',
      '  display: flex;',
      '  align-items: center;',
      '  justify-content: center;',
      '  transition: background 0.2s;',
      '}',
      '#ilumina-widget-close:hover { background: rgba(0,0,0,0.2); }',
    ].join('\n');
    document.head.appendChild(style);
  }

  function open() {
    if (!overlay) init();
    overlay.classList.add('open');
    if (!iframe.src) {
      iframe.src = APP_URL + '/widget';
    }
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function init() {
    createStyles();

    // Floating button
    btn = document.createElement('button');
    btn.id = 'ilumina-widget-btn';
    btn.title = 'Diseña tu empaque';
    btn.innerHTML = '🎨';
    btn.addEventListener('click', open);
    document.body.appendChild(btn);

    // Overlay
    overlay = document.createElement('div');
    overlay.id = 'ilumina-widget-overlay';
    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    // Modal
    var modal = document.createElement('div');
    modal.id = 'ilumina-widget-modal';

    // Close button
    var closeBtn = document.createElement('button');
    closeBtn.id = 'ilumina-widget-close';
    closeBtn.innerHTML = '✕';
    closeBtn.addEventListener('click', close);
    modal.appendChild(closeBtn);

    // iframe
    iframe = document.createElement('iframe');
    iframe.id = 'ilumina-widget-iframe';
    iframe.allow = 'clipboard-write';
    modal.appendChild(iframe);

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // ESC key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') close();
    });

    // postMessage from iframe
    window.addEventListener('message', function (e) {
      if (e.data === 'ilumina:close') close();
    });
  }

  // Public API
  window.IluminaWidget = {
    open: open,
    close: close,
  };

  // Auto-initialize on DOMContentLoaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
