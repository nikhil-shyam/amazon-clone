import { cart, removeFromCart, calculateCartQuantity, findItemInCart, updateQuantity, updateDeliveryOption } from '../../data/cart.js';
import { products, getProduct } from '../../data/products.js';
import { formatCurrency } from '../utils/money.js';
import { hello } from 'https://unpkg.com/supersimpledev@1.0.1/hello.esm.js';
import dayjs from 'https://unpkg.com/supersimpledev@8.5.0/dayjs/esm/index.js';
import { deliveryOptions, getDeliveryOption } from '../../data/deliveryOptions.js';
import { renderPaymentSummary } from './paymentSummary.js';

export function renderOrderSummary() {
  let cartSummaryHTML = '';

  updateCartQuantity();

  cart.forEach((cartItem) => {
    const { productId } = cartItem;

    const matchingProduct = getProduct(productId);

    const deliveryOptionId = cartItem.deliveryOptionId;

    const deliveryOption = getDeliveryOption(deliveryOptionId);

    const today = dayjs();
    const deliveryDate = today.add(deliveryOption.deliveryDays, 'days');
    const dateString = deliveryDate.format('dddd, MMMM D');

    cartSummaryHTML += `
      <div class="cart-item-container js-cart-item-container-${productId}">
        <div class="delivery-date">
          Delivery date: ${dateString}
        </div>

        <div class="cart-item-details-grid">
          <img class="product-image"
            src="${matchingProduct.image}">

          <div class="cart-item-details">
            <div class="product-name">
              ${matchingProduct.name}
            </div>
            <div class="product-price">
              $${formatCurrency(matchingProduct.priceCents)}
            </div>
            <div class="product-quantity">
              <span>
                Quantity: <span class="quantity-label js-quantity-label-${productId}">${cartItem.quantity}</span>
              </span>
              <span class="update-quantity-link link-primary js-quantity-link" data-product-id=${productId}>
                Update
              </span>
              <input class="quantity-input js-quantity-input-${productId}" type="number">
              <span class="save-quantity-link link-primary js-save-link" data-product-id=${productId}>
                Save
              </span>
              <span class="delete-quantity-link link-primary js-delete-link" data-product-id="${productId}">
                Delete
              </span>
            </div>
          </div>

          <div class="delivery-options">
            <div class="delivery-options-title">
              Choose a delivery option:
            </div>
            ${deliveryOptionsHTML(productId, cartItem)}
          </div>
        </div>
      </div>
    `;
  })

  document.querySelector('.js-order-summary')
    .innerHTML = cartSummaryHTML;

  document.querySelectorAll('.js-delete-link')
    .forEach((link) => {
      link.addEventListener('click', () => {
        const { productId } = link.dataset;
        removeFromCart(productId);
        updateCartQuantity();
        renderPaymentSummary();

        const container = document.querySelector(`.js-cart-item-container-${productId}`)
          .remove();
      })
    });

  document.querySelectorAll('.js-quantity-link')
    .forEach((link) => {
      link.addEventListener('click', () => {
        const { productId } = link.dataset;
        
        document.querySelector(`.js-cart-item-container-${productId}`)
          .classList.add('is-editing-quantity');

        const item = findItemInCart(productId);
        const quantityInput = document.querySelector(`.js-quantity-input-${productId}`);
        quantityInput.value = item.quantity;

        quantityInput.addEventListener('keydown', () => {
          if (event.key === 'Enter')
            newQuantity(productId);
            renderPaymentSummary();
        })
      });
    });

  document.querySelectorAll('.js-save-link')
    .forEach((link) => {
      link.addEventListener('click', () => {
        const { productId } = link.dataset;

        newQuantity(productId);
        renderPaymentSummary();
      });
    });

  document.querySelectorAll('.js-delivery-option')
    .forEach((deliveryOption) => {
      deliveryOption.addEventListener('click', () => {
        const { productId, deliveryOptionId } = deliveryOption.dataset;
        updateDeliveryOption(productId, deliveryOptionId);
        renderOrderSummary();
        renderPaymentSummary();
      });
    });
}

function deliveryOptionsHTML(productId, cartItem) {
  let html = '';

  deliveryOptions.forEach((deliveryOption) => {
    const today = dayjs();
    const deliveryDate = today.add(deliveryOption.deliveryDays, 'days');
    const dateString = deliveryDate.format('dddd, MMMM D');
    const priceString = deliveryOption.priceCents === 0 ? 'FREE' : `$${formatCurrency(deliveryOption.priceCents)} - `

    const isChecked = deliveryOption.id === cartItem.deliveryOptionId;

    html += `
      <div class="delivery-option js-delivery-option" data-product-id=${productId} data-delivery-option-id=${deliveryOption.id}>
        <input type="radio" ${isChecked ? 'checked' : ''}
          class="delivery-option-input"
          name="delivery-option-${productId}">
        <div>
          <div class="delivery-option-date">
            ${dateString}
          </div>
          <div class="delivery-option-price">
            ${priceString} Shipping
          </div>
        </div>
      </div>
    `;
  });

  return html;
}

function newQuantity(productId) {
  const quantity = Number(document.querySelector(`.js-quantity-input-${productId}`).value);

  if (quantity <= 0 || quantity > 1000)
    alert('Number of items must be at least 0 and less than 1000.')
  
  else {
    document.querySelector(`.js-cart-item-container-${productId}`)
      .classList.remove('is-editing-quantity');

    updateQuantity(productId, quantity);

    document.querySelector(`.js-quantity-label-${productId}`)
      .innerHTML = quantity;

    updateCartQuantity();
  }
}

function updateCartQuantity() {
  document.querySelector('.js-checkout-header-item-count')
    .innerHTML = `${calculateCartQuantity()} items`;
}