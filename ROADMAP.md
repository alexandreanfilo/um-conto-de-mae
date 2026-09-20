# ROADMAP DE DESENVOLVIMENTO: "UM CONTO DE MÃE"
**Versão:** 2.0 (MVP Local em Docker Compose — NestJS)  
**Objetivo:** Construção de um MVP funcional rodando localmente para validar a experiência de contação de histórias infantis *screen-free*, com acervo de domínio público, tratamento de áudio via API da ElevenLabs e mixagem de sonoplastia.

---

### 🏛️ 1. Arquitetura do Sistema e Stack Tecnológica (MVP Local)

| Camada | Tecnologia | Função Principal |
| :--- | :--- | :--- |
| **Monorepo** | pnpm Workspaces / Turborepo | Gerenciamento do código do aplicativo mobile e do backend NestJS. |
| **Mobile App** | React Native (Expo) | Player de áudio *background play*, modo noturno e navegação no catálogo. |
| **Backend API** | Node.js + NestJS (TypeScript) | API REST/GraphQL, regras de negócio, ingestão de áudio e chamadas às APIs externas. |
| **Banco de Dados** | PostgreSQL (Docker Local) | Armazenamento de catálogo, categorias, histórico e metadados das histórias. |
| **Storage Local** | Volume Docker / File System | Armazenamento local de arquivos `.mp3` brutos e processados para o MVP. |
| **Audio Processing** | NestJS + `fluent-ffmpeg` | Orquestração de APIs externas e mixagem local da voz com fundo (-15dB a -20dB). |
| **Tratamento de Voz & SFX**| ElevenLabs API | Isolamento/limpeza de voz (*Voice Isolator*) e geração de trilhas/SFX de fundo. |
| **Distribuição Mínima** | NestJS RSS Generator | Emissão de Feed RSS básico para testes de ecossistema multicanal (ex: Spotify). |

---

### 📋 2. Etapas de Desenvolvimento do MVP Funcional

```
[ETAPA 1: Infra Local & Monorepo] ──► [ETAPA 2: Acervo, Catálogo & Player] 
                                                        │
[ETAPA 4: Validação Mínima & RSS] ◄── [ETAPA 3: Pipeline de Áudio NestJS]
             │
             └──► [ETAPAS FUTURAS: Gemini, Gravação In-App, Stripe, Supabase & Biometria]
```

---

#### 🟢 ETAPA 1: Ambiente Local (Docker Compose) & Estrutura Monorepo
* **Foco:** Subir a infraestrutura base na máquina local e estruturar o projeto para desenvolvimento acelerado.
* **Tarefas Técnicas:**
  1. Configurar o `docker-compose.yml` contendo:
     - Container **PostgreSQL** com volume persistente.
     - Container **NestJS** configurado com suporte ao binário do `ffmpeg`.
     - Volume local montado para armazenamento dos arquivos de áudio `.mp3`.
  2. Estruturar o **Monorepo** organizando as pastas `/apps/backend` (NestJS) e `/apps/mobile` (React Native Expo).
  3. Criar a modelagem relacional via **Prisma ORM**: tabelas `historias`, `categorias`, `faixas_audio`, `perfis_usuario`.
  4. Configurar autenticação simples dos pais (login/senha básico) no NestJS.
* **Entregável:** Ambiente Docker rodando localmente com banco de dados conectado ao backend e monorepo pronto.

---

#### 🟢 ETAPA 2: Acervo Clássico, Catálogo & Player Mobile com Modo Noturno
* **Foco:** Permitir a navegação e reprodução de histórias de domínio público com foco em higiene do sono.
* **Tarefas Técnicas:**
  1. Popular o banco local com um acervo inicial de histórias em **Domínio Público** (Monteiro Lobato, Irmãos Grimm, Hans Christian Andersen) e seus respectivos áudios.
  2. Desenvolver a API REST no NestJS para listagem e paginação do catálogo de histórias.
  3. Criar o **Player de Áudio** no React Native Expo com suporte a execução em segundo plano (*background audio* com a tela bloqueada).
  4. Desenvolver o **Modo Noturno / Sleep Hygiene**: interface escura que reduz a emissão de luz azul para o quarto da criança.
  5. Categorizar as histórias no app por Emoções, Momentos do Dia e Personagens Clássicos.
* **Entregável:** App mobile conectando ao backend local, navegando no catálogo e tocando áudios com a tela bloqueada.

---

