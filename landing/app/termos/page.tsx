import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'
import { WA_MESSAGES, waLink } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Termos de Uso · Venddi',
  description: 'Condições de uso do Venddi, sistema de PDV e gestão da Nature Code.',
  alternates: { canonical: '/termos/' },
}

export default function Page() {
  const wa = waLink(WA_MESSAGES.geral)
  return (
    <LegalPage title="Termos de Uso">
      <section>
        <h2>1. O serviço</h2>
        <p>
          O Venddi, da Nature Code, é um sistema de PDV e gestão que funciona pelo navegador. Ele reúne frente de caixa, controle
          de caixa, produtos e estoque, vendas e financeiro. Ao criar uma conta ou usar o sistema, você concorda com estes termos e
          com a <a href="/privacidade/">Política de Privacidade</a>.
        </p>
      </section>

      <section>
        <h2>2. Conta e acesso</h2>
        <ul>
          <li>Você é responsável pelas informações do cadastro e por manter sua senha em sigilo.</li>
          <li>O dono da conta define quem da equipe tem acesso e com qual função (por exemplo, gerente ou operador de caixa).</li>
          <li>Funcionários entram por convite e usam senha própria.</li>
        </ul>
      </section>

      <section>
        <h2>3. Teste grátis e planos</h2>
        <ul>
          <li>Novas contas têm 15 dias de teste grátis, sem cartão de crédito.</li>
          <li>Depois do teste, o uso continua mediante a contratação de um plano. Os planos e preços estão em <a href="/#planos">Planos</a>.</li>
          <li>Não há fidelidade: você pode cancelar quando quiser, sem multa.</li>
        </ul>
      </section>

      <section>
        <h2>4. Suas responsabilidades</h2>
        <ul>
          <li>Os dados cadastrados (produtos, preços, vendas, contas) são informados por você e são de sua responsabilidade.</li>
          <li>
            O Venddi ainda não emite documentos fiscais (como NFC-e). As obrigações fiscais da loja continuam sendo de
            responsabilidade do estabelecimento.
          </li>
          <li>Não é permitido usar o sistema para atividades ilegais ou tentar acessar dados de outras lojas.</li>
        </ul>
      </section>

      <section>
        <h2>5. Disponibilidade</h2>
        <p>
          Trabalhamos para manter o sistema disponível e seguro, mas ele pode ter interrupções para manutenção ou por falhas de
          terceiros (internet, hospedagem). Recomendamos conferir o caixa e os relatórios ao fim do dia.
        </p>
      </section>

      <section>
        <h2>6. Demonstração</h2>
        <p>
          A <a href="/demonstracao">demonstração</a> usa dados fictícios e serve só para conhecer o sistema. Nada feito nela vale
          como venda, pagamento ou registro real.
        </p>
      </section>

      <section>
        <h2>7. Alterações</h2>
        <p>
          Podemos atualizar estes termos. A data no topo indica a versão em vigor.
        </p>
      </section>

      <section>
        <h2>8. Contato</h2>
        <p>
          Dúvidas sobre estes termos:{' '}
          {wa ? <a href={wa} target="_blank" rel="noopener noreferrer">fale com a gente pelo WhatsApp</a> : 'fale com a equipe do Venddi'}.
        </p>
      </section>
    </LegalPage>
  )
}
