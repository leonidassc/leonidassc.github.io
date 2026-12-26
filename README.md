# Portfólio — Leônidas Costa

Meu portfólio pessoal, feito com HTML, CSS e JavaScript puros, sem framework, e hospedado no GitHub Pages.

**Online:** https://leonidassc.github.io/

## Seções

- **Sobre:** apresentação, principais tecnologias e currículo.
- **Projetos:** três projetos em Java e outros três projetos.
- **Demonstrações:** três demonstrações interativas.
- **Formação:** minha trajetória de estudos.
- **Contato:** links para falar comigo.

## Projetos

| Projeto | O que é |
|---|---|
| Baozi Store | API REST com Java e Spring Boot |
| Cofrinho de Moedas | Aplicação Java com Programação Orientada a Objetos |
| Lumini | Back-end de uma plataforma de aprendizagem de Matemática e Física (colaborativo, em desenvolvimento) |
| Burger Rush | Jogo 2D em Python com Pygame |
| KINU · Cozinha Japonesa | Site de um restaurante fictício |
| Casa Amora | Protótipo de site para um espaço de manicure |

## Demonstrações interativas

Rodam no navegador, sem servidor. São reproduções em JavaScript, não os programas originais.

- **Baozi Store:** envio de requisições a uma API simulada, com dados fictícios em memória.
- **Cofrinho de Moedas:** o programa Java reproduzido no navegador, com menu, console e passo a passo.
- **Lumini:** diagrama da arquitetura, com componentes clicáveis.

## Outros recursos

- **PT/EN:** o seletor troca os textos do site. A escolha fica salva no navegador; na primeira visita, vale o idioma do navegador.
- **Currículo:** abre em um painel na própria página, no idioma escolhido. No computador com mouse, mostra o PDF; em telas de toque ou de até 768 px, mostra uma imagem dele. Nos dois casos há um botão para abrir o PDF em nova aba.
- **Layout responsivo:** para computador, tablet e celular.

## Estrutura

```
├── index.html          página única do site
├── css/
│   └── styles.css
├── js/
│   ├── config.js       links e imagens dos projetos
│   ├── pt-en.js        textos em português e inglês
│   ├── interface.js    menu, animações e painéis
│   ├── baozi-demo.js
│   ├── cofrinho-demo.js
│   └── lumini-demo.js
├── img/                imagens dos projetos, do currículo, ícone e imagem de compartilhamento
├── en/
│   └── leonidas.pdf    currículo em inglês
└── leonidas.pdf        currículo em português
```

## Como rodar localmente

Não há instalação nem build. Baixe o repositório e abra o `index.html` no navegador.

Se preferir usar um servidor simples (exige Python), rode na pasta do projeto:

```
python -m http.server 8000
```

Depois acesse http://localhost:8000. As fontes vêm do Google Fonts, então sem internet o site usa fontes do sistema.

## Publicação

O site é publicado pelo GitHub Pages a partir do repositório `leonidassc/leonidassc.github.io`. Um push na branch `main` atualiza o site.

## Links

- LinkedIn: https://www.linkedin.com/in/leonidas-costa/
- GitHub: https://github.com/leonidassc
