# sistema-conveniencia-back

## Projeto

Project Exo

## Conexão com o banco

O banco é PostgreSQL local. Preencha as configurações de conexão em um arquivo `.env`, seguindo os nomes do `.env.example`.

Nome do banco: `project_exo`

Para criar o banco e as tabelas no PostgreSQL local:

```bash
psql -U postgres -f database.sql
```

O servidor testa a conexão ao iniciar. Se o banco não estiver disponível, a mensagem de erro aparece no terminal.

## Banco preparado pelo dump do DBeaver

O arquivo `database.sql` representa o modelo PostgreSQL exportado do DBeaver.

No DBeaver:

1. Crie o banco `project_exo`.
2. Selecione o banco `project_exo`.
3. Abra `database.sql`.
4. Execute todo o script.

O script inclui perfis, usuários, categorias, produtos, estoque, vendas, compras, fornecedores, pagamentos, índices, função e gatilho de estoque.
