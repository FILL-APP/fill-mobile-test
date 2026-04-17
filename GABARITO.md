# Gabarito — Avaliador

> Documento interno. NÃO compartilhar com o candidato.

---

## Bug 1 — Estado otimista se perde

### Causa raiz

`PostItem` usa `useState(item.liked)` / `useState(item.likeCount)`. O `useState` com valor inicial só roda na **montagem** — se o FlatList remontar o componente (ex: virtualização após pull-to-refresh que chama `setPosts` com novo array), o estado local é recriado com os dados da API, apagando qualquer interação otimista.

### Solução esperada

Estado de interação sobe para o pai (`FeedScreen`) como `Map<id, InteractionState>`. No `loadFeed`, o merge **preserva entradas existentes** — só insere se `!map.has(id)`.

```tsx
// ✅ correto
type InteractionState = { liked: boolean; saved: boolean; likes: number };
const [interactions, setInteractions] = useState<Map<string, InteractionState>>(new Map());

// no loadFeed:
setInteractions(prev => {
  const next = new Map(prev);
  for (const post of mapped) {
    if (!next.has(post.id)) {          // preserva estado otimista existente
      next.set(post.id, { liked: post.liked, saved: post.saved, likes: post.likeCount });
    }
  }
  return next;
});

// PostItem recebe como props:
<PostItem
  item={item}
  interaction={interactions.get(item.id) ?? { liked: false, saved: false, likes: item.likeCount }}
  onUpdate={(id, next) => setInteractions(prev => new Map(prev).set(id, next))}
/>
```

`PostItem` **não deve ter `useState` para liked/saved/likes** — usa apenas as props e chama `onUpdate`.

### Red flags na solução do candidato

| Padrão | Problema |
|---|---|
| `useEffect` para sincronizar `useState` local com props | Frágil, cria loop de render, não resolve o problema raiz |
| `key={item.id + version}` para forçar remount | Remonta o componente inteiro — pior performance, não é solução |
| Sobrescreve o Map sem verificar `has()` | O merge não preserva interações — bug persiste |
| Reverte o like antes de checar `res.liked === prev` | Lógica de revert incorreta — deveria só reverter se o servidor discordou |

### O que o candidato deve identificar sem dica

A causa raiz — que `useState(initialValue)` não reinicializa com novas props. Candidatos plenos tendem a tentar `useEffect` para "sincronizar". Candidatos sênior chegam direto em "o estado precisa sair do `PostItem`".

---

## Bug 2 — Stale closure no Zustand

### Causa raiz

```tsx
const refreshToken = useAuthStore((s) => s.refreshToken);

const handleReauthenticate = useCallback(async () => {
  if (!refreshToken) return;   // ← captura refreshToken do closure de montagem
  ...
}, []);                        // ← [] = nunca recria, token fica preso
```

`useCallback([])` estabiliza a referência da função — bom para performance — mas congela o closure. Após `setTokens` atualizar o store, o componente re-renderiza com o novo `refreshToken`, mas `handleReauthenticate` ainda aponta para o closure antigo.

### Solução esperada

```tsx
// ✅ opção 1 — leitura imperativa via getState() (idiomática no Zustand)
const handleReauthenticate = useCallback(async () => {
  const token = useAuthStore.getState().refreshToken;
  if (!token) return;
  const newTokens = await fakeRefresh(token);
  useAuthStore.getState().setTokens(newTokens);
}, []);   // deps continua vazio — não depende de nada reativo

// ✅ opção 2 — adicionar refreshToken nas deps (mais explícito, mas recria a fn a cada troca de token)
const handleReauthenticate = useCallback(async () => {
  if (!refreshToken) return;
  const newTokens = await fakeRefresh(refreshToken);
  setTokens(newTokens);
}, [refreshToken, setTokens]);
```

A opção 1 (`getState()`) é a mais correta para Zustand porque evita que a função seja recriada e elimina o problema de raiz. A opção 2 funciona mas é ingênua — o candidato deve saber que `useCallback` com `refreshToken` nas deps recria a função a cada token refresh.

### Red flags na solução do candidato

| Padrão | Problema |
|---|---|
| Remove o `useCallback` sem explicação | Resolve acidentalmente, mas não entende o problema |
| Adiciona `refreshToken` nos deps sem comentar | Funciona, mas não é a abordagem Zustand-idiomatic |
| Usa `useRef` para guardar o token e ler na função | Válido, mas verbose — indica que não conhece `getState()` |
| Não identifica que `[]` vazio é a causa | Entende o sintoma mas não a raiz |

---

## Tarefa 1 — Componente de Stories

### O que avaliar

**Estrutura mínima esperada:**
```tsx
// components/StoriesBar.tsx
export type Story = { id: string; username: string; color: string; isOwn?: boolean };

export function StoriesBar({ stories }: { stories: Story[] }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={...}>
      {stories.map(story => <StoryItem key={story.id} story={story} />)}
    </ScrollView>
  );
}
```

**Detalhes visuais que separam sênior de pleno:**

| Detalhe | Sênior faz | Pleno pode esquecer |
|---|---|---|
| Badge `+` posicionado com `position: 'absolute'` no canto inferior do avatar | ✓ | Coloca ao lado |
| `numberOfLines={1}` no nome | ✓ | Texto vaza |
| Anel com `padding` interno (não `border` que corta a imagem) | ✓ | Usa `borderWidth` direto no avatar |
| `hitSlop` ou área de toque adequada nos items | ✓ | Ignora |
| Props tipadas sem `any` | ✓ | `item: any` |

**Red flags:**
- `FlatList` horizontal para stories — funciona, mas é over-engineering para lista pequena e estática; `ScrollView` horizontal é o correto
- Hardcoda os dados dentro do componente em vez de receber via props

