# Roadmap e plano de implementação — Um Conto de Mãe

**Versão:** 3.0 — MVP local em Docker Compose e NestJS.
**Data do planejamento:** 20/09/2026.

Este é o documento único de planejamento do produto: reúne escopo, arquitetura, etapas, entregas, dependências e critérios de aceite. As regras obrigatórias de implementação estão em [AGENTS.md](./AGENTS.md).

## 1. Objetivo e situação atual

O objetivo é construir um MVP funcional local para validar a experiência de contação de histórias infantis sem necessidade de interação com a tela (*screen-free*), com acervo de domínio público, tratamento de voz pela ElevenLabs e mixagem de sonoplastia.

A etapa 1 está implementada e validada. Na etapa 2, catálogo, API de mídia e experiência web de escuta estão implementados com fixtures de desenvolvimento; o aceite integrado web passou em 21/21 critérios por verificação independente. A prova nativa em Android e iPhone fica em uma trilha posterior.

Antes da etapa 3, será entregue a etapa 2.1: revisão visual do catálogo, detalhe e player conforme as quatro referências diurnas e noturnas do Stitch. O primeiro aceite cobriu fluxos e tema, mas a etapa foi reaberta em 30/09/2026 para incluir fundo estrelado e brilhos, animações acessíveis, barra de busca, arte, proporções responsivas, dock flutuante e navegação mobile. A barra buscará textos do acervo publicado por uma extensão `q` da API de catálogo, preservando filtros e paginação; geração de histórias, captação por voz, timer e ambiência seguem fora desta etapa. O [escopo e aceite revisados](.specs/features/stage-2.1-ui-followup/spec.md) e a [auditoria das referências](.specs/features/stage-2.1-ui-followup/reference-audit.md) orientam a implementação. O PASS anterior vale apenas para os critérios originais.

**Pen FINAL redesign follow-up:** the approved Pen `FINAL` catalog now supersedes the earlier Stitch catalog composition for a new reviewable implementation slice: cream/sage and indigo/gold themes, Fredoka/Nunito Sans, grouped filters, arched watercolor covers, and a two-region desktop layout. The catalog increment has now been extended to detail, player, themed login, simplified dock/navigation and explicit completion/replay. Backend ordering, eligibility and single playback ownership are preserved. The updated web flows were exercised through real Playwright MCP sessions; see [current implementation verification](docs/validation/pen-final-listening.md). Native/device acceptance, editorial clearance and final user review remain pending; prior Stitch PASS results do not establish approval of this redesign.

O primeiro marco de produto será navegar no catálogo e ouvir uma história completamente na web. A escuta com a tela bloqueada permanece necessária para a experiência nativa e para a definição final do MVP, mas não bloqueia o aceite do marco web. O MVP estará concluído quando também for possível enviar uma gravação, acompanhar seu processamento pela ElevenLabs e pelo FFmpeg, revisar o resultado, publicá-lo no catálogo e consumi-lo pelo feed RSS local.

As etapas 1–4 compõem o MVP. As etapas 5–9 ficam planejadas como evolução após a validação. Testes básicos, autenticação, autorização e validação de arquivos entram desde suas primeiras funcionalidades; a etapa 9 amplia a governança.

### Picture-book design revision — implementation in progress

The approved Pen `FINAL` frames now guide the next UI revision. The first increment updates semantic day/night tokens, Fredoka/Nunito Sans typography, shared presentation controls, local concept artwork and the responsive catalog. Existing API eligibility, result ordering and playback ownership remain unchanged. The subsequent listening/adult-access increment is implemented and its listed web flows have now been exercised through Playwright MCP. Earlier Stitch visual acceptance does not establish acceptance of this revision. See [the catalog decision](docs/decisions/0003-picture-book-catalog.md), [the listening decision](docs/decisions/0004-picture-book-listening.md), [the initial catalog record](docs/validation/picture-book-catalog-increment.md), and [the current MCP verification](docs/validation/pen-final-listening.md). Native verification and final user approval remain pending.

### Visual polish — isolated 8082 preview

The `ui/redesign-pendev` worktree now adds a viewport day/night sky, generated vector branding, colored Lucide/SVG icon medallions, borderless normal input surfaces and cover/button hover feedback. Playback remains authoritative and unchanged; decorative motion respects reduced motion and touch capabilities. Only the redesign preview on 8082 is updated; the legacy 8081 worktree remains intact. See [the motion/asset decision](docs/decisions/0005-illustrated-motion.md) and [actual MCP verification](docs/validation/visual-polish-8082.md). User visual review and real native-device verification remain pending.

