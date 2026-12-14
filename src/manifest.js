module.exports = {
  name: 'Yellow Calendar',
  version: '1.0.0',
  description: 'Yellowlab Calendar',
  author: 'seewan.park',
  manifest_version: 3,
  icons: { '16': 'icons/16.png', '48': 'icons/48.png', '128': 'icons/128.png' },
  // 최소 권한 원칙: 실제로 사용하는 권한만 선언한다.
  // 기능 추가 시 필요한 권한만 개별적으로 추가할 것 (README의 "보안 가이드" 참고).
  permissions: ['storage', 'downloads'],
  action: {
    default_title: 'Yellow Calendar',
    default_popup: 'pages/popup.html',
    default_icon: { '16': 'icons/16.png', '48': 'icons/48.png' },
  },
  background: {
    service_worker: 'js/background.js',
  },
  devtools_page: 'pages/devtools.html',
  options_page: 'pages/options.html',
  content_scripts: [
    {
      js: ['js/inject.js'],
      run_at: 'document_end',
      matches: ['http://*/*', 'https://*/*'],
      all_frames: false,
    },
  ],
  // 'unsafe-eval' 및 원격 스크립트를 허용하지 않는다.
  content_security_policy: {
    extension_pages: "script-src 'self'; object-src 'self'",
  },
  web_accessible_resources: [
    {
      resources: ['js/content.js'],
      matches: ['http://*/*', 'https://*/*'],
    },
  ],
}
