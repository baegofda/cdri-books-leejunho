# 작업 계획

요구사항과 직접 정한 내용은 [`docs/spec.md`](spec.md)에, 완료 기준은 [`docs/acceptance.md`](acceptance.md)에 있고, 화면 설계와 디자인 토큰은 `docs/design.md`에 정합니다.

## 폴더 구성

monha-frontend 플러그인의 코드 작성 규칙에 맞춰 요청 함수와 React Query 훅, 타입과 구현, `useEffect`와 컴포넌트를 나눕니다.

```text
public/images/         아이콘과 그림
src/
  core/
    api/               Axios 인스턴스, 기본 주소, 요청 경로, 쿼리 키
    components/        PageTitle, Button, IconButton, TextInput, Select, SearchCountText, NoData, ErrorState, Spinner
    constants/         주소 경로, 버튼의 종류와 크기, 키보드 키, 글자 크기 단위, 쿼리 설정, localStorage 키
    lib/               QueryClient
    mocks/             테스트 보조 파일
    styles/            globals.css에 토큰과 글꼴
    templates/rootLayout/  AppLayout, Header
    types/             localStorage를 다루는 타입
    utils/             localStorage를 읽고 쓰는 storage, 저장한 값을 구독하는 createStorageStore
  domains/books/
    api/               constants(검색 조건, 페이지 크기), types, requests, queries
    libraries/
      search/          container(SearchContainer, FavoriteButtonContainer), components(SearchBox, SearchHistory, DetailSearchPopup), hooks(검색기록 훅, 검색기록 목록 훅, 검색 뒤 포커스 이동 훅, 다음 10권 뒤 포커스 이동 훅, 상세 검색 팝업 훅, 책 한 권의 찜하기 훅, effects에 검색 뒤 포커스 이동, 다음 10권 뒤 포커스 이동, 바깥 클릭, 팝업의 첫 포커스), constants(주소의 검색 파라미터 이름, 검색 상태, 포커스를 받을 요소의 선택자, 검색기록 최대 개수), types(검색 상태, 검색 뒤 포커스 이동, 다음 10권 뒤 포커스 이동, 검색 조건 읽기, 검색기록, 상세 검색 팝업, 찜한 책의 key 모음), utils(주소에서 검색 조건 읽기, 검색 상태 판정, 검색기록 저장소, 검색기록 칸의 id, 옆 줄의 삭제 버튼 찾기, 검색 대상 값 판정, Tab 키로 옮겨 갈 요소 찾기, 찜한 책의 key 모음)
      favorites/       container(FavoritesContainer), hooks(찜하기 목록 훅, 찜 해제 뒤 포커스 이동 훅, effects에 찜 해제 뒤 포커스 이동), constants(한 번에 보여 주는 권수, 찜하기 버튼 선택자), types(찜 해제 뒤 포커스 이동)
      shared/          components(BookList, BookListItem, BookListItemDetail, BookThumbnail, FavoriteButton, PurchaseLink), hooks(목록 끝 감지 훅, effects에 목록 끝 감지), constants(목록 끝 감지 범위, 책 필드 검사), types(가격 표기, 소개 글의 HTML 엔티티 풀기, 목록 끝 감지, 찜하기, 목록에 보여 주는 책), utils(가격 계산, 가격 표기, 책의 key, 소개 글의 HTML 엔티티 풀기, 찜하기 목록 저장소, 찜 추가와 해제, 책 형태 판정)
  pages/               SearchPage, FavoritesPage, NotFoundPage
```

`src/core/`와 `src/domains/`의 컴포넌트는 타입(`types.ts`), 상수(`constants.ts`), 테스트, 하위 컴포넌트처럼 함께 두는 파일이 있으면 폴더를 두고 그 파일들을 함께 넣습니다(예: `src/core/components/Button/Button.tsx`). 타입과 테스트를 컴포넌트와 다른 파일로 두므로, 한 폴더에 나란히 두면 파일이 많아지기 때문입니다. `SearchContainer`처럼 컴포넌트 파일 하나뿐이면 폴더를 만들지 않습니다. `Select.Option`이나 `HeaderMenuLink`처럼 혼자서는 쓰지 않는 작은 부품은 부모 컴포넌트의 폴더에 넣고, `SearchHistory`나 `DetailSearchPopup`처럼 자체 상태와 동작이 있는 컴포넌트는 한 곳에서만 쓰더라도 폴더를 따로 둡니다. 폴더마다 `index.ts`를 두어 폴더 밖에서는 폴더 경로로 가져오고, 같은 폴더 안에서는 파일을 바로 가져옵니다.

