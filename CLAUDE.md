# cdri-books-leejunho

카카오 책 검색 API로 도서를 찾고 찜해 두는 웹앱 CERTICOS BOOKS입니다. 패키지 매니저는 pnpm이고, 명령어는 `package.json`의 `scripts`에 있습니다.

- 코드를 고치기 전에 `docs/architecture.md`에서 구조와 고칠 파일을 찾습니다. 구조나 데이터 흐름을 바꾸면 이 문서도 함께 고칩니다.
- 메인 세션은 코드와 문서를 고치는 일을 monha와 monha-frontend 플러그인의 에이전트에 맡깁니다. 다른 플러그인의 비슷한 에이전트는 쓰지 않습니다.
- 커밋과 푸시는 요청받았을 때만, 저장소 최상위에서 `git -C` 없이 실행합니다. `git -C`를 쓰면 승인 규칙이 잡지 못하기 때문입니다.
- 동작은 `docs/spec.md`, 모양은 `docs/design.md`, 확인할 조건은 `docs/acceptance.md`에 둡니다. 같은 결정을 두 문서에 적지 않습니다.
- 코드에 주석을 쓰지 않습니다.
- 보이는 이름이 없는 입력창에는 `title` 대신 `aria-label`을 씁니다.
