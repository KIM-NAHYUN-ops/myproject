// Simple in-memory store for demo purposes
// In production, this would be replaced with a database

export interface Profile {
  name: string
  bio: string
  skills: string[]
  contact: string
  imageUrl: string
}

export interface Comment {
  id: string
  author: string
  content: string
  createdAt: string
}

export interface Post {
  id: string
  title: string
  description: string
  images: string[]  // Multiple images support
  thumbnailUrl: string
  createdAt: string
  category: 'illustration' | 'long-comic' | 'short-comic'
  episodes?: Episode[]
  comments: Comment[]
}

export interface Episode {
  id: string
  title: string
  images: string[]
  createdAt: string
  comments: Comment[]
}

export interface CommissionContent {
  content: string
  images: string[]
  updatedAt: string
}

export interface CommissionType {
  id: string
  name: string
  description: string
  price: string
  turnaround: string
  available: boolean
}

export interface HomeHighlight {
  id: string
  title: string
  description: string
}

export interface HomeIntroImage {
  id: string
  url: string
  alt: string
  size: "sm" | "md" | "lg"
}

export interface HomeSettings {
  siteName: string
  heroTitle: string
  heroDescription: string
  heroImageUrl: string
  heroImageAlt: string
  heroBadge: string
  heroTags: string[]
  highlights: HomeHighlight[]
  introTitle: string
  introContent: string
  introImages: HomeIntroImage[]
  introTextColor: string
  introFontSize: string
  introFontFamily: string
}

export const HOME_SETTINGS_UPDATED_EVENT = "home-settings-updated"

const HOME_SETTINGS_STORAGE_KEY = "yakgeundangpa-home-settings"

const defaultHomeSettings: HomeSettings = {
  siteName: "양근당파 Studio",
  heroTitle: "양근당파 Studio",
  heroDescription: "작품과 분위기가 먼저 머무는 포트폴리오 공간입니다.",
  heroImageUrl: "",
  heroImageAlt: "헤더 이미지",
  heroBadge: "PORTFOLIO",
  heroTags: ["헤더 이미지 교체", "추가 항목 편집", "로컬 저장"],
  highlights: [
    {
      id: "home-highlight-1",
      title: "메인 헤더",
      description: "이미지 경로를 직접 넣어 홈 상단을 교체할 수 있습니다.",
    },
    {
      id: "home-highlight-2",
      title: "추가 항목",
      description: "카드형 안내를 자유롭게 추가해서 첫 화면을 구성할 수 있습니다.",
    },
    {
      id: "home-highlight-3",
      title: "가벼운 편집",
      description: "복잡한 업로드 없이 텍스트와 이미지 주소만 저장합니다.",
    },
  ],
  introTitle: "자기소개",
  introContent:
    "여기에 자기소개를 자유롭게 작성할 수 있습니다.\n줄바꿈도 저장되며, 작업 스타일이나 협업 방향을 편하게 적어두세요.",
  introImages: [],
  introTextColor: "#2c1f14",
  introFontSize: "18px",
  introFontFamily: "var(--font-geist)",
}

export function getDefaultHomeSettings(): HomeSettings {
  return normalizeHomeSettings(defaultHomeSettings)
}

let homeSettings: HomeSettings = defaultHomeSettings
let homeSettingsLoaded = false

function isBrowser() {
  return typeof window !== "undefined"
}

function normalizeHomeHighlight(highlight: Partial<HomeHighlight>, index: number): HomeHighlight {
  return {
    id: typeof highlight.id === "string" && highlight.id.trim() ? highlight.id : `home-highlight-${index + 1}-${Date.now()}`,
    title: typeof highlight.title === "string" ? highlight.title : "",
    description: typeof highlight.description === "string" ? highlight.description : "",
  }
}

function normalizeHomeIntroImage(image: Partial<HomeIntroImage>, index: number): HomeIntroImage {
  return {
    id: typeof image.id === "string" && image.id.trim() ? image.id : `home-intro-image-${index + 1}-${Date.now()}`,
    url: typeof image.url === "string" ? image.url : "",
    alt: typeof image.alt === "string" ? image.alt : "",
    size: image.size === "sm" || image.size === "lg" ? image.size : "md",
  }
}

