import './style.css'
import { marked } from 'marked'
import DOMPurify from 'dompurify'
import tippy from 'tippy.js'
import 'tippy.js/dist/tippy.css'

// Responses API에서 사용할 모델: 필요하면 이 상수만 변경합니다.
const OPENAI_MODEL = 'gpt-5.6-luna'
const OPENAI_URL = 'https://api.openai.com/v1/responses'

const PART_GROUPS = {
  '입력 장치': [
    ['🔘', '푸시 버튼'], ['☀️', '조도 센서'], ['🌡️', '온습도 센서 DHT11'],
    ['📡', '초음파 센서 HC-SR04'], ['🚶', 'PIR 인체 감지 센서'],
    ['🎚️', '가변 저항'], ['🕹️', '조이스틱'], ['🏷️', 'RFID MFRC522'],
    ['🌫️', '미세먼지 센서'], ['↗️', '기울기 센서'], ['🎤', '소리 감지 센서'],
    ['👆', '터치 센서'], ['📶', '적외선 센서'],
  ],
  '출력 장치': [
    ['💡', '일반 LED'], ['🌈', 'RGB LED'], ['✨', 'NeoPixel'],
    ['🔊', '피에조 부저'], ['📣', '능동 부저'], ['⚙️', '서보모터 SG90'],
    ['🔄', 'DC 모터'], ['🧭', '스텝모터'], ['🔌', '릴레이 모듈'],
    ['8️⃣', '7세그먼트'], ['▤', 'LCD 16×2'], ['▣', 'OLED 디스플레이'],
    ['▦', 'MAX7219 LED 매트릭스'],
  ],
  '통신 및 기타': [
    ['ᛒ', '블루투스 HC-06'], ['📡', 'Wi-Fi'], ['↔️', '시리얼 통신'],
    ['🧱', '브레드보드'], ['〰️', '저항'], ['⚙️', '모터 드라이버'],
    ['🔋', '외부 전원'], ['＋', '기타 부품 직접 입력'],
  ],
}

const FEATURES = [
  '센서값을 읽어 작동', '버튼을 누르면 작동', '일정 시간이 지나면 작동',
  '랜덤 기능 사용', 'LED 점멸', '소리 출력', '멜로디 출력', '모터 제어',
  '화면에 값 출력', '경고 기능', '단계별 상태 변화', '게임 기능',
  '점수 기능', '타이머 기능', '자동 반복 기능', '사용자 입력에 따른 조건 분기',
  '여러 센서 동시 사용', '기타 기능 직접 입력',
]

const OUTPUTS = [
  '프로젝트 개요', '핵심 기능', '작동 원리', '준비 부품 목록', '부품별 역할',
  '핀 연결표', '회로 연결 시 주의사항', '작동 순서', '알고리즘', '의사코드',
  '전체 아두이노 코드', '코드 설명', '필요한 라이브러리',
  '라이브러리 설치 방법', '예상 오류', '오류 해결 방법', '테스트 방법',
  '프로젝트 확장 아이디어', '학생 역할 분담', '평가 기준',
]

const EXAMPLES = [
  {
    name: '초음파 스마트 휴지통',
    description: '손이 가까워지면 뚜껑이 자동으로 열리고 상태를 알려주는 휴지통',
    parts: ['초음파 센서 HC-SR04', '서보모터 SG90', '피에조 부저', 'LCD 16×2'],
    level: '초급',
    features: ['센서값을 읽어 작동', '모터 제어', '화면에 값 출력'],
  },
  {
    name: '아두이노 악어 룰렛',
    description: '버튼을 선택하면 랜덤으로 악어 입이 닫히는 긴장감 있는 게임',
    parts: ['푸시 버튼', '일반 LED', '서보모터 SG90', '피에조 부저'],
    level: '중급',
    features: ['버튼을 누르면 작동', '랜덤 기능 사용', '게임 기능', '소리 출력'],
  },
  {
    name: '미세먼지 상태 알림기',
    description: '공기 상태를 측정하고 색상, 화면, 소리로 단계별 알림을 제공',
    parts: ['미세먼지 센서', 'RGB LED', 'LCD 16×2', '피에조 부저'],
    level: '중급',
    features: ['센서값을 읽어 작동', '경고 기능', '단계별 상태 변화'],
  },
  {
    name: 'RFID 도어락',
    description: '등록된 RFID 카드만 인식하여 잠금 장치를 여는 출입 시스템',
    parts: ['RFID MFRC522', '서보모터 SG90', '피에조 부저', '일반 LED'],
    level: '중급',
    features: ['사용자 입력에 따른 조건 분기', '모터 제어', '경고 기능'],
  },
  {
    name: '반응속도 게임',
    description: 'LED가 켜지는 순간 버튼을 눌러 반응 시간을 겨루는 게임',
    parts: ['푸시 버튼', '일반 LED', '피에조 부저'],
    level: '초급',
    features: ['게임 기능', '점수 기능', '타이머 기능', '랜덤 기능 사용'],
  },
  {
    name: '자동 조명 시스템',
    description: '주변 밝기와 사람의 움직임을 함께 판단해 조명을 자동 제어',
    parts: ['조도 센서', 'PIR 인체 감지 센서', '일반 LED'],
    level: '초급',
    features: ['여러 센서 동시 사용', '센서값을 읽어 작동', '자동 반복 기능'],
  },
]

