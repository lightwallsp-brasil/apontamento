# Apontamento de Produção — Lightwall

App web (PWA) de apontamento de produção para os tablets da fábrica de Rio Claro.
Os dados ficam num banco Supabase (região São Paulo). Cada tablet é conectado uma vez com a conta do aparelho; cada pessoa entra com usuário e senha do app. O botão Exportar gera o Excel no layout da BD_Operacional.

Endereço: https://lightwallsp-brasil.github.io/apontamento/

Este repositório contém só o app publicado (HTML/JS estático). Não há dados de produção aqui.

Expedição: `js/expedicao.js` e `expedicao.css` montam paletes com os painéis das baterias concluídas e gravam na tabela `paletes`. Bibliotecas: qrcode-generator e jsPDF (MIT).
