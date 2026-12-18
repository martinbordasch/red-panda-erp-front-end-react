# Red Panda ERP: Portal Único SISCOMEX (Front-End React)

Aplicação web SPA em React para gerenciamento de pares de chaves de acesso (`Client-Id`, `Client-Secret` e `Role-Type`) e simulação de autenticação no Portal Único SISCOMEX, desenvolvida como MVP da disciplina de **Desenvolvimento Front-End Avançado** (PUC-Rio).

As requisições a um servidor back-end são simuladas por meio da leitura assíncrona de arquivos JSON locais (`src/data/*.json`) combinada com persistência temporária em `localStorage`.

---

## Principais Funcionalidades

- **Painel de chaves de acesso (`/`):** listagem responsiva em formato tabular/lista, busca textual por CNPJ raiz, CPF, descrição ou `Client-Id`, filtros por ambiente (`Produção`, `Validação`, `Homologação`) e status (`Ativa`, `Expirando`, `Revogada`), além de simulação controlada de erro de leitura.
- **Detalhes e simulador de autenticação (`/chaves/:id`):** visualização dos metadados da chave com `Client-Secret` mascarado, simulador do endpoint `/api/autenticar/chave-acesso` gerando `X-CSRF-Token` fictício (HTTP 200) ou erros de domínio (`PLAT-ER8008`, `PUCX-ER0102`), ações de revogação e exclusão com modal de confirmação.
- **Cadastro e edição (`/chaves/nova` e `/chaves/:id/editar`):** formulário controlado com validação de CPF (11 dígitos) e CNPJ raiz (8 dígitos), prevenção de duplicidade por `(fiscalId, ambiente)` e redirecionamento com aviso contextual.
- **Histórico de autenticações (`/autenticacoes`):** consulta consolidada das tentativas de autenticação, filtros por resultado HTTP e ambiente, tooltips explicativas para códigos de erro do Portal Único e restauração dos dados JSON iniciais.
- **Rota 404 (`*`):** página de erro para URLs inexistentes exibindo o caminho acessado e opções de retorno.

---

## Estrutura de Pastas

```text
MVP/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx                          # Definição de rotas (BrowserRouter) e layout base
    ├── main.jsx                         # Ponto de entrada React e importação dos tokens
    ├── components/                      # Componentes reutilizáveis e estilos dedicados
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
    ├── data/                            # Fonte de dados JSON local (simulação de back-end)
    │   ├── autenticacoes.json
    │   ├── chaves.json
    │   └── dominios.json
    ├── pages/                           # Páginas da aplicação
    │   ├── AuthHistoryPage.jsx / .css
    │   ├── HomePage.jsx / .css
    │   ├── KeyDetailPage.jsx / .css
    │   ├── KeyFormPage.jsx / .css
    │   └── NotFoundPage.jsx / .css
    ├── services/
    │   └── siscomexMockService.js       # Camada assíncrona simulando latência e erros
    ├── styles/
    │   ├── global.css                   # Reset, acessibilidade e regras base mobile-first
    │   └── tokens.css                   # Tokens semânticos (cores, tipografia, espaçamento)
    └── utils/
        └── formatters.js                # Formatação de CPF/CNPJ, datas e labels de domínio
```

---

## Componentização e Reutilização

| Componente | Responsabilidade | Páginas onde é reutilizado |
| :--- | :--- | :--- |
| `AppHeader` | Barra superior com marca, links e menu mobile responsivo | Todas (`/`, `/chaves/:id`, `/chaves/nova`, `/autenticacoes`, `*`) |
| `ActionButton` | Botão com variantes (`primary`, `secondary`, `destructive`, `ghost`) e estado `loading` | Todas as 5 páginas |
| `CustomSelect` | Listbox acessível por teclado (setas, Enter, Escape) | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `FeedbackBanner` | Alerta contextual (`success`, `error`, `warning`, `info`) com botão de ação e fechamento | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `Tooltip` | Dicas rápidas em hover e foco de teclado | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `SearchBar` | Campo de busca controlado com botão de limpeza e envio | `HomePage`, `AuthHistoryPage` |
| `ConfirmModal` | Diálogo modal (`role="dialog"`) para confirmação de revogação, exclusão e limpeza | `HomePage`, `KeyDetailPage`, `AuthHistoryPage` |
| `LoadingState` | Indicador de carregamento assíncrono durante leituras JSON | `HomePage`, `KeyDetailPage`, `KeyFormPage`, `AuthHistoryPage` |
| `StatusBadge` | Selo de status com ícone e rótulo semântico | `HomePage` (`KeyCard`), `KeyDetailPage`, `AuthHistoryPage` (`AuthHistoryRow`) |
| `AuthHistoryRow` | Linha de auditoria de autenticação com tooltip de código de erro | `KeyDetailPage`, `AuthHistoryPage` |

---

## Navegação com React Router

- **`BrowserRouter`, `Routes` e `Route`** em `src/App.jsx` para mapear `/`, `/chaves/nova`, `/chaves/:id`, `/chaves/:id/editar`, `/autenticacoes` e a rota coringa `*`.
- **`useNavigate`:** redirecionamento programático ao abrir detalhes (`KeyCard`), cadastrar/editar chaves, excluir registros e retornar ao painel na página 404.
- **`useParams`:** captura do parâmetro `:id` em `KeyDetailPage` e `KeyFormPage` para carregar o registro correspondente.
- **`useLocation`:** destaque da rota ativa no `AppHeader`, leitura de mensagens flash via `location.state` após redirecionamento em `HomePage` e `KeyDetailPage`, e exibição do caminho inválido (`location.pathname`) em `NotFoundPage`.

---

## Pré-requisitos e Instruções de Instalação

- **Node.js** (versão 18 ou superior; validado com Node v26.14.0) e **npm**.

1. Acesse a pasta do projeto:

   ```bash
   cd "2. Dev Front End Avançado/MVP"
   ```

2. Instale as dependências:

   ```bash
   npm install
   ```

3. Inicie o servidor de desenvolvimento local:

   ```bash
   npm run dev
   ```

4. Abra no navegador o endereço exibido no terminal (por padrão, `http://localhost:5173`).

5. Para gerar o build de produção e visualizá-lo localmente:

   ```bash
   npm run build
   npm run preview
   ```

---

## Roteiro Sugerido para o Vídeo de Entrega (Máx. 5 minutos)

1. **Objetivo da aplicação (20s):** explicar que o Red Panda ERP organiza pares de chaves de acesso (`Client-Id`, `Client-Secret`, `Role-Type`) para integração com o Portal Único SISCOMEX, simulando as chamadas de back-end com arquivos JSON locais.
2. **Componentização reutilizável (1m30s):** mostrar no código e na tela os componentes `AppHeader`, `ActionButton`, `CustomSelect`, `SearchBar`, `FeedbackBanner`, `Tooltip`, `ConfirmModal` e `AuthHistoryRow` operando em páginas diferentes.
3. **Navegação e React Router (50s):** demonstrar `BrowserRouter`/`Routes` em `App.jsx`, `useNavigate` (fluxo de cadastro e exclusão), `useParams` (`/chaves/chave-01`), `useLocation` (menu ativo e mensagem flash) e a rota `*` acessando `/url-invalida`.
4. **Usabilidade e responsividade (50s):** demonstrar o spinner `LoadingState`, `"Simular erro de leitura"` + `"Tentar novamente"`, busca vazia (`"Nenhum item encontrado"`), tooltips nos códigos de erro e a adaptação do layout para celular no DevTools.