function normalizeHomeSettings(settings?: Partial<HomeSettings> | null): HomeSettings {
  const source = settings ?? {}
  const highlights = Array.isArray(source.highlights)
    ? source.highlights.slice(0, 6).map((highlight, index) => normalizeHomeHighlight(highlight, index))
    : defaultHomeSettings.highlights
  const introImages = Array.isArray(source.introImages)
    ? source.introImages.slice(0, 8).map((image, index) => normalizeHomeIntroImage(image, index))
    : defaultHomeSettings.introImages

  return {
    siteName: typeof source.siteName === "string" && source.siteName.trim() ? source.siteName : defaultHomeSettings.siteName,
    heroTitle: typeof source.heroTitle === "string" && source.heroTitle.trim() ? source.heroTitle : defaultHomeSettings.heroTitle,
    heroDescription:
      typeof source.heroDescription === "string" && source.heroDescription.trim()
        ? source.heroDescription
        : defaultHomeSettings.heroDescription,
    heroImageUrl: typeof source.heroImageUrl === "string" ? source.heroImageUrl : defaultHomeSettings.heroImageUrl,
    heroImageAlt: typeof source.heroImageAlt === "string" && source.heroImageAlt.trim() ? source.heroImageAlt : defaultHomeSettings.heroImageAlt,
    heroBadge: typeof source.heroBadge === "string" && source.heroBadge.trim() ? source.heroBadge : defaultHomeSettings.heroBadge,
    heroTags: Array.isArray(source.heroTags)
      ? source.heroTags.map((tag) => tag.trim()).filter(Boolean).slice(0, 8)
      : defaultHomeSettings.heroTags,
    highlights,
    introTitle:
      typeof source.introTitle === "string" && source.introTitle.trim() ? source.introTitle : defaultHomeSettings.introTitle,
    introContent:
      typeof source.introContent === "string" && source.introContent.trim()
        ? source.introContent
        : defaultHomeSettings.introContent,
    introImages,
    introTextColor:
      typeof source.introTextColor === "string" && source.introTextColor.trim()
        ? source.introTextColor
        : defaultHomeSettings.introTextColor,
    introFontSize:
      typeof source.introFontSize === "string" && source.introFontSize.trim()
        ? source.introFontSize
        : defaultHomeSettings.introFontSize,
    introFontFamily:
      typeof source.introFontFamily === "string" && source.introFontFamily.trim()
        ? source.introFontFamily
        : defaultHomeSettings.introFontFamily,
  }
}

function readHomeSettingsFromStorage() {
  if (!isBrowser()) {
    return null
  }

  try {
    const stored = window.localStorage.getItem(HOME_SETTINGS_STORAGE_KEY)
    if (!stored) {
      return null
    }

    return normalizeHomeSettings(JSON.parse(stored) as Partial<HomeSettings>)
  } catch {
    return null
  }
}

function persistHomeSettings() {
  if (!isBrowser()) {
    return
  }

  window.localStorage.setItem(HOME_SETTINGS_STORAGE_KEY, JSON.stringify(homeSettings))
}

function notifyHomeSettingsUpdated() {
  if (!isBrowser()) {
    return
  }

  window.dispatchEvent(new Event(HOME_SETTINGS_UPDATED_EVENT))
}

function ensureHomeSettingsLoaded() {
  if (homeSettingsLoaded) {
    return
  }

  homeSettingsLoaded = true
  const stored = readHomeSettingsFromStorage()

  if (stored) {
    homeSettings = stored
  }
}

// Default data
let profile: Profile = {
  name: "아티스트",
  bio: "안녕하세요! 일러스트와 만화를 그리는 작가입니다. 따뜻하고 귀여운 그림체를 추구하며, 다양한 캐릭터와 세계관을 그려내고 있습니다.",
  skills: ["캐릭터 일러스트", "웹툰", "굿즈 디자인", "커미션"],
  contact: "artist@email.com",
  imageUrl: ""
}

