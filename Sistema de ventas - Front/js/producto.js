document.addEventListener("DOMContentLoaded", () => {
  const tablaProductos = document.getElementById("tablaProductos");
  const btnNuevo = document.querySelector(".nuevo");
  const inputBuscar = document.getElementById("buscarProducto");

  let productos = [
    { id: 1, nombre: "Laptop HP", categoria: "Electrónica", precio: 850.00, stock: 12 },
    { id: 2, nombre: "Mouse Inalámbrico", categoria: "Accesorios", precio: 15.50, stock: 50 },
    { id: 3, nombre: "Teclado Mecánico", categoria: "Accesorios", precio: 45.99, stock: 25 },
    { id: 4, nombre: "Silla Gamer", categoria: "Muebles", precio: 210.75, stock: 8 },
  ];


  function mostrarProductos(lista) {
    tablaProductos.innerHTML = "";
    lista.forEach(p => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${p.id}</td>
        <td>${p.nombre}</td>
        <td>${p.categoria}</td>
        <td>$${p.precio.toFixed(2)}</td>
        <td>${p.stock}</td>
        <td>
          <button class="editar">Editar</button>
          <button class="eliminar">Eliminar</button>
        </td>
      `;
      tablaProductos.appendChild(fila);
    });
  }

  mostrarProductos(productos);

  inputBuscar.addEventListener("keyup", () => {
    const texto = inputBuscar.value.toLowerCase();
    const filtrados = productos.filter(p =>
      p.nombre.toLowerCase().includes(texto) ||
      p.categoria.toLowerCase().includes(texto)
    );
    mostrarProductos(filtrados);
  });

  btnNuevo.addEventListener("click", () => {
    const nombre = prompt("Nombre del producto:");
    const categoria = prompt("Categoría:");
    const precio = parseFloat(prompt("Precio:"));
    const stock = parseInt(prompt("Stock disponible:"));

    if (!nombre || isNaN(precio) || isNaN(stock)) {
      alert("Debe ingresar nombre, precio y stock válidos.");
      return;
    }

    const nuevo = {
      id: productos.length + 1,
      nombre,
      categoria: categoria || "General",
      precio,
      stock,
    };

    productos.push(nuevo);
    mostrarProductos(productos);
  });


  tablaProductos.addEventListener("click", (e) => {
    const fila = e.target.closest("tr");
    const id = parseInt(fila.children[0].textContent);
    const producto = productos.find(p => p.id === id);

    if (e.target.classList.contains("eliminar")) {
      if (confirm(`¿Eliminar el producto "${producto.nombre}"?`)) {
        productos = productos.filter(p => p.id !== id);
        mostrarProductos(productos);
      }
    }

    if (e.target.classList.contains("editar")) {
      const nuevoNombre = prompt("Nuevo nombre:", producto.nombre);
      const nuevaCategoria = prompt("Nueva categoría:", producto.categoria);
      const nuevoPrecio = parseFloat(prompt("Nuevo precio:", producto.precio));
      const nuevoStock = parseInt(prompt("Nuevo stock:", producto.stock));

      producto.nombre = nuevoNombre || producto.nombre;
      producto.categoria = nuevaCategoria || producto.categoria;
      producto.precio = isNaN(nuevoPrecio) ? producto.precio : nuevoPrecio;
      producto.stock = isNaN(nuevoStock) ? producto.stock : nuevoStock;

      mostrarProductos(productos);
    }
  });
});
