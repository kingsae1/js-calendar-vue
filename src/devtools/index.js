window.chrome.devtools.panels.create('Yellow Calendar', 'icons/16.png', 'pages/panel.html', function(panel) {
  /* eslint-disable no-console */
  console.log('hello from callback', panel)
})