let posts: Post[] = [
  {
    id: "100",
    title: "캐시트",
    description: "캐릭터 시트",
    images: ["/zortld.webp"],
    thumbnailUrl: "/zortld.webp",
    createdAt: "2024-04-22",
    category: "illustration",
    comments: []
  },
  {
    id: "1",
    title: "봄날의 소녀",
    description: "봄을 맞이하는 소녀를 그린 일러스트입니다. 따스한 봄 햇살 아래 벚꽃이 흩날리는 풍경을 담았습니다.",
    images: ["https://picsum.photos/seed/illust1/800/800"],
    thumbnailUrl: "https://picsum.photos/seed/illust1/400/400",
    createdAt: "2024-03-15",
    category: "illustration",
    comments: []
  },
  {
    id: "2", 
    title: "별빛 마법사",
    description: "판타지 세계의 마법사 캐릭터입니다. 밤하늘의 별을 담은 마법을 사용합니다.",
    images: ["https://picsum.photos/seed/illust2/800/800"],
    thumbnailUrl: "https://picsum.photos/seed/illust2/400/400",
    createdAt: "2024-03-10",
    category: "illustration",
    comments: []
  },
  {
    id: "3",
    title: "숲속의 모험",
    description: "신비로운 숲을 배경으로 한 장편만화입니다. 어린 모험가가 마법의 숲에서 겪는 이야기를 담고 있습니다.",
    images: ["https://picsum.photos/seed/longcomic1/800/1200"],
    thumbnailUrl: "https://picsum.photos/seed/longcomic1/400/600",
    createdAt: "2024-02-20",
    category: "long-comic",
    episodes: [
      { id: "ep1", title: "1화 - 시작", images: ["https://picsum.photos/seed/ep1/800/1200"], createdAt: "2024-02-20", comments: [] },
      { id: "ep2", title: "2화 - 만남", images: ["https://picsum.photos/seed/ep2/800/1200"], createdAt: "2024-02-27", comments: [] },
    ],
    comments: []
  },
  {
    id: "4",
    title: "작은 기적",
    description: "일상 속 작은 기적을 담은 단편만화입니다. 평범한 하루에 찾아온 특별한 순간들.",
    images: ["https://picsum.photos/seed/shortcomic1/800/1200"],
    thumbnailUrl: "https://picsum.photos/seed/shortcomic1/400/600",
    createdAt: "2024-03-01",
    category: "short-comic",
    comments: []
  }
]

let commissionContent: CommissionContent = {
  content: `# 커미션 안내

## 커미션 종류 및 가격

### 아이콘 커미션
- 가격: 30,000원~
- 작업 기간: 3-5일
- SNS 프로필용 아이콘을 그려드립니다.

### 반신 커미션
- 가격: 50,000원~
- 작업 기간: 5-7일
- 허리 위 반신 일러스트입니다. 간단한 배경 포함.

### 전신 커미션
- 가격: 80,000원~
- 작업 기간: 7-14일
- 전신 일러스트입니다. 배경 별도 협의.

## 신청 방법
1. 이메일로 신청서 작성
2. 입금 확인 후 작업 시작
3. 중간 스케치 확인
4. 완성본 전달

## 주의사항
- 상업적 이용 시 별도 협의
- 2차 창작물의 경우 원작자 허가 필요
- 작업 취소 시 진행도에 따라 환불`,
  images: [],
  updatedAt: new Date().toISOString()
}

let commissionTypes: CommissionType[] = [
  {
    id: "1",
    name: "아이콘 커미션",
    description: "SNS 프로필용 흉상 일러스트입니다. 간단한 단색 배경 혹은 투명 배경으로 작업됩니다.",
    price: "30,000원~",
    turnaround: "3~5일",
    available: true
  },
  {
    id: "2",
    name: "반신 커미션",
    description: "허벅지까지 오는 반신 일러스트입니다. 간단한 소품 1개까지 추가 비용 없이 가능합니다.",
    price: "50,000원~",
    turnaround: "1~2주",
    available: true
  },
  {
    id: "3",
    name: "전신 일러스트",
    description: "디테일한 배경이 포함된 전신 일러스트입니다. 방송용 배경이나 표지에 적합합니다.",
    price: "120,000원~",
    turnaround: "3~4주",
    available: false
  }
]