---

## Tarefa 2 — Tela de Criação de Post

### O que avaliar

**Fluxo esperado:**
1. Toca na área de imagem → `ImagePicker.launchImageLibraryAsync()` com `mediaTypes: ['images']`
2. Usuário escole → `result.canceled === false` → exibe `result.assets[0].uri`
3. Botão **Publicar** habilitado apenas com `imageUri !== null`
4. Loading durante `createPost` — botão desabilitado para evitar duplo envio
5. `router.back()` após sucesso

**Permissões:** `expo-image-picker` no Expo Go não exige `requestMediaLibraryPermissionsAsync()` explícito (pede automaticamente), mas candidato sênior deve tratar o caso `status !== 'granted'` de forma explícita.

**Detalhes que separam sênior de pleno:**

| Detalhe | Sênior faz | Pleno pode esquecer |
|---|---|---|
| Desabilita o botão durante loading (evita duplo envio) | ✓ | Só mostra spinner |
| Trata `result.canceled === true` explicitamente | ✓ | Ignora |
| `KeyboardAvoidingView` para o campo de legenda não ficar embaixo do teclado | ✓ | Campo some |
| Header com botões nativos (TouchableOpacity com texto) bem posicionados | ✓ | Estilo inconsistente |
| `ScrollView` ou `KeyboardDismissMode` no formulário | ✓ | Teclado trava |

**Red flags:**
- `alert()` ao invés de feedback visual inline para erros
- `navigation.navigate()` ao invés de `router.back()` (mistura APIs)
- Não desabilita o botão durante loading — permite duplo envio

---

## Tarefa 3 — Barra de Navegação Inferior

### O que avaliar

**Estrutura mínima esperada:**
```tsx
// components/TabBar.tsx
type Tab = 'feed' | 'search' | 'create' | 'reels' | 'profile';
type TabBarProps = { active: Tab; onPress: (tab: Tab) => void };

const TABS: { id: Tab; Icon: LucideIcon; label: string }[] = [
  { id: 'feed', Icon: Home, label: 'Feed' },
  { id: 'search', Icon: Search, label: 'Busca' },
  { id: 'create', Icon: PlusSquare, label: 'Criar' },
  { id: 'reels', Icon: Film, label: 'Reels' },
  { id: 'profile', Icon: User, label: 'Perfil' },
];
```

**Detalhes visuais que separam sênior de pleno:**

| Detalhe | Sênior faz | Pleno pode esquecer |
|---|---|---|
| `useSafeAreaInsets().bottom` para padding no iPhone com home indicator | ✓ | Ícones colados na borda |
| Aba **Criar** com visual distinto (ex: borda ou fundo) como no Instagram | ✓ | Igual às outras |
| `hitSlop` adequado nos botões | ✓ | Ignora |
| Navegação para `/create` via `router.push('/create')` no `onPress` do pai | ✓ | Hardcoda dentro do componente |
| Componente puro — não importa `router` diretamente | ✓ | Acopla navegação ao componente |

**Red flags:**
- `TabBar` com lógica de navegação interna (`router.push` dentro do componente) — acopla o componente ao contexto, dificulta reuso e teste
- Não usa `useSafeAreaInsets` — quebra no iPhone
- Estado `active` gerenciado dentro do `TabBar` — deveria ser controlado pelo pai

---

## Critérios de Corte — Aprovado vs Reprovado

### Eliminatório (qualquer um reprova)

- Não resolve o Bug 1 ou o resolve de forma errada (ex: `useEffect` para sincronizar estado local)
- Uso de `any` em tipos que deveria ter sido definido pelo candidato
- Código que não roda (`import` quebrado, erro de build)
- Não entrega ao menos 2 das 3 tarefas com funcionamento mínimo

### Diferencia Sênior de Pleno

| Ponto | Sênior | Pleno |
|---|---|---|
| Bug 1 | Identifica que o problema é a posição do estado, não a sincronização | Tenta `useEffect` + `setState` |
| Bug 2 | Conhece `getState()` do Zustand ou explica os trade-offs das opções | Remove `useCallback` sem entender |
| Tipagem | Tipos extraídos e nomeados semanticamente, sem `any` ou cast desnecessário | Tipos inline ou parcialmente definidos |
| Componentes | Sem acoplamento — recebem props, não acessam store/router diretamente | Importam `router` e store dentro dos componentes |
| Safe area | Usa `useSafeAreaInsets` ou `SafeAreaView` com edges corretos | Hardcoda `paddingTop: 50` |
| Keyboard | `KeyboardAvoidingView` na tela de criação | Campo de texto some sob o teclado |
| PR description | Explica causa raiz com precisão técnica | Descreve o que fez, não o porquê |

### Perguntas para a entrevista técnica de follow-up

1. **Bug 1:** "Se você não pudesse mover o estado para o pai, como resolveria?" — espera: `useImperativeHandle` + `ref`, ou contexto, ou Zustand/Jotai para o estado de interação. Qualquer resposta que demonstre conhecimento de alternativas.

2. **Bug 2:** "Qual é o risco de usar `getState()` do Zustand ao invés de um hook reativo?" — espera: `getState()` não causa re-render, o que é desejado em callbacks imperativas, mas se você precisar de reatividade (ex: derivar JSX do valor), deve usar o hook.

3. **Geral:** "O `renderItem` ainda é inline no código original — o que acontece com a performance e como você corrigiria?" — espera: cada render do `FlatList` recria a função, causando re-render desnecessário dos itens; solução é `useCallback` com deps estáveis.

4. **Tarefa 3:** "Por que o `TabBar` não deve chamar `router.push()` internamente?" — espera: acoplamento, impossibilidade de teste unitário, violação do princípio de single responsibility.