The subsequent user-requested refinement gives all four screens one viewport-height scroller with a fixed header/dock, and replaces the imagined mother silhouette with the original house/heart/family vector plus a book. Catalog offset, playback continuity and local input validation are preserved. See [the layout/brand decision](docs/decisions/0006-viewport-scroll-and-family-mark.md) and [the new MCP verification](docs/validation/viewport-scroll-family-8082.md). This remains an uncommitted 8082 preview pending visual review, not an update to 8081 or native-device approval.

**Inline listening follow-up:** pressing listen now preserves the story page and its offset, revealing the persistent bottom player with reduced-motion-aware slide/fade feedback. Seek, skip, pause/resume, retry and replay live in that dock. The large `PlayerScreen` component and Pen designs are retained for later use, with no entry in active navigation. See [decision 0007](docs/decisions/0007-inline-listening-dock.md) and [actual MCP verification](docs/validation/inline-listening-8082.md). This supersedes automatic navigation to the full player; native-device and final visual approval remain pending.

### Persistent restoration and recovery checkpoints

The later 8082 refinements have been restored from successful source operations recorded in the original session into `/home/alexandreanfilo/um-conto-de-mae-ui-redesign-pendev`, preserving the separate main/8081 worktree. Favicon integration is protected by checkpoint `5379949`; restored motion, original-family branding, viewport scrolling and centered inline playback have fresh Playwright MCP verification. See [the recovery decision](docs/decisions/0008-persistent-refinement-restoration.md) and [current verification](docs/validation/restored-refinements-8082.md). Real native-device acceptance remains pending.

## 2. Arquitetura, stack e decisões de implementação

| Tema | Proposta | Motivo e limite |
| --- | --- | --- |
| Monorepo | pnpm Workspaces + Turborepo; TypeScript | Scripts comuns para desenvolvimento, build, lint e testes. Fixar versões compatíveis no início e versionar o lockfile. |
| API | REST com prefixo `/api/v1` e documentação OpenAPI | Atende ao app e ao upload sem acrescentar GraphQL ao MVP. |
| Backend | Node.js + NestJS modular e Prisma/PostgreSQL | `AuthModule`, `CatalogModule`, `AudioModule`, `StorageModule`, `RssModule` e módulo de infraestrutura do banco. |
| Execução local | PostgreSQL e backend no Compose; Expo executado no host | Celular acessa a API pelo endereço LAN da máquina. O hostname interno do Compose não será usado no app. |
| Áudio mobile | `expo-audio`, com development build | Configurar reprodução em segundo plano e controles da tela bloqueada; validar em aparelhos reais. |
| Storage | Interface `AudioStorage`, implementação local | Operações de leitura/escrita usam `STORAGE_LOCAL_PATH`; banco armazena chaves relativas, nunca caminhos absolutos. |
| Tratamento e mixagem | ElevenLabs para isolamento de voz e geração de ambiência; NestJS + `fluent-ffmpeg` para mixagem local | Salvar arquivos brutos, intermediários e finais no volume local; atenuar o fundo entre -15 e -20 dB. |
| Distribuição | Feed RSS gerado pelo `RssModule` | Simulação local de distribuição para Spotify ou outros agregadores; acesso externo exige infraestrutura alcançável. |
| Processamento | Jobs persistidos no PostgreSQL e um executor de concorrência 1 no backend | Upload retorna `202` e ID consultável. Evita manter uma requisição aberta durante todo o processamento e dispensa Redis no MVP. |
| Conta parental | E-mail/senha, hash seguro, JWT com expiração e token no armazenamento seguro do app | Sem perfis infantis, recuperação de senha ou login social nesta entrega. Criar conta local por comando documentado, sem senha padrão no código. |
| Permissões | Responsável administra suas gravações; administrador local publica no catálogo | Leitura pública somente de histórias publicadas. Áudios brutos, intermediários e finais ainda privados exigem autorização. |
| Operação editorial | Endpoints autenticados + OpenAPI/roteiro de comandos | Upload externo e publicação não exigem criar um painel web ou estúdio mobile neste MVP. |
| Acervo inicial | Proposta de 3–5 histórias curtas, com texto e áudio de origem documentada | Monteiro Lobato, Irmãos Grimm e Hans Christian Andersen orientam a seleção; cada edição, tradução, gravação e trilha precisa de registro próprio de origem e permissão de uso. |

