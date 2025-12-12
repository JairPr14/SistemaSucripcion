'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { CATEGORIES, PaymentMethod } from '@/types';
import '@/styles/checkout.css';

type CheckoutStep = 'review' | 'payment' | 'processing' | 'success';

interface CardDetails {
    number: string;
    name: string;
    expiry: string;
    cvv: string;
}

export default function Checkout() {
    const router = useRouter();
    const { items, getCartTotal, clearCart, getCartCount } = useCart();
    const { isAuthenticated, user, addOrder, validateCoupon } = useAuth();

    const [step, setStep] = useState<CheckoutStep>('review');
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
    const [cardDetails, setCardDetails] = useState<CardDetails>({
        number: '',
        name: '',
        expiry: '',
        cvv: '',
    });
    const [errors, setErrors] = useState<Partial<CardDetails & { proof: string; coupon: string }>>({});
    const [orderNumber, setOrderNumber] = useState('');

    // Nuevo: Comprobante de pago para Yape/Plin
    const [paymentProof, setPaymentProof] = useState('');

    // Nuevo: Sistema de cupones
    const [couponCode, setCouponCode] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(null);
    const [couponMessage, setCouponMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

    // Redirigir si no está autenticado o carrito vacío
    useEffect(() => {
        if (!isAuthenticated) {
            router.push('/login?redirect=checkout');
            return;
        }
        if (items.length === 0 && step !== 'success') {
            router.push('/');
        }
    }, [isAuthenticated, items.length, router, step]);

    const subtotal = getCartTotal();
    const discount = appliedCoupon?.discount || 0;
    const taxableAmount = subtotal - discount;
    const tax = taxableAmount * 0.18; // IGV 18%
    const total = taxableAmount + tax;

    // Aplicar cupón (ahora es async)
    const handleApplyCoupon = async () => {
        if (!couponCode.trim()) {
            setCouponMessage({ type: 'error', text: 'Ingresa un código de cupón' });
            return;
        }

        const result = await validateCoupon(couponCode, subtotal);

        if (result.valid) {
            setAppliedCoupon({ code: couponCode.toUpperCase(), discount: result.discount });
            setCouponMessage({ type: 'success', text: `¡Cupón aplicado! Descuento: S/ ${result.discount.toFixed(2)}` });
            setCouponCode('');
        } else {
            setCouponMessage({ type: 'error', text: result.error || 'Cupón inválido' });
        }
    };

    // Remover cupón
    const handleRemoveCoupon = () => {
        setAppliedCoupon(null);
        setCouponMessage(null);
    };

    // Formatear número de tarjeta
    const formatCardNumber = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        const matches = v.match(/\d{4,16}/g);
        const match = (matches && matches[0]) || '';
        const parts = [];
        for (let i = 0, len = match.length; i < len; i += 4) {
            parts.push(match.substring(i, i + 4));
        }
        return parts.length ? parts.join(' ') : value;
    };

    // Formatear fecha de expiración
    const formatExpiry = (value: string) => {
        const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
        if (v.length >= 2) {
            return v.substring(0, 2) + '/' + v.substring(2, 4);
        }
        return v;
    };

    // Validar tarjeta
    const validateCard = (): boolean => {
        const newErrors: Partial<CardDetails & { proof: string }> = {};

        if (cardDetails.number.replace(/\s/g, '').length < 16) {
            newErrors.number = 'Número de tarjeta inválido';
        }
        if (cardDetails.name.length < 3) {
            newErrors.name = 'Nombre requerido';
        }
        if (cardDetails.expiry.length < 5) {
            newErrors.expiry = 'Fecha inválida';
        }
        if (cardDetails.cvv.length < 3) {
            newErrors.cvv = 'CVV inválido';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Validar comprobante Yape/Plin
    const validatePaymentProof = (): boolean => {
        if ((paymentMethod === 'yape' || paymentMethod === 'plin') && !paymentProof.trim()) {
            setErrors({ proof: 'El código de comprobante es obligatorio' });
            return false;
        }
        if (paymentProof.trim().length < 6) {
            setErrors({ proof: 'El código debe tener al menos 6 caracteres' });
            return false;
        }
        setErrors({});
        return true;
    };

    // Procesar pago
    const handlePayment = async () => {
        if (paymentMethod === 'card' && !validateCard()) {
            return;
        }

        if ((paymentMethod === 'yape' || paymentMethod === 'plin') && !validatePaymentProof()) {
            return;
        }

        setStep('processing');

        // Simular procesamiento de pago
        await new Promise(resolve => setTimeout(resolve, 2500));

        // Crear orden con la nueva estructura
        const orderItems = items.map(item => ({
            productId: item.product.id,
            name: item.product.name,
            category: item.product.category,
            quantity: item.quantity,
            price: item.product.price,
            image: item.product.image,
        }));

        const order = await addOrder({
            items: orderItems,
            subtotal,
            discount,
            total,
            paymentMethod,
            paymentProof: (paymentMethod === 'yape' || paymentMethod === 'plin') ? paymentProof : undefined,
            couponCode: appliedCoupon?.code,
        });

        if (order) {
            setOrderNumber(order.orderNumber || order.id);
            // Limpiar carrito
            clearCart();
            setStep('success');
        } else {
            // Error al crear orden
            setStep('review');
            setErrors({ proof: 'Error al procesar el pedido. Intenta de nuevo.' });
        }
    };

    // Obtener ícono del método de pago
    const getPaymentIcon = (method: PaymentMethod) => {
        switch (method) {
            case 'card': return '💳';
            case 'paypal': return '🅿️';
            case 'yape': return '📱';
            case 'plin': return '📲';
        }
    };

    if (!isAuthenticated) {
        return null;
    }

    return (
        <div className="checkout-page">
            <div className="checkout-container">
                {/* Progress Steps */}
                <div className="checkout-progress">
                    <div className={`progress-step ${step === 'review' ? 'active' : ''} ${['payment', 'processing', 'success'].includes(step) ? 'completed' : ''}`}>
                        <span className="step-number">1</span>
                        <span className="step-label">Revisar</span>
                    </div>
                    <div className="progress-line" />
                    <div className={`progress-step ${step === 'payment' ? 'active' : ''} ${['processing', 'success'].includes(step) ? 'completed' : ''}`}>
                        <span className="step-number">2</span>
                        <span className="step-label">Pagar</span>
                    </div>
                    <div className="progress-line" />
                    <div className={`progress-step ${step === 'success' ? 'active completed' : ''}`}>
                        <span className="step-number">3</span>
                        <span className="step-label">Confirmar</span>
                    </div>
                </div>

                {/* Step: Review */}
                {step === 'review' && (
                    <div className="checkout-content">
                        <div className="checkout-main">
                            <div className="checkout-section">
                                <h2>📦 Resumen del Pedido</h2>
                                <div className="order-items">
                                    {items.map(item => {
                                        const category = CATEGORIES[item.product.category];
                                        return (
                                            <div
                                                key={item.product.id}
                                                className="order-item"
                                                style={{ '--item-color': category.color } as React.CSSProperties}
                                            >
                                                <div className="item-icon">
                                                    <span>{category.icon}</span>
                                                </div>
                                                <div className="item-info">
                                                    <h4>{item.product.name}</h4>
                                                    <span className="item-category">{category.label}</span>
                                                    {item.product.platform && (
                                                        <span className="item-platform">{item.product.platform}</span>
                                                    )}
                                                </div>
                                                <div className="item-qty">x{item.quantity}</div>
                                                <div className="item-price">
                                                    ${(item.product.price * item.quantity).toFixed(2)}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="checkout-section">
                                <h2>👤 Datos del Comprador</h2>
                                <div className="buyer-info">
                                    <div className="info-row">
                                        <span className="info-label">Nombre:</span>
                                        <span className="info-value">{user?.name}</span>
                                    </div>
                                    <div className="info-row">
                                        <span className="info-label">Email:</span>
                                        <span className="info-value">{user?.email}</span>
                                    </div>
                                    <p className="info-note">
                                        📧 Recibirás los detalles de tu compra en este correo electrónico.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="checkout-sidebar">
                            <div className="order-summary">
                                <h3>Resumen</h3>
                                <div className="summary-row">
                                    <span>Subtotal ({getCartCount()} items)</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>

                                {/* Sistema de cupones */}
                                <div className="coupon-section">
                                    {!appliedCoupon ? (
                                        <div className="coupon-input">
                                            <input
                                                type="text"
                                                placeholder="Código de cupón"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                            />
                                            <button onClick={handleApplyCoupon}>Aplicar</button>
                                        </div>
                                    ) : (
                                        <div className="coupon-applied">
                                            <span>🎟️ {appliedCoupon.code}</span>
                                            <button onClick={handleRemoveCoupon}>✕</button>
                                        </div>
                                    )}
                                    {couponMessage && (
                                        <p className={`coupon-message ${couponMessage.type}`}>
                                            {couponMessage.text}
                                        </p>
                                    )}
                                </div>

                                {appliedCoupon && (
                                    <div className="summary-row discount">
                                        <span>Descuento</span>
                                        <span>-${discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="summary-row">
                                    <span>IGV (18%)</span>
                                    <span>${tax.toFixed(2)}</span>
                                </div>
                                <div className="summary-row total">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                                <button
                                    className="continue-btn"
                                    onClick={() => setStep('payment')}
                                >
                                    Continuar al Pago
                                </button>
                                <button
                                    className="back-btn"
                                    onClick={() => router.push('/')}
                                >
                                    ← Seguir comprando
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step: Payment */}
                {step === 'payment' && (
                    <div className="checkout-content">
                        <div className="checkout-main">
                            <div className="checkout-section">
                                <h2>💳 Método de Pago</h2>
                                <div className="payment-methods">
                                    {(['card', 'paypal', 'yape', 'plin'] as PaymentMethod[]).map(method => (
                                        <button
                                            key={method}
                                            className={`payment-method ${paymentMethod === method ? 'active' : ''}`}
                                            onClick={() => setPaymentMethod(method)}
                                        >
                                            <span className="method-icon">{getPaymentIcon(method)}</span>
                                            <span className="method-name">
                                                {method === 'card' && 'Tarjeta'}
                                                {method === 'paypal' && 'PayPal'}
                                                {method === 'yape' && 'Yape'}
                                                {method === 'plin' && 'Plin'}
                                            </span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Card Form */}
                            {paymentMethod === 'card' && (
                                <div className="checkout-section">
                                    <h2>🔒 Datos de la Tarjeta</h2>
                                    <div className="card-form">
                                        <div className="form-group">
                                            <label>Número de tarjeta</label>
                                            <input
                                                type="text"
                                                placeholder="1234 5678 9012 3456"
                                                value={cardDetails.number}
                                                onChange={(e) => setCardDetails({
                                                    ...cardDetails,
                                                    number: formatCardNumber(e.target.value)
                                                })}
                                                maxLength={19}
                                                className={errors.number ? 'error' : ''}
                                            />
                                            {errors.number && <span className="error-text">{errors.number}</span>}
                                        </div>
                                        <div className="form-group">
                                            <label>Nombre en la tarjeta</label>
                                            <input
                                                type="text"
                                                placeholder="NOMBRE APELLIDO"
                                                value={cardDetails.name}
                                                onChange={(e) => setCardDetails({
                                                    ...cardDetails,
                                                    name: e.target.value.toUpperCase()
                                                })}
                                                className={errors.name ? 'error' : ''}
                                            />
                                            {errors.name && <span className="error-text">{errors.name}</span>}
                                        </div>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Vencimiento</label>
                                                <input
                                                    type="text"
                                                    placeholder="MM/YY"
                                                    value={cardDetails.expiry}
                                                    onChange={(e) => setCardDetails({
                                                        ...cardDetails,
                                                        expiry: formatExpiry(e.target.value)
                                                    })}
                                                    maxLength={5}
                                                    className={errors.expiry ? 'error' : ''}
                                                />
                                                {errors.expiry && <span className="error-text">{errors.expiry}</span>}
                                            </div>
                                            <div className="form-group">
                                                <label>CVV</label>
                                                <input
                                                    type="text"
                                                    placeholder="123"
                                                    value={cardDetails.cvv}
                                                    onChange={(e) => setCardDetails({
                                                        ...cardDetails,
                                                        cvv: e.target.value.replace(/\D/g, '').slice(0, 4)
                                                    })}
                                                    maxLength={4}
                                                    className={errors.cvv ? 'error' : ''}
                                                />
                                                {errors.cvv && <span className="error-text">{errors.cvv}</span>}
                                            </div>
                                        </div>
                                        <div className="secure-note">
                                            <span>🔐</span>
                                            <span>Pago seguro con encriptación SSL</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* PayPal */}
                            {paymentMethod === 'paypal' && (
                                <div className="checkout-section">
                                    <div className="alternative-payment">
                                        <div className="payment-logo paypal">PayPal</div>
                                        <p>Serás redirigido a PayPal para completar tu pago de forma segura.</p>
                                    </div>
                                </div>
                            )}

                            {/* Yape */}
                            {paymentMethod === 'yape' && (
                                <div className="checkout-section">
                                    <div className="alternative-payment">
                                        <div className="payment-logo yape">Yape</div>
                                        <div className="qr-placeholder">
                                            <span>📱</span>
                                            <p>Escanea el código QR con tu app de Yape</p>
                                            <div className="qr-code">
                                                {/* QR Yape SVG */}
                                                <svg width="120" height="120" viewBox="0 0 120 120">
                                                    {/* Aquí va tu SVG de Yape QR, reemplaza el contenido de ejemplo */}
                                                    <rect width="120" height="120" rx="16" fill="#fff" />
                                                    <image
                                                        href="img/qr-yape.png"
                                                        x="10"
                                                        y="10"
                                                        width="100"
                                                        height="100"
                                                    />
                                                </svg>
                                            </div>
                                            <p className="qr-amount">Monto: <strong>${total.toFixed(2)}</strong></p>
                                            <p className="qr-number">Número: <strong>952-813-698</strong></p>
                                        </div>

                                        {/* Campo de comprobante obligatorio */}
                                        <div className="proof-section">
                                            <h4>📋 Código de Comprobante</h4>
                                            <p className="proof-note">
                                                Una vez realizado el pago, ingresa el código de operación que aparece en tu app de Yape para verificar tu pago.
                                            </p>
                                            <div className="proof-input">
                                                <input
                                                    type="text"
                                                    placeholder="Nro.Operacion: 123456789"
                                                    value={paymentProof}
                                                    onChange={(e) => {
                                                        setPaymentProof(e.target.value.toUpperCase());
                                                        setErrors({});
                                                    }}
                                                    className={errors.proof ? 'error' : ''}
                                                />
                                                {errors.proof && <span className="error-text">{errors.proof}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Plin */}
                            {paymentMethod === 'plin' && (
                                <div className="checkout-section">
                                    <div className="alternative-payment">
                                        <div className="payment-logo plin">Plin</div>
                                        <div className="qr-placeholder">
                                            <span>📲</span>
                                            <p>Escanea el código QR con tu app de Plin</p>
                                            <div className="qr-code">
                                                {/* QR Yape SVG */}
                                                <svg width="120" height="120" viewBox="0 0 120 120">
                                                    {/* Aquí va tu SVG de Yape QR, reemplaza el contenido de ejemplo */}
                                                    <rect width="120" height="120" rx="16" fill="#fff" />
                                                    <image
                                                        href="img/qr-plin.png"
                                                        x="10"
                                                        y="10"
                                                        width="100"
                                                        height="100"
                                                    />
                                                </svg>
                                            </div>
                                            <p className="qr-amount">Monto: <strong>${total.toFixed(2)}</strong></p>
                                            <p className="qr-number">Número: <strong>952-813-698</strong></p>
                                        </div>

                                        {/* Campo de comprobante obligatorio */}
                                        <div className="proof-section">
                                            <h4>📋 Código de Comprobante</h4>
                                            <p className="proof-note">
                                                Una vez realizado el pago, ingresa el código de operación que aparece en tu app bancaria para verificar tu pago.
                                            </p>
                                            <div className="proof-input">
                                                <input
                                                    type="text"
                                                    placeholder="Nro.Operacion: 123456789"
                                                    value={paymentProof}
                                                    onChange={(e) => {
                                                        setPaymentProof(e.target.value.toUpperCase());
                                                        setErrors({});
                                                    }}
                                                    className={errors.proof ? 'error' : ''}
                                                />
                                                {errors.proof && <span className="error-text">{errors.proof}</span>}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="checkout-sidebar">
                            <div className="order-summary">
                                <h3>Total a Pagar</h3>
                                <div className="summary-row">
                                    <span>Subtotal</span>
                                    <span>${subtotal.toFixed(2)}</span>
                                </div>
                                {appliedCoupon && (
                                    <div className="summary-row discount">
                                        <span>Descuento ({appliedCoupon.code})</span>
                                        <span>-${discount.toFixed(2)}</span>
                                    </div>
                                )}
                                <div className="summary-row">
                                    <span>IGV (18%)</span>
                                    <span>${tax.toFixed(2)}</span>
                                </div>
                                <div className="summary-row total">
                                    <span>Total</span>
                                    <span>${total.toFixed(2)}</span>
                                </div>
                                <button
                                    className="pay-btn"
                                    onClick={handlePayment}
                                >
                                    {paymentMethod === 'card' && '💳 Pagar Ahora'}
                                    {paymentMethod === 'paypal' && '🅿️ Pagar con PayPal'}
                                    {paymentMethod === 'yape' && '📱 Confirmar Pago Yape'}
                                    {paymentMethod === 'plin' && '📲 Confirmar Pago Plin'}
                                </button>
                                <button
                                    className="back-btn"
                                    onClick={() => setStep('review')}
                                >
                                    ← Volver al resumen
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step: Processing */}
                {step === 'processing' && (
                    <div className="checkout-processing">
                        <div className="processing-animation">
                            <div className="spinner"></div>
                        </div>
                        <h2>Procesando tu pago...</h2>
                        <p>Por favor, no cierres esta ventana</p>
                    </div>
                )}

                {/* Step: Success */}
                {step === 'success' && (
                    <div className="checkout-success">
                        <div className="success-icon">{(paymentMethod === 'yape' || paymentMethod === 'plin') ? '⏳' : '✅'}</div>
                        <h2>{(paymentMethod === 'yape' || paymentMethod === 'plin') ? '¡Pedido Recibido!' : '¡Pago Exitoso!'}</h2>
                        <p>
                            {(paymentMethod === 'yape' || paymentMethod === 'plin')
                                ? 'Tu pedido está pendiente de verificación del pago'
                                : 'Tu pedido ha sido procesado correctamente'}
                        </p>

                        <div className="order-details">
                            <div className="detail-row">
                                <span>Número de orden:</span>
                                <strong>{orderNumber}</strong>
                            </div>
                            <div className="detail-row">
                                <span>Total pagado:</span>
                                <strong>${total.toFixed(2)}</strong>
                            </div>
                            {appliedCoupon && (
                                <div className="detail-row">
                                    <span>Cupón aplicado:</span>
                                    <strong>{appliedCoupon.code} (-${discount.toFixed(2)})</strong>
                                </div>
                            )}
                            <div className="detail-row">
                                <span>Email de confirmación:</span>
                                <strong>{user?.email}</strong>
                            </div>
                            {(paymentMethod === 'yape' || paymentMethod === 'plin') && paymentProof && (
                                <div className="detail-row">
                                    <span>Comprobante:</span>
                                    <strong>{paymentProof}</strong>
                                </div>
                            )}
                            <div className="detail-row">
                                <span>Estado:</span>
                                <strong className={`status-badge ${(paymentMethod === 'yape' || paymentMethod === 'plin') ? 'pending' : 'completed'}`}>
                                    {(paymentMethod === 'yape' || paymentMethod === 'plin') ? '⏳ Pendiente de verificación' : '✅ Completado'}
                                </strong>
                            </div>
                        </div>

                        <div className="success-message">
                            <p>📧 Hemos enviado los detalles de tu compra a tu correo electrónico.</p>
                            {(paymentMethod === 'yape' || paymentMethod === 'plin') ? (
                                <>
                                    <p>⏰ Verificaremos tu pago en las próximas 24 horas.</p>
                                    <p>📱 Recibirás una notificación cuando tu pedido sea confirmado.</p>
                                </>
                            ) : (
                                <>
                                    <p>🔑 Si compraste keys o cuentas, las recibirás en los próximos minutos.</p>
                                    <p>🔧 Si solicitaste un servicio técnico, nos pondremos en contacto contigo.</p>
                                </>
                            )}
                        </div>

                        <div className="success-actions">
                            <button
                                className="primary-btn"
                                onClick={() => router.push('/perfil')}
                            >
                                Ver mis pedidos
                            </button>
                            <button
                                className="secondary-btn"
                                onClick={() => router.push('/productos')}
                            >
                                Seguir comprando
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