`src/core/components/`에는 도메인을 모르는 공용 컴포넌트를 두고, `src/domains/books/libraries/shared/components/`에는 두 화면이 함께 쓰는 책 컴포넌트를 둡니다. `BookList`는 책 배열(`books`), 목록 요소의 ref(`listRef`), 목록 아래에 그릴 것(`children`), 찜하기 버튼을 그리는 함수(`renderFavoriteButton`)를 받아, 검색 결과와 찜한 책이 같은 목록을 씁니다. `FavoriteButton`은 접힌 줄의 썸네일과 펼친 줄의 큰 표지에서 함께 쓰는 찜하기 버튼입니다. 이름과 나누는 기준은 `docs/design.md`에서 확정합니다. 이 앱에는 서버 데이터를 바꾸는 요청이 없으므로 `useMutation`은 쓰지 않습니다.

`src/domains/books/libraries/[feature]/container/`의 컨테이너는 훅으로 데이터와 상태를 읽어 내려 주고, `components/` 폴더의 컴포넌트는 받은 값과 핸들러로 그리는 프레젠테이션입니다. `SearchPage`와 `FavoritesPage`는 컨테이너를 불러 그리기만 합니다. 레이아웃에서는 `Header`가 현재 주소를 읽어 현재 메뉴인지를 `HeaderMenuLink`에 내려 줍니다. props 전달이 2회를 넘으면 `children`이나 렌더 함수로 합성해 줄입니다.

## 구현 순서

단계별 완료 기준이 가리키는 항목은 `docs/acceptance.md`에 있습니다.

1. 화면 설계와 디자인 토큰
   - 만드는 것: 시안의 색, 글자 크기, 간격 값, 컴포넌트별 상태, 시안에 없는 로딩과 오류 모습, 1024px에서의 헤더 여백, 찜한 책이 목록에서 사라진 뒤의 포커스 위치, 화살표로 고른 검색기록의 강조 모습, 화살표와 Tab 키를 쓸 때의 포커스 이동, 고른 기록을 스크린 리더에 알리는 접근성 속성, 검색 결과 영역, 건수 문구, 실패 안내 문구에 포커스가 있을 때의 모습
   - 건드리는 파일: `docs/design.md`
   - 완료 기준: 두 화면과 상세 검색 팝업의 모든 값이 시안 값 또는 직접 정한 값으로 적혀 있고, 1024px에서의 헤더 여백이 정해져 있습니다. 검색기록의 키보드 조작은 키마다 포커스 위치와 접근성 속성이 적혀 있습니다. 검색 결과 영역, 건수 문구, 실패 안내 문구는 포커스가 있을 때의 모습이 적혀 있습니다.
2. 기반과 공통 레이아웃
   - 만드는 것: 토큰, 글꼴, 헤더, 두 화면의 라우트(`/search`, `/favorites`)와 `/`에서 `/search`로 보내는 이동, 없는 주소를 옮기지 않고 `NotFoundPage`로 받는 라우트, 화면의 제목(`h1`)을 그리는 공용 컴포넌트 `PageTitle`, 헤더 아래에 `PageTitle`만 있는 도서 검색과 내가 찜한 책 화면의 틀, 헤더 아래가 비어 있는 `NotFoundPage`의 틀
   - 건드리는 파일: `src/core/styles/globals.css`, `src/routes.tsx`, `src/pages/`, `src/core/templates/rootLayout/`, `src/core/components/`, `src/core/constants/`, `src/domains/books/libraries/search/container/`, `src/domains/books/libraries/favorites/container/`, `public/images/`, `index.html`과 `package.json`의 이름
   - 완료 기준: 두 메뉴로 화면을 오갈 수 있고, 헤더가 1920px, 1024px, 1920px보다 넓은 창에서 `docs/design.md`의 배치와 같습니다. 예시 홈 화면과 그 테스트는 없습니다. `/`로 들어오면 `/search`로 옮겨지고, 뒤로 가기를 눌러도 `/`로 돌아오지 않습니다.
