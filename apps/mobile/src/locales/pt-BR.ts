const categoryLabels: Record<string, string> = {
  'EMOTION:calm': 'Calma',
  'EMOTION:playful': 'Brincalhona',
  'TIME_OF_DAY:bedtime': 'Hora de dormir',
  'TIME_OF_DAY:night': 'Noite',
  'CLASSIC_CHARACTER:classic-tales': 'Contos clássicos',
  'CLASSIC_CHARACTER:fox': 'Raposa',
};

export const ptBR = {
  applicationTitle: 'Um Conto de Mãe',
  completedHeading: 'História concluída',
  replayStory: 'Ouvir novamente',
  storyFinishedMessage: 'A história terminou. O carinho fica.',
  storyListeningMessage: 'Um conto no ouvido. Um abraço por perto.',
  storySharingMessage: 'Que bom compartilhar esse momento.',
  exploreStories: 'Explorar outras histórias',
  creditsHeading: 'Créditos e origem',
  storyInvitation: 'Um conto para compartilhar',
  loginInvitation: 'Um cantinho\npara quem cuida.',
  loginDescription:
    'Entre na área do responsável. O catálogo e as histórias não precisam de login.',
  loginClosing: 'Histórias abertas. Um momento de vocês.',
  loginIllustrationHeading: 'Pequenas histórias.\nGrandes momentos juntos.',
  loginEmailPlaceholder: 'voce@exemplo.com',
  loginPasswordPlaceholder: 'Digite sua senha',
  emailInvalid: 'Informe um e-mail válido, como ana@email.com.',
  passwordRequired: 'Digite sua senha para continuar.',
  showPassword: 'Mostrar senha',
  hidePassword: 'Ocultar senha',
  returnToCatalog: 'Voltar ao catálogo',
  dockProgress: (state: string, position: string, duration: string) =>
    `${state} · ${position} de ${duration}`,
  sliderValue: (position: string, duration: string) =>
    `${position} de ${duration}`,
  finalWelcome: 'Uma história,\num abraço.',
  finalDescription: 'Escolham juntos. Depois, é só ouvir.',
  finalFeatured: 'Um momento para estar junto',
  finalMoreStories: 'Mais um mundo para descobrir',
  finalStoryDetails: 'Conhecer a história',
  finalSearchPlaceholder: 'Buscar por título ou texto',
  clearAll: 'Limpar busca e filtros',
  closeFilters: 'Fechar filtros',
  filtersApplied: 'Filtros aplicados',
  emptyLibraryTitle: 'Nosso livro está chegando',
  emptyLibraryDescription:
    'Ainda não há histórias por aqui. Volte em breve para descobrir novos mundos.',
  noMatchesTitle: 'Nenhum conto por aqui',
  noMatchesDescription:
    'Tente outro nome ou limpe os filtros para encontrar uma história.',
  connectionTitle: 'A conexão tirou uma pausa',
  filterGroup: {
    EMOTION: 'Emoção',
    TIME_OF_DAY: 'Momento',
    CLASSIC_CHARACTER: 'Personagem',
  },
  durationClock: (milliseconds: number) => {
    const seconds = Math.max(0, Math.floor(milliseconds / 1000));
    return `${Math.floor(seconds / 60)} min ${String(seconds % 60).padStart(2, '0')} s`;
  },
  durationSpoken: (milliseconds: number) => {
    const seconds = Math.max(0, Math.floor(milliseconds / 1000));
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return `${minutes} ${minutes === 1 ? 'minuto' : 'minutos'} e ${remaining} ${remaining === 1 ? 'segundo' : 'segundos'}`;
  },
  resultCount: (count: number) =>
    count === 1 ? '1 história encontrada' : `${count} histórias encontradas`,
  filterToggle: (label: string) => `Filtrar por ${label}`,
  catalogLoading: 'Carregando catálogo…',
  catalogReady: 'Catálogo disponível',
  catalogError: 'Não foi possível carregar o catálogo. Tente novamente.',
  retry: 'Tentar novamente',
  adultAccount: 'Área do responsável',
  backToCatalog: 'Voltar ao catálogo',
  browsePublicCatalog: 'Explorar sem entrar',
  loginHeading: 'Entrar na área do responsável',
  emailLabel: 'E-mail',
  passwordLabel: 'Senha',
  signIn: 'Entrar',
  loginLoading: 'Entrando…',
  loginInvalid: 'E-mail ou senha inválidos. Confira e tente novamente.',
  loginUnavailable: 'Não foi possível entrar agora. Tente novamente.',
  signedIn: 'Acesso do responsável ativo',
  findStory: 'Encontre uma história',
  searchPlaceholder: 'Busque pelo nome ou pela história',
  searchStories: 'Buscar histórias',
  clearSearch: 'Limpar busca',
  dayWelcome: 'Bom dia. Que história vai acolher o seu coração hoje?',
  nightWelcome:
    'Feche os olhos. Que história vai acolher o seu coração esta noite?',
  welcomeHighlight: 'acolher o seu coração',
  dayDescription:
    'Histórias delicadas para imaginar, descobrir e compartilhar.',
  nightDescription:
    'Uma pausa tranquila para ouvir juntinho e deixar a imaginação seguir.',
  featuredStory: 'História em destaque',
  featuredDescription:
    'Um convite para imaginar, sonhar e compartilhar um momento especial.',
  moreStories: 'Mais histórias pra descobrir',
  themeDay: 'Modo diurno',
  themeNight: 'Modo noturno',
  themeDayShort: 'Dia',
  themeNightShort: 'Noite',
  appearanceLabel: 'Aparência',
  adultAccountShort: 'Responsável',
  catalogNav: 'Histórias',
  playerNav: 'Reprodutor',
  mobileNavigation: 'Navegação principal',
  storyDetails: 'Ver detalhes',
  filtersLoading: 'Carregando filtros…',
  allCategories: 'Todas',
  clearFilters: 'Limpar filtros',
  catalogEmpty: 'Nenhuma história encontrada para esta busca ou filtro.',
  previousPage: 'Anterior',
  nextPage: 'Próxima',
  pageLabel: (page: number, total: number) => `Página ${page} de ${total}`,
  durationMinutes: (minutes: number) => `${minutes} min`,
  artworkFor: (title: string) => `Ilustração de ${title}`,
  openStory: (title: string) => `Abrir ${title}`,
  storyLoading: 'Carregando história…',
  storyMissing: 'Esta história não está disponível.',
  storyError: 'Não foi possível carregar a história. Tente novamente.',
  authorCredit: (author: string) =>
    author === 'Autoria desconhecida' ? author : `Autoria: ${author}`,
  sourceCredit: (source: string) =>
    source.startsWith('urn:internal:source-unverified:')
      ? 'Fonte do texto não verificada; gravação para homologação interna'
      : `Fonte: ${source}`,
  categoryLabel: (dimension: string, slug: string, fallback: string) =>
    categoryLabels[`${dimension}:${slug}`] ?? fallback,
  listenToStory: 'Ouvir esta história',
  backToStory: 'Voltar à história',
  openPlayer: 'Abrir reprodutor completo',
  playbackProgress: (position: string, duration: string) =>
    `Reprodução ${position} de ${duration}`,
  nowPlaying: 'Agora ouvindo',
  nightIllustration: 'Lua e estrelas no céu noturno',
  audioLoading: 'Carregando áudio…',
  audioError: 'Não foi possível reproduzir o áudio. Tente novamente.',
  audioUnavailable: 'Áudio indisponível',
  audioPlaying: 'Reproduzindo',
  audioPaused: 'Pausado',
  previewReady: 'Pronto para ouvir',
  previewUnavailable: 'História indisponível',
  retryAudio: 'Tentar reproduzir novamente',
  playAudio: 'Reproduzir história',
  pauseAudio: 'Pausar história',
  skipBack: 'Voltar 15 segundos',
  skipForward: 'Avançar 15 segundos',
  seekAudio: 'Buscar posição no áudio',
  unknownDuration: '--:--',
  dimensions: {
    EMOTION: 'Emoção',
    TIME_OF_DAY: 'Momento do dia',
    CLASSIC_CHARACTER: 'Personagem clássico',
  },
} as const;