const LOADING_MESSAGES = [
  '프로젝트 조건을 분석하고 있습니다.',
  '필요한 센서와 부품을 구성하고 있습니다.',
  '핀 연결과 작동 순서를 설계하고 있습니다.',
  '아두이노 예제 코드를 작성하고 있습니다.',
  '예상 오류와 해결 방법을 정리하고 있습니다.',
]

const TAB_CONFIG = [
  { id: 'overview', label: '프로젝트 개요', sections: [1, 2] },
  { id: 'circuit', label: '부품 및 회로', sections: [3, 4, 5, 10] },
  { id: 'algorithm', label: '알고리즘', sections: [6, 7] },
  { id: 'code', label: '아두이노 코드', sections: [8, 9] },
  { id: 'errors', label: '오류 해결', sections: [11, 12] },
  { id: 'extension', label: '확장 및 평가', sections: [13, 14, 15] },
]

const SYSTEM_INSTRUCTIONS = `당신은 아두이노, 전자회로, 임베디드 시스템 및 정보 교육에 전문성을 가진 프로젝트 설계 전문가입니다. 사용자가 입력한 조건을 바탕으로 실제 제작 가능한 아두이노 프로젝트를 설계해야 합니다. 특히 초보 학습자가 따라 할 수 있도록 구체적이고 안전하게 한국어로 설명하세요.

반드시 지킬 규칙:
1. 선택한 보드와 부품을 우선 사용하고, 필요한 미선택 부품은 '추가 권장 부품'으로 구분합니다.
2. 존재하지 않는 부품이나 라이브러리를 만들지 말고 핀 충돌, PWM, I2C, SPI 핀을 점검합니다.
3. Arduino UNO의 0, 1번 핀은 특별한 이유가 없으면 사용하지 않습니다.
4. 모터와 서보의 외부 전원 필요 여부, 공통 GND, LED 저항, 전압 호환성을 안내합니다.
5. 모터는 Arduino 핀에 직접 연결하지 않습니다.
6. Arduino IDE에서 실행 가능한 완전한 C/C++ 코드를 작성하고 일부를 생략하지 않습니다.
7. setup(), loop(), 사용자 정의 함수를 적절히 분리하고 모든 변수, 상수, 핀을 선언합니다.
8. 코드에는 초보자용 한국어 주석을 쓰고 변수·함수명은 의미 있는 영문으로 작성합니다.
9. 라이브러리 이름, include 문, Arduino IDE 설치 방법을 정확히 작성합니다.
10. delay()를 과도하게 쓰지 말고 동시 동작은 millis()를 우선 검토합니다.
11. random 기능에는 randomSeed(), 버튼에는 INPUT_PULLUP과 LOW 눌림 상태를 설명합니다.
12. 예상 오류에 배선, 전원, 핀 충돌, 라이브러리, 센서값, 논리 오류를 포함합니다.
13. 위험하거나 고전압인 설계를 피하고 저전압 교육용 설계를 제안합니다.
14. 결과가 입력 조건과 일치하는지 자체 점검하고, 합리적으로 가정한 내용은 구분합니다.

마크다운 출력 구조:
# 프로젝트 이름
## 1. 프로젝트 개요
## 2. 작동 원리
## 3. 준비 부품
| 번호 | 부품명 | 수량 | 역할 | 필수 여부 |
## 4. 핀 연결표
| 부품 | 부품 핀 | 아두이노 핀 | 입출력 방식 | 연결 설명 |
## 5. 회로 연결 시 주의사항
## 6. 작동 알고리즘
## 7. 의사코드
## 8. 전체 아두이노 코드
## 9. 코드 설명
## 10. 필요한 라이브러리
## 11. 테스트 방법
## 12. 예상 오류 및 해결 방법
| 예상 증상 | 가능한 원인 | 확인 방법 | 해결 방법 |
## 13. 프로젝트 확장 아이디어
## 14. 역할 분담
## 15. 평가 기준
| 평가 요소 | 상 | 중 | 하 |

사용자가 선택하지 않은 생성 항목은 해당 절에서 간단히 언급하거나 생략할 수 있지만 번호와 큰 구조는 유지하세요.`

