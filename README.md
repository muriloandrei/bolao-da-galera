# Bolão da Galera

Site para organizar o bolão da Mega da Virada com o seu grupo. Cada pessoa coloca o nome, escolhe 3 jogos de 6 números e paga pelo PIX. Você acompanha quem já pagou.

- Cadastro aberto por link, sem login, com surpresinha
- PIX copia e cola e QR Code já com o valor
- Lista pública de quem entrou e quem pagou
- Painel do organizador: marcar pagamentos, mudar o PIX e o valor, copiar a cobrança para o WhatsApp
- Prazo final com contagem regressiva e um "modo milionário"

HTML, CSS e JavaScript puros, com [Supabase](https://supabase.com) guardando os dados e [Vercel](https://vercel.com) hospedando. Os planos gratuitos dos dois devem bastar para um grupo de amigos.

![Ilustração do grupo do bolão](turma.svg)

## Colocar no ar

### 1. Copie o projeto

Clique em **Fork** no GitHub, ou baixe em **Code → Download ZIP**.

### 2. Crie o banco de dados

1. Crie um projeto no [Supabase](https://supabase.com).
2. No `supabase.sql`, troque a data na linha marcada com `TROQUE AQUI`.
3. Abra **SQL Editor**, cole o arquivo inteiro e clique em **Run**.
4. Em **Authentication → Users → Add user**, crie o seu usuário com e-mail e senha.
5. Volte ao SQL Editor e rode, com o seu e-mail:

   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'seu-email@exemplo.com';
   ```

6. Em **Authentication → Sign In / Providers**, desligue "Allow new users to sign up".

### 3. Ajuste para o seu grupo

Edite o `config.js`: nome do bolão, datas, URL do Supabase e a chave **pública** (`publishable` ou `anon`).

> Nunca coloque a chave `secret` ou `service_role` no projeto. A chave pública pode ficar visível: quem protege os dados são as regras do `supabase.sql`.

### 4. Publique

Na Vercel, use **Add New → Project → Import** e escolha o seu repositório. Não precisa configurar build. Se preferir o terminal:

```
npx vercel --prod
```

### 5. Cadastre o PIX

Abra `seu-site/admin.html`, entre com o usuário do passo 2 e preencha **pix e valor da cota**.

A chave PIX e o nome do recebedor ficam visíveis para quem abrir o site. Se não quiser mostrar CPF ou celular, use uma chave aleatória.

### 6. Teste

1. Faça um cadastro de teste e veja se ele aparece na lista.
2. No painel, marque como pago.
3. Faça um PIX de verdade para você mesmo e confira nome e valor.
4. Remova o cadastro de teste.

## Personalizar

| O quê | Onde |
|---|---|
| Nome, datas e fotos | `config.js` |
| Chave PIX e valor da cota | painel (`admin.html`) |
| Foto do grupo | coloque a imagem na pasta e aponte em `foto` e `fotoMilionaria` no `config.js` (proporção próxima de 1122 × 474) |
| Prévia do link no WhatsApp | troque `og.jpg` (1200 × 630), o nome e `SEU-SITE` no começo do `index.html` |
| Frases e etiquetas | `index.html` |
| Jogos por cota (hoje 3) | `index.html` e a regra `<> 3` no `supabase.sql` |

Se o repositório for público, a foto do seu grupo também será. Peça autorização ou use um repositório privado.

## Segurança

- Qualquer pessoa com o link vê a lista e se cadastra, sempre como "devendo".
- Só quem está na tabela `admins` marca pagamento ou remove cadastro.
- O banco recusa jogo inválido e cadastro fora do prazo.

## Conferir os PIX automaticamente (opcional)

Por padrão, você marca os pagamentos à mão no painel. Para automatizar, veja o [guia do Banco MCP](docs/guia-banco-mcp.md). Essa parte não vem pronta no projeto.

## Licença

[MIT](LICENSE). Projeto sem ligação com a Caixa ou as Loterias. Ele só organiza o grupo: quem registra a aposta oficial é o organizador. Jogue com responsabilidade.
