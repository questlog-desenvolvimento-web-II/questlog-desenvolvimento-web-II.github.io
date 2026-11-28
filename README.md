# Questlog

**Gerenciador de tarefas gamificado**

O Questlog é uma aplicação web de gerenciamento de tarefas que transforma a organização da rotina em uma experiência gamificada. Com sistema de níveis, XP e penalidades por atraso, o projeto ajuda o usuário a acompanhar suas atividades e prazos.

🔗 **Acesse a aplicação:** https://questlog-desenvolvimento-web-ii.github.io/

## Funcionalidades

### Gerenciamento de tarefas

- Criar tarefas com título e prazo.
- Organizar tarefas em três categorias: pendentes, atrasadas e concluídas.
- Identificar automaticamente tarefas cujo prazo venceu.
- Concluir, reabrir e excluir tarefas.
- Exibir datas e horários em formato brasileiro.

### Sistema de gamificação

- Ganhar XP ao concluir tarefas dentro do prazo.
- Evoluir de nível a cada 1.000 XP.
- Receber penalidades por atraso.
- Visualizar o progresso por meio de uma barra de XP.

**Regras de XP:**

| Penalidades acumuladas | XP recebido ao concluir uma tarefa dentro do prazo |
|---|---:|
| Nenhuma | 100 XP |
| Uma | 60 XP |
| Duas ou mais | 30 XP |

Tarefas concluídas após o vencimento não concedem XP. Ao concluir uma tarefa dentro do prazo, as penalidades acumuladas são zeradas.

### Voz e mídia

- Ditar títulos por reconhecimento de voz.
- Ouvir os títulos das tarefas utilizando síntese de voz.
- Gravar áudio e vídeo pelo navegador.
- Reproduzir gravações diretamente nos cartões das tarefas.
- Descartar gravações de áudio com menos de três segundos.

### Anexos

- Anexar arquivos às tarefas.
- Visualizar prévias de imagens.
- Baixar arquivos anexados.
- Gravar e anexar áudios e vídeos.
- Criar desenhos utilizando mouse, toque ou caneta.
- Remover anexos individualmente antes de criar uma tarefa.
- Excluir os anexos associados quando uma tarefa é excluída.

### Outras funcionalidades

- Copiar títulos para a área de transferência.
- Preencher o título usando texto copiado.
- Calendário personalizado para selecionar data e horário.
- Armazenamento persistente no navegador.
- Reset geral para apagar tarefas, XP, penalidades e anexos.

## Tecnologias e APIs

O projeto foi desenvolvido com HTML, CSS e JavaScript, utilizando módulos ES Modules e APIs nativas do navegador.

| Tecnologia / API | Utilização |
|---|---|
| HTML5 | Estrutura da aplicação. |
| CSS3 | Estilização e responsividade. |
| JavaScript ES Modules | Lógica da aplicação e organização em módulos. |
| LocalStorage | Persistência das tarefas, XP, próximo identificador e penalidades. |
| IndexedDB | Armazenamento dos arquivos anexados. |
| File API | Acesso e manipulação dos arquivos selecionados e gerados. |
| MediaDevices API | Acesso à câmera e ao microfone. |
| MediaRecorder API | Gravação de áudio e vídeo. |
| Clipboard API | Leitura e cópia de textos na área de transferência. |
| Web Speech API | Reconhecimento e síntese de voz. |
| Pointer Events API | Interação com o Canvas por mouse, toque ou caneta. |
| Canvas API | Criação de desenhos e exportação em PNG. |

## Organização do projeto

```text
Questlog/
├── index.html
├── css/
│   └── styleF.css
└── js/
    ├── app.js
    ├── tarefas.js
    ├── progresso.js
    ├── armazenamento.js
    └── anexos.js
```

### Responsabilidade dos módulos

| Arquivo | Responsabilidade |
|---|---|
| `app.js` | Coordenação geral da aplicação e integração das funcionalidades. |
| `tarefas.js` | Criação e renderização das tarefas e de seus anexos. |
| `progresso.js` | Cálculo de XP, níveis e penalidades. |
| `armazenamento.js` | Persistência dos dados utilizando LocalStorage. |
| `anexos.js` | Gerenciamento dos arquivos utilizando IndexedDB. |

## Como executar localmente

O projeto não necessita de instalação de dependências ou de um servidor backend.

1. Baixe ou clone o repositório.
2. Abra a pasta do projeto no Visual Studio Code.
3. Execute o `index.html` utilizando uma extensão como Live Server.
4. Acesse o endereço local fornecido pelo servidor.

A execução por um servidor local é recomendada para que os módulos JavaScript e os recursos que exigem um contexto seguro funcionem corretamente.

## Armazenamento dos dados

O Questlog utiliza dois mecanismos de armazenamento do navegador:

- **LocalStorage:** guarda as tarefas, o XP, os identificadores e as penalidades.
- **IndexedDB:** guarda os arquivos associados às tarefas, incluindo imagens, áudios, vídeos e desenhos.

Os dados permanecem salvos após atualizar ou fechar a página, desde que os dados do site não sejam apagados pelo navegador ou pelo usuário.

**Importante:** o armazenamento é local ao navegador e à origem utilizada. Os dados não são sincronizados automaticamente entre computadores, celulares ou navegadores diferentes.

## Compatibilidade

A aplicação foi desenvolvida para navegadores modernos e possui interface responsiva para computadores, tablets e smartphones.

A disponibilidade de recursos como reconhecimento de voz, câmera, microfone e área de transferência depende do suporte do navegador, das permissões concedidas e, em alguns casos, de conexão com a internet. O acesso à câmera e ao microfone requer um contexto seguro, como HTTPS ou `localhost`.

## Publicação

O projeto está hospedado no GitHub Pages:

https://questlog-desenvolvimento-web-ii.github.io/

---

**Projeto acadêmico desenvolvido para a disciplina de Desenvolvimento Web II.**
