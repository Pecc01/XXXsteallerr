import { supabase } from './supabase';

const API_KEY = import.meta.env.VITE_PAGARME_KEY;
const API_URL = 'https://api.pagar.me/core/v5';

interface CustomerInfo {
  fullName: string;
  email: string;
  cpf: string;
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zipcode: string;
  };
}

interface CreatePixPaymentResponse {
  qr_code: string;
  qr_code_url: string;
  expires_at: string;
  id: string;
}

export async function createPixPayment(
  amount: number,
  planTitle: string,
  userId: string,
  validity: string,
  customerInfo: CustomerInfo
): Promise<CreatePixPaymentResponse> {
  try {
    if (!API_KEY) {
      throw new Error('Chave Pagar.me ausente (VITE_PAGARME_KEY)');
    }
    // Criar cliente primeiro
    const customerResponse = await fetch(`${API_URL}/customers`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(API_KEY + ':')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: customerInfo.fullName,
        email: customerInfo.email,
        type: 'individual',
        document: customerInfo.cpf.replace(/\D/g, ''),
        document_type: 'CPF',
        phones: {
          mobile_phone: {
            country_code: '55',
            number: '999999999',
            area_code: '11'
          }
        },
        address: {
          line_1: `${customerInfo.address.street}, ${customerInfo.address.number}`,
          line_2: customerInfo.address.complement || '',
          zip_code: customerInfo.address.zipcode.replace(/\D/g, ''),
          city: customerInfo.address.city,
          state: customerInfo.address.state,
          country: 'BR'
        }
      })
    });

    const customerData = await customerResponse.json();

    if (!customerResponse.ok) {
      console.error('Pagar.me customer creation error:', customerData);
      throw new Error(customerData.message || 'Falha ao criar cliente');
    }

    // Criar ordem com o cliente criado
    const orderResponse = await fetch(`${API_URL}/orders`, {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${btoa(API_KEY + ':')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        customer_id: customerData.id,
        items: [{
          amount,
          description: `Plano ${planTitle} - ${validity} dias`,
          quantity: 1,
          code: planTitle.toLowerCase()
        }],
        payments: [{
          payment_method: 'pix',
          pix: {
            expires_in: 900 // 15 minutos
          }
        }],
        metadata: {
          user_id: userId,
          plan_title: planTitle,
          validity
        },
        closed: true
      })
    });

    const orderData = await orderResponse.json();

    if (!orderResponse.ok) {
      console.error('Pagar.me order creation error:', orderData);
      throw new Error(orderData.message || 'Falha ao criar ordem de pagamento');
    }

    const charge = orderData.charges?.[0];
    const transaction = charge?.last_transaction;

    if (!transaction?.qr_code || !transaction?.qr_code_url) {
      console.error('Invalid Pagar.me response - missing PIX data:', orderData);
      throw new Error('Dados do PIX não encontrados na resposta');
    }

    return {
      qr_code: transaction.qr_code,
      qr_code_url: transaction.qr_code_url,
      expires_at: transaction.expires_at,
      id: orderData.id
    };
  } catch (error) {
    console.error('Error creating PIX payment:', error);
    if (error instanceof Error) {
      throw new Error(`Falha ao criar pagamento PIX: ${error.message}`);
    }
    throw new Error('Falha ao criar pagamento PIX');
  }
}

export async function checkPaymentStatus(orderId: string): Promise<boolean> {
  try {
    if (!API_KEY) {
      throw new Error('Chave Pagar.me ausente (VITE_PAGARME_KEY)');
    }
    const response = await fetch(`${API_URL}/orders/${orderId}`, {
      headers: {
        'Authorization': `Basic ${btoa(API_KEY + ':')}`,
        'Accept': 'application/json'
      }
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Pagar.me status check error:', errorData);
      throw new Error(errorData.message || 'Falha ao verificar status do pagamento');
    }

    const data = await response.json();
    const charge = data.charges?.[0];
    const isPaid = charge?.status === 'paid' || data.status === 'paid';

    if (isPaid && data.metadata) {
      if (!data.metadata.user_id || !data.metadata.plan_title || !data.metadata.validity) {
        console.error('Missing metadata in order:', data);
        throw new Error('Dados do pedido incompletos');
      }

      const expiresAt = new Date();
      const days = parseInt(data.metadata.validity);
      expiresAt.setDate(expiresAt.getDate() + days);

      // Verificar se já existe uma assinatura ativa
      const { data: existingSubscription } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('user_id', data.metadata.user_id)
        .eq('status', 'active')
        .single();

      if (existingSubscription) {
        // Atualizar assinatura existente
        const { error: updateError } = await supabase
          .from('subscriptions')
          .update({
            plan_name: data.metadata.plan_title,
            expires_at: expiresAt.toISOString()
          })
          .eq('id', existingSubscription.id);

        if (updateError) {
          console.error('Error updating subscription:', updateError);
          throw updateError;
        }
      } else {
        // Criar nova assinatura
        const { error: insertError } = await supabase
          .from('subscriptions')
          .insert({
            user_id: data.metadata.user_id,
            plan_name: data.metadata.plan_title,
            status: 'active',
            started_at: new Date().toISOString(),
            expires_at: expiresAt.toISOString()
          });

        if (insertError) {
          console.error('Error creating subscription:', insertError);
          throw insertError;
        }
      }
    }

    return isPaid;
  } catch (error) {
    console.error('Error checking payment status:', error);
    if (error instanceof Error) {
      throw new Error(`Falha ao verificar pagamento: ${error.message}`);
    }
    throw new Error('Falha ao verificar pagamento');
  }
}
