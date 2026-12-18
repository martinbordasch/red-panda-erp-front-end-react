# Red Panda ERP: Portal Unico SISCOMEX (Front-End React)

Aplicacao web SPA em React para gerenciamento de pares de chaves de acesso (`Client-Id`, `Client-Secret` e `Role-Type`) e simulacao de autenticacao no Portal Unico SISCOMEX, desenvolvida como MVP da disciplina de **Desenvolvimento Front-End Avancado** (PUC-Rio).

As requisicoes a um servidor back-end sao simuladas por meio da leitura assincrona de arquivos JSON locais (`src/data/*.json`) combinada com persistencia temporaria em `localStorage`.

---

## Principais Funcionalidades

- **Painel de chaves de acesso (`/`):** listagem responsiva em cards, busca textual por CNPJ raiz, CPF, descricao ou `Client-Id`, filtros por ambiente (`Producao`, `Validacao`, `Homologacao`) e status (`Ativa`, `Expirando`, `Revogada`), alem de simulacao controlada de erro de leitura.
- **Detalhes e simulador de autenticacao (`/chaves/:id`):** visualizacao dos metadados da chave com `Client-Secret` mascarado, simulador do endpoint `/api/autenticar/chave-acesso` gerando `X-CSRF-Token` ficticio (HTTP 200) ou erros de dominio (`PLAT-ER8008`, `PUCX-ER0102`), acoes de revogacao e exclusao com modal de confirmacao.
- **Cadastro e edicao (`/chaves/nova` e `/chaves/:id/editar`):** formulario controlado com validacao de CPF (11 digitos) e CNPJ raiz (8 digitos), prevencao de duplicidade por `(fiscalId, ambiente)` e redirecionamento com aviso contextual.
- **Historico de autenticacoes (`/autenticacoes`):** consulta consolidada das tentativas de autenticacao, filtros por resultado HTTP e ambiente, tooltips explicativas para codigos de erro do Portal Unico e restauracao dos dados JSON iniciais.
- **Rota 404 (`*`):** pagina de erro para URLs inexistentes exibindo o caminho acessado e opcoes de retorno.

---

## Estrutura de Pastas

```text
MVP/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx                          # Definicao de rotas (BrowserRouter) e layout base
    ├── main.jsx                         # Ponto de entrada React e importacao dos tokens
    ├── components/                      # Componentes reutilizaveis e estilos dedicados
    │   ├── ActionButton.jsx / .css
    │   ├── AppHeader.jsx / .css
    │   ├── AuthHistoryRow.jsx / .css
    │   ├── ConfirmModal.jsx / .css
    │   ├── CustomSelect.jsx / .css
    │   ├── FeedbackBanner.jsx / .css
    │   ├── Icons.jsx / .css
    │   ├── KeyCard.jsx / .css
    │   ├── LoadingState.jsx / .css
    │   ├── SearchBar.jsx / .css
    │   ├── StatusBadge.jsx / .css
    │   └── Tooltip.jsx / .css
    ├── data/                            # Fonte de dados JSON local (simulacao de back-end)
    │   ├── autenticacoes.json
    │   ├── chaves.json
    │   └── dominios.json
    ├── pages/                           # Paginas da aplicacao
    │   ├── AuthHistoryPage.jsx / .css
    │   ├── HomePage.jsx / .css
    │   ├── KeyDetailPage.jsx / .css
    │   ├── KeyFormPage.jsx / .css
    │   └── NotFoundPage.jsx / .css
    ├── services/
    │   └── siscomexMockService.js       # Camada assincrona simulando latencia e erros
    ├── styles/
    │   ├── global.css                   # Reset, acessibilidade e regras base mobile-first
    │   └── tokens.css                   # Tokens semanticos (cores, tipografia, espacamento)
    └── utils/
        └── formatters.js                # Formatacao de CPF/CNPJ, datas e labels de dominio
```

---

## Componentizacao e Reutilizacao

