let productos = [];
let carrito = JSON.parse(localStorage.getItem("carrito")) || [];

// Cargar productos del JSON

fetch("./data/productos.json")
  .then((res) => res.json())
  .then((data) => {
    productos = data;

    mostrarCategorias();
    configurarBotonVerTodos();
    mostrarProductos(productos);

    actualizarCarrito();
    inicializarBuscador();
  })
  .catch(() => {
    Swal.fire({
      icon: "error",
      title: "Error",
      text: "No se pudieron cargar los productos.",
    });
  });

// Categorias

function mostrarCategorias() {
  const contenedor = document.getElementById("listaCategorias");
  if (!contenedor) return;

  const botonVerTodos = document.getElementById("btnVerTodos");
  contenedor.innerHTML = "";
  if (botonVerTodos) contenedor.appendChild(botonVerTodos);

  const categoriasUnicas = [...new Set(productos.map((p) => p.categoria))];

  categoriasUnicas.forEach((categoria) => {
    const boton = document.createElement("button");
    boton.textContent = categoria;

    boton.addEventListener("click", () => {
      // Visual: marcar activa
      marcarCategoriaActiva(boton, botonVerTodos);

      const filtrados = productos.filter((p) => p.categoria === categoria);
      mostrarProductos(filtrados);
    });

    contenedor.appendChild(boton);
  });
}

function configurarBotonVerTodos() {
  const botonVerTodos = document.getElementById("btnVerTodos");
  if (!botonVerTodos) return;

  botonVerTodos.addEventListener("click", () => {
    marcarCategoriaActiva(null, botonVerTodos);
    mostrarProductos(productos);

    // Limpio input del buscador
    const input = document.getElementById("buscador");
    if (input) input.value = "";
  });
}

function marcarCategoriaActiva(botonActivo, botonVerTodos) {
  const contenedor = document.getElementById("listaCategorias");
  if (!contenedor) return;

  const botones = contenedor.querySelectorAll("button");
  botones.forEach((b) => b.classList.remove("activa"));

  if (botonActivo) {
    botonActivo.classList.add("activa");
  } else if (botonVerTodos) {
    botonVerTodos.classList.add("activa");
  }
}

// Mostrar productos

function mostrarProductos(lista) {
  const cont = document.getElementById("contenedorProductos");
  if (!cont) return;

  cont.innerHTML = "";

  if (!lista || lista.length === 0) {
    cont.innerHTML = `<p style="padding:20px;">No se encontraron productos.</p>`;
    return;
  }

  lista.forEach((p) => {
    const card = document.createElement("div");
    card.classList.add("product-card");

    card.innerHTML = `
      <img src="${p.img}" alt="${p.nombre}">
      <h4>${p.nombre}</h4>
      <p class="precio">$${p.precio}</p>
      <button data-id="${p.id}">Agregar al carrito</button>
    `;

    const btn = card.querySelector("button");
    btn.addEventListener("click", () => agregarAlCarrito(p.id));

    cont.appendChild(card);
  });
}

// Carrito

function agregarAlCarrito(id) {
  const producto = productos.find((p) => p.id === id);
  if (!producto) return;

  const existente = carrito.find((item) => item.id === id);

  if (existente) {
    existente.cantidad += 1;
  } else {
    carrito.push({
      id: producto.id,
      nombre: producto.nombre,
      precio: producto.precio,
      img: producto.img,
      cantidad: 1,
    });
  }

  guardarCarrito();
  actualizarCarrito();

  Swal.fire({
    icon: "success",
    title: "Producto agregado",
    text: producto.nombre,
    timer: 1100,
    showConfirmButton: false,
  });
}

function aumentarCantidad(id) {
  const item = carrito.find((p) => p.id === id);
  if (!item) return;

  item.cantidad += 1;
  guardarCarrito();
  actualizarCarrito();
}

function disminuirCantidad(id) {
  const item = carrito.find((p) => p.id === id);
  if (!item) return;

  item.cantidad -= 1;

  // Si llega a 0 se borra
  if (item.cantidad <= 0) {
    carrito = carrito.filter((p) => p.id !== id);
  }

  guardarCarrito();
  actualizarCarrito();
}

function eliminarProductoDelCarrito(id) {
  carrito = carrito.filter((p) => p.id !== id);
  guardarCarrito();
  actualizarCarrito();
}

function guardarCarrito() {
  localStorage.setItem("carrito", JSON.stringify(carrito));
}

function obtenerTotal() {
  return carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
}

function obtenerCantidadTotal() {
  return carrito.reduce((acc, item) => acc + item.cantidad, 0);
}