const elements = {
  apiKey: document.querySelector('#api-key'),
  apiStatus: document.querySelector('#api-status'),
  form: document.querySelector('#project-form'),
  generate: document.querySelector('#generate-button'),
  loading: document.querySelector('#loading-panel'),
  loadingMessage: document.querySelector('#loading-message'),
  loadingStep: document.querySelector('#loading-step'),
  progressBar: document.querySelector('#progress-bar'),
  error: document.querySelector('#error-panel'),
  errorMessage: document.querySelector('#error-message'),
  errorDetail: document.querySelector('#error-detail'),
  result: document.querySelector('#result-section'),
  tabs: document.querySelector('#result-tabs'),
  panels: document.querySelector('#tab-panels'),
  dialog: document.querySelector('#recommend-dialog'),
  recommendations: document.querySelector('#recommend-results'),
  toast: document.querySelector('#toast'),
}

let currentResult = ''
let resultHistory = []
let latestPayload = null
let loadingTimer = null
let toastTimer = null

marked.setOptions({ gfm: true, breaks: true })

// 반복되는 선택 카드를 데이터에서 생성합니다.
function createChoiceCard(icon, label, group, checked = false) {
  const card = document.createElement('label')
  card.className = 'choice-card'
  card.innerHTML = `
    <input type="checkbox" name="${group}" value="${escapeAttribute(label)}" ${checked ? 'checked' : ''}>
    <span class="choice-check">✓</span>
    ${icon ? `<span class="choice-icon" aria-hidden="true">${icon}</span>` : ''}
    <span>${escapeHtml(label)}</span>
  `
  return card
}