3. 공용 컴포넌트
   - 만드는 것: `Button`, `IconButton`, `TextInput`, `Select`, `SearchCountText`, `NoData`, `ErrorState`, `Spinner`, `NoData`를 쓰는 도서 검색 화면의 초기 화면과 내가 찜한 책 화면의 빈 화면, 없는 주소 화면의 안내 내용(`PageTitle`로 그리는 "페이지를 찾을 수 없습니다." 문구와 도서 검색 화면으로 가는 링크)
   - 건드리는 파일: `src/core/components/`, `src/pages/`, `src/domains/books/libraries/search/container/`, `src/domains/books/libraries/favorites/container/`, `src/core/constants/`, `src/core/styles/globals.css`, `src/core/templates/rootLayout/`, `public/images/`
   - 완료 기준: 컴포넌트마다 상태별 모습이 `docs/design.md`와 같고, 버튼과 입력창, 셀렉트는 키보드로 조작할 수 있으며 접근 가능한 이름이 있다는 것을 테스트로 확인했습니다. 두 화면의 빈 상태가 1920px, 1024px, 1920px보다 넓은 창에서 `docs/design.md`의 배치와 같습니다. 없는 주소로 들어가면 "페이지를 찾을 수 없습니다." 문구와 도서 검색 화면으로 가는 링크가 보입니다.
4. 카카오 책 검색 API 연동
   - 만드는 것: Axios 의존성, 기본 주소, 인증 헤더, 제한 시간을 설정한 Axios 인스턴스, 응답 타입, 요청 함수, 검색 훅, 캐시 설정, 상태 코드에 따른 재시도 설정, 오프라인에서도 요청을 보내 실패로 처리하는 `networkMode` 설정, 탭에 돌아올 때 다시 요청하지 않는 `refetchOnWindowFocus` 설정
   - 건드리는 파일: `package.json`, `pnpm-lock.yaml`, `src/core/lib/`, `src/core/api/`, `src/core/constants/`, `src/core/mocks/`, `src/domains/books/api/`
   - 완료 기준: 조건별 요청 파라미터, 인증 헤더, 제한 시간, 상태 코드가 있는 오류와 네트워크 오류를 바꾸지 않고 Axios 오류 그대로 넘기는 것, 4xx와 5xx의 재시도 차이를 테스트로 확인했습니다. 할인가가 없는 책의 `sale_price` 값과 `isbn`이 비어 있는 책이 있는지를 실제 응답으로 확인했고, `docs/spec.md`의 결정과 다르면 `docs/spec.md`를 고쳤습니다.
5. 책 목록
   - 만드는 것: 첫 10권을 보여 줄 접힌 줄 목록(`BookList`, `BookListItem`, `BookThumbnail`), 가격 계산, `isbn`과 `datetime`을 합친 책의 key, 표지 지연 로딩, 미리 잡아 두는 표지 자리 크기, 표지가 없거나 받지 못했을 때의 대체 영역
   - 건드리는 파일: `src/domains/books/libraries/shared/components/`, `src/domains/books/libraries/shared/utils/`, 표지의 `onError`를 허용하는 `eslint.config.js`
   - 완료 기준: 검색 결과 목록과 상세보기의 완료 기준 가운데 접힌 줄의 표시 항목(표지, 제목, 저자, 가격, "구매하기", "상세보기"), 여러 저자의 쉼표 표기, 빈 저자 자리와 표지 대체 영역, 접힌 줄의 가격(할인가가 있으면 할인가, 없으면 원가), 접힌 줄의 긴 제목과 저자가 말줄임표로 줄고 마우스를 올리면 전체 글자가 보이는 것을 채웁니다. 이 단계에서는 목록이 화면에 연결되지 않으므로 가격 계산과 표지 대체 영역은 테스트로 확인하고, 화면에서 보는 항목은 다음 단계에서 목록을 연결한 뒤 확인합니다.
