# 🚀✅ DinoDex — Enciclopédia Interativa de Dinossauros ✅🚀

<p align="center">
  <img src="./src/assets/branding/dinodex-logoextended.svg" alt="DinoDex Logo" width="420">
</p>

<p align="center">
  Uma enciclopédia interativa que conecta o mundo pré-histórico à tecnologia, utilizando dados da minha própria API REST, DinoAtlasAPI.
</p>

<p align="center">
  <a href="#-sobre-o-projeto">Sobre</a> •
  <a href="#-funcionalidades">Funcionalidades</a> •
  <a href="#-estrutura-do-projeto">Estrutura</a> •
  <a href="#-layout">Layout</a> •
  <a href="#-como-executar-o-projeto">Como executar</a> •
  <a href="#-tecnologias">Tecnologias</a> •
  <a href="#-api">API</a> •
  <a href="#-autor">Autor</a>
</p>

---

## 📄 Sobre o projeto

O **DinoDex** é uma enciclopédia interativa de dinossauros desenvolvida com HTML, Tailwind CSS e JavaScript, utilizando a **DinoAtlasAPI**, uma API REST própria criada para disponibilizar informações sobre diferentes espécies pré-históricas.

A aplicação foi desenvolvida com o objetivo de proporcionar duas experiências distintas de exploração, permitindo consultar informações paleontológicas por meio de interfaces que combinam organização, interatividade e identidade visual própria.

O projeto possui uma interface principal que apresenta os dois modos disponíveis:

- **DinoAtlas:** catálogo de dinossauros organizado em cards, com recursos de pesquisa e filtragem.
- **DinoDex:** scanner interativo inspirado no conceito de uma Pokédex, permitindo explorar individualmente cada espécime e suas informações.

---

## ⚙️ Funcionalidades

### 🦕 Menu Principal

- [x] Apresentação da identidade visual DinoDex.
- [x] Exibição de métricas sobre as espécies catalogadas.
- [x] Navegação entre os dois modos de exploração.
- [x] Acesso à documentação da DinoAtlasAPI.

### 📚 DinoAtlas — Catálogo de Dinossauros

- [x] Listagem de dinossauros em cards.
- [x] Pesquisa por nome, número de registro ou família.
- [x] Filtros por alimentação:
  - Carnívoro.
  - Herbívoro.
  - Onívoro.
  - Piscívoro.
- [x] Filtros por período geológico:
  - Triássico.
  - Jurássico.
  - Cretáceo.
- [x] Exibição de imagens e informações dos espécimes.
- [x] Modal com detalhes do dinossauro selecionado.
- [x] Acesso ao espécime no modo scanner.

### 🔬 DinoDex — Scanner Interativo

- [x] Exibição individual dos dinossauros.
- [x] Pesquisa por nome ou número de registro.
- [x] Navegação entre espécimes com os controles Anterior e Próximo.
- [x] Navegação por atalhos de teclado:
  - `←` Dinossauro anterior.
  - `→` Próximo dinossauro.
  - `Esc` Fechar janela Sobre.
- [x] Exibição de imagens, alimentação e período geológico.
- [x] Abas de informações, estatísticas, taxonomia, anatomia e habitat.
- [x] Indicadores visuais de dimensões e massa corporal.
- [x] Informações sobre região, habitat e descoberta.
- [x] Modal com informações sobre o projeto.

### 🔗 Integração e desempenho

- [x] Consumo de dados da DinoAtlasAPI.
- [x] Suporte à paginação da API.
- [x] Normalização dos dados recebidos.
- [x] Armazenamento temporário dos dados com `sessionStorage`.
- [x] Reutilização dos dados armazenados durante a sessão.
- [x] Tratamento de falhas de comunicação e imagens indisponíveis.

---

## 🎨 Layout

O DinoDex possui uma identidade visual própria, inspirada em dispositivos de exploração paleontológica.

A interface utiliza uma paleta de cores com tons de verde-floresta, elementos em laranja e detalhes em tons de osso e fóssil.

### Menu Principal

