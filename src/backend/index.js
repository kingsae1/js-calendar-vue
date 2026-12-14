// MV3 서비스 워커: window / DOM / URL.createObjectURL 을 사용할 수 없다.
const ALLOWED_PROTOCOLS = ['https:', 'data:']

function isSafeUrl(url) {
  try {
    return ALLOWED_PROTOCOLS.includes(new URL(url).protocol)
  } catch (e) {
    return false
  }
}

// 파일명에서 경로 탐색 문자(../, 절대경로 등)를 제거한다.
function sanitizeFilename(filename) {
  return String(filename || 'download')
    .replace(/[\\/]+/g, '_')
    .replace(/^\.+/, '')
    // eslint-disable-next-line no-control-regex
    .replace(/[<>:"|?*\x00-\x1f]/g, '_') || 'download'
}

export function downloadFile(options = {}) {
  const url = options.url ||
    'data:text/plain;charset=utf-8,' + encodeURIComponent(options.content || '')
  if (!isSafeUrl(url)) {
    return Promise.reject(new Error('Blocked download from insecure or unsupported URL'))
  }
  return chrome.downloads.download({
    url,
    filename: sanitizeFilename(options.filename),
    saveAs: true,
  })
}

// 확장 페이지(popup, options, app)에서 온 요청만 처리한다.
// 콘텐츠 스크립트는 sender.url 이 웹 페이지 주소이므로 거부된다.
function isExtensionPage(sender) {
  return sender.id === chrome.runtime.id &&
    typeof sender.url === 'string' &&
    sender.url.startsWith(chrome.runtime.getURL(''))
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!isExtensionPage(sender)) return false
  if (message && message.type === 'download') {
    downloadFile(message.payload)
      .then(downloadId => sendResponse({ ok: true, downloadId }))
      .catch(err => sendResponse({ ok: false, error: err.message }))
    return true
  }
  return false
})