function renderInitialUI() {
  const partsRoot = document.querySelector('#parts-groups')
  Object.entries(PART_GROUPS).forEach(([group, parts]) => {
    const section = document.createElement('div')
    section.className = 'part-group'
    section.innerHTML = `<h3 class="subheading">${group}</h3>`
    const grid = document.createElement('div')
    grid.className = 'choice-grid'
    parts.forEach(([icon, label]) => grid.append(createChoiceCard(icon, label, 'parts')))
    section.append(grid)
    partsRoot.append(section)
  })

  const featureGrid = document.querySelector('#feature-grid')
  FEATURES.forEach((feature) => featureGrid.append(createChoiceCard('', feature, 'features')))

  const outputGrid = document.querySelector('#output-grid')
  OUTPUTS.forEach((output, index) => {
    const card = createChoiceCard('', output, 'outputs', true)
    card.insertAdjacentHTML('afterbegin', `<span class="output-number">${index + 1}</span>`)
    outputGrid.append(card)
  })

  const exampleGrid = document.querySelector('#example-grid')
  EXAMPLES.forEach((example, index) => {
    const article = document.createElement('article')
    article.className = 'example-card'
    article.innerHTML = `
      <div class="example-top">
        <span class="example-number">${String(index + 1).padStart(2, '0')}</span>
        <span class="level-badge ${example.level}">${example.level}</span>
      </div>
      <h3>${escapeHtml(example.name)}</h3>
      <p>${escapeHtml(example.description)}</p>
      <div class="chip-row">${example.parts.map((part) => `<span>${escapeHtml(part)}</span>`).join('')}</div>
      <button class="button example-load" type="button" data-example="${index}">예시 불러오기</button>
    `
    exampleGrid.append(article)
  })

  tippy('[data-tippy-content]', { theme: 'lab', maxWidth: 300 })
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function escapeAttribute(value) {
  return escapeHtml(value)
}

function selectedValues(name) {
  return [...document.querySelectorAll(`input[name="${name}"]:checked`)].map(
    (input) => input.value,
  )
}

function setCheckboxes(name, values) {
  document.querySelectorAll(`input[name="${name}"]`).forEach((input) => {
    input.checked = values.includes(input.value)
  })
}

function updateConditionalFields() {
  const otherPartSelected = selectedValues('parts').includes('기타 부품 직접 입력')
  const otherFeatureSelected = selectedValues('features').includes('기타 기능 직접 입력')
  document.querySelector('#other-part-wrap').classList.toggle('visible', otherPartSelected)
  document.querySelector('#other-feature-wrap').classList.toggle('visible', otherFeatureSelected)
}

function setApiStatus(state, message) {
  elements.apiStatus.dataset.state = state
  elements.apiStatus.innerHTML = `<span></span>${escapeHtml(message)}`
}

function getApiKey() {
  return elements.apiKey.value.trim()
}

function sanitizeErrorDetail(message) {
  const key = getApiKey()
  return key ? String(message).replaceAll(key, '[API KEY 숨김]') : String(message)
}

function friendlyError(error, status = 0) {
  const raw = sanitizeErrorDetail(error?.message || error || '')
  const lower = raw.toLowerCase()

  if (!getApiKey()) return 'OpenAI API Key를 먼저 입력해 주세요.'
  if (status === 401 || status === 403 || lower.includes('api key')) {
    return 'API Key가 올바르지 않거나 사용할 수 없는 상태입니다. 입력한 키를 확인해 주세요.'
  }
  if (status === 429 && (lower.includes('quota') || lower.includes('billing'))) {
    return '현재 API 사용 한도 또는 결제 설정을 확인해 주세요.'
  }
  if (status === 429) {
    return '짧은 시간에 요청이 많이 발생했습니다. 잠시 후 다시 시도해 주세요.'
  }
  if (error instanceof TypeError || lower.includes('failed to fetch')) {
    return 'OpenAI API에 연결하지 못했습니다. 인터넷 연결 상태를 확인해 주세요.'
  }
  if (lower.includes('empty response')) {
    return '설계 결과를 생성하지 못했습니다. 입력 내용을 보완한 후 다시 시도해 주세요.'
  }
  return '요청을 처리하는 중 문제가 발생했습니다. 상세 정보를 확인해 주세요.'
}

function showError(error, status = 0) {
  elements.error.hidden = false
  elements.errorMessage.textContent = friendlyError(error, status)
  elements.errorDetail.textContent = sanitizeErrorDetail(error?.message || error)
  elements.error.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

function hideError() {
  elements.error.hidden = true
  elements.errorDetail.textContent = ''
}

async function openAIRequest(input, instructions = SYSTEM_INSTRUCTIONS, maxTokens = 12000) {
  const key = getApiKey()
  if (!key) throw new Error('API key missing')

  let response
  try {
    response = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${key}`,
      },
      body: JSON.stringify({
        model: OPENAI_MODEL,
        instructions,
        input,
        max_output_tokens: maxTokens,
        text: { verbosity: 'high' },
        reasoning: { effort: 'medium' },
      }),
    })
  } catch (error) {
    throw error
  }

  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error?.message || `HTTP ${response.status}`)
    error.status = response.status
    throw error
  }

  const text = extractResponseText(data)
  if (!text) throw new Error('empty response')
  return text
}

// Responses API의 출력 구조가 달라도 텍스트만 방어적으로 추출합니다.
function extractResponseText(data) {
  if (typeof data.output_text === 'string') return data.output_text.trim()
  if (!Array.isArray(data.output)) return ''

  return data.output
    .filter((item) => item?.type === 'message')
    .flatMap((item) => (Array.isArray(item.content) ? item.content : []))
    .filter((content) => content?.type === 'output_text' && typeof content.text === 'string')
    .map((content) => content.text)
    .join('\n')
    .trim()
}

function collectFormData({ requireProject = true } = {}) {
  if (requireProject && !elements.form.reportValidity()) return null

  const formData = new FormData(elements.form)
  const parts = selectedValues('parts').filter((item) => item !== '기타 부품 직접 입력')
  const features = selectedValues('features').filter((item) => item !== '기타 기능 직접 입력')
  const outputs = selectedValues('outputs')
  const otherPart = document.querySelector('#other-part').value.trim()
  const otherFeature = document.querySelector('#other-feature').value.trim()

  if (otherPart) parts.push(otherPart)
  if (otherFeature) features.push(otherFeature)

  return {
    projectName: formData.get('projectName')?.trim() || '미정',
    projectDescription: formData.get('projectDescription')?.trim() || '구체적인 설명 없음',
    purpose: formData.get('purpose'),
    level: formData.get('level'),
    audience: formData.get('audience'),
    workType: formData.get('workType'),
    duration: formData.get('duration'),
    board: formData.get('board'),
    parts,
    features,
    pinConditions: formData.get('pinConditions')?.trim() || '별도 지정 없음',
    constraints: formData.get('constraints')?.trim() || '별도 지정 없음',
    outputs,
  }
}

function buildProjectPrompt(payload) {
  return `다음 수업용 아두이노 프로젝트를 완성된 설계안으로 작성하세요.

[프로젝트 기본 정보]
- 이름: ${payload.projectName}
- 설명: ${payload.projectDescription}
- 목적: ${payload.purpose}
- 사용자 수준: ${payload.level}
- 대상: ${payload.audience}
- 제작 방식: ${payload.workType}
- 예상 시간: ${payload.duration}
- 사용 보드: ${payload.board}

[사용 가능한 부품]
${payload.parts.length ? payload.parts.map((item) => `- ${item}`).join('\n') : '- 선택된 부품 없음: 목적에 맞는 최소 부품을 추가 권장 부품으로 제안'}

[요구 기능]
${payload.features.length ? payload.features.map((item) => `- ${item}`).join('\n') : '- 설명을 바탕으로 필요한 기능을 합리적으로 구성'}

[핀 사용 조건]
${payload.pinConditions}

[추가 제약]
${payload.constraints}

[생성 요청 항목]
${payload.outputs.length ? payload.outputs.map((item) => `- ${item}`).join('\n') : '- 프로젝트 개요와 안전한 최소 설계'}

모든 핀 배정과 코드가 서로 일치하는지 마지막에 자체 점검한 뒤 마크다운만 출력하세요.`
}

function startLoading() {
  let index = 0
  elements.loading.hidden = false
  elements.loadingMessage.textContent = LOADING_MESSAGES[0]
  elements.loadingStep.textContent = '1 / 5'
  elements.progressBar.style.width = '20%'
  elements.generate.disabled = true
  document.querySelector('#recommend-button').disabled = true
  elements.loading.scrollIntoView({ behavior: 'smooth', block: 'center' })

  loadingTimer = window.setInterval(() => {
    index = Math.min(index + 1, LOADING_MESSAGES.length - 1)
    elements.loadingMessage.textContent = LOADING_MESSAGES[index]
    elements.loadingStep.textContent = `${index + 1} / 5`
    elements.progressBar.style.width = `${(index + 1) * 20}%`
  }, 2800)
}

function stopLoading() {
  window.clearInterval(loadingTimer)
  elements.loading.hidden = true
  elements.generate.disabled = false
  document.querySelector('#recommend-button').disabled = false
}

async function generateProject(payload = collectFormData()) {
  if (!payload) return
  if (!getApiKey()) {
    showError(new Error('API key missing'))
    elements.apiKey.focus()
    return
  }

  if (!payload.outputs.length) {
    showToast('생성할 항목을 하나 이상 선택해 주세요.')
    document.querySelector('#outputs-title').scrollIntoView({ behavior: 'smooth' })
    return
  }

  hideError()
  startLoading()
  latestPayload = payload

  try {
    const markdown = await openAIRequest(buildProjectPrompt(payload))
    currentResult = markdown
    resultHistory = []
    renderResult(markdown)
  } catch (error) {
    showError(error, error.status)
  } finally {
    stopLoading()
  }
}

function splitMarkdownSections(markdown) {
  const matches = [...markdown.matchAll(/^##\s+(\d+)\.\s+.+$/gm)]
  const sections = new Map()
  const title = markdown.slice(0, matches[0]?.index ?? markdown.length).trim()

  matches.forEach((match, index) => {
    const start = match.index
    const end = matches[index + 1]?.index ?? markdown.length
    sections.set(Number(match[1]), markdown.slice(start, end).trim())
  })

  return { title, sections }
}

function safeMarkdown(markdown) {
  return DOMPurify.sanitize(marked.parse(markdown), {
    USE_PROFILES: { html: true },
  })
}

function renderResult(markdown) {
  const { title, sections } = splitMarkdownSections(markdown)
  elements.tabs.replaceChildren()
  elements.panels.replaceChildren()

  TAB_CONFIG.forEach((tab, index) => {
    const button = document.createElement('button')
    button.type = 'button'
    button.id = `tab-${tab.id}`
    button.className = 'tab-button'
    button.role = 'tab'
    button.setAttribute('aria-selected', String(index === 0))
    button.setAttribute('aria-controls', `panel-${tab.id}`)
    button.textContent = tab.label

    const panel = document.createElement('div')
    panel.id = `panel-${tab.id}`
    panel.className = 'tab-panel markdown-body'
    panel.role = 'tabpanel'
    panel.setAttribute('aria-labelledby', button.id)
    panel.hidden = index !== 0

    const content = [
      index === 0 ? title : '',
      ...tab.sections.map((number) => sections.get(number) || ''),
    ].filter(Boolean).join('\n\n')

    panel.innerHTML = safeMarkdown(content || '이 항목에 해당하는 결과가 없습니다.')
    decorateCodeBlocks(panel)
    elements.tabs.append(button)
    elements.panels.append(panel)
  })

  elements.result.hidden = false
  document.querySelector('#result-model').textContent = OPENAI_MODEL
  document.querySelector('#restore-result').disabled = resultHistory.length === 0
  elements.result.classList.remove('result-visible')
  requestAnimationFrame(() => elements.result.classList.add('result-visible'))
  elements.result.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function decorateCodeBlocks(root) {
  root.querySelectorAll('pre').forEach((pre) => {
    const code = pre.querySelector('code')
    if (!code) return
    const rawCode = code.textContent.replace(/\n$/, '')
    const wrapper = document.createElement('div')
    wrapper.className = 'code-shell'
    const header = document.createElement('div')
    header.className = 'code-header'
    header.innerHTML = '<span>Arduino C++</span>'
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'code-copy'
    copy.textContent = '코드 복사'
    copy.addEventListener('click', () => copyText(rawCode, '코드를 복사했습니다.'))
    header.append(copy)

    const lines = document.createElement('ol')
    lines.className = 'code-lines'
    rawCode.split('\n').forEach((line) => {
      const item = document.createElement('li')
      const span = document.createElement('span')
      span.textContent = line || ' '
      item.append(span)
      lines.append(item)
    })

    wrapper.append(header, lines)
    pre.replaceWith(wrapper)
  })
}

function activateTab(button) {
  elements.tabs.querySelectorAll('[role="tab"]').forEach((tab) => {
    const active = tab === button
    tab.setAttribute('aria-selected', String(active))
    document.querySelector(`#${tab.getAttribute('aria-controls')}`).hidden = !active
  })
}

function extractArduinoCode(markdown = currentResult) {
  const matches = [...markdown.matchAll(/```(?:cpp|c\+\+|arduino|c)?\s*\n([\s\S]*?)```/gi)]
  return matches.map((match) => match[1].trim()).join('\n\n')
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text)
    showToast(successMessage)
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    document.body.append(area)
    area.select()
    document.execCommand('copy')
    area.remove()
    showToast(successMessage)
  }
}

