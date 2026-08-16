# Freire Club — Catálogo & Painel

Site de catálogo e painel administrativo da Freire Club, feito em React + Vite.

Este projeto foi convertido a partir do arquivo `freire-club-catalogo.jsx` original, preservando 100% do design, das funcionalidades e da identidade visual preta e dourada. Nada foi redesenhado — apenas organizado em um projeto Vite pronto para rodar localmente e ser publicado na Vercel.

---

## Estrutura do projeto

```
freire-club/
├── package.json
├── vite.config.js
├── index.html
├── public/               → favicon (ícone "FC" gerado a partir da logo)
├── src/
│   ├── main.jsx          → ponto de entrada do React
│   ├── App.jsx           → todo o app (catálogo, painel, modais) — o antigo JSX
│   └── services/
│       └── storage.js    → camada de armazenamento (ver seção abaixo)
└── README.md
```

O `App.jsx` mantém a mesma estrutura de componentes do arquivo original (Catalog, Admin, ProductForm, BulkUpload, SettingsForm, SizeGuideModal, etc.) — só foram trocadas as chamadas de `window.storage` por funções da camada `storage.js`.

---

## 1. Instalar o Node.js (se ainda não tiver)

1. Baixe o instalador **LTS** em https://nodejs.org (versão 18 ou superior).
2. Rode o instalador e siga o padrão (Next, Next, Finish).
3. Para confirmar que instalou certo, abra o **Prompt de Comando** ou **PowerShell** e rode:
   ```
   node -v
   npm -v
   ```
   Se aparecer um número de versão em cada comando, está tudo certo.

---

## 2. Instalar as dependências do projeto

Abra o terminal (Prompt de Comando / PowerShell / Terminal) dentro da pasta `freire-club` e rode:

```
npm install
```

Isso vai baixar o React, o Vite e o `lucide-react` (biblioteca de ícones usada no site).

---

## 3. Rodar localmente

```
npm run dev
```

O terminal vai mostrar um endereço, geralmente:

```
http://localhost:5173
```

Abra esse endereço no navegador para ver o site rodando na sua máquina.

---

## 4. Gerar o build de produção

```
npm run build
```

Isso cria a pasta `dist/` com os arquivos finais, otimizados, prontos para hospedar em qualquer lugar (Vercel, Netlify, etc).

Para conferir o build localmente antes de publicar:

```
npm run preview
```

---

## 5. Publicar na Vercel

**Opção A — pelo GitHub (recomendado):**

1. Crie um repositório no GitHub e suba este projeto:
   ```
   git init
   git add .
   git commit -m "Freire Club - versão inicial"
   git branch -M main
   git remote add origin SEU_LINK_DO_GITHUB
   git push -u origin main
   ```
2. Acesse https://vercel.com, clique em **Add New → Project**.
3. Selecione o repositório que você acabou de subir.
4. A Vercel detecta automaticamente que é um projeto Vite. Não precisa mudar nada nas configurações de build (Build Command: `vite build`, Output Directory: `dist`).
5. Clique em **Deploy**.

**Opção B — direto pelo terminal, sem GitHub:**

```
npm install -g vercel
vercel
```

Siga as perguntas no terminal (login, nome do projeto, etc). Depois, para atualizar o site publicado:

```
vercel --prod
```

---

## Armazenamento de dados (muito importante)

O site precisa salvar: produtos do catálogo, fotos de cada produto e as configurações da loja (nome, Instagram, PIN do painel).

Hoje isso é feito com um **banco de dados real no Supabase** (gratuito), para que o catálogo apareça igual em qualquer dispositivo — celular, notebook, tablet, etc. Todas as funções que o app usa estão centralizadas em `src/services/storage.js`:

```js
getProducts()
saveProducts(list)
getConfig()
saveConfig(cfg)
getGallery(id)
saveGallery(id, photos)
deleteGallery(id)
```

Essa camada tenta, nesta ordem: `window.storage` (só existe no ambiente original) → **Supabase** → `localStorage` do navegador (último recurso, caso o Supabase não esteja configurado ou esteja fora do ar). Ou seja, sem configurar o Supabase o site ainda funciona, mas volta a ter o problema de cada dispositivo ver um catálogo diferente.