Apresentação do projeto e escolha entre os dois modos de exploração.

### DinoAtlas

Catálogo visual com pesquisa, filtros e cards interativos.

### DinoDex

Scanner interativo com navegação entre espécimes e diferentes categorias de informações.

---

## 📁 Estrutura do projeto

```text
DinoDex/
│
├── index.html
│
└── src/
    │
    ├── assets/
    │   └── branding/
    │       ├── DinoDex.svg
    │       ├── dinodex-fanart.svg
    │       ├── dinodex-logo.svg
    │       └── dinodex-logoextended.svg
    │
    ├── js/
    │   ├── dinoatlas.js
    │   ├── dinodex.js
    │   ├── script.js
    │   └── tailwind.config.js
    │
    └── pages/
        ├── dinoatlas.html
        └── dinodex.html
```

---

## 🚀 Como executar o projeto

### Pré-requisitos

Antes de começar, você precisará das seguintes ferramentas:

- [Git](https://git-scm.com/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) (extensão recomendada).

### Executando localmente

1. Clone o repositório:

```bash
git clone https://github.com/Dferreiraz/DinoDex.git
```

2. Acesse a pasta do projeto:

```bash
cd DinoDex
```

3. Abra a pasta no Visual Studio Code.

4. Execute o arquivo `index.html` utilizando a extensão Live Server.

5. Escolha entre DinoAtlas e DinoDex no menu principal.

**Observação:** o projeto consome dados de uma API hospedada externamente. Portanto, é necessário possuir conexão com a internet para carregar as informações dos dinossauros e os recursos externos utilizados pela aplicação.

---

## 🛠 Tecnologias

As seguintes tecnologias e ferramentas foram utilizadas no desenvolvimento:

### Front-End

- [**HTML5**](https://developer.mozilla.org/pt-BR/docs/Web/HTML) — Estruturação das páginas.
- [**Tailwind CSS**](https://tailwindcss.com/) — Estilização e construção das interfaces, utilizando CDN.
- [**JavaScript**](https://developer.mozilla.org/pt-BR/docs/Web/JavaScript) — Lógica da aplicação, manipulação do DOM e interatividade.

### Integração

- [**DinoAtlasAPI**](https://dinoapi-swg8.onrender.com/docs) — API REST própria responsável pelo fornecimento dos dados paleontológicos.
- **Fetch API** — Comunicação HTTP e consumo dos dados.
- **SessionStorage** — Armazenamento temporário dos dados durante a sessão.

### Tipografia

- [Fraunces](https://fonts.google.com/specimen/Fraunces)
- [Inter](https://fonts.google.com/specimen/Inter)
- [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono)

---

## 🔌 API

O DinoDex utiliza a **DinoAtlasAPI**, uma API REST própria desenvolvida para disponibilizar informações sobre dinossauros.

A comunicação acontece por meio de requisições HTTP utilizando a Fetch API do JavaScript.

### Endpoint utilizado

| Método | Endpoint                | Descrição                                       |
| :----: | ----------------------- | ----------------------------------------------- |
|   GET  | `/api/dinosaurs`        | Consulta os dinossauros cadastrados.            |
|   GET  | `/api/dinosaurs?page=2` | Consulta os registros de uma página específica. |

**Documentação:** [DinoAtlasAPI — API Docs](https://dinoapi-swg8.onrender.com/docs)

**Repositório:** [DinoAtlasAPI no GitHub](https://github.com/Dferreiraz/DinoAtlasAPI)

---

## 🦸 Autor

<a href="https://github.com/Dferreiraz">
  <strong>Davi Ferreira</strong>
</a>

Desenvolvedor Front-End.

- GitHub: [@Dferreiraz](https://github.com/Dferreiraz)
- LinkedIn: [Davi Ferreira](https://www.linkedin.com/in/davirobertoferreira/)

---

<p align="center">
  Desenvolvido por <strong>Davi Ferreira</strong> 👋🏽
  <br>
  <a href="https://github.com/Dferreiraz">Entre em contato!</a>
</p>
