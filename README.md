# ylab.calendar.vue

## Descriptions
This application is a calendar using chrome extensions.

### 1. Purpose
- link email (google, outlook) to ycalendar
- share schedules to another platforms
- login with OAuth (google)
- represent d-days and change background images

### 2. Screenshots

| 팝업 (툴바 아이콘 클릭) |
| --- |
| ![popup](docs/images/popup.png) |

- **캘린더 열기** : 새 탭에서 메인 화면(`pages/app.html`)을 엽니다.
- **설정** : 옵션 페이지(`pages/options.html`)를 엽니다.

> 메인/옵션/DevTools 패널 화면은 아직 기본 골격만 있습니다. 화면 구현 후 캡처를 추가합니다.

### 3. Folder Structure
- backend : 백그라운드 서비스 워커 (MV3, `window`/DOM 사용 불가)
- content : 실제 돌아가는 컨텐츠 스크립트 영역
  - inject.js : 콘텐츠 스크립트 (확장 컨텍스트)
  - index.js : inject.js가 웹 페이지 컨텍스트에 주입하는 스크립트
- devtools : 새로운 사이드바, UI패널을 생성하거나, 네트워크 요청이나 디버깅을 위한 정보를 얻을 수 있는 영역
- options : (커스터마이징) 사용자에게 옵션을 제공하기 위한 영역
- popup : 크롬 탭에서 아이콘을 눌렀을때 팝업 영역
- tab : 새로운 창을 열어 생성되는 영역
- ext : 공유되는 스크립트 영역
- manifest.js : 메니페스트 설정 영역

## Development Environment
``` bash
# install dependencies
$ npm install

# development build (watch, build/ 폴더에 출력)
$ npm run dev

# production build
$ npm run build

# lint
$ npm run lint
```

- Node.js 18 이상 (webpack 3 호환을 위해 스크립트에서 `--openssl-legacy-provider` 를 사용)
- `.npmrc` 의 `legacy-peer-deps=true` 는 eslint 플러그인 간 peer 버전 충돌 때문에 필요합니다.

크롬에서 `chrome://extensions` → 개발자 모드 → "압축해제된 확장 프로그램을 로드합니다" → `build/` 폴더를 선택합니다.
`npm run dev` 는 파일 변경 시 다시 빌드만 하므로, 변경 후 `chrome://extensions` 에서 새로고침 버튼을 눌러 반영합니다.

### Manifest V3
Chrome은 Manifest V2 확장을 더 이상 지원하지 않으므로 MV3 기준으로 구성되어 있습니다.
- 백그라운드는 서비스 워커(`js/background.js`)로 동작하며 언제든 종료될 수 있습니다. 상태는 메모리가 아닌 `chrome.storage` 에 저장합니다.
- 확장 페이지에서 백그라운드 기능 호출 예시:

```js
chrome.runtime.sendMessage({
  type: 'download',
  payload: { content: 'hello', filename: 'schedule.txt' },
})
```

## 보안 가이드

### 권한 (manifest.js)
최소 권한 원칙에 따라 현재 사용 중인 권한만 선언합니다.

| 권한 | 용도 |
| --- | --- |
| `storage` | 설정/일정 데이터 저장 |
| `downloads` | `backend/index.js`의 `downloadFile` |

기능 추가 시 필요한 권한만 추가하고, 위 표에 용도를 기록합니다.
- Google OAuth 로그인 → `identity` (이메일이 필요할 때만 `identity.email`)
- 외부 API 호출 → `<all_urls>` 대신 필요한 도메인만 지정 (예: `https://www.googleapis.com/*`)
- `cookies`, `tabs`, `<all_urls>`, `unlimitedStorage` 등 광범위한 권한은 사용하지 않습니다.

### Content Security Policy
- `script-src 'self'; object-src 'self'` 를 유지하고 `'unsafe-eval'`, 원격 스크립트를 추가하지 않습니다.
- 이를 위해 Vue는 런타임 전용 빌드(`vue.runtime.esm.js`)를 사용하며, 템플릿은 `.vue` 파일로만 작성합니다 (`template:` 문자열 옵션 사용 불가).
- eval 기반 source map(`*-eval-source-map`)은 사용하지 않습니다. 프로덕션 빌드는 source map을 포함하지 않습니다.
- 외부 CDN 리소스(폰트, 스크립트)를 페이지에서 직접 로드하지 않고 번들에 포함합니다.

### 코딩 규칙
- `v-html`, `innerHTML` 등으로 외부 데이터(메일, 일정 제목 등)를 렌더링하지 않습니다.
- 다운로드 URL은 `https:`/`data:`만 허용하며 파일명은 경로 문자를 제거합니다 (`downloadFile`).
- 백그라운드 메시지는 확장 페이지에서 보낸 것만 처리합니다. 콘텐츠 스크립트(웹 페이지)에서 오는 요청은 신뢰하지 않습니다.
- 웹 페이지에 주입되는 `content/index.js`는 페이지가 읽을 수 있으므로 토큰·개인정보를 다루지 않습니다.
- OAuth 토큰 등 민감 정보는 `localStorage`(`ext/storage.js`)가 아닌 `chrome.storage` 또는 `chrome.identity` 캐시를 사용합니다.
- API 통신은 HTTPS만 사용합니다.

### 의존성
- 주기적으로 `npm audit` 를 실행해 취약점을 확인합니다.
- `package.json`의 버전 변경 후에는 `npm install`로 `package-lock.json`을 갱신해 커밋합니다.