#### 🟢 ETAPA 3: Serviço de Tratamento e Mixagem de Áudio no NestJS
* **Foco:** Ingerir um áudio bruto (gravado externamente) e transformar em uma narração profissional sonorizada via NestJS.
* **Tarefas Técnicas:**
  1. Criar um módulo/endpoint no NestJS para receber o upload de um arquivo de áudio bruto gravado externamente.
  2. Integrar a **API da ElevenLabs (Voice Isolator / Clean)** no NestJS para envio do áudio bruto e recuperação da voz isolada de ruídos de fundo.
  3. Integrar a **API da ElevenLabs (Sound Effects / Audio)** para obter a trilha ou efeito sonoro de fundo adequado à história.
  4. Criar um serviço no NestJS utilizando `fluent-ffmpeg` para fazer a **mixagem local**:
     - Sobrepor a voz tratada com a trilha de fundo.
     - Aplicar atenuação automática de volume no fundo (entre **-15dB e -20dB**) para garantir que a voz principal fique em destaque.
     - Salvar o arquivo `.mp3` final no volume local montado pelo Docker.
* **Entregável:** Envio de um áudio bruto para o NestJS e retorno automatizado de uma história sonorizada e em alta qualidade.

---

#### 🟢 ETAPA 4: Validação Mínima de Segurança & Ecossistema Multicanal Inicial
* **Foco:** Garantir verificações básicas no backend e testar a distribuição externa de conteúdo.
* **Tarefas Técnicas:**
  1. **Validação Mínima de Segurança:** Criar um middleware/interceptor no NestJS para validar a integridade dos áudios e checar metadados do arquivo antes de disponibilizá-lo no catálogo.
  2. **Ecossistema Multicanal Básico:** Implementar um endpoint no NestJS que gere automaticamente um **Feed RSS (Podcasts)** com as histórias públicas do acervo, permitindo simular a distribuição para o Spotify ou agregadores de podcast.
* **Entregável:** MVP local completo rodando em Docker Compose, validando a experiência de ponta a ponta.

---

### 🟡 ETAPAS FUTURAS (Pós-Validação do MVP Local)

* **ETAPA 5: Story Engine com Gemini API & Criador de Personagens**
  * Integração da API do Gemini no NestJS para geração automática de roteiros e prompt em JSON.
  * Tela no app para a mãe cadastrar o contexto da criança e gerar artes de personagens via IA.
* **ETAPA 6: Estúdio de Gravação In-App para a Mãe**
  * Tela de gravação nativa no aplicativo móvel com guia de microfone e captura de áudio direto do smartphone.
* **ETAPA 7: Monetização Recorrente (Stripe) & Autenticação Parental com Biometria**
  * Integração com Stripe Billing na Web para planos de assinatura.
  * Trava de segurança parental com biometria/PIN no app (COPPA/LGPD).
* **ETAPA 8: Migração de Infraestrutura para Nuvem**
  * Migração do banco local para **Supabase (PostgreSQL Cloud)**.
  * Migração dos arquivos do volume local para **Cloudflare R2** ou **AWS S3**.
* **ETAPA 9: Esteira Completa de Governança e Testes Automatizados (`Spec.md`)**
  * Pipeline automatizado de testes pedagógicos, filtros de segurança avançados e checagem de direitos autorais.

---

### 📋 3. Regras de Negócio e Diretrizes

Ao utilizar qualquer LLM para gerar código deste projeto, exija o cumprimento destas **3 diretrizes técnicas obrigatórias**:

1. **Atenuação da Sonoplastia no NestJS (`fluent-ffmpeg`):** Na etapa de mixagem do backend, o código deve obrigatoriamente aplicar o filtro de áudio atenuando a trilha de fundo entre **-15dB e -20dB** (ex: `volume=-18dB`) em relação à faixa de voz, evitando que efeitos sonoros cubram a narração no quarto da criança.
2. **Arquitetura Modular em NestJS:** O backend deve seguir a estrutura padrão de módulos do NestJS (`AudioModule`, `CatalogModule`, `RssModule`), mantendo as integrações com APIs externas (ElevenLabs) isoladas em *Services* dedicados.
3. **Persistência Local via Volume Docker:** Todo salvamento e leitura de áudios no MVP deve utilizar caminhos de arquivo configurados via variáveis de ambiente (`STORAGE_LOCAL_PATH`), facilitando a futura troca do serviço de arquivos locais pelo SDK do Cloudflare R2 / AWS S3 sem refatorar as regras de negócio.

