# CERTICOS BOOKS 아키텍처

동작은 [`spec.md`](spec.md), 모양은 [`design.md`](design.md), 확인할 조건은 [`acceptance.md`](acceptance.md)에 있습니다. 실행 방법은 [`README.md`](../README.md)에 있습니다.

## 한눈에 보기

| 위치 (`src/` 기준)                   | 맡는 일                                                                            |
| ------------------------------------ | ---------------------------------------------------------------------------------- |
| `main.tsx`, `App.tsx`, `routes.tsx`  | 앱 시작, `QueryClientProvider`와 `RouterProvider`, 라우트                          |
| `core/`                              | Axios 설정, 공용 컴포넌트, 레이아웃과 헤더, 저장소 도구, 상수, 스타일, 테스트 보조 |
| `domains/books/api/`                 | 요청 함수 `getBooks`, 조회 훅 `useBookSearchQuery`, 타입                           |
| `domains/books/libraries/search/`    | 도서 검색 화면                                                                     |
| `domains/books/libraries/favorites/` | 내가 찜한 책 화면                                                                  |
| `domains/books/libraries/shared/`    | 책 목록, 표지, 하트 버튼, 무한 스크롤 훅, 찜하기 저장소                            |
| `pages/`                             | 라우트에 연결합니다.                                                               |

- 검색과 찜한 책 페이지는 컨테이너를 그리기만 합니다. 레이아웃에서는 `Header`가 컨테이너 역할을 맡아 현재 주소를 읽고 `HeaderMenuLink`에 넘깁니다.
- 함께 두는 파일(타입, 상수, 하위 컴포넌트 등)이 있을 때만 컴포넌트 폴더를 만들고, 폴더 밖에서는 `index.ts`가 있는 폴더 경로로 가져옵니다.
- 가져다 쓰는 방향은 `pages` → `search`, `favorites` → `shared` → `books/api` → `core`입니다. `search`와 `favorites`는 서로 가져다 쓰지 않습니다. 아래 계층은 `core`도 바로 가져다 씁니다.
- 예외로 `core/api/queryKeys/books.ts`와 `core/mocks/`는 `books/api`의 타입을, `core/mocks/renderRoutes.tsx`는 `routes`를 가져옵니다.
- 찜하기는 별도 도메인으로 나누지 않고 `books` 안에 둡니다. 저장하는 것이 책 정보 그대로이고, 책 목록과 하트 버튼을 검색 화면과 함께 쓰며, 전용 API가 없기 때문입니다.

## 화면별 흐름

아래 경로의 `search/`, `favorites/`, `shared/`는 `src/domains/books/libraries/` 아래에 있습니다. 모든 화면은 `core/templates/rootLayout/AppLayout.tsx`(헤더와 `main`) 안에 그립니다. `/`는 `/search`로 바꿔 이동합니다.

### 도서 검색 (`/search`)

`pages/SearchPage/SearchPage.tsx` → `search/container/SearchContainer.tsx`

| 컨테이너가 쓰는 것                      | 이어지는 컴포넌트와 훅                                                                |
| --------------------------------------- | ------------------------------------------------------------------------------------- |
| `useBookSearchQuery`, `getSearchStatus` | `shared`의 `BookList` → `BookListItem`, 상태에 따라 `NoData`, `Spinner`, `ErrorState` |
| `useSearchHistory`                      | `SearchBox` → `SearchHistory`, `DetailSearchPopup`                                    |
| `renderFavoriteButton`                  | `FavoriteButtonContainer` → `useFavorite` → `FavoriteButton`                          |
| `useInfiniteScroll`                     | 목록 끝이 보이면 다음 10권 요청                                                       |
| `useSearchFocus`, `useNextPageFocus`    | 검색과 재시도 뒤의 포커스 이동                                                        |

`SearchBox` 안에서는 `useSearchHistoryList`가 검색기록 목록의 열림과 키보드 조작을, `useDetailSearchPopup`이 팝업의 열림과 닫힘을 맡습니다.

### 내가 찜한 책 (`/favorites`)

`pages/FavoritesPage/FavoritesPage.tsx` → `favorites/container/FavoritesContainer.tsx`

- `useFavorites`로 저장한 목록을 읽어 `BookList`에 넘깁니다. API는 부르지 않습니다.
- 보여 줄 권수는 `visibleCount` 상태이고 `useInfiniteScroll`이 늘립니다.
- 해제하면 `useRemovalFocus`가 포커스를 옮기고, `role='status'` 문단이 해제를 알립니다.

### 없는 주소

`routes.tsx`의 `*` → `pages/NotFoundPage.tsx`입니다.

## 데이터 흐름

### 검색

