# Plano de Implementação: Sistema de Controle de Entrada de Eventos

Este documento detalha o planejamento do sistema de rastreamento de inscritos versus presentes, dividindo a arquitetura em perfis (Administrador, Recepcionista e Convidado), definindo a experiência visual e a estratégia de dados.

## 1. Definição das 5 Dimensões do Sistema

### 1.1 Persona e Controle de Acesso
* **Fluxo de Login**: Um portal de entrada unificado. Para facilidade de uso e demonstração premium, haverá uma tela de login onde o usuário seleciona seu perfil (Administrador, Recepcionista ou Convidado). Em produção, isso seria autenticado por credenciais seguras.
* **Permissões do Administrador**: Controle total. Pode criar/excluir eventos, resetar presenças, excluir inscrições acidentais e baixar relatórios.
* **Aparelhos**:
  * **Convidado**: Responsivo para celular (auto-inscrição).
  * **Recepcionista**: Layout otimizado para tablets e celulares (foco em botões grandes de check-in e busca rápida).
  * **Administrador**: Layout otimizado para desktop/telas grandes, priorizando dashboards e gráficos detalhados.

### 1.2 Objetivo Além de "Rastrear Presença"
* **Validação de Identidade**: O check-in exigirá a confirmação dos 3 primeiros dígitos do CPF ou e-mail para evitar homônimos e erros.
* **Alertas e Regras**: Alertas de "Já Confirmado" caso tentem dar entrada duas vezes, e alerta de "Não Inscrito" se o nome não constar na lista.
* **Comunicação**: O sistema simulará o envio de um comprovante de entrada via e-mail/WhatsApp (uma notificação em tela que simula o disparo do convite/ingresso digital com QR Code fictício).

### 1.3 Contexto do Evento
* **Tipo**: Conferências, Workshops e Eventos Corporativos.
* **Escala**: Suporte nativo para até 1.000 inscritos por evento.
* **Monitoramento**: Dashboard em tempo real para o Administrador mostrando a curva de chegada de convidados ao longo das horas.

### 1.4 Restrições Reais
* **Funcionamento Offline**: Todo o estado do aplicativo será persistido no `localStorage` (ou IndexedDB). Se houver perda de internet, os dados são salvos localmente e podem ser exportados/sincronizados.
* **Velocidade**: A busca por convidados e o check-in serão executados instantaneamente (<100ms), muito abaixo do limite de 2 minutos para evitar filas.
* **Segurança e LGPD**: Os dados sensíveis (como CPF e data de nascimento) serão visualizados de forma mascarada para o Recepcionista, protegendo a privacidade dos convidados.

### 1.5 Formato de Saída e Design
* **Design Premium**: Visual moderno no estilo Glassmorphism (efeito de vidro com gradientes escuros elegantes e elementos vibrantes em neon azul/roxo).
* **Relatórios**:
  * Taxa de presença por faixa de horário (gráfico de linhas/barras).
  * Lista completa de ausentes (com opção de exportação).
  * Comparativo inscritos vs presentes (gráfico de pizza).
* **Exportação**: Geração de relatórios diretamente em PDF a partir da tela do Administrador.

---

## 2. Proposta de Arquitetura de Telas [NEW]

Desenvolveremos uma aplicação web moderna de página única (SPA) utilizando HTML5, Javascript ES6+ e CSS customizado de alta fidelidade (sem Tailwind para garantir o controle absoluto dos efeitos visuais premium).

### Páginas/Seções:
1. **Portal de Entrada (Welcome)**: Escolha de perfil ou login.
2. **Painel do Convidado**:
   * Formulário de Inscrição (Nome, E-mail, WhatsApp, Data de Nascimento, CPF, seleção do Evento ativo).
   * Tela de Confirmação com Ticket Virtual (geração de QR Code fictício).
3. **Painel da Recepção**:
   * Busca em tempo real (pesquisa por nome, CPF ou e-mail).
   * Botões rápidos de check-in / check-out.
   * Feedback visual imediato (Verde para sucesso, Amarelo para já presente, Vermelho para erro).
4. **Painel do Administrador (Dashboard)**:
   * Métricas rápidas (Total Inscritos, Presentes, Ausentes, % de Comparecimento).
   * Gráfico de fluxo de entrada em tempo real.
   * Gestão de Eventos (Criar novos eventos, ver lista).
   * Relatórios com botão de "Exportar PDF".

---

## 3. Plano de Verificação

### Testes Manuais
- Verificar o fluxo completo de cadastro do Convidado no evento X.
- Verificar se o Recepcionista localiza o Convidado recém-cadastrado e realiza o check-in.
- Verificar se o painel do Administrador atualiza as métricas em tempo real após o check-in.
- Testar a geração e download do arquivo PDF de relatório.