// Home settings functions
export function getHomeSettings() {
  ensureHomeSettingsLoaded()
  return homeSettings
}

export function updateHomeSettings(nextSettings: HomeSettings) {
  ensureHomeSettingsLoaded()
  homeSettings = normalizeHomeSettings(nextSettings)
  persistHomeSettings()
  notifyHomeSettingsUpdated()
  return homeSettings
}

// Profile functions
export function getProfile() {
  return profile
}

export function updateProfile(newProfile: Partial<Profile>) {
  profile = { ...profile, ...newProfile }
  return profile
}

// Posts functions
export function getPosts() {
  return posts
}

export function getPostsByCategory(category: Post['category']) {
  return posts.filter(p => p.category === category)
}

export function getPostById(id: string) {
  return posts.find(p => p.id === id)
}

export function addPost(post: Omit<Post, 'id' | 'createdAt' | 'comments'>) {
  const newPost: Post = {
    ...post,
    id: Date.now().toString(),
    createdAt: new Date().toISOString().split('T')[0],
    comments: []
  }
  posts = [newPost, ...posts]
  return newPost
}

export function updatePost(id: string, updates: Partial<Post>) {
  posts = posts.map(p => p.id === id ? { ...p, ...updates } : p)
  return posts.find(p => p.id === id)
}

export function deletePost(id: string) {
  posts = posts.filter(p => p.id !== id)
}

// Episode functions
export function addEpisode(postId: string, episode: Omit<Episode, 'id' | 'createdAt' | 'comments'>) {
  const post = posts.find(p => p.id === postId)
  if (post) {
    const newEpisode: Episode = {
      ...episode,
      id: Date.now().toString(),
      createdAt: new Date().toISOString().split('T')[0],
      comments: []
    }
    post.episodes = [...(post.episodes || []), newEpisode]
    return newEpisode
  }
  return null
}

export function deleteEpisode(postId: string, episodeId: string) {
  const post = posts.find(p => p.id === postId)
  if (post && post.episodes) {
    post.episodes = post.episodes.filter(e => e.id !== episodeId)
  }
}

// Comment functions
export function addComment(postId: string, comment: Omit<Comment, 'id' | 'createdAt'>, episodeId?: string) {
  const post = posts.find(p => p.id === postId)
  if (!post) return null

  const newComment: Comment = {
    ...comment,
    id: Date.now().toString(),
    createdAt: new Date().toISOString()
  }

  if (episodeId && post.episodes) {
    const episode = post.episodes.find(e => e.id === episodeId)
    if (episode) {
      episode.comments = [...episode.comments, newComment]
    }
  } else {
    post.comments = [...post.comments, newComment]
  }

  return newComment
}

export function deleteComment(postId: string, commentId: string, episodeId?: string) {
  const post = posts.find(p => p.id === postId)
  if (!post) return

  if (episodeId && post.episodes) {
    const episode = post.episodes.find(e => e.id === episodeId)
    if (episode) {
      episode.comments = episode.comments.filter(c => c.id !== commentId)
    }
  } else {
    post.comments = post.comments.filter(c => c.id !== commentId)
  }
}

// Commission functions
export function getCommissionContent() {
  return commissionContent
}

export function updateCommissionContent(content: string, images: string[]) {
  commissionContent = {
    content,
    images,
    updatedAt: new Date().toISOString()
  }
  return commissionContent
}

export function getCommissionTypes() {
  return commissionTypes
}

export function addCommissionType(type: Omit<CommissionType, 'id'>) {
  const newType: CommissionType = {
    ...type,
    id: Date.now().toString()
  }
  commissionTypes = [...commissionTypes, newType]
  return newType
}

export function updateCommissionType(id: string, updates: Partial<CommissionType>) {
  commissionTypes = commissionTypes.map(t => 
    t.id === id ? { ...t, ...updates } : t
  )
  return commissionTypes.find(t => t.id === id)
}

export function deleteCommissionType(id: string) {
  commissionTypes = commissionTypes.filter(t => t.id !== id)
}
