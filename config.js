// Tudo o que você precisa ajustar para o seu grupo está aqui.
window.BOLAO = {
  nome: 'BOLÃO DA GALERA',   // aparece no topo, no rodapé e nas mensagens

  // Supabase → Project Settings → API Keys.
  // Use só a chave pública (publishable ou anon). NUNCA a secret/service_role.
  supabaseUrl: 'https://SEU-PROJETO.supabase.co',
  supabaseKey: 'COLE_AQUI_A_CHAVE_PUBLICA',

  valor: 20,                 // valor inicial da cota em R$ (depois, mude pelo painel)
  prazo: '2027-12-28',       // último dia para se cadastrar (ano-mês-dia). Mude também no supabase.sql
  sorteio: '2027-12-31',     // dia do sorteio (ano-mês-dia)

  foto: 'turma.svg',               // foto do grupo (melhor na horizontal)
  fotoMilionaria: 'turma-rica.svg' // aparece no "modo milionário"

  // A chave PIX NÃO fica aqui: cadastre pelo painel (admin.html).
};
