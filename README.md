# Fill — Teste Técnico Mobile Sênior

**Tempo estimado:** 60 minutos
**Stack:** React Native · TypeScript

---

## Contexto

Você entrou no time do **Fill**, uma plataforma social. O projeto já tem uma tela de feed funcional (`app/feed.tsx`). Seu trabalho é corrigir dois bugs existentes e implementar três novas funcionalidades.

---

## Bugs a corrigir

### Bug 1 — Estado otimista se perde

**Reprodução:** dê like em um post -> tente remover o like -> like permanece.

**Critérios de aceite:**
- Like → pull-to-refresh → like permanece ✓
- Like na página 1 → carregar mais → like da página 1 permanece ✓
- Se o servidor discordar do like, o estado deve reverter ✓

---

### Bug 2 — Stale closure no Zustand

**Reprodução:** clique **Re-auth** duas vezes -> O segundo clique usará o token antigo no console.

**Critérios de aceite:**
```
// console após a correção — cada chamada usa o token mais atual:
[handleReauthenticate] using token: mock-refresh-token-v1
[handleReauthenticate] using token: new-refresh-token-1710000000000  ✓
[handleReauthenticate] using token: new-refresh-token-1710000000001  ✓
```

---

## Tarefas

### Tarefa 1 — Componente de Stories

Implemente uma Stories Bar uma faixa horizontal de stories no topo do feed (acima dos posts), no estilo Instagram.

**Requisitos:**

- Lista horizontal com scroll, sem indicador de scrollbar
- Cada item exibe: avatar circular com anel colorido, nome do usuário embaixo (truncado se longo)
- O primeiro item é sempre **"Você"**, com um ícone `+` sobreposto ao avatar
- Os demais itens usam dados de um array que deve ser mockado.

**Critérios de aceite:**
- Scroll horizontal funcional com todos os itens visíveis ✓
- Item "você" com badge `+` visível sobre o avatar ✓
- Nomes truncados ✓

---

### Tarefa 2 — Tela de Criação de Post

Crie a tela de criação de conteúdo do tipo **post** (foto + legenda).

**Requisitos:**

- Campo de texto para a legenda (`placeholder`: `"Escreva uma legenda..."`)
- Área de seleção de imagem: exibe um placeholder cinza com ícone de câmera enquanto nenhuma imagem foi escolhida; após selecionada, exibe a imagem
- Botão **Publicar** no header (canto direito): desabilitado se não houver imagem selecionada
- Ao tocar em **Publicar**: chame a função `createPost` abaixo, exiba `ActivityIndicator` durante o envio, e navegue de volta ao feed após sucesso
- Botão **Cancelar** no header (canto esquerdo): volta para o feed sem publicar


**Critérios de aceite:**
- Galeria abre ao tocar na área de imagem ✓
- Imagem selecionada é exibida antes de publicar ✓
- Botão **Publicar** desabilitado sem imagem ✓
- Loading visível durante `createPost` ✓
- Navegação de volta ao feed após sucesso ✓

---

### Tarefa 3 — Barra de Navegação Inferior

Implemente uma Tab Bar, uma barra de navegação fixa na parte inferior da tela, no estilo Instagram.

**Requisitos:**

- 5 abas: **Feed** (home), **Busca** (search), **Criar** (plus square), **Reels** (film), **Perfil** (user)
- A aba **Feed** começa ativa — destaque visual diferente das inativas
- Tocar em **Criar** navega para Tela de Criação de Post
- As demais abas são visuais apenas (sem navegação real necessária)

**Critérios de aceite:**
- 5 ícones renderizados com espaçamento uniforme ✓
- Aba ativa com cor diferente das inativas ✓
- Toque em **Criar** abre a tela de criação ✓

---

## Entrega

Abra um PR neste repositório com suas alterações. O título deve ser `feat: [seu nome] — solução`.

A descrição do PR deve conter:
1. Uma frase explicando a causa raiz de cada bug
2. Decisões de design que tomou (estrutura de arquivos, nomes, abordagens)
3. O que faria diferente com mais tempo

---