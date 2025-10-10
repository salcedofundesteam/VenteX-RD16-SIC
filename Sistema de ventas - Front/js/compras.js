document.addEventListener("DOMContentLoaded", () => {
  const tablaCompras = document.getElementById("tablaCompras");
  const btnNuevo = document.querySelector(".nuevo");
  const inputBuscar = document.getElementById("buscarCompra");

  let compras = [
    { id: 1, fecha: "2025-10-01", proveedor: "Tech Supply SRL", total: 1200.50, estado: "Pagado" },
    { id: 2, fecha: "2025-09-28", proveedor: "Inversiones López", total: 540.00, estado: "Pendiente" },
    { id: 3, fecha: "2025-09-22", proveedor: "Distribuidora Vega", total: 320.75, estado: "Anulada" },
  ];

  function mostrarCompras(lista) {
    tablaCompras.innerHTML = "";
    lista.forEach(c => {
      const fila = document.createElement("tr");
      const colorEstado =
        c.estado === "Pagado" ? "green" :
        c.estado === "Pendiente" ? "orange" : "red";

      fila.innerHTML = `
        <td>${c.id}</td>
        <td>${c.fecha}</td>
        <td>${c.proveedor}</td>
        <td>$${c.total.toFixed(2)}</td>
        <td style="color:${colorEstado}; font-weight:bold;">${c.estado}</td>
        <td>
          <button class="editar">Editar</button>
          <button class="eliminar">Eliminar</button>
        </td>
      `;
      tablaCompras.appendChild(fila);
    });
  }

  mostrarCompras(compras);


  inputBuscar.addEventListener("keyup", () => {
    const texto = inputBuscar.value.toLowerCase();
    const filtradas = compras.filter(c =>
      c.proveedor.toLowerCase().includes(texto) ||
      c.fecha.includes(texto)
    );
    mostrarCompras(filtradas);
  });

  btnNuevo.addEventListener("click", () => {
    const proveedor = prompt("Nombre del proveedor:");
    const total = parseFloat(prompt("Total de la compra:"));
    const estado = prompt("Estado (Pagado / Pendiente / Anulada):") || "Pendiente";

    if (!proveedor || isNaN(total)) {
      alert("Debe ingresar un proveedor y un total válido.");
      return;
    }

    const nuevaCompra = {
      id: compras.length + 1,
      fecha: new Date().toISOString().split("T")[0],
      proveedor,
      total,
      estado,
    };

    compras.push(nuevaCompra);
    mostrarCompras(compras);
  });

  tablaCompras.addEventListener("click", (e) => {
    const fila = e.target.closest("tr");
    const id = parseInt(fila.children[0].textContent);
    const compra = compras.find(c => c.id === id);

    if (e.target.classList.contains("eliminar")) {
      if (confirm(`¿Eliminar la compra de "${compra.proveedor}"?`)) {
        compras = compras.filter(c => c.id !== id);
        mostrarCompras(compras);
      }
    }

    if (e.target.classList.contains("editar")) {
      const nuevoProveedor = prompt("Nuevo proveedor:", compra.proveedor);
      const nuevoTotal = parseFloat(prompt("Nuevo total:", compra.total));
      const nuevoEstado = prompt("Nuevo estado (Pagado / Pendiente / Anulada):", compra.estado);

      compra.proveedor = nuevoProveedor || compra.proveedor;
      compra.total = isNaN(nuevoTotal) ? compra.total : nuevoTotal;
      compra.estado = nuevoEstado || compra.estado;

      mostrarCompras(compras);
    }
  });
});
