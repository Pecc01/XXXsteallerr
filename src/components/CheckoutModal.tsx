import React, { useState, useEffect } from 'react';
import { X, Copy, CheckCircle2, QrCode, Timer, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { createPixPayment, checkPaymentStatus } from '../lib/pagarme';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    title: string;
    price: string;
    validity: string;
  };
}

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

export function CheckoutModal({ isOpen, onClose, plan }: CheckoutModalProps) {
  const [step, setStep] = useState<'form' | 'payment'>('form');
  const [customerInfo, setCustomerInfo] = useState<CustomerInfo>({
    fullName: '',
    email: '',
    cpf: '',
    address: {
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: '',
      zipcode: ''
    }
  });
  const [copied, setCopied] = useState(false);
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutos
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pixData, setPixData] = useState<{
    qr_code: string;
    qr_code_url: string;
    expires_at: string;
    id: string;
  } | null>(null);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (pixData?.id) {
      const checkInterval = setInterval(async () => {
        try {
          const isPaid = await checkPaymentStatus(pixData.id);
          if (isPaid) {
            setPaymentConfirmed(true);
            clearInterval(checkInterval);
            setTimeout(() => {
              onClose();
              navigate('/dashboard');
            }, 3000);
          }
        } catch (err) {
          console.error('Error checking payment status:', err);
        }
      }, 5000);

      return () => clearInterval(checkInterval);
    }
  }, [pixData?.id]);

  useEffect(() => {
    if (step === 'payment') {
      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [step]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setCustomerInfo(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof typeof prev],
          [child]: value
        }
      }));
    } else {
      setCustomerInfo(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const formatCPF = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})/, '$1-$2')
      .replace(/(-\d{2})\d+?$/, '$1');
  };

  const formatCEP = (value: string) => {
    return value
      .replace(/\D/g, '')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .replace(/(-\d{3})\d+?$/, '$1');
  };

  const handleCPFChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCPF(e.target.value);
    setCustomerInfo(prev => ({ ...prev, cpf: formatted }));
  };

  const handleCEPChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatCEP(e.target.value);
    setCustomerInfo(prev => ({
      ...prev,
      address: { ...prev.address, zipcode: formatted }
    }));
  };

  const validateForm = () => {
    if (!customerInfo.fullName || customerInfo.fullName.length < 3) {
      setError('Nome completo é obrigatório');
      return false;
    }
    if (!customerInfo.email || !customerInfo.email.includes('@')) {
      setError('E-mail inválido');
      return false;
    }
    if (!customerInfo.cpf || customerInfo.cpf.length !== 14) {
      setError('CPF inválido');
      return false;
    }
    if (!customerInfo.address.zipcode || customerInfo.address.zipcode.length !== 9) {
      setError('CEP inválido');
      return false;
    }
    if (!customerInfo.address.street || !customerInfo.address.number || 
        !customerInfo.address.neighborhood || !customerInfo.address.city || 
        !customerInfo.address.state) {
      setError('Todos os campos de endereço são obrigatórios');
      return false;
    }
    return true;
  };

  const handleSubmitForm = async () => {
    if (!validateForm()) return;
    
    try {
      setLoading(true);
      setError(null);

      const amount = parseInt(plan.price.replace(/\D/g, '')) * 100;
      const validity = plan.validity.split(' ')[0];

      const pixData = await createPixPayment(
        amount,
        plan.title,
        user!.id,
        validity,
        customerInfo
      );

      setPixData(pixData);
      setStep('payment');
    } catch (err) {
      setError('Falha ao gerar o pagamento PIX. Tente novamente.');
      console.error('Error generating PIX:', err);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleCopyCode = async () => {
    if (!pixData?.qr_code) return;
    
    try {
      await navigator.clipboard.writeText(pixData.qr_code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gradient-to-b from-gray-900 to-black w-full max-w-2xl rounded-2xl p-8 relative border border-purple-500/20 shadow-xl shadow-purple-500/10">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white transition-colors p-2 hover:bg-white/5 rounded-lg"
        >
          <X className="w-6 h-6" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">
            {step === 'form' ? 'Informações para Pagamento' : 'Pagamento via PIX'}
          </h2>
          <p className="text-gray-400">
            Plano {plan.title} - {plan.price}
          </p>
        </div>

        {error && (
          <div className="p-4 bg-red-500/10 border border-red-500/50 rounded-xl flex items-center space-x-3 text-red-400 mb-6">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {paymentConfirmed ? (
          <div className="text-center space-y-4 py-8">
            <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto animate-bounce" />
            <h3 className="text-xl font-bold text-white">Pagamento Confirmado!</h3>
            <p className="text-gray-400">Redirecionando para o dashboard...</p>
          </div>
        ) : step === 'form' ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  name="fullName"
                  value={customerInfo.fullName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Digite seu nome completo"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  E-mail
                </label>
                <input
                  type="email"
                  name="email"
                  value={customerInfo.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Digite seu e-mail"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  CPF
                </label>
                <input
                  type="text"
                  name="cpf"
                  value={customerInfo.cpf}
                  onChange={handleCPFChange}
                  maxLength={14}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="000.000.000-00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  CEP
                </label>
                <input
                  type="text"
                  name="address.zipcode"
                  value={customerInfo.address.zipcode}
                  onChange={handleCEPChange}
                  maxLength={9}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="00000-000"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Rua
                </label>
                <input
                  type="text"
                  name="address.street"
                  value={customerInfo.address.street}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Digite sua rua"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Número
                </label>
                <input
                  type="text"
                  name="address.number"
                  value={customerInfo.address.number}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Nº"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Complemento
                </label>
                <input
                  type="text"
                  name="address.complement"
                  value={customerInfo.address.complement}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Apto, Bloco, etc. (opcional)"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Bairro
                </label>
                <input
                  type="text"
                  name="address.neighborhood"
                  value={customerInfo.address.neighborhood}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Digite seu bairro"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Cidade
                </label>
                <input
                  type="text"
                  name="address.city"
                  value={customerInfo.address.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white"
                  placeholder="Digite sua cidade"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1">
                  Estado
                </label>
                <input
                  type="text"
                  name="address.state"
                  value={customerInfo.address.state}
                  onChange={handleInputChange}
                  maxLength={2}
                  className="w-full px-4 py-3 bg-gray-800/50 rounded-lg border border-gray-700 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all text-white uppercase"
                  placeholder="UF"
                />
              </div>
            </div>

            <button
              onClick={handleSubmitForm}
              disabled={loading}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-400 hover:from-purple-500 hover:to-purple-300 text-white py-4 rounded-lg font-semibold transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  <span>Continuar para Pagamento</span>
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-center space-x-2 text-yellow-400 bg-yellow-400/10 p-3 rounded-lg border border-yellow-400/20">
              <Timer className="w-5 h-5 animate-pulse" />
              <span className="font-medium">Expira em {formatTime(timeLeft)}</span>
            </div>

            <div className="bg-white p-8 rounded-xl flex items-center justify-center">
              {loading ? (
                <Loader2 className="w-8 h-8 text-purple-600 animate-spin" />
              ) : pixData?.qr_code_url ? (
                <img
                  src={pixData.qr_code_url}
                  alt="QR Code PIX"
                  className="w-48 h-48 object-contain"
                />
              ) : (
                <div className="text-gray-400">
                  <QrCode className="w-48 h-48" />
                </div>
              )}
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-300">
                Código PIX
              </label>
              <div className="flex items-center space-x-2">
                <div className="flex-1 bg-gray-800/50 p-3 rounded-lg border border-gray-700 font-mono text-sm text-gray-300 break-all">
                  {pixData?.qr_code || 'Carregando...'}
                </div>
                <button
                  onClick={handleCopyCode}
                  disabled={!pixData?.qr_code}
                  className="p-3 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 rounded-lg transition-all duration-300 hover:scale-110 active:scale-95 relative group disabled:opacity-50"
                >
                  {copied ? (
                    <CheckCircle2 className="w-5 h-5 text-green-400" />
                  ) : (
                    <Copy className="w-5 h-5" />
                  )}
                  <span className="absolute -top-8 right-0 bg-black px-2 py-1 rounded text-xs text-white opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                    {copied ? 'Copiado!' : 'Copiar código'}
                  </span>
                </button>
              </div>
            </div>

            <div className="space-y-4 text-sm text-gray-400">
              <h3 className="font-medium text-white">Como pagar:</h3>
              <ol className="list-decimal list-inside space-y-2">
                <li>Abra o app do seu banco</li>
                <li>Escolha pagar via PIX com QR Code</li>
                <li>Escaneie o código acima ou cole o código PIX</li>
                <li>Confirme as informações e finalize o pagamento</li>
              </ol>
              <p className="text-yellow-400 text-xs">
                * O acesso será liberado automaticamente após a confirmação do pagamento
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}