6. 전체 검색
   - 만드는 것: 검색 API 훅 `useBookSearchQuery`의 화면 연결, 검색창, URL의 검색 조건, 입력하는 동안에는 요청하지 않고 Enter로 실행하는 검색, 로딩과 오류 상태, 검색과 "다시 시도" 뒤의 포커스 이동, 책 목록 연결, 스크롤바 자리 비우기
   - 건드리는 파일: `src/domains/books/libraries/search/`, `src/core/styles/globals.css`, `src/core/mocks/`, `src/pages/`(테스트)
   - 완료 기준: 전체 검색의 완료 기준을 채웁니다. 공백만 입력하고 Enter를 눌렀을 때 검색기록이 그대로인지는 검색기록을 만드는 단계에서 확인합니다. 검색 결과 목록과 상세보기의 완료 기준 가운데 건수의 천 단위 쉼표를 채우고, 책 목록 단계의 항목 가운데 화면에서 보는 것을 확인합니다.
7. 상세보기와 구매하기
   - 만드는 것: 펼친 줄, 소개 글의 HTML 엔티티 풀기, 새 탭 링크, `Button`의 클래스를 `getButtonClassName`으로 빼서 버튼과 링크가 모양을 함께 쓰게 하는 변경
   - 건드리는 파일: `src/core/components/Button/`, `src/domains/books/libraries/shared/components/`, `src/domains/books/libraries/shared/types/`, `src/domains/books/libraries/shared/utils/`, `src/domains/books/libraries/search/container/`, `src/pages/`(테스트)
   - 완료 기준: 검색 결과 목록과 상세보기의 완료 기준 가운데 "상세보기"로 펼친 줄을 열고 닫는 것, 펼친 줄에 제목과 저자가 보이는 것, 두 줄을 함께 열어 두고 새로 검색하면 접힌 줄로 시작하는 것, 같은 검색어로 다시 Enter를 눌러도 모두 접힌 줄로 시작하는 것, 뒤로 가기와 앞으로 가기로 돌아와도 모두 접힌 줄인 것, 키보드로 "상세보기"를 눌러도 포커스가 그 버튼에 남는 것, 할인가가 있는 책과 없는 책의 펼친 줄 가격, 펼친 줄의 긴 제목과 저자가 말줄임표로 줄고 마우스를 올리면 전체 글자가 보이는 것, 빈 소개 글, 소개 글의 HTML 엔티티가 원래 글자로 보이는 것, 이스케이프되지 않은 `<`와 그 뒤의 글이 그대로 보이는 것, "구매하기"의 새 탭 이동을 채웁니다.
8. 다음 10권 불러오기
   - 만드는 것: 스크롤 감지 훅, 다음 페이지 로딩과 오류 상태, 다음 10권 뒤 포커스 이동 훅
   - 건드리는 파일: `src/core/components/Button/`, `src/core/components/ErrorState/`, `src/core/mocks/`, `src/domains/books/libraries/shared/components/`, `src/domains/books/libraries/shared/constants/`, `src/domains/books/libraries/shared/hooks/`, `src/domains/books/libraries/shared/types/`, `src/domains/books/libraries/search/container/`, `src/domains/books/libraries/search/hooks/`, `src/domains/books/libraries/search/constants/`, `src/domains/books/libraries/search/types/`, `src/pages/`(테스트)
   - 완료 기준: 검색 결과 목록과 상세보기의 완료 기준 가운데 다음 10권이 이어지고 펼친 줄이 유지되는 것, 마지막 페이지 이후 요청하지 않는 것, 50페이지 상한, 다음 10권 요청이 실패해도 기존 목록이 남고 "다시 시도"로 이어 불러오는 것을 채웁니다. 목록 아래의 "다시 시도"를 누른 뒤 요청이 성공하면 새로 붙은 첫 번째 책의 줄에 있는 첫 번째 조작 요소로, 다시 실패하면 "다시 시도" 버튼으로 포커스가 옮겨 갑니다. 찜하기 버튼은 "찜하기와 내가 찜한 책" 단계에서 만들므로, 찜하기 버튼으로 포커스가 옮겨 가는 것은 그 단계에서 확인합니다. 목록의 key는 `isbn`과 출간일을 합친 값을 그대로 쓰고, 두 값이 모두 같은 책도 합치거나 지우지 않습니다. 이런 책이 있으면 key가 겹치는 한계가 남습니다. 2026-12-26에 실제 카카오 API를 검색어 10개로 호출해 받은 4,569권 가운데 검색어 4개의 결과에서 두 값이 모두 같은 책이 13묶음 나왔고, 월간지 "요리"의 1월호부터 12월호까지 12권이 그 예입니다. 화면 배율과 상관없이 목록 끝까지 내리면 다음 10권을 불러옵니다. 다음 10권이 남아 있으면, 실패한 적이 있든 없든 이미 받은 목록을 다시 받는 동안(5분이 지나 돌아온 경우 포함) 목록 아래에 로딩 표시를 보여 줍니다. 다음 10권이 남아 있지 않으면 보여 주지 않습니다. 기존 목록을 다시 받다가 실패하면 안내 없이 목록을 유지하고 다음 10권을 이어 불러옵니다.
