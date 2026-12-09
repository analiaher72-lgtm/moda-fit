// =====================================
// MODA FIT - CATÁLOGO Y CARRITO
// =====================================

import { supabase } from "../supabase.js";

// =====================================
// PRODUCTOS DE DEMOSTRACIÓN
// =====================================

const products = [
    {
        id: 1,
        name: "Conjunto deportivo",
        category: "Mujer",
        price: 32000,
        image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
        description: "Estilo y comodidad para entrenar."
    },
    {
        id: 2,
        name: "Remera masculina",
        category: "Hombre",
        price: 18000,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600",
        description: "Un básico para todos los días."
    },
    {
        id: 3,
        name: "Zapatillas deportivas",
        category: "Calzado",
        price: 55000,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600",
        description: "Comodidad para cada paso."
    },
    {
        id: 4,
        name: "Cartera urbana",
        category: "Accesorios",
        price: 28000,
        image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600",
        description: "Un complemento para tu estilo."
    },
    {
        id: 5,
        name: "Proteína deportiva",
        category: "Nutrición",
        price: 48000,
        image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=600",
        description: "Producto de nutrición deportiva."
    },
    {
        id: 6,
        name: "Calza deportiva",
        category: "Mujer",
        price: 25000,
        image: "https://images.unsplash.com/photo-1506629905607-d9d6d9e2b7a8?w=600",
        description: "Prenda deportiva de uso diario."
    }
];

// =====================================
// RECUPERAR CARRITO GUARDADO
// =====================================

function loadCart() {

    try {
        const savedCart = localStorage.getItem("modaFitCart");

        if (!savedCart) return [];

        const parsedCart = JSON.parse(savedCart);

        if (!Array.isArray(parsedCart)) return [];

        return parsedCart.filter(item =>
            item &&
            item.id !== undefined &&
            item.id !== null &&
            Number.isFinite(Number(item.price)) &&
            Number.isFinite(Number(item.quantity)) &&
            Number(item.quantity) > 0
        );

    } catch (error) {
        console.warn("Error al recuperar el carrito:", error);
        return [];
    }
}

let cart = loadCart();
let selectedCategory = "Todos";

// =====================================
// CARGAR PRODUCTOS DESDE SUPABASE
// =====================================

async function loadProductsFromSupabase() {

    try {

        const { data, error } = await supabase
            .from("products")
            .select("*")
            .eq("active", true);

        if (error) {
            console.error("Error al cargar productos:", error);
            return;
        }

        const { data: variants, error: variantsError } = await supabase
            .from("product_variants")
            .select("*");

        if (variantsError) {
            console.error("Error al cargar variantes:", variantsError);
            return;
        }

        if (data && data.length > 0) {

    // Los productos reales reemplazan a los de demostración
    products.length = 0;

    data.forEach(product => {

                products.push({
                    id: product.id,
                    name: product.name,
                    category: product.category,
                   price: Number.isFinite(Number(product.price))
                   ? Number(product.price)
                    : 0,
                    image: product.image_url || "img/producto-no-disponible.png",
                    description: product.description || "",
                    variants: variants.filter(
                        variant => variant.product_id === product.id
                    )
                });

            });

            renderProducts();
        }

    } catch (error) {
        console.error("Error de conexión:", error);
    }
}

// =====================================
// ELEMENTOS HTML
// =====================================

const productsContainer = document.getElementById("products-container");
const searchInput = document.getElementById("product-search");
const filterButtons = document.querySelectorAll(".filter-btn");

const cartOverlay = document.getElementById("cart-overlay");
const cartItems = document.getElementById("cart-items");
const cartCount = document.getElementById("cart-count");
const cartTotal = document.getElementById("cart-total");

// =====================================
// FORMATO DE PRECIOS
// =====================================

function formatPrice(price) {

    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        maximumFractionDigits: 0
    }).format(price);
}

// =====================================
// NORMALIZAR TEXTO PARA BÚSQUEDAS
// =====================================

function normalizeText(text) {

    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
}


// =====================================
// MOSTRAR PRODUCTOS
// =====================================

