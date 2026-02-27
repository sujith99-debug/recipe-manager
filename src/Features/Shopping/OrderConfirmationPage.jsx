import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb';
import Footer from '../../components/Footer/Footer';
import '../../styles/OrderConfirmationPage.css';

/**
 * OrderConfirmationPage Component
 * 
 * Success page displayed after a customer completes and places an order.
 * Shows comprehensive order details with itemized list, shipping/payment info, and next steps.
 * 
 * Features:
 * - **Success message** with animated checkmark icon
 * - **Order ID and dates**: Shows unique order ID, placement date, and estimated delivery date
 * - **Itemized product list**: Shows each product, unit price, quantity, and line total
 * - **Order summary**: Subtotal, shipping cost, and grand total with currency formatting
 * - **Shipping information**: Full shipping address and delivery method (Express/Standard)
 * - **Payment details**: Payment method and payment status indicator
 * - **Delivery info box**: Estimated delivery time and tracking notification
 * - **Action buttons**: Navigate back to shopping or home page
 * - **Loading state**: Displays while retrieving order from localStorage
 * - **Error state**: Shows friendly message if order data not found
 * 
 * State Management:
 * - **order**: Complete order object retrieved from localStorage on mount
 * - **loading**: Indicates when fetching order data from storage
 * - Order stored by CheckoutPage under key: 'currentOrder'
 * 
 * Data Source:
 * - Order details retrieved from browser localStorage (key: 'currentOrder')
 * - Set by CheckoutPage after successful order placement
 * - Includes items, costs, addresses, payment method, delivery option
 * 
 * User Interactions:
 * - **Back to Shopping**: Returns to shopping page for more purchases
 * - **Go to Home**: Returns to home/landing page
 * 
 * Calculated Values:
 * - Estimated delivery date calculated from current date + delivery days
 * - Express delivery = 2-3 days, Standard = 5-7 days
 * - Line totals calculated as: price × quantity for each item
 * 
 * Styling & UX:
 * - All styles in OrderConfirmationPage.css (moved from inline)
 * - Success animation on checkmark icon
 * - Responsive grid layout for order details
 * - Color-coded sections (green for success/delivery)
 * - Professional payment and shipping card design
 * - Mobile-responsive button layout
 * 
 * Technical Notes:
 * - Uses JSON.parse to deserialize order from localStorage string
 * - useEffect with empty dependency array runs once on component mount
 * - Uses react-router-dom `useNavigate` for client-side navigation
 * - Handles missing order gracefully with error state
 * 
 * @component
 * @returns {JSX.Element} Order confirmation page with details and next actions, or loading/error states
 * 
 * @example
 * // Typically accessed after checkout completion
 * return <OrderConfirmationPage />;
 */