9. 검색기록
   - 만드는 것: `localStorage`를 읽고 쓰는 `storage`, 저장한 값을 구독하는 `createStorageStore`, 저장 키, 검색기록 훅과 목록, 위아래 화살표, Enter, Escape 키 조작
   - 건드리는 파일: `src/core/components/TextInput/`, `src/core/constants/`, `src/core/mocks/`, `src/core/types/`, `src/core/utils/`, `src/domains/books/libraries/search/components/`, `src/domains/books/libraries/search/constants/`, `src/domains/books/libraries/search/container/`, `src/domains/books/libraries/search/hooks/`, `src/domains/books/libraries/search/types/`, `src/domains/books/libraries/search/utils/`, `src/pages/`(테스트)
   - 완료 기준: 검색기록의 완료 기준을 모두 채웁니다.
10. 상세 검색
    - 만드는 것: 팝업, 조건 셀렉트, 전체 검색과의 상호 초기화
    - 건드리는 파일: `src/core/constants/`, `src/core/mocks/`, `src/domains/books/libraries/search/components/`, `src/domains/books/libraries/search/constants/`, `src/domains/books/libraries/search/container/`, `src/domains/books/libraries/search/hooks/`, `src/domains/books/libraries/search/types/`, `src/domains/books/libraries/search/utils/`, `src/pages/`(테스트)
    - 완료 기준: 상세 검색의 완료 기준을 모두 채웁니다.
11. 찜하기와 내가 찜한 책
    - 만드는 것: 찜하기 목록 훅, 접힌 줄과 펼친 줄의 찜하기 버튼, 찜한 책 목록, 찜하기 버튼을 누른 책의 줄만 다시 렌더링하는 구조
    - 건드리는 파일: `src/core/constants/`, `src/core/mocks/`, `src/domains/books/libraries/shared/components/`, `src/domains/books/libraries/shared/constants/`, `src/domains/books/libraries/shared/types/`, `src/domains/books/libraries/shared/utils/`, `src/domains/books/libraries/search/container/`, `src/domains/books/libraries/search/hooks/`, `src/domains/books/libraries/search/types/`, `src/domains/books/libraries/search/utils/`, `src/domains/books/libraries/favorites/constants/`, `src/domains/books/libraries/favorites/container/`, `src/domains/books/libraries/favorites/hooks/`, `src/domains/books/libraries/favorites/types/`, `src/pages/`(테스트)
    - 완료 기준: 찜하기와 내가 찜한 책의 완료 기준을 모두 채웁니다. 목록 아래의 "다시 시도"를 누른 뒤 요청이 성공하면 새로 붙은 첫 번째 책의 찜하기 버튼으로 포커스가 옮겨 가는 것도 확인합니다.
12. 전체 점검
    - 점검하는 것: 렌더링 횟수, 이미지 요청, 키보드 조작, 1024px 이상의 배치, 시안과의 일치. 점검에서 나온 문제는 이 단계에서 고칩니다.
    - 건드리는 파일: 점검에서 문제가 나온 `src/`의 파일
    - 완료 기준: 공통과 성능의 완료 기준을 모두 채웁니다.
13. 문서와 제출
    - 만드는 것: 템플릿 설명을 대신하는 과제용 `README.md`. 라이브러리 선택 이유에 Axios를 추가한 이유와 상태 관리 라이브러리를 쓰지 않은 이유를 적습니다.
    - 건드리는 파일: `README.md`
    - 완료 기준: 제출의 완료 기준을 모두 채웁니다.
