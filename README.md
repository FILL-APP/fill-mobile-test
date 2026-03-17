# Fill — Teste Técnico Mobile Sênior

**Tempo estimado:** 60 minutos
**Stack:** React Native · Expo · TypeScript

---

## Setup

```bash
npm install
npx expo start
```

Escaneie o QR com o Expo Go ou rode no simulador (`i` para iOS, `a` para Android).

---

## Contexto

Você entrou no time do **Fill**, uma plataforma social. A tela de feed (`app/feed.tsx`) foi escrita às pressas como protótipo e acumulou bugs e débito técnico.

O arquivo contém comentários marcando cada problema com `// ❌ BUG`. Seu trabalho é corrigir os três bugs abaixo e refatorar o código para produção.

---

## Tarefas

### Tarefa 1 — Estado otimista se perde no pull-to-refresh (25 min)

**Reprodução:** dê like em um post → puxe para atualizar → o like voltou para `false`.

**Causa:** `useState(item.liked)` dentro de `PostItem` só inicializa na montagem. Quando o `FlatList` recebe novos dados, o componente pode ser remontado com as props da API, apagando o estado local.

**O que fazer:**

1. Crie um tipo `InteractionState = { liked: boolean; saved: boolean; likes: number }`
2. Mova o estado de interação para `FeedScreen` como `Map<id, InteractionState>`
3. No `loadFeed`, faça **merge** dos dados recebidos: adicione entradas novas, **preserve** as existentes (o estado otimista não pode ser sobrescrito pela resposta da API)
4. Passe a interação como prop para `PostItem` e exponha um callback `onUpdate(id, next)`
5. `PostItem` não deve ter `useState` para liked/saved/likes — apenas recebe e chama `onUpdate`

**Critérios de aceite:**
- Like → pull-to-refresh → like permanece ✓
- Like na página 1 → carregar página 2 → like da página 1 permanece ✓
- Se o servidor discordar (`res.liked === prev`), `PostItem` reverte via `onUpdate` ✓

---

### Tarefa 2 — Stale closure no Zustand (15 min)

**Reprodução:** clique em **Re-auth** várias vezes. O console mostra sempre o mesmo token, mesmo após `setTokens` ter atualizado o store.

**Causa:** `const refreshToken = useAuthStore(s => s.refreshToken)` captura um snapshot do valor no render. Closures criadas depois (como `handleReauthenticate`) enxergam o valor do momento da captura, não o atual.

**O que fazer:**

Corrija `handleReauthenticate` para sempre ler o token atual do store no momento da chamada.

> Dica: Zustand expõe `useAuthStore.getState()` para leitura imperativa fora do ciclo de render.

**Critérios de aceite:**
```
// console após múltiplos cliques em Re-auth:
[handleReauthenticate] using token: mock-refresh-token-v1
[handleReauthenticate] using token: new-refresh-token-1710000000000  ← token atualizado ✓
[handleReauthenticate] using token: new-refresh-token-1710000000001  ← token atualizado ✓
```

---

### Tarefa 3 — Tipagem e separação de componentes (20 min)

**3a. Tipagem**

Defina tipos explícitos para eliminar todos os `any`:

- `FeedItem` — tipo para cada item retornado por `getFeed`
- `FeedResponse` — tipo para a resposta completa de `getFeed`
- `InteractionState` — tipo do estado de interação (liked/saved/likes)
- `PostItemProps` — props de `PostItem` usando os tipos acima

Não é necessário tipar os retornos das funções mock — foque nos tipos consumidos pelos componentes.

**3b. Extração de componentes**

Separe em arquivos independentes dentro de `components/`:

- `components/PostItem.tsx` — o card completo (header, imagem, ações, legenda)
- `components/PostMenu.tsx` — o bottom sheet com as opções (não me interessa / reportar / cancelar)

`PostMenu` deve ser usado dentro de `PostItem`. Ambos devem ser totalmente tipados.

**Critérios de aceite:**
- Nenhum `any` ou `unknown` implícito no código final ✓
- `feed.tsx` com no máximo **60 linhas** após a extração ✓
- Os dois componentes funcionam de forma isolada (props bem definidas) ✓

---

## Bônus (se sobrar tempo)

- `renderItem` está como arrow function inline no `FlatList` — isso causa rerenders desnecessários. Corrija com `useCallback` e um tipo correto.
- O `ListFooterComponent` é recriado a cada render. Use `useMemo` para estabilizá-lo.
- Adicione tratamento de erro em `loadFeed`: se a API falhar, exiba uma mensagem visível ao usuário (não apenas `console.error`).

---

## Entrega

Abra um PR neste repositório com suas alterações. O título do PR deve ser `feat: [seu nome] — solução teste técnico`.

A descrição do PR deve conter:
1. Uma frase explicando a causa raiz de cada bug (Tarefa 1 e 2)
2. Quais decisões de design você tomou na Tarefa 3 (nomes, estrutura)
3. O que faria diferente se tivesse mais tempo

---

## O que avaliamos

| Critério | Peso |
|---|---|
| Correção dos bugs (Tarefas 1 e 2) | Alto |
| Qualidade da tipagem — sem `any` | Alto |
| Estabilidade do estado entre renders | Alto |
| Separação de responsabilidades | Médio |
| Descrição no PR (raciocínio) | Médio |
| Bônus de performance | Baixo |
