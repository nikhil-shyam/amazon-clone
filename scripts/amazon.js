import { cart, addToCart, calculateCartQuantity } from '../data/cart.js';
import { products, loadProductsAsync } from '../data/products.js';
import { formatCurrency } from './utils/money.js';

loadPage();

async function loadPage() {
  await loadProductsAsync();

  renderProductsGrid();
}

function renderProductsGrid() {
  document.querySelector('.js-products-grid')
    .innerHTML = generateProductsGridHTML();
    
  updateCartQuantity();

  document.querySelectorAll('.js-add-to-cart')
    .forEach((button) => {
      button.addEventListener('click', () => {
        const { productId } = button.dataset;

        addToCartMessage(productId, button);

        addToCart(productId);

        updateCartQuantity();
      });
    });

  const searchBar = document.querySelector('.js-search-bar');

  searchBar
    .addEventListener('keydown', (event) => {
      if (event.key === 'Enter')
        window.location.href = `amazon.html?search=${searchBar.value}`;
    });
  
  document.querySelector('.js-search-button')
    .addEventListener('click', () => {
      window.location.href = `amazon.html?search=${searchBar.value}`;
    });
}

function search() {
  const searchParam = new URL(window.location.href).searchParams.get('search');

  if (!searchParam)
    return products;

  const keywords = searchParam.split(' ').map(word => word.toLowerCase());

  return products.filter((product) => {
    return keywords.some((word) => product.name.toLowerCase().includes(word))
      || keywords.some((word) => product.keywords.includes(word));
  });
}

function generateProductsGridHTML() {
  const filteredProducts = search();

  let html = '';

  filteredProducts.forEach((product) => {
    html += `
      <div class="product-container">
        <div class="product-image-container">
          <img class="product-image"
            src="${product.image}">
        </div>

        <div class="product-name limit-text-to-2-lines">
          ${product.name}
        </div>

        <div class="product-rating-container">
          <img class="product-rating-stars"
            src="${product.getStarsUrl()}">
          <div class="product-rating-count link-primary">
            ${product.rating.count}
          </div>
        </div>

        <div class="product-price">
          ${product.getPrice()}
        </div>

        <div class="product-quantity-container">
          <select class="js-quantity-selector-${product.id}">
            <option selected value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5</option>
            <option value="6">6</option>
            <option value="7">7</option>
            <option value="8">8</option>
            <option value="9">9</option>
            <option value="10">10</option>
          </select>
        </div>

        ${product.extraInfoHTML()}

        <div class="product-spacer"></div>

        <div class="added-to-cart" id="${product.id}">
          <img src="images/icons/checkmark.png">
          Added
        </div>

        <button class="add-to-cart-button button-primary js-add-to-cart" data-product-id="${product.id}">
          Add to Cart
        </button>
      </div>
    `;
  });

  return html;
}

function addToCartMessage(productId, button) {
  clearTimeout(button.addToCartTimeoutId);
  const addedMessage = document.getElementById(productId);
  addedMessage.classList.add('add-to-cart-clicked');
  button.addToCartTimeoutId = setTimeout(() => addedMessage.classList.remove('add-to-cart-clicked'), 2000);
}

function updateCartQuantity() {
  document.querySelector('.js-cart-quantity')
    .innerHTML = calculateCartQuantity();
}