1. `SearchContainer`의 `handleConditionSubmit`이 조건을 주소의 `query`, `target`에 씁니다. 전체 검색은 그 앞의 `handleSearchSubmit`에서 검색기록도 남깁니다.
2. `getSearchCondition`이 주소를 읽어 공백을 지우고, 알 수 없는 `target`은 버립니다.
3. `useBookSearchQuery`(`books/api/queries/index.ts`)가 `useInfiniteQuery`로 요청합니다. 검색어가 비면 요청하지 않고, `is_end`이거나 50페이지이면 다음 페이지가 없습니다.
4. `getBooks`(`books/api/requests/index.ts`)가 `core/api/config.ts`의 인스턴스로 보냅니다. 경로는 `core/api/urls/`, 쿼리 키는 `core/api/queryKeys/`에 있습니다.
5. `getSearchStatus`(`search/utils/`)가 `idle`, `loading`, `success`, `empty`, `fail`을 판정합니다. 받아 둔 책이 있으면 다시 받기에 실패해도 `success`입니다. 다음 페이지의 로딩과 실패 표시는 컨테이너가 따로 판정합니다.

| 설정                        | 위치                          |
| --------------------------- | ----------------------------- |
| 타임아웃, 기본 주소         | `core/api/constants/index.ts` |
| 인증 헤더                   | `core/api/config.ts`          |
| 캐시 유지 시간, 재시도 횟수 | `core/constants/query.ts`     |
| 재시도 조건, 그 밖의 기본값 | `core/lib/queryClient.ts`     |

서버 데이터를 바꾸는 요청이 없어 `useMutation`은 쓰지 않습니다.

### 브라우저 저장소

`storage`(`core/utils/localStorage.ts`) → `createStorageStore`(`core/utils/createStorageStore.ts`) → 도메인별 저장소 → `useSyncExternalStore`를 쓰는 훅 순서입니다. `createStorageStore`는 `subscribe`, `getSnapshot`, `save`를 만들고, 다른 탭의 변경을 `storage` 이벤트로 받습니다.

| 저장 키 (`core/constants/storageKeys.ts`) | 저장소                               | 값의 모양 검사                         |
| ----------------------------------------- | ------------------------------------ | -------------------------------------- |
| `certicos-books:search-history`           | `search/utils/searchHistoryStore.ts` | 저장소의 `isValid` (문자열 배열)       |
| `certicos-books:favorites`                | `shared/utils/favoritesStore.ts`     | `hasBookShape`와 `BOOK_FIELD_CHECKERS` |

찜하기의 추가와 삭제는 `shared/utils/updateFavorites.ts`에, 검색기록의 추가와 삭제는 `search/hooks/useSearchHistory.ts`에 있습니다.

## 고칠 때 지킬 약속

