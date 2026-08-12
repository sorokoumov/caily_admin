export const navLinks = [
  { href: '#why', label: 'Почему Caily' },
  { href: '#audience', label: 'Кому подойдёт' },
  { href: '#partner', label: 'Партнёрская программа' },
  { href: '#payouts', label: 'Выплаты' },
  { href: '#area', label: 'Область эксперта' },
]

export const whyCards = [
  {
    color: 'var(--gray-700)',
    dark: false,
    icon: 'note',
    text: 'Клиент ведёт данные для себя: калории, рецепты, мотивация и статьи внутри приложения. Эксперту часто остаются скриншоты и разрозненные отчёты в чате.',
    title: 'Среднестатистический трекер питания',
  },
  {
    color: 'var(--green-500)',
    dark: false,
    icon: 'nutrition',
    text: 'Клиент отслеживает питание, воду, вес и активность в понятном приложении — текстом, фото, голосом или любым удобным способом.',
    title: 'Caily для клиента',
  },
  {
    color: 'var(--green-500)',
    dark: true,
    icon: 'energy',
    text: 'Эксперт видит отчёты, динамику и отклонения по клиентам в одном кабинете, не засоряет чаты и получает вознаграждение за рекомендацию Caily.',
    title: 'Caily для эксперта',
  },
]

export const audienceChips = [
  'Нутрициологам',
  'Фитнес-тренерам',
  'Wellness-коучам',
  'Онлайн-кураторам',
  'Авторам марафонов и программ',
  'Медийным экспертам',
  'Фитнес-школам и студиям',
  'Специалистам по привычкам',
]

export const partnerCards = [
  {
    color: 'var(--blue-500)',
    icon: 'water',
    text: 'Рекомендуйте Caily своим клиентам, подопечным или аудитории.',
    title: 'Клиенты и подопечные',
  },
  {
    color: 'var(--green-500)',
    icon: 'energy',
    text: 'Вознаграждение начисляется, пока пользователь оплачивает подписку.',
    title: 'Активные подписки',
  },
  {
    color: 'var(--macro-sugar)',
    icon: 'flag',
    text: 'Для экспертов с аудиторией, группами или программами возможны усиленные условия за объём.',
    title: 'Индивидуальные условия',
  },
]

export const payoutBreakdown = [
  { color: 'var(--green-600)', note: 'От чистой выручки Caily с первой оплаты клиента, который пришёл по вашему коду.', title: 'С первой оплаты', value: '50%' },
  { color: 'var(--ink)', note: 'Если клиент продолжает пользоваться Caily, вы получаете 20% со следующих оплат.', title: 'С продлений', value: '20%' },
  { icon: 'energy', iconColor: 'var(--macro-sugar)', note: 'Приглашённый вами эксперт приводит платящих клиентов — вы получаете дополнительное вознаграждение.', title: 'Комиссия за партнёров' },
  { icon: 'fire', iconColor: 'var(--macro-protein)', note: 'За достижение порогов по новым клиентам начисляются фиксированные бонусы.', title: 'Фикс-бонусы за объём' },
]

export const exampleRows = [
  { active: '~50–60', payments: '100', year: '~40 000 ₽' },
  { active: '~120–150', payments: '250', year: '~100 000 ₽' },
  { active: '~250–300', payments: '500', year: '~200 000 ₽' },
  { active: '~500–600', payments: '1 000', year: '~430 000 ₽' },
]

export const fixBonusRows = [
  { bonus: '3 000 ₽', clients: '20' },
  { bonus: '8 000 ₽', clients: '50' },
  { bonus: '15 500 ₽', clients: '100' },
  { bonus: '40 000 ₽', clients: '250' },
  { bonus: '75 000 ₽', clients: '500' },
  { bonus: '160 000 ₽', clients: '1 000' },
]

export const toolCards = [
  { color: 'var(--ink)', icon: 'note', text: 'Питание, вода, вес и активность собраны в области эксперта.', title: 'Отчёты в одном месте' },
  { color: 'var(--red-500)', icon: 'fire', text: 'Видно, кто не ведёт данные, выбился из плана или требует внимания.', title: 'Подсветка отклонений' },
  { color: 'var(--macro-sugar)', icon: 'chat', text: 'Клиентам не нужно присылать скриншоты. Вы смотрите данные, когда удобно.', title: 'Меньше хаоса в чатах' },
  { color: 'var(--green-500)', icon: 'barbell', text: 'Индивидуальное ведение, группы, марафоны, онлайн-школы и программы.', title: 'Любые форматы' },
]

export const areaBullets = [
  'Список клиентов и цели',
  'Статусы за день и неделю',
  'Отклонения и активность',
  'Переход в подробный отчёт',
]

export const areaClients = [
  { bars: ['o', 'o', 'o', 'g', 'o', 'g'], goal: 'Похудеть', name: 'Анна Ковалёва', status: 'Хороший прогресс', tone: 'info' },
  { bars: ['g', 'o', 'g', 'g', 'o', 'g'], goal: 'Набор массы', name: 'Дмитрий Волков', status: 'Отличная неделя', tone: 'good' },
  { bars: ['o', 'r', 'o', 'r', 'o', 'r'], goal: 'Поддержание', name: 'Мария Соколова', status: 'Всё ещё двигаемся', tone: 'warn' },
  { bars: ['r', 'o', 'r', 'r', 'r', 'r'], goal: 'Похудеть', name: 'Ольга Новикова', status: 'Требует внимания', tone: 'bad' },
  { bars: ['o', 'g', 'o', 'r', 'o', 'g'], goal: 'Набор массы', name: 'Павел Морозов', status: 'Всё ещё двигаемся', tone: 'warn' },
] as const

export const heroClients = [
  {
    bars: ['o', 'o', 'g', 'o', 'g', 'g'],
    goal: 'Похудеть',
    name: 'Анна Ковалёва',
    status: 'Отличная неделя',
    tone: 'good',
  },
  {
    bars: ['o', 'o', 'o', 'g', 'o', 'g'],
    goal: 'Набор массы',
    name: 'Дмитрий Волков',
    status: 'Хороший прогресс',
    tone: 'info',
  },
  {
    bars: ['o', 'r', 'o', 'r', 'o', 'r'],
    goal: 'Поддержание',
    name: 'Мария Соколова',
    status: 'Всё ещё двигаемся',
    tone: 'warn',
  },
] as const

export const authBenefits = [
  { color: 'var(--green-500)', icon: 'note', text: 'Данные о питании и активности клиентов в одном месте' },
  { color: 'var(--blue-500)', icon: 'flag', text: 'Факты и отклонения по клиенту за период' },
  { color: 'var(--macro-sugar)', icon: 'energy', text: '50% с первой оплаты и 20% с продлений' },
  { color: 'var(--macro-protein)', icon: 'fire', text: 'Гарантированные выплаты за новых клиентов' },
]
