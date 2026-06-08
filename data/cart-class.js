class Cart {
  cartItems;
  #localStorageKey; // private - have to add # to every instance of the variable

  constructor(localStorageKey) {
    this.#localStorageKey = localStorageKey;
    this.#loadFromStorage();
  }
  
  #loadFromStorage() { // private - have to add # to every instance of the variable
    this.cartItems = JSON.parse(localStorage.getItem(this.#localStorageKey)) || [{
      productId: 'e43638ce-6aa0-4b85-b27f-e1d07eb678c6',
      quantity: 2,
      deliveryOptionId: '1'
    }, {
      productId: '15b6fc6f-327a-4ec4-896f-486349e85a3d',
      quantity: 1,
      deliveryOptionId: '2'
    }];
  }
  
  saveToStorage() {
    localStorage.setItem(this.#localStorageKey, JSON.stringify(this.cartItems));
  }
  
  findItemInCart(productId) {
    let matchingItem;
    this.cartItems.forEach((cartItem) => {
      if (productId === cartItem.productId) {
        matchingItem = cartItem;
      }
    });
  
    return matchingItem;
  }
  
  updateQuantity(productId, newQuantity) {
    const matchingItem = this.findItemInCart(productId);
    matchingItem.quantity = newQuantity;
  
    this.saveToStorage();
  }
  
  addToCart(productId) {
    const matchingItem = this.findItemInCart(productId);
  
    const quantity = Number(document.querySelector(`.js-quantity-selector-${productId}`).value);
  
    if (matchingItem) {
      matchingItem.quantity += quantity;
    } else {
      this.cartItems.push({
        productId,
        quantity,
        deliveryOptionId: '1'
      });
    }
  
    this.saveToStorage();
  }
  
  removeFromCart(productId) {
    this.cartItmes = this.cartItmes.filter((cartItem) => cartItem.productId !== productId);
  
    this.saveToStorage();
  }
  
  calculateCartQuantity() {
    let cartQuantity = 0;
    this.cartItems.forEach((cartItem) => {
      cartQuantity += cartItem.quantity;
    });
  
    return cartQuantity;
  }
  
  updateDeliveryOption(productId, deliveryOptionId) {
    const matchingItem = this.findItemInCart(productId);
    matchingItem.deliveryOptionId = deliveryOptionId;
    this.saveToStorage();
  }
}

const cart = new Cart('cart-oop');
const businessCart = new Cart('cart-business');

console.log(cart);
console.log(businessCart);
console.log(businessCart instanceof Cart);
