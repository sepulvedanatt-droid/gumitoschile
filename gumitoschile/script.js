// =======================
// VARIABLES GLOBALES
// =======================
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];
let total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);

const listaCarrito = document.getElementById("carrito-items");
const totalElemento = document.getElementById("total");
const carritoCount = document.getElementById("cart-count");

document.addEventListener("DOMContentLoaded", () => {
  const carrito = document.getElementById("carrito");
  const toggleBtn = document.getElementById("cart-toggle");

  toggleBtn.addEventListener("click", () => {
    carrito.classList.toggle("show");
  });
});

// =======================
// UTILIDADES
// =======================
function parsePrice(precioTexto) {
  // Extrae solo dígitos para convertir a número (elimina puntos, $, etc)
  const cleaned = String(precioTexto).replace(/[^\d]/g, '');
  return Number(cleaned || 0);
}

function guardarCarrito() {
  localStorage.setItem('carrito', JSON.stringify(carrito));
}

function recalcularTotal() {
  total = carrito.reduce((acc, it) => acc + it.precio * it.cantidad, 0);
}

function actualizarBadges() {
  document.querySelectorAll('.producto').forEach(prodEl => {
    const id = prodEl.dataset.id || prodEl.querySelector('h2').textContent;
    const item = carrito.find(it => it.id === id);
    let badge = prodEl.querySelector('.qty-badge');

    if (item && item.cantidad > 0) {
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'qty-badge';
        const btn = prodEl.querySelector('.agregar-btn');
        btn.insertAdjacentElement('afterend', badge);
      }
      badge.textContent = item.cantidad;
      badge.style.display = 'inline-block';
    } else if (badge) {
      badge.style.display = 'none';
    }
  });
}



  // 🔎 Mostrar/ocultar barra
const icono = document.getElementById("icono-busqueda");
const busqueda = document.querySelector(".busqueda");
icono.addEventListener("click", () => {
  busqueda.classList.toggle("activa");
  document.getElementById("input-busqueda").focus();
});

// 🛒 Filtrar productos
const input = document.getElementById("input-busqueda");

input.addEventListener("keyup", () => {
  let filtro = input.value.toLowerCase();
  let productos = document.querySelectorAll(".producto");

  productos.forEach(prod => {
    let nombre = prod.querySelector(".nombre-producto").textContent.toLowerCase();
    prod.style.display = nombre.includes(filtro) ? "block" : "none";
  });
});

// =======================
// FUNCIONES PRINCIPALES DEL CARRITO
// =======================
function agregarAlCarrito(id, nombre, precio) {
  const producto = document.querySelector(`.producto[data-id="${id}"]`);
  const stock = parseInt(producto.dataset.stock, 10);

  // Sumar la cantidad actual en el carrito
  const item = carrito.find(it => it.id === id);
  const cantidadActual = item ? item.cantidad : 0;

  if (cantidadActual + 1 > stock) {
    alert("No hay más stock disponible de este producto.");
    return;
  }

  if (item) {
    item.cantidad += 1;
  } else {
    carrito.push({ id, nombre, precio, cantidad: 1 });
  }
  guardarCarrito();
  recalcularTotal();
  renderizarCarrito();
  actualizarBadges();
}


function cambiarCantidad(id, delta) {
  const item = carrito.find(it => it.id === id);
  if (!item) return;
  item.cantidad += delta;
  if (item.cantidad <= 0) {
    carrito = carrito.filter(it => it.id !== id);
  }
  guardarCarrito();
  recalcularTotal();
  renderizarCarrito();
  actualizarBadges();

}

function eliminarItem(id) {
  carrito = carrito.filter(it => it.id !== id);
  guardarCarrito();
  recalcularTotal();
  renderizarCarrito();
  actualizarBadges();


}