function renderProducts() {

    const search = normalizeText(searchInput.value.trim());

    const filteredProducts = products.filter(product => {

        
const categoryMapping = {
    "Mujer": ["Ropa deportiva", "Ropa interior"],
    "Hombre": ["Indumentaria masculina"],
    "Calzado": ["Calzado"],
    "Nutrición": ["Nutrición"],
    "Accesorios": ["Accesorios"],
    "Perfumería textil": ["Perfumes"]
};

const matchesCategory =
    selectedCategory === "Todos" ||
    (categoryMapping[selectedCategory] || [selectedCategory])
        .includes(product.category);


        const searchableText = normalizeText(
            `${product.name} ${product.category} ${product.description}`
        );

        const matchesSearch = searchableText.includes(search);

        return matchesCategory && matchesSearch;
    });

    productsContainer.innerHTML = "";

    if (filteredProducts.length === 0) {

        productsContainer.innerHTML = `
            <div class="empty-products">
                <h3>No encontramos productos</h3>
                <p>Probá con otra búsqueda o categoría.</p>
            </div>
        `;

        return;
    }

    filteredProducts.forEach(product => {

        const card = document.createElement("article");
        card.className = "product-card";

        const variants = product.variants || [];

        const sizes = [...new Set(
            variants.map(v => v.size).filter(Boolean)
        )];

        const colors = [...new Set(
            variants.map(v => v.color).filter(Boolean)
        )];

        const imagenValida =
            typeof product.image === "string" &&
            product.image.trim() !== "" &&
            product.image.trim().toLowerCase() !== "null";

        card.innerHTML = `
            ${imagenValida ? `
                <img
                    src="${product.image}"
                    alt="${product.name}"
                    loading="lazy"
                >
            ` : `
                <div class="image-placeholder">
                    <span>Imagen no disponible</span>
                </div>
            `}

            <div class="product-info">

                <span class="product-category">
                    ${product.category}
                </span>

                <h3>${product.name}</h3>

                <p>${product.description}</p>

                ${variants.length > 0 ? `

                    <div class="product-variants">

                        <label>
                            Talle:

                            <select class="size-select">
                                ${sizes.map(size => `
                                    <option value="${size}">
                                        ${size}
                                    </option>
                                `).join("")}
                            </select>
                        </label>

                        <label>
                            Color:

                            <select class="color-select">
                                ${colors.map(color => `
                                    <option value="${color}">
                                        ${color}
                                    </option>
                                `).join("")}
                            </select>
                        </label>

                    </div>

                ` : ""}

                <div class="product-bottom">

                    <strong>
                        ${formatPrice(product.price)}
                    </strong>

                    <button
                        class="add-cart-btn"
                        data-id="${product.id}"
                        type="button"
                    >
                        <i class="fas fa-cart-plus"></i>
                        Agregar
                    </button>

                </div>

            </div>
        `;

        const image = card.querySelector("img");

        if (image) {
            image.addEventListener("error", () => {

                const placeholder = document.createElement("div");
                placeholder.className = "image-placeholder";
                placeholder.textContent = "Imagen no disponible";

                image.replaceWith(placeholder);
            });
        }

        productsContainer.appendChild(card);

    });
}

// =====================================
// AGREGAR PRODUCTOS AL CARRITO
// =====================================

function addToCart(id, size = null, color = null) {

    const product = products.find(
        item => String(item.id) === String(id)
    );

    if (!product) return;

    let variant = null;

    if (product.variants && product.variants.length > 0) {

        variant = product.variants.find(item =>
            item.size === size &&
            item.color === color
        );

        if (!variant) {
            alert("Esta combinación de talle y color no está disponible.");
            return;
        }

        if (Number(variant.stock) <= 0) {
            alert("No hay stock disponible para esta variante.");
            return;
        }
    }

    const cartId = variant ? variant.id : product.id;

    const existingProduct = cart.find(item =>
        String(item.cartId ?? item.id) === String(cartId)
    );

    if (existingProduct) {

        if (
            variant &&
            existingProduct.quantity >= Number(variant.stock)
        ) {
            alert("No hay más unidades disponibles de esta variante.");
            return;
        }

        existingProduct.quantity++;

    } else {

        cart.push({
            ...product,
            cartId: cartId,
            variantId: variant ? variant.id : null,
            size: size,
            color: color,
            stock: variant ? Number(variant.stock) : null,
            quantity: 1
        });
    }

    renderCart();
    cartOverlay.classList.add("active");
}

// =====================================
// MOSTRAR CARRITO Y GUARDAR
// =====================================