export default function OrderConfirmationPage() {
  const navigate = useNavigate();
  
  // State for order data and loading state
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Load order details from localStorage on component mount
   * 'currentOrder' is set by CheckoutPage after order placement
   */
  useEffect(() => {
    const orderData = localStorage.getItem('currentOrder');
    if (orderData) {
      setOrder(JSON.parse(orderData));
    }
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <main className="order-loading">
        <div className="order-loading-content">
          <div className="order-loading-icon">⚙️</div>
          <p className="order-loading-text">Loading order details...</p>
        </div>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="order-confirmation-page">
        <div className="order-confirmation-container">
          <Breadcrumb />
          <p className="order-error-icon">❌</p>
          <h2 className="order-error-title">
            Order not found
          </h2>
          <button
            onClick={() => navigate('/shopping')}
            className="order-error-button"
          >
            Back to Shopping
          </button>
        </div>
      </main>
    );
  }

  // Calculate estimated delivery date based on delivery option
  const deliveryDays = order.deliveryOption === 'express' ? '2-3' : '5-7';
  const estimatedDate = new Date();
  estimatedDate.setDate(estimatedDate.getDate() + (order.deliveryOption === 'express' ? 3 : 7));

  return (
    <main className="order-confirmation-page">
      <div className="order-confirmation-container">
        <Breadcrumb />

        {/* Success Message Section - Animated checkmark and thank you message */}
        <div className="order-success-message">
          <div className="order-success-icon">✓</div>
          <h1 className="order-success-title">
            Thank You for Your Order!
          </h1>
          <p className="order-success-subtitle">
            Your order has been successfully placed
          </p>
        </div>

        {/* Order Details Section - Order ID, dates, and items */}
        <div className="order-details-section">
          <h2 className="order-details-title">
            📦 Order Details
          </h2>

          {/* Order ID, Date, and Estimated Delivery Grid */}
          <div className="order-detail-grid">
            <div className="order-detail-item">
              <p className="order-detail-label">
                Order ID
              </p>
              <p className="order-detail-value">
                {order.id}
              </p>
            </div>
            <div className="order-detail-item">
              <p className="order-detail-label">
                Order Date
              </p>
              <p className="order-detail-value">
                {new Date(order.placedAt).toLocaleDateString()}
              </p>
            </div>
            <div className="order-detail-item">
              <p className="order-detail-label">
                Estimated Delivery
              </p>
              <p className="order-detail-value">
                {estimatedDate.toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Itemized Products List */}
          <h3 className="order-items-title">
            Items
          </h3>
          <div className="order-items-list">
            {order.items.map(item => (
              <div key={item.id} className="order-item">
                <div>
                  <p className="order-item-name">
                    {item.name}
                  </p>
                  <p className="order-item-price">
                    ${item.price.toFixed(2)} × {item.quantity}
                  </p>
                </div>
                <p className="order-item-total">
                  ${(item.price * item.quantity).toFixed(2)}
                </p>
              </div>
            ))}
          </div>

          {/* Order Summary - Subtotal, Shipping, Total */}
          <div className="order-summary-section">
            <div className="order-summary-row">
              <span className="order-summary-label">Subtotal</span>
              <span className="order-summary-value">${order.subtotal.toFixed(2)}</span>
            </div>
            <div className="order-summary-row">
              <span className="order-summary-label">Shipping</span>
              <span className="order-summary-value">${order.shippingCost.toFixed(2)}</span>
            </div>
            <div className="order-summary-total-row">
              <span className="order-summary-total-label">Total</span>
              <span className="order-summary-total-value">
                ${order.total.toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Shipping & Payment Info Grid */}
        <div className="order-details-grid-2col">
          {/* Shipping Address Card */}
          <div className="order-info-card">
            <h3 className="order-info-card-title">
              🚚 Shipping Address
            </h3>
            <p className="order-info-card-content">
              {order.shippingAddress}
            </p>
            <div className="order-info-card-divider">
              <p className="order-info-card-label">
                Delivery Method
              </p>
              <p className="order-delivery-method">
                {order.deliveryOption === 'express' ? '⚡ Express (2-3 days)' : '📦 Standard (5-7 days)'}
              </p>
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="order-info-card">
            <h3 className="order-info-card-title">
              💳 Payment Method
            </h3>
            <p className="order-info-card-content">
              {order.paymentMethod === 'wallet' ? '💰 Wallet' : '🏦 Bank Transfer'}
            </p>
            <div className="order-info-card-divider">
              <p className="order-info-card-label">
                Payment Status
              </p>
              <p className="order-payment-status">
                ✓ Completed
              </p>
            </div>
          </div>
        </div>

        {/* Delivery Info Box - Estimated delivery info and tracking notification */}
        <div className="order-info-box">
          <p className="order-info-box-text">
            ℹ️ Your order will be delivered in {deliveryDays} business days. You'll receive a tracking update soon.
          </p>
        </div>

        {/* Action Buttons - Back to Shopping and Go Home */}
        <div className="order-action-buttons">
          <button
            onClick={() => navigate('/shopping')}
            className="order-action-button order-action-button-primary"
          >
            Back to Shopping
          </button>
          <button
            onClick={() => navigate('/')}
            className="order-action-button order-action-button-secondary"
          >
            Go to Home
          </button>
        </div>
      </div>
      <Footer />
    </main>
  );
}