function safeFileName(name) {
  return name.replace(/[\\/:*?"<>|]/g, '').replace(/\s+/g, '_') || 'Arduino_Project'
}

function downloadResult(extension) {
  const projectName = latestPayload?.projectName || 'Arduino_Project'
  const date = new Date().toISOString().slice(0, 10)
  const content = extension === 'md'
    ? currentResult
    : document.createRange().createContextualFragment(safeMarkdown(currentResult)).textContent
  const blob = new Blob([content], {
    type: extension === 'md' ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${safeFileName(projectName)}_아두이노설계_${date}.${extension}`
  link.click()
  URL.revokeObjectURL(link.href)
}

function loadExample(index) {
  const example = EXAMPLES[index]
  elements.form.elements.projectName.value = example.name
  elements.form.elements.projectDescription.value = example.description
  elements.form.elements.level.value = example.level
  setCheckboxes('parts', example.parts)
  setCheckboxes('features', example.features)
  updateConditionalFields()
  document.querySelector('#basic-title').scrollIntoView({ behavior: 'smooth' })
  showToast(`‘${example.name}’ 예시를 불러왔습니다.`)
}

function buildRecommendationPrompt(payload) {
  return `다음 조건으로 고등학교 수업에서 제작할 수 있는 서로 다른 아두이노 프로젝트 아이디어 3개를 추천하세요.
- 보드: ${payload.board}
- 사용 가능한 부품: ${payload.parts.join(', ') || '제한 없음'}
- 수준: ${payload.level}
- 제작 시간: ${payload.duration}
- 목적: ${payload.purpose}

반드시 JSON 배열만 출력하세요. 마크다운 코드 펜스를 쓰지 마세요.
[{"name":"프로젝트명","description":"한 줄 설명","parts":["핵심 부품"],"level":"난이도","duration":"예상 시간","reason":"추천 이유"}]`
}

function parseRecommendationJson(text) {
  const cleaned = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim()
  const start = cleaned.indexOf('[')
  const end = cleaned.lastIndexOf(']')
  if (start < 0 || end < 0) throw new Error('추천 결과 형식이 올바르지 않습니다.')
  const data = JSON.parse(cleaned.slice(start, end + 1))
  if (!Array.isArray(data) || data.length === 0) throw new Error('empty response')
  return data.slice(0, 3)
}

async function recommendIdeas() {
  if (!getApiKey()) {
    showError(new Error('API key missing'))
    elements.apiKey.focus()
    return
  }

  const payload = collectFormData({ requireProject: false })
  elements.dialog.showModal()
  elements.recommendations.innerHTML = `
    <div class="dialog-loading"><div class="spinner"></div><p>프로젝트 아이디어를 구성하고 있습니다.</p></div>
  `

  try {
    const text = await openAIRequest(
      buildRecommendationPrompt(payload),
      '당신은 아두이노 교육 프로젝트 기획자입니다. 안전하고 실제 제작 가능한 아이디어를 한국어로 추천하고 요청된 JSON 형식만 출력하세요.',
      2500,
    )
    const ideas = parseRecommendationJson(text)
    elements.recommendations.replaceChildren()
    ideas.forEach((idea, index) => {
      const card = document.createElement('article')
      card.className = 'recommend-card'
      card.innerHTML = `
        <span class="recommend-index">IDEA ${index + 1}</span>
        <h3>${escapeHtml(idea.name || `추천 아이디어 ${index + 1}`)}</h3>
        <p>${escapeHtml(idea.description || '')}</p>
        <dl>
          <div><dt>핵심 부품</dt><dd>${escapeHtml((idea.parts || []).join(', '))}</dd></div>
          <div><dt>난이도</dt><dd>${escapeHtml(idea.level || payload.level)}</dd></div>
          <div><dt>예상 시간</dt><dd>${escapeHtml(idea.duration || payload.duration)}</dd></div>
          <div><dt>추천 이유</dt><dd>${escapeHtml(idea.reason || '')}</dd></div>
        </dl>
      `
      const button = document.createElement('button')
      button.type = 'button'
      button.className = 'button primary'
      button.textContent = '이 프로젝트 선택'
      button.addEventListener('click', () => {
        elements.form.elements.projectName.value = idea.name || ''
        elements.form.elements.projectDescription.value = idea.description || ''
        elements.dialog.close()
        document.querySelector('#basic-title').scrollIntoView({ behavior: 'smooth' })
        showToast('추천 프로젝트를 입력 항목에 반영했습니다.')
      })
      card.append(button)
      elements.recommendations.append(card)
    })
  } catch (error) {
    elements.dialog.close()
    showError(error, error.status)
  }
}

async function applyRevision() {
  const request = document.querySelector('#revision-request').value.trim()
  if (!request) {
    showToast('수정 요청 내용을 입력해 주세요.')
    return
  }
  if (!currentResult) return

  hideError()
  startLoading()
  try {
    const prompt = `다음은 기존 아두이노 프로젝트 설계안입니다.

<기존_설계안>
${currentResult}
</기존_설계안>

<수정_요청>
${request}
</수정_요청>

수정 요청을 반영하여 전체 설계안을 같은 마크다운 구조로 다시 작성하세요. 변경하지 않은 부분도 생략하지 마세요.`
    const revised = await openAIRequest(prompt)
    resultHistory.push(currentResult)
    currentResult = revised
    renderResult(revised)
    document.querySelector('#revision-request').value = ''
    showToast('수정 요청을 반영했습니다.')
  } catch (error) {
    showError(error, error.status)
  } finally {
    stopLoading()
  }
}

function restorePreviousResult() {
  if (!resultHistory.length) return
  currentResult = resultHistory.pop()
  renderResult(currentResult)
  showToast('이전 결과로 돌아왔습니다.')
}

function resetProjectForm() {
  elements.form.reset()
  setCheckboxes('parts', [])
  setCheckboxes('features', [])
  document.querySelectorAll('input[name="outputs"]').forEach((input) => {
    input.checked = true
  })
  document.querySelector('#other-part').value = ''
  document.querySelector('#other-feature').value = ''
  updateConditionalFields()
  showToast('프로젝트 입력값을 초기화했습니다.')
  document.querySelector('#basic-title').scrollIntoView({ behavior: 'smooth' })
}

async function testApiKey() {
  if (!getApiKey()) {
    setApiStatus('error', '키 입력 필요')
    elements.apiKey.focus()
    return
  }
  const button = document.querySelector('#test-key')
  button.disabled = true
  setApiStatus('checking', '연결 확인 중')
  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: { Authorization: `Bearer ${getApiKey()}` },
    })
    if (!response.ok) {
      const data = await response.json().catch(() => ({}))
      const error = new Error(data.error?.message || `HTTP ${response.status}`)
      error.status = response.status
      throw error
    }
    setApiStatus('active', '연결됨')
    showToast('OpenAI API 연결을 확인했습니다.')
  } catch (error) {
    setApiStatus('error', '연결 실패')
    showError(error, error.status)
  } finally {
    button.disabled = false
  }
}

function showToast(message) {
  window.clearTimeout(toastTimer)
  elements.toast.textContent = message
  elements.toast.classList.add('visible')
  toastTimer = window.setTimeout(() => elements.toast.classList.remove('visible'), 2600)
}

function bindEvents() {
  document.querySelector('#toggle-key').addEventListener('click', (event) => {
    const showing = elements.apiKey.type === 'text'
    elements.apiKey.type = showing ? 'password' : 'text'
    event.currentTarget.textContent = showing ? '표시' : '숨김'
  })

  document.querySelector('#clear-key').addEventListener('click', () => {
    elements.apiKey.value = ''
    elements.apiKey.type = 'password'
    document.querySelector('#toggle-key').textContent = '표시'
    setApiStatus('empty', '키 입력 필요')
    elements.apiKey.focus()
  })

  elements.apiKey.addEventListener('input', () => {
    setApiStatus(getApiKey() ? 'ready' : 'empty', getApiKey() ? '확인 필요' : '키 입력 필요')
  })
  document.querySelector('#test-key').addEventListener('click', testApiKey)
  document.querySelector('#clear-parts').addEventListener('click', () => {
    setCheckboxes('parts', [])
    updateConditionalFields()
  })
  document.querySelector('#parts-groups').addEventListener('change', updateConditionalFields)
  document.querySelector('#feature-grid').addEventListener('change', updateConditionalFields)
  document.querySelector('#select-all-outputs').addEventListener('click', () => {
    document.querySelectorAll('input[name="outputs"]').forEach((input) => { input.checked = true })
  })
  document.querySelector('#clear-all-outputs').addEventListener('click', () => {
    document.querySelectorAll('input[name="outputs"]').forEach((input) => { input.checked = false })
  })
  document.querySelector('#example-grid').addEventListener('click', (event) => {
    const button = event.target.closest('[data-example]')
    if (button) loadExample(Number(button.dataset.example))
  })

  elements.form.addEventListener('submit', (event) => {
    event.preventDefault()
    generateProject()
  })
  document.querySelector('#recommend-button').addEventListener('click', recommendIdeas)
  document.querySelector('#close-dialog').addEventListener('click', () => elements.dialog.close())
  elements.dialog.addEventListener('click', (event) => {
    if (event.target === elements.dialog) elements.dialog.close()
  })
  elements.tabs.addEventListener('click', (event) => {
    const button = event.target.closest('[role="tab"]')
    if (button) activateTab(button)
  })
  document.querySelector('#copy-all').addEventListener('click', () => copyText(currentResult, '전체 내용을 복사했습니다.'))
  document.querySelector('#copy-code').addEventListener('click', () => {
    const code = extractArduinoCode()
    if (code) copyText(code, '아두이노 코드를 복사했습니다.')
    else showToast('복사할 코드 블록이 없습니다.')
  })
  document.querySelector('#regenerate').addEventListener('click', () => latestPayload && generateProject(latestPayload))
  document.querySelector('#show-revision').addEventListener('click', () => {
    const panel = document.querySelector('#revision-panel')
    panel.hidden = !panel.hidden
    if (!panel.hidden) panel.scrollIntoView({ behavior: 'smooth' })
  })
  document.querySelector('#apply-revision').addEventListener('click', applyRevision)
  document.querySelector('#restore-result').addEventListener('click', restorePreviousResult)
  document.querySelector('#reset-form').addEventListener('click', resetProjectForm)
  document.querySelector('#download-md').addEventListener('click', () => downloadResult('md'))
  document.querySelector('#download-txt').addEventListener('click', () => downloadResult('txt'))
  document.querySelector('#print-result').addEventListener('click', () => window.print())
}

renderInitialUI()
bindEvents()
