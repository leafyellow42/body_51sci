# 우리 몸 탐구실

초등 과학 「우리 몸의 구조와 기능」 3D 탐구 자료. 운동·소화·순환·호흡·배설기관을 탐색합니다.

- 배설기관: 두 콩팥에서 오줌관을 따라 방광까지 위치 관계를 살펴봅니다.
- 뼈와 근육: 모형의 한 부분을 누르면 해당 부위를 확대합니다.
- 전신 피부·생식기관은 수업 화면에 표시하지 않습니다. 입은 이·혀·입천장 일부, 코는 코뼈·연골·콧속의 뼈 일부를 보여 줍니다. 항문은 위치 참고 표시입니다.
- 고해상도 기관 모형은 같은 서버의 `models/hd`에서, 뼈·근육·혈관은 Marrow의 고해상도 지역 파일에서 불러옵니다. 지역 모형 연결이 실패하면 기본 모형을 표시합니다. 회전과 확대에는 WebGL이 필요합니다.

## 모형 및 출처

[Marrow의 지역 GLB](https://marrow.akhan.me/downloads/)와 기존 경량 모형을 이용합니다. 파생 원본: Z-Anatomy, BodyParts3D (Database Center for Life Science). [출처 및 이용 조건](https://marrow.akhan.me/credits/), [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). 모델 데이터는 원본 그대로 두고 화면에 표시할 기관, 색과 조명을 수업 범위에 맞춰 조정했습니다.

### 반투명 수업용 인체 윤곽

`models/classroom-profile.glb`는 위에 표시한 Marrow 원본의 전신 윤곽을 가공한 파일입니다. 원본 골반 표면을 제거하고 평평한 반바지 형태의 새 표면을 제작했습니다. [Marrow 원본](https://marrow.akhan.me/downloads/), Z-Anatomy, BodyParts3D 출처를 표시하며 파생 윤곽은 [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)으로 배포합니다.