| Componente | Responsabilidade | Paginas onde e reutilizado |
| :--- | :--- | :--- |
| `AppHeader` | Barra superior com marca, links e menu mobile responsivo | Todas (`/`, `/chaves/:id`, `/chaves/nova`, `/autenticacoes`, `*`) |
| `ActionButton` | Botao com variantes (`primary`, `secondary`, `destructive`, `ghost`) e estado `loading` | Todas as 5 paginas |
| `CustomSelect` | Listbox acessivel por teclado (setas, Home/End, Escape, busca por letra) | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `FeedbackBanner` | Alerta contextual (`success`, `error`, `warning`, `info`) com botao de acao e fechamento | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `Tooltip` | Dicas rapidas em hover e foco de teclado | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `SearchBar` | Campo de busca controlado com botao de limpeza e envio | `HomePage`, `AuthHistoryPage` |
| `ConfirmModal` | Dialogo modal (`role="dialog"`) para confirmacao de revogacao, exclusao e limpeza | `HomePage`, `KeyDetailPage`, `AuthHistoryPage` |
| `LoadingState` | Indicador de carregamento assincrono durante leituras JSON | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `StatusBadge` | Selo de status com icone e rotulo semantico | `HomePage` (`KeyCard`), `KeyDetailPage`, `AuthHistoryPage` (`AuthHistoryRow`) |
| `AuthHistoryRow` | Linha de auditoria de autenticacao com tooltip de codigo de erro | `KeyDetailPage`, `AuthHistoryPage` |

---

## Navegacao com React Router

- **`BrowserRouter`, `Routes` e `Route`** em `src/App.jsx` para mapear `/`, `/chaves/nova`, `/chaves/:id`, `/chaves/:id/editar`, `/autenticacoes` e a rota coringa `*`.
- **`useNavigate`:** redirecionamento programatico ao abrir detalhes (`KeyCard`), cadastrar/editar chaves, excluir registros e retornar ao painel na pagina 404.
- **`useParams`:** captura do parametro `:id` em `KeyDetailPage` e `KeyFormPage` para carregar o registro correspondente.
- **`useLocation`:** destaque da rota ativa no `AppHeader`, leitura de mensagens flash via `location.state` apos redirecionamento em `HomePage` e `KeyDetailPage`, e exibicao do caminho invalido (`location.pathname`) em `NotFoundPage`.

---

## Pre-requisitos e Instrucoes de Instalacao

- **Node.js** (versao 18 ou superior; validado com Node v26.14.0) e **npm**.

1. Acesse a pasta do projeto:

   ```bash
   cd "2. Dev Front End Avançado/MVP"
   ```

2. Instale as dependencias:

   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento local:

   ```bash
   npm run dev
   ```

4. Abra no navegador o endereco exibido no terminal (por padrao, `http://localhost:5173`).

5. Para gerar o build de producao e visualiza-lo localmente:

   ```bash
   npm run build
   npm run preview
   ```

---

## Roteiro Sugerido para o Video de Entrega (Max. 5 minutos)

1. **Objetivo da aplicacao (20s):** explicar que o Red Panda ERP organiza pares de chaves de acesso (`Client-Id`, `Client-Secret`, `Role-Type`) para integracao com o Portal Unico SISCOMEX, simulando as chamadas de back-end com arquivos JSON locais.
2. **Componentizacao reutilizavel (1m30s):** mostrar no codigo e na tela os componentes `AppHeader`, `ActionButton`, `CustomSelect`, `SearchBar`, `FeedbackBanner`, `Tooltip`, `ConfirmModal` e `AuthHistoryRow` operando em paginas diferentes.
3. **Navegacao e React Router (50s):** demonstrar `BrowserRouter`/`Routes` em `App.jsx`, `useNavigate` (fluxo de cadastro e exclusao), `useParams` (`/chaves/chave-01`), `useLocation` (menu ativo e mensagem flash) e a rota `*` acessando `/url-invalida`.
4. **Usabilidade e responsividade (50s):** demonstrar o spinner `LoadingState`, `"Simular erro de leitura"` + `"Tentar novamente"`, busca vazia (`"Nenhum item encontrado"`), tooltips nos codigos de erro e a adaptacao do layout para celular no DevTools.