function renderizarCarrito() {
  if (!listaCarrito) return;

  listaCarrito.innerHTML = '';

  carrito.forEach(item => {
    const li = document.createElement('li');
    li.className = 'item-carrito';
    li.innerHTML = `
      <span class="item-nombre">${item.nombre}</span>
      <div class="item-controls">
        <button class="btn-minus" data-id="${item.id}">-</button>
        <span class="item-cantidad">${item.cantidad}</span>
        <button class="btn-plus" data-id="${item.id}">+</button>
        <span class="item-subtotal">$${(item.precio * item.cantidad).toLocaleString('es-CL')}</span>
        <button class="btn-remove" data-id="${item.id}">🗑️</button>
      </div>
    `;
    listaCarrito.appendChild(li);
  });

  if (totalElemento) totalElemento.textContent = `Total: $${total.toLocaleString('es-CL')}`;
  if (carritoCount) carritoCount.textContent = carrito.reduce((s, i) => s + i.cantidad, 0);
}

// =======================
// EVENTOS DEL CARRITO (delegación)
// =======================
document.addEventListener('click', (e) => {
  // Botón agregar
  const addBtn = e.target.closest('.agregar-btn');
  if (addBtn) {
    const producto = addBtn.closest('.producto');
    const id = producto.dataset.id || producto.querySelector('h2').textContent;
    const nombre = producto.querySelector('h2').textContent;
    const precioTexto = producto.querySelector('.precio').textContent;


    const precio = parsePrice(precioTexto);

    agregarAlCarrito(id, nombre, precio);

    addBtn.classList.add('agregado');
    setTimeout(() => addBtn.classList.remove('agregado'), 300);
    return;
  }

  // Botones de cambiar cantidad
  if (e.target.matches('.btn-minus')) {
    cambiarCantidad(e.target.dataset.id, -1);
    return;
  }
  if (e.target.matches('.btn-plus')) {
    cambiarCantidad(e.target.dataset.id, 1);
    return;
  }

  // Botón eliminar item
  if (e.target.matches('.btn-remove')) {
    eliminarItem(e.target.dataset.id);
    return;
  }
});

// =======================
// CARGAR CARRITO AL INICIAR
// =======================
document.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem('carrito');
  carrito = saved ? JSON.parse(saved) : [];
  recalcularTotal();
  renderizarCarrito();
  actualizarBadges();
  renderizarBotonPayPal();
});

// =======================
// PAYPAL
// =======================
function renderizarBotonPayPal() {
  const container = document.getElementById("paypal-button-container");
  if (!container) return;

  container.innerHTML = "";

  function agruparItems(carrito) {
    const mapa = new Map();

    carrito.forEach(item => {
      if (mapa.has(item.nombre)) {
        const existente = mapa.get(item.nombre);
        existente.cantidad += item.cantidad;
      } else {
        mapa.set(item.nombre, { ...item });
      }
    });

    return Array.from(mapa.values());
  }

 // Variable global para la instancia del botón PayPal
let paypalButtonsInstance = null;

function inicializarPayPal() {
  if (paypalButtonsInstance) {
    // Ya está inicializado, no hacer nada
    return;
  }}

  paypalButtonsInstance = paypal.Buttons({
    createOrder: function(data, actions) {
      const tasaCambio = 970;
      const carritoAgrupado = agruparItems(carrito);

      // Calcular total y validar
      const totalActual = carritoAgrupado.reduce((acc, it) => acc + it.precio * it.cantidad, 0);
      const totalUSD = (totalActual / tasaCambio).toFixed(2);

      const items = carritoAgrupado.map(item => ({
        name: item.nombre,
        unit_amount: {
          currency_code: "USD",
          value: (item.precio / tasaCambio).toFixed(2)
        },
        quantity: item.cantidad.toString(),
      }));

      // Validación simple: si total es 0, rechazar
      if (totalUSD <= 0) {
        alert('El carrito está vacío o tiene valores inválidos.');
        return actions.reject();
      }

      return actions.order.create({
        purchase_units: [{
          amount: {
            currency_code: "USD",
            value: totalUSD,
            breakdown: {
              item_total: { currency_code: "USD", value: totalUSD }
            }
          },
          items
        }]
      });
    },

    onApprove: function(data, actions) {
      return actions.order.capture().then(function(details) {
        alert(`Compra realizada por ${details.payer.name.given_name}, gracias!`);
        carrito = [];
        guardarCarrito();
        recalcularTotal();
        renderizarCarrito();
        actualizarBadges();
      });
    },

    onCancel: function(data) {
      alert('Compra cancelada');
    },

    onError: function(err) {
      console.error(err);
      alert('Ocurrió un error en la compra');
    }
  });

  paypalButtonsInstance.render("#paypal-button-container");
}