O `fluent-ffmpeg` está descontinuado e seu repositório foi arquivado. Como seu uso é uma diretriz explícita do roadmap, o plano mantém um adaptador isolado e exige uma prova de compatibilidade antes de construir o pipeline. Se falhar, registrar uma revisão da diretriz para invocar o binário FFmpeg diretamente via `spawn`, com argumentos separados e sem shell. A troca não deve ficar implícita na implementação. [Fonte: repositório oficial](https://github.com/fluent-ffmpeg/node-fluent-ffmpeg).

O Expo documenta a configuração nativa para áudio em segundo plano e a necessidade dos controles da tela bloqueada no Android para reprodução sustentada. Isso será validado cedo, em vez de deixar a descoberta para a entrega final. [Fonte: expo-audio](https://docs.expo.dev/versions/latest/sdk/audio/).

### Diretrizes obrigatórias

1. **Sonoplastia:** aplicar o filtro de atenuação do fundo entre **-15dB e -20dB**, com padrão `volume=-18dB`, no adaptador de mixagem do backend. Preparar os níveis das entradas e validar o resultado para preservar a clareza da voz.
2. **Módulos e domínios:** manter a arquitetura modular NestJS, com `AudioModule`, `CatalogModule` e `RssModule`; isolar integrações externas em serviços dedicados. Cada domínio controla suas entidades e se comunica por contratos públicos, sem acesso direto aos repositórios de outro domínio nem dependências circulares. Fluxos entre domínios usam orquestração na camada de aplicação.
3. **Persistência local:** toda leitura e escrita de áudio passa por `AudioStorage` e por caminhos resolvidos a partir de `STORAGE_LOCAL_PATH`, permitindo futura implementação em R2/S3 sem alterar as regras de negócio.
4. **Código em inglês:** identificadores, tabelas, campos, enums, rotas, mensagens técnicas, comentários e testes usam exclusivamente inglês. Conteúdo das histórias e traduções de interface ficam separados da lógica.
5. **Verificação obrigatória:** cada funcionalidade do backend exige testes unitários; todo frontend implementado ou alterado exige validação de navegação e funcionamento com Playwright MCP. Funcionalidades nativas exigem também validação na plataforma correspondente. Os detalhes e critérios de conclusão estão no `AGENTS.md` e na seção 7.

## 3. Estrutura planejada

```text
apps/
  backend/
    prisma/                 # Schema, migrations, and seed
    src/
      auth/
      catalog/
      audio/                # Upload, jobs, validation, and mixing
        providers/          # ElevenLabs integration
      storage/
      rss/
      database/
    test/
    Dockerfile
  mobile/
    src/
      features/auth/
      features/catalog/
      features/player/
      services/
      theme/
packages/
  contracts/                # Types/client derived from the REST contract
docs/
  decisions/
  validation/
docker-compose.yml
.env.example
pnpm-workspace.yaml
turbo.json
README.md
```

Não compartilhar entidades Prisma com o mobile. O contrato público da API define o que o aplicativo recebe.

## 4. Modelo de dados e contratos mínimos

| Entidade | Campos/relações essenciais |
| --- | --- |
| `user_profiles` | ID, e-mail único, hash de senha, papel `PARENT/ADMIN`, timestamps. Representa o adulto no MVP. |
| `stories` | ID, título, sinopse, autor, idioma, texto ou referência à edição, fonte, registro de direitos, proprietário, estado `DRAFT/PUBLISHED/ARCHIVED`, faixa publicada e data de publicação. |
| `categories` | ID, nome, slug e dimensão `EMOTION/TIME_OF_DAY/CLASSIC_CHARACTER` (Emoções, Momentos do Dia e Personagens Clássicos); associação N:N com histórias. |
| `audio_tracks` | ID, história, tipo `RAW/VOICE/BACKGROUND/FINAL`, chave no storage, MIME, tamanho, checksum, duração, codec, amostragem e resultado da validação. |
| `audio_jobs` | ID, proprietário, história, entradas, etapa, tentativas, timestamps, erro sanitizado, checkpoints e referência à saída. Complemento necessário ao processamento assíncrono. |

Histórico de escuta aparece na descrição arquitetural, mas não nas entregas funcionais do MVP. A proposta é adiar a persistência de histórico; se ela for necessária à validação com famílias, acrescentar uma entrega própria, com retenção e contrato definidos.

Contratos propostos:

- `POST /api/v1/auth/login` e `GET /api/v1/auth/me`.
- `GET /api/v1/categories`, `GET /api/v1/stories` e `GET /api/v1/stories/:id`, com paginação, filtros e ordenação estável. Rotas públicas retornam somente itens publicados.
- `POST /api/v1/stories` para rascunho e `PATCH /api/v1/stories/:id` para edição autorizada.
- `POST /api/v1/stories/:id/audio-jobs`, multipart, com áudio bruto e descrição do ambiente sonoro; resposta `202 { jobId, status }`.
- `GET /api/v1/audio-jobs/:id` e `POST /api/v1/audio-jobs/:id/retry`, restritos ao proprietário/administrador.
- `GET/HEAD /api/v1/audio/:id/content`, com suporte a Range e autorização conforme a visibilidade da faixa. Identificadores nunca são tratados como caminhos de arquivo.
- `POST /api/v1/stories/:id/publish`, restrito ao administrador, condicionado à revisão e a uma faixa final válida.
- `GET /api/v1/rss.xml`, contendo somente histórias públicas publicadas, e `GET /api/v1/health`.

## 5. Ordem de implementação e critérios de aceite

O fluxo principal segue preparação → etapa 1 (infraestrutura) → etapa 2 (catálogo e player) → etapa 3 (pipeline de áudio) → etapa 4 (validação e RSS). Após validar o MVP, avançar para as etapas 5–9. A seção 6 detalha quais entregas podem avançar de forma independente.

Todas as etapas seguem os requisitos de testes e idioma definidos no `AGENTS.md` e na seção 7 deste documento.

### Preparação — provas técnicas e critérios do acervo

**Dependência:** nenhuma. **Prioridade:** P0, antes de consolidar as versões.

1. Definir e fixar uma combinação compatível de Node, NestJS, Prisma, Expo, pnpm e FFmpeg.
2. Provar que o container executa `ffprobe`, codifica MP3 e mistura duas amostras usando o adaptador `fluent-ffmpeg`.
3. Montar uma prova mínima do player em development build, reutilizável na etapa 2.
4. Definir o manifesto de origem do acervo e selecionar amostras de áudio autorizadas para desenvolvimento.

**Aceite:** registrar as versões e a decisão sobre o adaptador; obter mixagem reproduzível e reprodução com tela bloqueada. A validação iOS depende de acesso a aparelho/build apropriado e deve ficar explicitamente pendente se esse recurso não estiver disponível.

### Etapa 1 — fundação, persistência e autenticação

**Dependência:** provas de compatibilidade. **Prioridade:** P0.

**Planejamento detalhado:** [requisitos](.specs/features/stage-1-foundation/spec.md), [desenho técnico](.specs/features/stage-1-foundation/design.md), [tarefas e testes](.specs/features/stage-1-foundation/tasks.md) e [validação final](.specs/features/stage-1-foundation/validation.md). A etapa está concluída, com 30 tarefas entregues e 42/42 critérios aprovados por verificação independente.

1. Criar os dois apps, workspace, scripts e configurações comuns de TypeScript/lint/formatação.
2. Criar Compose com healthcheck do PostgreSQL, backend com FFmpeg/ffprobe, volume do banco e volume de áudio. Documentar a ordem de migrations e inicialização.
3. Adicionar configuração validada por ambiente e `.env.example`: `DATABASE_URL`, `STORAGE_LOCAL_PATH`, `JWT_SECRET`, `ELEVENLABS_API_KEY`, `API_BASE_URL`, `RSS_BASE_URL`, `EXPO_PUBLIC_API_URL`, limites de upload e timeouts.
4. Criar schema Prisma, migrations e seed idempotente das categorias.
5. Implementar login, hash de senha, guards e autorização por proprietário/papel. Criar comando para provisionar a conta parental e o administrador local.
6. Implementar `AudioStorage` local com diretórios privados, nomes gerados e proteção contra escape do diretório configurado.
7. Documentar acesso por LAN, regras locais necessárias e armazenamento de segredos exclusivamente no backend. Variáveis `EXPO_PUBLIC_*` não recebem segredos.

**Aceite:** instalação documentada em checkout limpo; migrations e seed executam; healthcheck responde; login válido funciona e senha incorreta falha; reiniciar o Compose preserva banco e arquivo de teste; usuário não acessa recursos de outro proprietário.

### Etapa 2 — catálogo e primeira experiência de escuta

**Dependência:** etapa 1 e fixtures de desenvolvimento para o aceite técnico web. **Prioridade:** P0.

**Planejamento detalhado:** [requisitos web](.specs/features/stage-2-listening/spec.md), [contexto e referência Stitch](.specs/features/stage-2-listening/context.md), [desenho, fluxos e wireframes](.specs/features/stage-2-listening/design.md) e [tarefas e verificações web](.specs/features/stage-2-listening/tasks.md). A [validação nativa](.specs/features/stage-2-native-listening/spec.md) tem requisitos e aceite separados. A faixa de 3–6 anos com responsável foi confirmada; os demais padrões marcados como não confirmados nos requisitos permanecem propostas.

**Planejamento inicial de UX/UI:** definir a experiência para crianças e pais antes de implementar as telas desta etapa.

1. Definir a faixa etária prioritária, o nível esperado de leitura e o uso acompanhado ou autônomo. Registrar quem escolhe a história, inicia a reprodução e controla a escuta.
2. Mapear os fluxos de cada público: descoberta e escuta para crianças; escolha orientada por informações da história, organização do catálogo e acesso às funções adultas para os pais. Delimitar quais ações pertencem a cada público, respeitando as funcionalidades previstas para o MVP.
3. Planejar a interface infantil com histórias reconhecíveis por ilustrações, controles grandes, pouca dependência de leitura e navegação simples. Considerar acessibilidade, contraste e identificação dos controles sem depender apenas de cores.
4. Planejar a experiência dos pais com informações claras para escolher histórias e acesso compreensível às funções adultas. O desenho deve distinguir essas funções da experiência infantil; biometria/PIN continuam previstos para a etapa 7.
5. Desenhar o momento de escuta com interface escura, baixa luminosidade, poucos estímulos e controles essenciais, permitindo que a reprodução continue com a tela bloqueada e preservando a proposta *screen-free*.
6. Produzir os fluxos de navegação, wireframes de login, catálogo, detalhe e player, e o padrão visual de cores, tipografia, ilustrações, ícones e componentes. Incluir estados de carregamento, vazio e erro, além dos cenários de navegação e funcionamento que serão verificados com Playwright MCP após a implementação.

**Entregável de UX/UI:** faixa etária e responsabilidades de uso definidas, fluxos dos dois públicos, wireframes e padrão visual documentados. Esses artefatos devem orientar a implementação das telas e seus critérios de aceite.

**Implementação:**

1. Importar o acervo inicial por manifesto com categorias, créditos, origem, texto/referência e áudio. A importação deve ser repetível sem duplicar registros.
2. Implementar listagem paginada, filtros por dimensão, detalhe e respostas vazias/de erro.
3. Servir áudio por streaming, incluindo `Content-Type`, tamanho, `HEAD`, `Accept-Ranges`, `206` e resposta adequada para intervalo inválido.
4. Criar telas de login, catálogo, detalhe e player; manter uma única instância ativa do player na navegação.
5. Implementar play/pause, avanço/retrocesso, progresso, seek, carregamento e falha de conexão.
6. Aplicar tema escuro de baixa luminosidade e controles legíveis; o produto não promete alteração física da emissão de luz azul da tela.
7. Configurar sessão de áudio, metadados e controles da tela bloqueada. Desativar permissões de gravação desnecessárias nesta fase.

**Aceite do marco web:** telas seguem os fluxos e o padrão visual definidos para crianças e pais, com navegação e funcionamento verificados por Playwright MCP contra a API real; catálogo exibe somente itens visíveis no ambiente de teste e filtra pelas três dimensões; áudio reproduz, pausa, retoma, busca e mantém um único player durante a navegação. As fixtures sintéticas servem ao aceite técnico local e não constituem acervo autorizado para publicação.

**Aceite nativo posterior:** em development builds de Android e iPhone, áudio toca por pelo menos 15 minutos ou até o fim de uma história mais longa com a tela bloqueada; pausa/retomada e seek funcionam nos controles externos; interrupção por outro áudio e desconexão de fone são verificadas separadamente. Uma plataforma não testada fica pendente, sem ser declarada validada. Esse aceite não bloqueia o marco web.

**Acervo para testes com usuários:** duas gravações próprias, Antônio e Piquenique, passaram na [homologação interna web](.specs/features/stage-2-internal-homologation/validation.md). Como autoria e direitos dos textos ainda são desconhecidos, permanecem `DEVELOPMENT_ONLY` com revisão pendente. Cada item precisa de origem, direitos de uso, créditos, revisão editorial e áudio validado antes de qualquer publicação; a arte pode continuar com o tratamento visual provisório enquanto não houver arte autorizada. A ausência de acervo aprovado não bloqueia o aceite técnico web.

**Marco de produto:** primeira sessão completa de escuta na web, com áudio pré-processado. O teste com usuários e o marco nativo têm aceites próprios.

### Etapa 3 — ingestão, ElevenLabs e mixagem

**Dependência:** etapa 1, adaptador validado e credencial ElevenLabs para o teste real. A integração final depende também da etapa 2. **Prioridade:** P0.

1. Implementar upload autenticado com streaming para arquivo temporário, limites configuráveis e validação pelo conteúdo, `ffprobe` e tentativa de decodificação; não confiar apenas na extensão ou MIME enviado.
2. Persistir o job antes do processamento, com estados `QUEUED → VALIDATING → ISOLATING → GENERATING_BACKGROUND → MIXING → VERIFYING → READY`, além de `FAILED`.
3. Implementar executor com aquisição atômica do job, concorrência 1, timeout por etapa e identificação de jobs interrompidos na reinicialização. Retomar etapas locais a partir de checkpoints; chamadas externas de resultado incerto exigem reexecução explícita para evitar cobranças duplicadas.
4. Criar `ElevenLabsService` com isolamento de voz e geração de efeitos/ambiência. Persistir os resultados antes de avançar. Registrar metadados técnicos sem incluir chaves ou conteúdo sensível em logs.
5. Tratar timeout, erro de credencial, limite do provedor, resposta inválida e indisponibilidade. Falhas de rede em operações cobradas não devem disparar repetição cega. Disponibilizar modo simulado com amostras locais para desenvolvimento.
6. Gerar uma ambiência curta apropriada à história; adaptar duração por loop/corte e fades antes da mixagem. Evitar depender de uma geração externa da duração integral da narração.
7. Preparar níveis consistentes das entradas e aplicar obrigatoriamente `volume=-18dB` no fundo, com configuração limitada entre `-20dB` e `-15dB`. Usar a voz como referência de duração, definir explicitamente o comportamento de normalização de `amix` e controlar picos na saída.
8. Validar o MP3 final e gravá-lo atomicamente no storage; só então marcar a faixa como pronta. `READY` significa disponível para revisão, não publicação automática.
9. Permitir consulta do progresso, reprodução privada do resultado e publicação administrativa após revisão auditiva e conferência dos créditos.

Aplicar `-18dB` a uma entrada não garante sozinho a diferença percebida em relação a qualquer voz: por isso a preparação dos níveis, a medição e a escuta fazem parte do aceite. A normalização automática de `amix` também precisa ser explícita para evitar mudança inesperada de ganho. [Referência: filtros FFmpeg](https://ffmpeg.org/ffmpeg-filters.html#amix).

**Aceite:** gravação real percorre os dois serviços ElevenLabs, produz MP3 íntegro com a duração da narração e fundo atenuado; o job reporta falhas úteis; reiniciar o backend não deixa processamento preso; repetir uma solicitação com a mesma chave de idempotência não cria outro job. Testes determinísticos usam provedor simulado e FFmpeg real; uma execução real comprova a integração externa e registra tempo e consumo observado.

As integrações previstas usam os endpoints documentados de [isolamento de áudio](https://elevenlabs.io/docs/api-reference/audio-isolation/convert) e [geração de efeitos sonoros](https://elevenlabs.io/docs/api-reference/text-to-sound-effects/convert). Limites, formatos e disponibilidade na conta serão conferidos ao implementar o cliente.

### Etapa 4 — validação final, RSS e demonstração

**Dependência:** etapas 2 e 3. **Prioridade:** P0.

1. Consolidar `AudioValidationService`, reutilizado no upload, na importação e antes de publicar. O interceptor cuida dos limites da requisição; as verificações de mídia também precisam funcionar fora de HTTP.
2. Impedir publicação de arquivos ausentes, corrompidos, sem áudio, sem metadados obrigatórios ou com origem editorial pendente.
3. Gerar RSS com dados do canal, GUID estável, título, descrição escapada, data e `enclosure` com URL absoluta, MIME e tamanho em bytes; manter a identidade do episódio ao atualizar o áudio. [Referência: especificação RSS 2.0](https://www.rssboard.org/rss-specification).
4. Usar `RSS_BASE_URL` para compor URLs do feed e das mídias. Validar localmente com leitor acessível na mesma rede; testar cada enclosure e sua correspondência com o arquivo publicado.
5. Documentar que uma URL LAN/localhost atende à simulação local. Ingestão real por agregador externo depende de uma URL alcançável por esse serviço e dos requisitos do destino; disponibilização pública é uma entrega adicional de infraestrutura.
6. Executar roteiro completo: login → upload → processamento → revisão/publicação → catálogo → escuta com tela bloqueada → RSS.
7. Registrar limitações, procedimento de backup/restauração do banco e volume e instruções de limpeza de arquivos temporários/órfãos.

**Aceite:** somente histórias públicas com faixa final válida aparecem no catálogo/RSS; XML é válido; enclosures funcionam; os três requisitos obrigatórios do roadmap estão demonstrados: módulos NestJS, storage por variável de ambiente e atenuação do fundo entre -15 e -20 dB.

## 6. Sequência de entregas revisáveis

| Entrega | Conteúdo | Depende de |
| --- | --- | --- |
| 01 | Workspace, apps mínimos, Compose e versões/provas técnicas | — |
| 02 | Prisma, migrations, storage, configuração e healthcheck | 01 |
| 03 | Autenticação, autorização e provisionamento local | 02 |
| UX/UI | Planejamento inicial da etapa 2: faixa etária, fluxos para crianças e pais, wireframes e padrão visual | 03 |
| 04 | Importação do acervo, catálogo REST e streaming com Range | 03 |
| 05 | App web: catálogo, player, tema escuro e jornada de escuta validada com Playwright MCP | 04, UX/UI |
| 05.1 | Revisão de fidelidade visual diurna/noturna do catálogo, detalhe e player com Playwright MCP | 05 |
| 05N | App nativo: tela bloqueada, controles externos, interrupções e armazenamento seguro validados por plataforma | 05 e acesso a development builds Android/iPhone |
| 06 | Upload validado, jobs persistentes e provedor simulado | 03 |
| 07 | ElevenLabs, mixagem, recuperação de falhas e validação final | 06 + prova FFmpeg |
| 08 | Revisão e publicação ligando o pipeline ao catálogo | 04, 07 |
| 09 | RSS e validações de publicação | 08 |
| 10 | Teste integrado em aparelhos, documentação e demonstração do MVP | 05N, 09 e acervo real revisado |

As entregas 05 e 06–07 têm dependências independentes depois dos contratos definidos. A entrega 05N pode esperar pelos aparelhos sem impedir o aceite web da 05. Histórias e áudios reais entram nos testes com usuários, com origem e revisão registradas. Cada entrega inclui seus testes relevantes; a entrega 10 consolida a validação do MVP.

## 7. Estratégia de verificação

- **Unitários obrigatórios no backend:** cada funcionalidade criada ou alterada deve ter testes de unidade, cobrindo sucesso, erros, limites e autorização quando aplicável. Incluir regras de publicação, atenuação, transições de job e geração/escape do RSS. Testes de integração não substituem testes unitários.
- **Integração:** migrations e seed em PostgreSQL de teste; persistência no storage temporário; FFmpeg real com amostras pequenas; cliente ElevenLabs simulado com respostas de sucesso e falha.
- **API ponta a ponta:** login, acesso entre proprietários, filtros/paginação, Range válido/inválido, upload malformado ou acima do limite, consulta/reexecução de job e bloqueio de publicação inválida.
- **Falhas de processamento:** queda do backend, arquivo intermediário ausente, falha de gravação, timeout externo e repetição com chave de idempotência.
- **Frontend obrigatório com Playwright MCP:** executar toda interface criada ou alterada na aplicação em funcionamento, validando navegação, controles, formulários, estados e integração com a API. Usar Expo web para fluxos compatíveis com navegador e registrar evidências; scripts isolados, screenshots e build não substituem a sessão MCP. Se a ferramenta estiver indisponível, registrar a verificação como pendente.
- **Mobile nativo complementar:** Android/iOS em development build, tela bloqueada, controles externos, interrupções, perda de rede e navegação sem duplicar reprodução.
- **Áudio:** medir ganho em amostras controladas, confirmar filtro do fundo, duração e decodificação; conferir picos e realizar escuta do resultado real. Uma asserção sobre a string do comando não substitui a verificação do áudio.
- **Checks por entrega:** lint, typecheck, build e testes afetados; executar a suíte unitária do backend antes da entrega final de alterações nele. A suíte automatizada não deve depender de chamadas pagas à ElevenLabs; o teste real será executado separadamente.

## 8. Dependências externas e riscos de execução

| Dependência/risco | Como encaminhar | Entrega afetada |
| --- | --- | --- |
| `fluent-ffmpeg` sem manutenção | Prova inicial, versões fixadas, adaptador isolado e decisão registrada se for preciso revisar a biblioteca exigida | 01, 07 |
| Credencial e disponibilidade ElevenLabs | Desenvolver com amostras simuladas; obter credencial antes de validar o pipeline real | 07 |
| Origem do texto, tradução, voz e trilha | Manifesto por item e revisão antes da publicação; amostras sintéticas exercitam código, mas não substituem o acervo | 04, 08 |
| Acesso a aparelhos/builds | Manter a validação Android/iOS pendente e evidência separada por plataforma, sem bloquear o marco web | 01, 05N, 10 |
| Conectividade celular → host | Endereço LAN configurável e roteiro de diagnóstico; não depender de `localhost` no dispositivo | 05N, 10 |
| Arquivos grandes/consumo de CPU e disco | Limites de tamanho/duração, processamento serial, streaming, timeout e limpeza documentada | 06, 07 |
| Distribuição externa versus MVP local | Feed local como aceite; acesso público e requisitos específicos do agregador em entrega posterior | 09 |

## 9. Evolução após a validação do MVP

| Etapa do roadmap | Implementação proposta | Dependência e critério de conclusão |
| --- | --- | --- |
| 5 — Gemini e personagens | Módulo de geração com saída JSON validada, versionamento de prompts, limites de consumo, cadastro de contexto mínimo e armazenamento de artes. Roteiros gerados começam como rascunho e passam por revisão. | MVP validado e regras de tratamento do contexto definidas; gerar roteiro/arte reproduzível a partir de entrada de teste e tratar respostas inválidas. |
| 6 — Gravação no app | Captura com permissão de microfone, guia, pausa/finalização, pré-escuta, descarte e envio para o contrato de jobs já existente. | Pipeline estável; gravar em aparelho e recuperar interrupção/erro de upload sem perder a gravação local. |
| 7 — Stripe e controle parental | Stripe Billing com checkout web, webhooks idempotentes, permissões por assinatura e barreira local com biometria/PIN. Definir recuperação do PIN, política de acesso e requisitos aplicáveis de privacidade e proteção infantil (LGPD/COPPA). | Backend alcançável para webhooks de teste; validar assinatura, cancelamento, eventos repetidos e expiração. Biometria/PIN não serão tratados como comprovação automática de conformidade legal. |
| 8 — Nuvem | Migrar PostgreSQL para Supabase; implementar `AudioStorage` em R2/S3; migrar arquivos, verificar checksums, configurar URLs, backup e rollback. Definir também a hospedagem da API e do executor. | Escolher provedor e preparar migração ensaiada; catálogo/player funcionam com dados e arquivos migrados. Parte da infraestrutura pode ser antecipada para testes externos da etapa 7. |
| 9 — Governança ampliada | Criar `Spec.md` com critérios editoriais/pedagógicos, rastreabilidade do acervo, checagem de direitos autorais, filtros de segurança avançados, conjuntos de avaliação e pipeline automatizado de regressão. | Critérios definidos antes de avaliar resultados; bloqueio de publicação para casos reprovados e trilha de revisão. |

Antes de ampliar geração automática ou distribuição pública, antecipar os controles editoriais e de dados necessários da etapa 9. A ordem numérica não deve adiar controles que a nova funcionalidade já exige.

## 10. Definição de conclusão do MVP

- Uma pessoa consegue preparar o ambiente seguindo o README e manter os dados após reiniciar o Compose.
- O acervo inicial tem origem documentada, categorias e áudio válido.
- O aplicativo reproduz histórias com tela bloqueada, com evidência por plataforma suportada.
- Uma gravação externa passa pelo isolamento de voz, geração de ambiência e mixagem real, e pode ser revisada/publicada.
- Arquivos privados e jobs respeitam autorização; arquivos inválidos não entram no catálogo.
- O RSS local contém apenas episódios publicados com enclosures válidos.
- Cada funcionalidade do backend tem testes unitários aprovados; todo frontend criado ou alterado tem navegação e funcionamento verificados com Playwright MCP, além das verificações nativas aplicáveis.
- O código e os contratos usam terminologia exclusivamente em inglês e respeitam as fronteiras dos domínios.
- Os checks relevantes passam e as limitações/pendências externas estão registradas. Funcionalidade dependente de credencial ou aparelho ainda não testado não é marcada como concluída.

O aceite técnico da experiência web da etapa 2 está concluído. Duas gravações reais foram preparadas para homologação interna, sem autorização de publicação dos textos; mais conteúdo aprovado entra na preparação dos testes com usuários. A prova nativa permanece pendente até haver development builds Android e iPhone. As etapas seguintes do MVP seguem a ordem e as dependências definidas acima.
