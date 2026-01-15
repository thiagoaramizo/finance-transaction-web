## Finance Transaction Web

Aplicação web em Next.js para visualização e criação de transações financeiras, consumindo a Finance Transaction API disponível no repositório `https://github.com/thiagoaramizo/finance-transaction`.

### Tecnologias

- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS 4
- React Hook Form + Zod (formulário de criação)

### Funcionalidades

- **Lista de transações (`/`)**
  - Busca as transações na API (`GET /transactions`).
  - Suporta:
    - Paginação via parâmetros `page` e `take`.
    - Ordenação via `orderBy` (`id`, `amount`, `accountId`, `createdAt`) e `order` (`asc`, `desc`).
  - Exibe:
    - ID da transação
    - Conta (`accountId`)
    - Valor (formatado em BRL a partir de `amount` em centavos)
    - Data de criação (`createdAt`)
  - Controle de:
    - Ordenação (chips de “Data”, “Valor”, “Conta”, “ID” e “Asc/Desc”)
    - Navegação de página (“Anterior” / “Próxima”)

- **Criação de transação (`/create`)**
  - Formulário client-side com React Hook Form + Zod.
  - Campos:
    - `accountId` (texto)
    - `amount` (número em reais, convertido para centavos antes de enviar)
  - Integração com API:
    - `POST /transactions` com payload compatível com `CreateTransactionDto`:
      - `accountId: string`
      - `amount: number` (centavos)
  - Validação:
    - `accountId` obrigatório
    - `amount` > 0 e com limite máximo de segurança
  - Tratamento de erro:
    - Exibição de mensagens de erro por campo
    - Mensagem geral quando a API retorna erro ou está inacessível

### Pré-requisitos

- Node.js 20+ (recomendado)
- npm (ou outro gerenciador compatível)
- Finance Transaction API (`https://github.com/thiagoaramizo/finance-transaction`) em execução e acessível em alguma URL (por padrão `http://localhost:3000`), com os endpoints:
  - `GET /transactions`
  - `POST /transactions`

### Variáveis de ambiente

A URL base da API é configurada via variável de ambiente pública do Next:

```bash
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Instalação

Na raiz do projeto:

```bash
npm install
```

Isso irá instalar:

- Dependências de runtime (Next, React, etc.)
- Dependências de desenvolvimento (TypeScript, ESLint, Tailwind, etc.)

### Execução em desenvolvimento

Com as dependências instaladas e a variável `NEXT_PUBLIC_API_URL` configurada:

```bash
npm run dev
```

Por padrão, o Next sobe em `http://localhost:3000`. Caso sua API também esteja em `3000`, recomendamos:

```bash
npm run dev -- -p 3001
```

Assim:

- Frontend: `http://localhost:3001`
- API: `http://localhost:3000`

### Build para produção

Para gerar o build de produção:

```bash
npm run build
```

Para rodar o servidor de produção:

```bash
npm start
```