// Llamar solo una vez al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  inicializarPayPal();
});





// =======================
// CARRUSEL
// =======================
document.addEventListener("DOMContentLoaded", () => {
  const leftBtn = document.querySelector(".carousel-btn.left");
  const rightBtn = document.querySelector(".carousel-btn.right");
  const carousel = document.querySelector(".carousel");
  const scrollAmount = 300;

  if (leftBtn && rightBtn && carousel) {
    leftBtn.addEventListener("click", () => {
      carousel.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    });
    rightBtn.addEventListener("click", () => {
      carousel.scrollBy({ left: scrollAmount, behavior: "smooth" });
    });
  }
});


// =======================
// IMAGEN CON DESCRIPCION (toggle opacity)
// =======================
document.addEventListener('DOMContentLoaded', () => {
  const imagenContainers = document.querySelectorAll('.imagen-container');
  imagenContainers.forEach(container => {
    const img = container.querySelector('img');
    const descripcion = container.querySelector('.descripcion');

    container.addEventListener('click', () => {
      if (img.style.opacity === '0') {
        img.style.opacity = '1';
        descripcion.style.opacity = '0';
      } else {
        img.style.opacity = '0';
        descripcion.style.opacity = '1';
      }
    });
  });
});


// =======================
// BANNER CARRUSEL CON NAVEGACION Y AUTOPLAY
// =======================
document.addEventListener('DOMContentLoaded', () => {
  const carousel = document.querySelector('.banner-carousel');
  if (!carousel) return;

  const slides = Array.from(carousel.querySelectorAll('.slide'));
  const prevBtn = carousel.querySelector('.nav.prev');
  const nextBtn = carousel.querySelector('.nav.next');
  const dotsContainer = carousel.querySelector('.dots');
  const AUTOPLAY_DELAY = 4000;
  let currentIndex = 0;
  let autoplayInterval;

  function buildDots() {
    dotsContainer.innerHTML = '';
    slides.forEach((_, i) => {
      const dot = document.createElement('button');
      dot.classList.add('dot');
      if (i === currentIndex) dot.classList.add('active');
      dot.addEventListener('click', () => goTo(i));
      dotsContainer.appendChild(dot);
    });
  }

  function goTo(index) {
    slides[currentIndex].classList.remove('active');
    currentIndex = (index + slides.length) % slides.length;
    slides[currentIndex].classList.add('active');
    updateDots();
  }

  function updateDots() {
    dotsContainer.querySelectorAll('.dot').forEach((dot, i) => {
      dot.classList.toggle('active', i === currentIndex);
    });
  }

  function nextSlide() {
    goTo(currentIndex + 1);
  }

  function prevSlide() {
    goTo(currentIndex - 1);
  }

  function startAutoplay() {
    autoplayInterval = setInterval(nextSlide, AUTOPLAY_DELAY);
  }

  function stopAutoplay() {
    clearInterval(autoplayInterval);
  }

  prevBtn.addEventListener('click', () => {
    prevSlide();
    stopAutoplay();
    startAutoplay();
  });

  nextBtn.addEventListener('click', () => {
    nextSlide();
    stopAutoplay();
    startAutoplay();
  });

  buildDots();
  startAutoplay();
});