function renderCart() {

    cartItems.innerHTML = "";

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <p class="cart-empty">Tu carrito está vacío.</p>
        `;
    }

    cart.forEach(item => {

        const row = document.createElement("div");
        row.className = "cart-item";

        const itemId = item.cartId ?? item.id;

        row.innerHTML = `

            <div>

                <h4>${item.name}</h4>

                ${item.size ? `<p>Talle: ${item.size}</p>` : ""}

                ${item.color ? `<p>Color: ${item.color}</p>` : ""}

                <p>
                    ${formatPrice(item.price)} x ${item.quantity}
                </p>

            </div>

            <div class="cart-actions">

                <button
                    data-action="decrease"
                    data-id="${itemId}"
                    type="button"
                >−</button>

                <span>${item.quantity}</span>

                <button
                    data-action="increase"
                    data-id="${itemId}"
                    type="button"
                >+</button>

                <button
                    data-action="remove"
                    data-id="${itemId}"
                    aria-label="Eliminar"
                    type="button"
                >
                    <i class="fas fa-trash"></i>
                </button>

            </div>
        `;

        cartItems.appendChild(row);

    });

    // BOTÓN PARA VACIAR TODO EL CARRITO

    if (cart.length > 0) {

        const clearButton = document.createElement("button");

        clearButton.className = "clear-cart-btn";
        clearButton.dataset.action = "clear";
        clearButton.type = "button";
        clearButton.textContent = "Vaciar carrito";

        cartItems.appendChild(clearButton);
    }

    // TOTAL DE UNIDADES

    const totalQuantity = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    // TOTAL DEL PEDIDO

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    cartCount.textContent = totalQuantity;
    cartTotal.textContent = formatPrice(totalPrice);

    // GUARDAR CARRITO

    try {

        localStorage.setItem(
            "modaFitCart",
            JSON.stringify(cart)
        );

    } catch (error) {

        console.warn("No se pudo guardar el carrito.");
    }
}

// =====================================
// MODIFICAR CANTIDADES Y ELIMINAR
// =====================================

function changeQuantity(id, action) {

    if (action === "clear") {

        if (confirm("¿Querés eliminar todos los productos del carrito?")) {
            cart = [];
        }

        renderCart();
        return;
    }

    const item = cart.find(product =>
        String(product.cartId ?? product.id) === String(id)
    );

    if (!item) return;

    if (action === "increase") {

        if (
            item.stock !== null &&
            item.stock !== undefined &&
            item.quantity >= Number(item.stock)
        ) {
            alert("No hay más unidades disponibles de esta variante.");
            return;
        }

        item.quantity++;
    }

    if (action === "decrease") {

        item.quantity--;

        if (item.quantity <= 0) {

            cart = cart.filter(product =>
                String(product.cartId ?? product.id) !== String(id)
            );
        }
    }

    if (action === "remove") {

        cart = cart.filter(product =>
            String(product.cartId ?? product.id) !== String(id)
        );
    }

    renderCart();
}

// =====================================
// EVENTOS DEL CATÁLOGO
// =====================================

productsContainer.addEventListener("click", event => {

    const button = event.target.closest(".add-cart-btn");

    if (!button) return;

    const card = button.closest(".product-card");

    const sizeSelect = card.querySelector(".size-select");
    const colorSelect = card.querySelector(".color-select");

    const size = sizeSelect ? sizeSelect.value : null;
    const color = colorSelect ? colorSelect.value : null;

    addToCart(button.dataset.id, size, color);
});



 // =====================================
 // EVENTOS DE FILTROS Y TARJETAS
 // =====================================

const categoryCards = document.querySelectorAll(
    ".category-card[data-category]"
);

function applyCategoryFilter(category) {

    selectedCategory = category;

    // Actualizar botón activo
    filterButtons.forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.category === category
        );
    });

    // Limpiar búsqueda
    searchInput.value = "";

    // Mostrar productos
    renderProducts();

    // Desplazarse al catálogo
    document.getElementById("productos").scrollIntoView({
        behavior: "smooth"
    });
}

// Eventos de los botones de filtros
filterButtons.forEach(button => {

    button.addEventListener("click", () => {
        applyCategoryFilter(button.dataset.category);
    });

});

// Eventos de las tarjetas
categoryCards.forEach(card => {

    card.addEventListener("click", () => {
        applyCategoryFilter(card.dataset.category);
    });

});

// =====================================
// BUSCADOR
// =====================================

searchInput.addEventListener("input", renderProducts);

// =====================================
// ABRIR Y CERRAR CARRITO
// =====================================

document.getElementById("cart-toggle").addEventListener("click", () => {

    cartOverlay.classList.add("active");
});

document.getElementById("close-cart").addEventListener("click", () => {

    cartOverlay.classList.remove("active");
});

cartOverlay.addEventListener("click", event => {

    if (event.target === cartOverlay) {
        cartOverlay.classList.remove("active");
    }
});

// =====================================
// EVENTOS DE CANTIDADES DEL CARRITO
// =====================================

cartItems.addEventListener("click", event => {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    changeQuantity(
        button.dataset.id,
        button.dataset.action
    );
});

// =====================================
// FINALIZAR PEDIDO POR WHATSAPP
// =====================================

document.getElementById("checkout-btn").addEventListener("click", () => {

    if (cart.length === 0) {

        alert("Tu carrito está vacío.");
        return;
    }

    const totalPrice = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    const orderDetails = cart.map(item => {

        return `• ${item.name}
  ${item.size ? `Talle: ${item.size}` : ""}
  ${item.color ? `Color: ${item.color}` : ""}
  Cantidad: ${item.quantity}
  Precio: ${formatPrice(item.price * item.quantity)}`;

    }).join("\n\n");

    const message = `¡Hola, Moda Fit! Quiero realizar el siguiente pedido:

${orderDetails}

TOTAL: ${formatPrice(totalPrice)}

Quedo a la espera de la confirmación. ¡Gracias!`;

    const phone = "5493863691296";

    const whatsappURL =
        `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    window.open(whatsappURL, "_blank", "noopener,noreferrer");

});

// =====================================
// INICIALIZAR TIENDA
// =====================================

renderProducts();
renderCart();

loadProductsFromSupabase();