- **책의 구분 값**: `getBookKey`(`isbn`과 `datetime`)를 목록의 `key`와 찜 여부 판정에 함께 씁니다. `url`이나 순번으로 바꾸지 않습니다. 이유는 [찜하기](spec.md#찜하기)에 있습니다.
- **다시 그리는 범위**: 찜하기를 누르면 그 책의 하트 버튼만 다시 그립니다. `BookListItem`의 `memo`, 컨테이너가 `useCallback`으로 고정한 `renderFavoriteButton`, 참/거짓만 구독하는 `useFavorite` 가운데 하나라도 바꾸면 깨질 수 있습니다. `pages/favoriteRendering.test.tsx`가 확인합니다.
- **화면 초기화**: `SearchBox`와 `BookList`의 `key={locationKey}`가 새 검색마다 입력값과 펼친 줄을 되돌립니다.
- **저장소 스냅샷**: `getSnapshot`은 저장된 원문이 바뀌지 않으면 같은 참조를 돌려줘야 합니다. 저장에 실패하면 `save`가 메모리에 둔 값을 계속 보여 줍니다.
- **책 필드 추가**: `DisplayBook`에 필드를 더하면 `BOOK_FIELD_CHECKERS`에도 검사를 넣어야 합니다. 이 검사를 통과하지 못하는 항목이 하나라도 있으면, 예전에 저장한 찜 목록 전체가 빈 목록이 됩니다.
- **검색 조건 추가**: `BookSearchCondition`, 쿼리 키, `getSearchCondition`, `handleConditionSubmit`의 주소 쓰기와 `isSameCondition`, `useBookSearchQuery`, `getBooks`의 `params`를 함께 고칩니다. 두 함수는 조건을 하나씩 꺼내 넘기므로, 선택 값으로 추가하면 타입 오류 없이 요청에서 빠질 수 있습니다. 화면에서 입력받는 조건이면 `DetailSearchPopup.tsx`와 `SearchBox.tsx`도 고칩니다.
- **포커스 이동**: `useXxx` 훅이 ref와 요청 함수를 돌려주고 `hooks/effects/`의 훅이 렌더링 뒤에 옮깁니다. 요청 함수는 주소나 목록을 바꾸기 전에 부릅니다.
- **DOM 순서에 기대는 코드**: 다음 10권과 찜 해제 뒤의 포커스는 `ul`의 n번째 자식을 n번째 책으로 봅니다. 다음 10권은 줄 안의 첫 버튼이나 링크를, 찜 해제는 `button[aria-pressed]`를 찾습니다. 검색기록 삭제는 `role="row"`와 마지막 `gridcell`의 버튼을 찾습니다.
- **컨테이너와 컴포넌트**: `container/`가 조회 결과와 저장소를 읽고, `components/`는 props로 받아 그립니다. `components/`의 훅은 화면 조작 상태만 다룹니다. 그래서 하트 버튼은 컨테이너가 `renderFavoriteButton`으로 넣어 줍니다. 나머지 코드 규칙은 [`CLAUDE.md`](../CLAUDE.md)에 있습니다.

## 이것을 고치려면 여기

`search/`, `favorites/`, `shared/`는 `src/domains/books/libraries/` 아래, `books/`는 `src/domains/` 아래, 나머지는 `src/` 기준입니다.

| 바꿀 것                                  | 파일                                                                                                                                                                                              |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 검색 대상 추가                           | `books/api/constants/index.ts`의 `SEARCH_TARGETS`, `search/components/DetailSearchPopup/constants.ts`                                                                                             |
| 검색의 한 페이지 권수, 최대 페이지, 정렬 | `books/api/constants/index.ts`                                                                                                                                                                    |
| 찜한 책의 한 번 표시 권수                | `favorites/constants/favoritesPage.ts`                                                                                                                                                            |
| 검색기록 개수                            | `search/constants/searchHistory.ts`                                                                                                                                                               |
| 다음 페이지를 부르는 시점                | `shared/constants/infiniteScroll.ts`                                                                                                                                                              |
| 색과 글자 토큰                           | `core/styles/globals.css`의 `@theme`, [`design.md`의 토큰 표](design.md#토큰). 토큰이 아닌 색(버튼의 hover 색 등)은 컴포넌트에 있어 `grep -rnE "\[[^]]*#[0-9a-fA-F]{6}" src`로 찾아 따로 고칩니다 |
| 메뉴와 화면 추가                         | `core/constants/routePaths.ts`, `routes.tsx`, `pages/`, `core/templates/rootLayout/Header/constants.ts`                                                                                           |
| 요청 오류 처리                           | `core/lib/queryClient.ts`(재시도), `core/api/config.ts`(인터셉터), `search/container/SearchContainer.tsx`(안내 문구)                                                                              |
| 접힌 줄과 펼친 줄의 모양                 | `shared/components/BookListItem/`                                                                                                                                                                 |
| 가격 표시                                | `shared/utils/getBookPrice.ts`, `shared/utils/getPriceText.ts`                                                                                                                                    |
| 검색기록의 키보드 조작                   | `search/hooks/useSearchHistoryList.ts`, Enter로 고른 기록을 검색하는 처리는 `search/components/SearchBox/SearchBox.tsx`                                                                           |
| 공용 버튼과 입력창                       | `core/components/`의 해당 폴더(`constants.ts`에 모양별 클래스), 버튼의 종류와 크기 이름은 `core/constants/button.ts`                                                                              |

## 테스트

`pnpm test`로 실행합니다. 환경은 `vite.config.ts`의 `jsdom`입니다.

- 컴포넌트와 유틸의 테스트는 대상 파일 옆에 둡니다.
- 화면 동작은 `src/pages/`의 페이지별 폴더에 둡니다. `SearchPage/`는 기능별 파일(전체 검색, 상세 검색, 검색기록, 무한 스크롤, 찜하기, 저장 실패)로 나눕니다. 여러 화면을 함께 확인하는 테스트(`pages.test.tsx`, 렌더링 횟수를 세는 `favoriteRendering.test.tsx`)는 `src/pages/`에 바로 둡니다.
- 모의 응답과 보조 함수는 `src/core/mocks/`에 있습니다. `setup.ts`가 `IntersectionObserver`와 API 키를 대신 넣고, 테스트마다 화면과 `localStorage`를 비웁니다.

| 필요한 것           | 가져다 쓸 것 (`src/core/mocks/`)                                                                                                                              |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 화면 띄우기         | `renderRoutes` (재시도 대기 시간 0)                                                                                                                           |
| 카카오 응답 흉내    | `kakaoAdapter.ts`의 `stubKakaoAdapter`, `createBook`, `createSearchResponse`, `resolveWith`, `rejectWithStatus`, `rejectWithNetworkError`, `getRequestedUrls` |
| 응답 시점 조절      | `createPendingResponse`, `waitForIdle`                                                                                                                        |
| 목록 끝에 닿기      | `intersectionObserver.ts`의 `setListEndVisible`, `setListEndDistance`                                                                                         |
| 검색, 찜, 팝업 조작 | `searchHistory.ts`, `favorites.ts`, `detailSearch.ts`                                                                                                         |

요청이 나가는 테스트는 `stubKakaoAdapter`를 먼저 부릅니다. `setup.ts`는 요청을 가로채지 않습니다.

## 알려진 한계

`spec.md`의 [검색](spec.md#검색), [결과 목록과 가격](spec.md#결과-목록과-가격), [찜하기](spec.md#찜하기), [화면 범위와 기술](spec.md#화면-범위와-기술) 절에 있습니다. 화면 모양의 한계는 [`design.md`의 시안에 없어 직접 정한 것](design.md#시안에-없어-직접-정한-것) 절에도 있습니다. 확인하지 못한 항목은 [`design.md`의 미확인](design.md#미확인)에 있습니다.