// =======================
// BOTÓN TRANSFERENCIA Y MODAL
// =======================
const btn = document.getElementById('btnTransferencia');
const modal = document.querySelector('.modal-transferencia');

btn.addEventListener('click', () => {
  modal.classList.toggle('active');

  if (modal.classList.contains('active')) {
    btn.textContent = 'Ocultar datos de transferencia';
  } else {
    btn.textContent = 'Mostrar datos de transferencia';
  }
});



document.addEventListener('click', (e) => {
  // Abrir tarjeta al click en el nombre del producto
  if (e.target.matches('.nombre-producto')) {
    const producto = e.target.closest('.producto');
    const tarjeta = producto.querySelector('.tarjeta-detalle');

    // Cerrar cualquier otra tarjeta abierta
    document.querySelectorAll('.tarjeta-detalle').forEach(t => {
      if (t !== tarjeta) t.style.display = 'none';
    });

    // Mostrar u ocultar la tarjeta
    tarjeta.style.display = tarjeta.style.display === 'block' ? 'none' : 'block';
    return;
  }

  // Cerrar tarjeta al click en el botón
  if (e.target.matches('.cerrar-tarjeta')) {
    const tarjeta = e.target.closest('.tarjeta-detalle');
    tarjeta.style.display = 'none';
    return;
  }

  // Opcional: cerrar tarjetas si se hace click fuera de un producto
  if (!e.target.closest('.producto')) {
    document.querySelectorAll('.tarjeta-detalle').forEach(t => t.style.display = 'none');
  }
});



async function actualizarBotones() {
    const inventario = await obtenerInventario();

    document.querySelectorAll('.producto').forEach(prod => {
        const id = prod.dataset.id;
        const btn = prod.querySelector('.agregar-btn'); // Ajustado aquí

        if (inventario[id] && inventario[id].stock <= 0) {
            btn.disabled = true;
            btn.textContent = 'Agotado';
        }
    });
}

document.addEventListener('DOMContentLoaded', actualizarBotones);

document.querySelectorAll('.producto').forEach(prod => {
  const stock = parseInt(prod.dataset.stock, 10);
  const btn = prod.querySelector('.agregar-btn');
  if (stock <= 0) {
    btn.disabled = true;
    btn.textContent = 'Agotado';
  }
});

 const track = document.querySelector('.carrusel-track');
    const slides = Array.from(track.children);
    const prevButton = document.querySelector('.prev');
    const nextButton = document.querySelector('.next');

    let index = 0;
    const visibleSlides = 5;

    function actualizarCarrusel() {
      track.style.transform = `translateX(-${index * (100 / visibleSlides)}%)`;
    }

    nextButton.addEventListener('click', () => {
      if (index < slides.length - visibleSlides) {
        index++;
      } else {
        index = 0; // vuelve al inicio
      }
      actualizarCarrusel();
    });

    prevButton.addEventListener('click', () => {
      if (index > 0) {
        index--;
      } else {
        index = slides.length - visibleSlides; // vuelve al final
      }
      actualizarCarrusel();
    });

    // autoplay cada 3 segundos
    setInterval(() => {
      if (index < slides.length - visibleSlides) {
        index++;
      } else {
        index = 0;
      }
      actualizarCarrusel();
    }, 3000);

     document.addEventListener("DOMContentLoaded", function() {
    const publicidad = document.querySelectorAll('.bienvenida-publicidad img');
    let index = 0;

    function rotarPublicidad() {
      publicidad.forEach((img, i) => {
        img.classList.remove('active');
        if (i === index) img.classList.add('active');
      });
      index = (index + 1) % publicidad.length;
    }

    if (publicidad.length > 0) {
      rotarPublicidad(); // mostrar la primera
      setInterval(rotarPublicidad, 5000); // cambia cada 3 segundos
    }
  });