function actualizarCarrito() {
  const cont = document.getElementById("listaCarrito");
  const total = document.getElementById("totalCarrito");
  const contador = document.getElementById("contadorCarrito");

  if (!cont || !total || !contador) return;

  cont.innerHTML = "";

  if (carrito.length === 0) {
    cont.innerHTML = `<p style="color:#666; padding:10px;">Tu carrito está vacío.</p>`;
  } else {
    carrito.forEach((item) => {
      const fila = document.createElement("div");
      fila.classList.add("item-carrito");

      fila.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:4px;">
          <strong>${item.nombre}</strong>
          <span style="color:#666; font-size:13px;">
            $${item.precio} c/u
          </span>
        </div>

        <div class="controles-cantidad">
          <button class="btn-cantidad" data-accion="menos" data-id="${item.id}">-</button>
          <span><strong>${item.cantidad}</strong></span>
          <button class="btn-cantidad" data-accion="mas" data-id="${item.id}">+</button>
          <button class="btn-del" data-accion="eliminar" data-id="${item.id}">Eliminar</button>
        </div>
      `;

      cont.appendChild(fila);
    });

    // Eventos
    cont.querySelectorAll("button").forEach((btn) => {
      const accion = btn.dataset.accion;
      const id = Number(btn.dataset.id);

      btn.addEventListener("click", () => {
        if (accion === "mas") aumentarCantidad(id);
        if (accion === "menos") disminuirCantidad(id);
        if (accion === "eliminar") eliminarProductoDelCarrito(id);
      });
    });
  }

  total.textContent = obtenerTotal();
  contador.textContent = obtenerCantidadTotal();
}

// Finalizar compra

document.getElementById("btnFinalizarCompra").onclick = () => {
  if (carrito.length === 0) {
    Swal.fire({
      icon: "info",
      title: "Carrito vacío",
      text: "No hay productos en tu carrito.",
      timer: 1500,
      showConfirmButton: false,
    });
    return;
  }

  Swal.fire({
    icon: "success",
    title: "Compra realizada",
    text: "¡Gracias por tu compra!",
  });

  carrito = [];
  guardarCarrito();
  actualizarCarrito();
};

// Panel del carrito

const overlay = document.getElementById("fondoCarrito");

// Abrir carrito
document.getElementById("abrirCarrito").onclick = () => {
  document.getElementById("panelCarrito").classList.add("visible");
  overlay.classList.add("activo");
};

// Cerrar carrito
document.getElementById("cerrarCarrito").onclick = () => {
  document.getElementById("panelCarrito").classList.remove("visible");
  overlay.classList.remove("activo");
};

// Cerrar clickeando afuera
overlay.addEventListener("click", () => {
  document.getElementById("panelCarrito").classList.remove("visible");
  overlay.classList.remove("activo");
});

// Swiper del carrusel

new Swiper(".miSwiper", {
  pagination: { el: ".swiper-pagination", clickable: true },
  autoplay: { delay: 2500 },
});

// Buscador con autocompletado y lupa

function inicializarBuscador() {
  const input = document.getElementById("buscador");
  const botonBuscar = document.getElementById("btnBuscar");

  if (!input) return;

  const box = document.createElement("div");
  box.id = "sugerenciasBox";
  box.style.display = "none";
  document.body.appendChild(box);

  function ejecutarBusqueda() {
    const texto = input.value.toLowerCase().trim();

    if (texto === "") {
      box.style.display = "none";
      mostrarProductos(productos);
      return;
    }

    const resultados = productos.filter((p) =>
      p.nombre.toLowerCase().includes(texto),
    );

    mostrarProductos(resultados);
    box.style.display = "none";
  }

  // Buscar con lupa
  if (botonBuscar) botonBuscar.addEventListener("click", ejecutarBusqueda);

  // Buscar con Enter
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") ejecutarBusqueda();
  });

  // Sugerencias mientras escribís
  input.addEventListener("input", () => {
    const texto = input.value.toLowerCase().trim();

    if (texto === "") {
      box.style.display = "none";
      mostrarProductos(productos);
      return;
    }

    const resultados = productos.filter((p) =>
      p.nombre.toLowerCase().includes(texto),
    );

    mostrarSugerencias(resultados, box, input);
  });

  // Click afuera cierra sugerencias
  document.addEventListener("click", (e) => {
    if (e.target !== input) box.style.display = "none";
  });
}

function mostrarSugerencias(lista, box, input) {
  box.innerHTML = "";

  if (!lista || lista.length === 0) {
    box.style.display = "none";
    return;
  }

  const rect = input.getBoundingClientRect();
  const margen = 10;

  let left = rect.left;
  let width = rect.width;

  // Evitar que se salga de pantalla (y genere scroll)
  if (left + width > window.innerWidth - margen) {
    left = window.innerWidth - width - margen;
  }
  if (left < margen) left = margen;

  box.style.left = left + "px";
  box.style.top = rect.bottom + 5 + "px";
  box.style.width = width + "px";

  lista.forEach((p) => {
    const item = document.createElement("div");
    item.classList.add("sugerencia-item");

    item.innerHTML = `
      <img class="sugerencia-img" src="${p.img}" alt="${p.nombre}">
      <span>${p.nombre}</span>
      <span style="margin-left:auto; color:#888;">$${p.precio}</span>
    `;

    item.addEventListener("click", () => {
      mostrarProductos([p]);
      box.style.display = "none";
      input.value = p.nombre;
    });

    box.appendChild(item);
  });

  box.style.display = "block";
}
