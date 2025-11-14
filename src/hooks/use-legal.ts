
'use client';

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import type { LegalTexts } from '@/lib/types';
import { updateSettings as updateLegalFlow } from '@/ai/flows/update-settings-flow';


const defaultLegalTexts: LegalTexts = {
    privacyPolicy: `
Data de Vigência: 29 de Setembro de 2025

Bem-vindo ao LucraAí. Esta Política de Privacidade descreve como coletamos, usamos e protegemos suas informações quando você utiliza nosso aplicativo móvel.

O LucraAí valoriza sua privacidade. Nossos princípios são transparentes: coletamos apenas os dados necessários para o funcionamento e melhoria do Serviço e para fins de publicidade, conforme detalhado abaixo.

1. Coleta e Uso de Informações Pessoais e de Uso
Coletamos vários tipos de informações para fornecer e melhorar nosso Serviço.

a) Dados que Você Fornece Diretamente
Ao se cadastrar ou utilizar o aplicativo, você nos fornece:

Dados Pessoais: Endereço de e-mail e nome (utilizados para criação da conta e comunicação).
Dados de Turno e Quilometragem (KM): Informações sobre o início, fim, quilometragem inicial (initialKm) e final (finalKm), duração e dados financeiros (ganhos/despesas). Estes dados são essenciais para o cálculo dos seus relatórios de desempenho e são estritamente associados à sua conta.

b) Dados de Uso (Coletados Automaticamente)
Coletamos informações sobre como o Serviço é acessado e utilizado, o que pode incluir:

Endereço IP.
Tipo e versão do navegador/dispositivo.
Informações de identificação do dispositivo (IDs exclusivos).
Horário e duração da sua atividade no aplicativo.

2. Uso de Dados de Terceiros e Tecnologias
Utilizamos serviços de terceiros para o funcionamento, análise e monetização do nosso aplicativo.

a) Google Firebase / Firestore (Autenticação e Banco de Dados)
Utilizamos o Firebase para gerenciar a autenticação de usuários e para armazenar de forma segura seus Dados Pessoais e Dados de Turno. Seus dados são armazenados na nuvem e protegidos pelas medidas de segurança do Google.

b) Google AdMob (Publicidade) - Ponto Crítico para o Google Play
O LucraAí utiliza o serviço Google AdMob para exibir anúncios (banners e anúncios intersticiais de tela cheia) no aplicativo.

O AdMob coleta dados de identificadores de dispositivo, localização e informações sobre seu uso do app para personalizar os anúncios exibidos para você.
Ao usar o LucraAí, você concorda com a coleta e uso de informações pelo AdMob. Você pode optar por não receber publicidade personalizada por meio das configurações de anúncios do seu dispositivo ou do Google.

3. Segurança e Retenção de Dados
A segurança dos seus dados é de extrema importância. Empregamos medidas de segurança razoáveis para proteger suas informações contra acesso não autorizado, alteração, divulgação ou destruição. No entanto, lembre-se de que nenhum método de transmissão pela Internet ou armazenamento eletrônico é 100% seguro.

Reteremos seus Dados Pessoais e Dados de Turno apenas pelo tempo necessário para os fins estabelecidos nesta Política de Privacidade (ou enquanto sua conta estiver ativa).

4. Alterações a Esta Política de Privacidade
Podemos atualizar nossa Política de Privacidade periodicamente. Notificaremos você sobre quaisquer alterações significativas publicando a nova Política de Privacidade nesta página e atualizando a "Data de Vigência" no topo.

5. Contate-nos
Se você tiver alguma dúvida sobre esta Política de Privacidade ou sobre nossas práticas de dados, entre em contato conosco:

E-mail de Suporte: lucraai.app@gmail.com
`,
    termsOfService: `
Por favor, leia estes Termos de Serviço ("Termos", "Termos de Serviço") cuidadosamente antes de usar o aplicativo móvel LucraAí (o "Serviço").

Seu acesso e uso do Serviço estão condicionados à sua aceitação e conformidade com estes Termos. Estes Termos se aplicam a todos os visitantes, usuários e outros que acessam ou usam o Serviço.

1. Contas
Ao criar uma conta conosco, você deve nos fornecer informações que sejam precisas, completas e atuais em todos os momentos. A falha em fazer isso constitui uma violação dos Termos, o que pode resultar na rescisão imediata de sua conta em nosso Serviço.
Você é responsável por proteger a senha que você usa para acessar o Serviço e por quaisquer atividades ou ações sob sua senha, seja sua senha com nosso Serviço ou com um serviço de terceiros.

2. Propriedade Intelectual
O Serviço e seu conteúdo original, recursos e funcionalidade são e permanecerão propriedade exclusiva do LucraAí App e seus licenciadores.

3. Links Para Outros Sites
Nosso Serviço pode conter links para sites ou serviços de terceiros que não são de propriedade ou controlados pelo LucraAí App.
O LucraAí App não tem controle e não assume nenhuma responsabilidade pelo conteúdo, políticas de privacidade ou práticas de quaisquer sites ou serviços de terceiros. Você também reconhece e concorda que o LucraAí App não será responsável, direta ou indiretamente, por qualquer dano ou perda causada ou alegadamente causada por ou em conexão com o uso ou dependência de qualquer conteúdo, bens ou serviços disponíveis em ou através de tais sites ou serviços.

4. Isenção de Responsabilidade sobre os Dados do Usuário
O LucraAí é uma ferramenta de registro e acompanhamento. O usuário é totalmente responsável pela precisão e veracidade dos dados (quilometragem, ganhos, despesas) inseridos no aplicativo. O LucraAí App não garante a precisão ou integridade dos relatórios e não se responsabiliza por quaisquer perdas financeiras, decisões de negócios ou prejuízos decorrentes do uso das informações geradas pelo aplicativo. O Serviço deve ser usado apenas como um auxiliar de gerenciamento pessoal.

5. Rescisão
Podemos rescindir ou suspender sua conta imediatamente, sem aviso prévio ou responsabilidade, por qualquer motivo, incluindo, sem limitação, se você violar os Termos.

6. Limitação de Responsabilidade
Em nenhuma circunstância o LucraAí App, nem seus diretores, funcionários, parceiros, agentes, fornecedores ou afiliados, serão responsáveis por quaisquer danos indiretos, incidentais, especiais, consequenciais ou punitivos, incluindo, sem limitação, perda de lucros, dados, uso, boa vontade ou outras perdas intangíveis, resultantes de (i) seu acesso ou uso ou incapacidade de acessar ou usar o Serviço; (ii) qualquer conduta ou conteúdo de terceiros no Serviço; (iii) qualquer conteúdo obtido do Serviço; e (iv) acesso não autorizado, uso ou alteração de suas transmissões ou conteúdo, seja com base em garantia, contrato, delito (incluindo negligência) ou qualquer outra teoria legal, quer tenhamos sido informados ou não da possibilidade de tal dano, e mesmo que uma solução aqui estabelecida tenha falhado em seu propósito essencial.

7. Alterações
Reservamo-nos o direito, a nosso exclusivo critério, de modificar ou substituir estes Termos a qualquer momento. Se uma revisão for material, tentaremos fornecer um aviso com pelo menos 30 dias de antecedência antes que quaisquer novos termos entrem em vigor. O que constitui uma alteração material será determinado a nosso exclusivo critério.
`,
};

export function useLegal() {
    const [legalTexts, setLegalTexts] = useState<LegalTexts>(defaultLegalTexts);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!db) {
            console.warn("Firestore not available. Using default legal texts.");
            setLegalTexts(defaultLegalTexts);
            setLoading(false);
            return;
        }

        const legalRef = doc(db, 'config', 'legalTexts');
        const unsubscribe = onSnapshot(legalRef, (docSnap) => {
            if (docSnap.exists()) {
                const fetchedTexts = docSnap.data() as LegalTexts;
                setLegalTexts(fetchedTexts);
            } else {
                setDoc(legalRef, defaultLegalTexts);
                setLegalTexts(defaultLegalTexts);
            }
            setLoading(false);
        }, (error) => {
            console.error("Error fetching legal texts from Firestore:", error);
            setLegalTexts(defaultLegalTexts); 
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    const updateLegalTexts = async (data: Partial<LegalTexts> & { documentPath: string }) => {
        if (!db) {
            throw new Error("Firestore não está disponível.");
        }
        
        const result = await updateLegalFlow(data);
         if (!result.success) {
            throw new Error(result.message);
        }
        return result;
    };

    return { legalTexts, loading, updateLegalTexts };
}
