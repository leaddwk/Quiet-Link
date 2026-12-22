# Quiet Link 1.0.1

Chrome과 Firefox에서 링크의 추적 매개변수를 정리하고 외부 클릭 추적 요청을 차단하는 확장 프로그램입니다. [개인정보처리방침](PRIVACY.md)

## 소스에서 설치 파일 만들기

Python 3, Pillow와 Node.js가 필요합니다. 저장소 루트에서 실행하세요.

```sh
python -m pip install Pillow
python build.py
node test.cjs
```

빌드하면 브라우저별 폴더와 서명 전 ZIP이 생성됩니다. 테스트는 실제 네트워크에 접속하지 않고 브라우저 API를 모의 실행합니다.

## 설치

Chrome, Canary에서는 chrome://extensions 에서 개발자 모드를 켜고 압축해제된 확장 프로그램 로드로 chrome 폴더를 선택합니다. 스토어 제출용은 quiet-link-chrome.zip입니다.
Firefox는 about:debugging#/runtime/this-firefox 에서 임시 부가 기능 로드로 firefox/manifest.json을 선택합니다. 영구 설치는 quiet-link-firefox.zip을 Mozilla에 제출해 서명받아야 합니다.

기본 설정은 HTTP(S) 최상위 GET 탐색에서 20개 소문자 추적 키를 제거하고 외부 ping을 차단합니다. Firefox에서는 외부 beacon도 포함합니다. 주소창으로 이동할 때도 적용되며 이미 열린 페이지의 주소나 클립보드는 수정하지 않습니다. 일부 서명·인증 키가 있는 탐색은 정리에서 제외합니다. 모든 인증 링크를 식별하지는 못합니다.
방문 출처 제거, 추가 기기 힌트 제거, 영어 요청은 각각 선택 사항입니다. 영문 요청은 JS 언어까지 변경하지 않으며 기기 힌트 제거는 이미 전송되지 않던 헤더에는 효과가 없습니다. IP, User-Agent, 시간대, 화면 크기, Canvas, WebGL은 바꾸지 않습니다.
예외는 입력한 도메인 및 하위 도메인이 요청 대상 또는 브라우저가 알려주는 요청 출처인 경우에 적용됩니다. 모든 중첩 프레임을 포괄하는 탭 단위 예외는 아닙니다. YouTube 호환 모드는 rules.js의 6개 도메인을 제외하며 기존 재생 오류를 고치는 기능은 아닙니다. 사이트가 깨지면 예외 추가 후 새로고침하세요.

개인정보 안내. 모든 HTTP(S) 사이트에 요청 규칙을 적용하기 위해 호스트 권한을 사용합니다. 확장은 직접 서버로 데이터를 전송하거나 방문 기록을 수집하지 않습니다. 선택 사항과 예외 도메인은 브라우저 로컬 저장소와 동적 규칙에 남습니다. 외부 코드, 분석 도구, 계정이 없습니다.
빌드는 Python과 Pillow로 python build.py 실행 후 Node.js로 node test.cjs 실행. 테스트는 브라우저 API 모의 환경에서 동작합니다.
실제 브라우저 검증 시 https://example.org/?utm_source=demo&keep=1 에서 keep만 남는지 확인하고 example.org 예외를 추가한 뒤 동일 주소에서 두 키가 유지되는지 확인하세요. 헤더는 개발자 도구의 네트워크에서 확인하세요.

