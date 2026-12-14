// 페이지 컨텍스트에 확장 스크립트를 주입한다.
// 주입된 스크립트는 페이지와 같은 권한으로 실행되므로 민감한 데이터나 chrome API를 다루지 말 것.
var root = document.head || document.documentElement
if (root) {
  var script = document.createElement('script')
  script.src = window.chrome.runtime.getURL('js/content.js')
  script.onload = function() {
    script.remove()
  }
  root.appendChild(script)
}