### Como configurar o Supabase (só precisa fazer uma vez)

**1. Criar o projeto**

1. Acesse https://supabase.com e crie uma conta gratuita (dá para entrar com GitHub ou Google).
2. Clique em **New Project**, escolha um nome (ex: `freire-club`) e uma senha para o banco (guarde essa senha, mas ela não será usada no site).
3. Espere alguns segundos até o projeto ser criado.

**2. Criar a tabela**

1. No menu lateral do projeto, clique em **SQL Editor** → **New query**.
2. Abra o arquivo `supabase-setup.sql` (está na raiz deste projeto), copie todo o conteúdo e cole no editor.
3. Clique em **Run**. Isso cria a tabela `freireclub_kv`, que é onde tudo fica guardado.

**3. Pegar as credenciais**

1. No menu lateral, vá em **Settings** (ícone de engrenagem) → **API**.
2. Copie o **Project URL** e a chave **anon public**.

**4. Configurar localmente (opcional, só para testar no seu computador)**

1. Copie o arquivo `.env.example` e renomeie a cópia para `.env`.
2. Cole o Project URL em `VITE_SUPABASE_URL` e a chave anon em `VITE_SUPABASE_ANON_KEY`.
3. Rode `npm install` (para baixar a nova dependência `@supabase/supabase-js`) e depois `npm run dev`.

**5. Configurar na Vercel (obrigatório para o site publicado)**

1. No painel do seu projeto na Vercel, vá em **Settings** → **Environment Variables**.
2. Adicione duas variáveis:
   - `VITE_SUPABASE_URL` → cole o Project URL
   - `VITE_SUPABASE_ANON_KEY` → cole a chave anon public
3. Vá em **Deployments**, clique nos três pontinhos do último deploy e escolha **Redeploy** (as variáveis de ambiente só entram em vigor em um novo deploy).

Depois disso, qualquer camisa cadastrada no painel — de qualquer dispositivo — vai aparecer para todo mundo, inclusive pelo celular.

### Sobre segurança

A tabela do Supabase é criada com acesso público de leitura **e escrita** pela chave anon (veja `supabase-setup.sql`). Isso mantém o mesmo nível de proteção que o site já tinha (o PIN do painel é uma trava simples do lado do navegador, não uma autenticação real) — mas significa que, tecnicamente, alguém com bastante conhecimento técnico poderia alterar os dados diretamente pela API do Supabase, sem passar pelo painel. Se isso virar uma preocupação real no futuro, o próximo passo é adicionar autenticação de verdade (Supabase Auth) e restringir as políticas de escrita a usuários logados.

---

## Segurança do painel administrativo

O PIN do painel (em Configurações) é **apenas uma trava simples do lado do navegador**, mantida como estava no arquivo original para permitir testes. Ela:

- **não** criptografa nada;
- **não** impede alguém com conhecimento técnico de acessar o painel sem o PIN;
- **não** deve ser considerada proteção real de dados sensíveis em produção.

Isso está sinalizado também dentro do próprio formulário de Configurações do site. Antes de usar o site com dados reais de clientes/fornecedores de forma mais séria, vale a pena implementar uma autenticação de verdade (com um backend por trás) — isso ficou fora do escopo desta etapa, conforme combinado.

---

## Imagens

O sistema de múltiplas fotos por produto foi mantido (upload, definir capa, remover, navegar entre fotos no detalhe do produto). As imagens continuam sendo processadas no navegador (redimensionadas/comprimidas) e guardadas via a camada de storage acima — hoje isso significa `localStorage`, então há um limite de espaço do navegador (geralmente uns 5-10MB por site). Para um catálogo grande, o próximo passo é usar um serviço de armazenamento de imagens em nuvem (ex: Cloudinary, S3, Supabase Storage) — a arquitetura já está separada em `storage.js` para facilitar essa troca depois.

---

## Responsividade

O layout já era responsivo no arquivo original (usa `%`, `flex-wrap`, `grid`, `maxWidth`) e isso foi preservado sem nenhuma alteração — funciona em computador, notebook, tablet e celular do mesmo jeito que já funcionava.
