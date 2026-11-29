# Pink Galaxy 3D Viewer

[브라우저에서 보기](https://nextsupercore.github.io/pink-galaxy-3d-viewer/) · [모델과 뷰어 ZIP 다운로드](https://nextsupercore.github.io/pink-galaxy-3d-viewer/downloads/pink-galaxy-viewer.zip)

Meshy Pink Galaxy Pop Star 모델과 360 Power Spin Jump 애니메이션을 살펴보는 3D 뷰어입니다. PC와 모바일 브라우저에서 별도 설치 없이 사용할 수 있습니다.

- 드래그·터치로 회전, 휠·핀치로 확대/축소
- 애니메이션 재생·일시정지, 시간 탐색 및 속도 조절
- 와이어프레임, 본 구조, 그리드, 조명 밝기 조절
- PNG 이미지 저장

## 다운로드 후 실행

ZIP을 압축 해제하고 [Node.js](https://nodejs.org/)를 설치한 뒤 Windows에서는 **Start Viewer.cmd**를 실행합니다. macOS/Linux에서는 폴더에서 `node server.mjs`를 실행하고 출력되는 로컬 주소를 엽니다. 라이브러리와 에셋이 포함되어 로컬 실행에는 인터넷이 필요 없습니다.

## 업데이트 및 배포

`node scripts/build.mjs`로 정적 웹 파일과 오프라인 ZIP을 다시 생성합니다. 생성된 `downloads/pink-galaxy-viewer.zip`과 수정한 소스를 함께 커밋해 main 브랜치에 푸시하면 GitHub Pages에서 배포됩니다. Pages 게시 원본은 main 브랜치의 루트 폴더입니다. `public/`은 GitLab Pages용 빌드 출력이며 Git에서는 제외됩니다.

## 파일

- `assets/model.fbx`: 애니메이션 포함 모델
- `assets/texture.png`: 원본 텍스처
- `vendor/`: Three.js 0.180.0 및 부속 모듈

Three.js 라이선스는 [vendor/LICENSE](vendor/LICENSE)를 참고하세요.
