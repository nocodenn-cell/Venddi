import type { Metadata } from 'next'
import LegalPage from '@/components/LegalPage'
import { WA_MESSAGES, waLink } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Política de Privacidade · Venddi',
  description: 'Como o Venddi, da Nature Code, trata os dados de quem visita o site e de quem usa o sistema.',
  alternates: { canonical: '/privacidade/' },
}

// Só descreve o que o código faz hoje (landing/lib/lead.ts, landing/lib/track.ts, app em src/).
export default function Page() {
  const wa = waLink(WA_MESSAGES.geral)
  return (
    <LegalPage title="Política de Privacidade">
      <section>
        <h2>1. Quem somos</h2>
        <p>
          O Venddi é um sistema de PDV e gestão para o varejo, desenvolvido pela Nature Code. Esta política explica quais dados
          tratamos no site e no sistema, para quê, e como você pode exercer seus direitos previstos na Lei Geral de Proteção de
          Dados (Lei nº 13.709/2018).
        </p>
      </section>

      <section>
        <h2>2. Dados do formulário do site</h2>
        <p>Quando você pede um teste grátis ou uma demonstração, coletamos:</p>
        <ul>
          <li>nome, número de WhatsApp, nome da loja, cidade e tipo de loja;</li>
          <li>a origem da visita, quando o link tiver essas informações (campanha, meio e fonte, conhecidos como UTM).</li>
        </ul>
        <p>
          Usamos esses dados só para falar com você sobre o Venddi: liberar o teste, combinar a demonstração e tirar dúvidas.
          Eles ficam em banco de dados com acesso restrito à equipe comercial; o formulário apenas envia os dados e não consegue
          lê-los de volta.
        </p>
      </section>

      <section>
        <h2>3. Dados de quem usa o sistema</h2>
        <ul>
          <li>Conta: nome, e-mail e senha (guardada pelo serviço de autenticação, nunca em texto aberto).</li>
          <li>Loja: nome e CNPJ informados no cadastro.</li>
          <li>
            Operação da loja: produtos, estoque, vendas, caixa, contas e funcionários cadastrados por você. Esses dados são da sua
            loja; tratamos esses registros para prestar o serviço, e cada loja só tem acesso aos próprios dados.
          </li>
        </ul>
      </section>

      <section>
        <h2>4. Demonstração</h2>
        <p>
          A demonstração em <a href="/demonstracao">/demonstracao</a> usa apenas dados fictícios, guardados na memória do seu
          navegador. Ela não envia dados para nossos servidores e é apagada quando você fecha ou reinicia a página.
        </p>
      </section>

      <section>
        <h2>5. Cookies e medição</h2>
        <p>
          O site pode usar ferramentas de medição de anúncios e visitas (Google Analytics, Google Ads e Meta Pixel), que utilizam
          cookies. O evento de envio do formulário é registrado sem nome, WhatsApp ou nome da loja.
        </p>
      </section>

      <section>
        <h2>6. Com quem compartilhamos</h2>
        <p>Não vendemos dados. Usamos fornecedores de infraestrutura para operar o site e o sistema:</p>
        <ul>
          <li>Vercel, para hospedagem do site e do sistema;</li>
          <li>Supabase, para banco de dados e autenticação;</li>
          <li>as ferramentas de medição citadas no item 5, quando ativas.</li>
        </ul>
      </section>

      <section>
        <h2>7. Por quanto tempo guardamos</h2>
        <p>
          Guardamos os dados pelo tempo necessário para as finalidades acima ou pelo prazo exigido em lei. Você pode pedir a
          exclusão a qualquer momento, observadas as obrigações legais.
        </p>
      </section>

      <section>
        <h2>8. Seus direitos</h2>
        <p>
          Você pode pedir confirmação de que tratamos seus dados, acesso, correção, exclusão, portabilidade e informações sobre
          compartilhamento, além de revogar consentimentos.
          {wa ? (
            <>
              {' '}Para isso, fale com a gente pelo <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp</a>.
            </>
          ) : null}
        </p>
      </section>

      <section>
        <h2>9. Segurança</h2>
        <p>
          A conexão com o site e com o sistema é criptografada (HTTPS), o acesso dentro de cada loja é definido por função e cada
          loja só acessa os próprios registros.
        </p>
      </section>
    </LegalPage>
  )
}
