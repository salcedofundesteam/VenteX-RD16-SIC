document.addEventListener("DOMContentLoaded", () => {
  const tablaPedidos = document.getElementById("tablaPedidos");
  const btnNuevo = document.querySelector(".nuevo");
  const btnVerde = document.querySelector(".verde");
  const btnRojo = document.querySelector(".rojo");
  const btnGris = document.querySelector(".gris");


  let pedidos = [
    { id: 1, fecha: "2025-10-08", cliente: "Juan Pérez", total: 250.0, estado: "✔" },
    { id: 2, fecha: "2025-10-07", cliente: "María López", total: 180.5, estado: "X" },
    { id: 3, fecha: "2025-10-06", cliente: "Carlos Díaz", total: 350.9, estado: "✔" },
    { id: 4, fecha: "2025-10-05", cliente: "Ana Torres", total: 99.99, estado: "X" },
  ];

  function mostrarPedidos(lista) {
    tablaPedidos.innerHTML = "";
    lista.forEach(p => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${p.id}</td>
        <td>${p.fecha}</td>
        <td>${p.cliente}</td>
        <td>$${p.total.toFixed(2)}</td>
        <td>
          <span style="color:${p.estado === '✔' ? 'green' : 'red'};">
            ${p.estado}
          </span>
        </td>
        <td>
          <button class="editar">Editar</button>
          <button class="eliminar">Eliminar</button>
        </td>
      `;
      tablaPedidos.appendChild(fila);
    });
  }

  mostrarPedidos(pedidos);

  btnVerde.addEventListener("click", () => {
    mostrarPedidos(pedidos.filter(p => p.estado === "✔"));
  });

  btnRojo.addEventListener("click", () => {
    mostrarPedidos(pedidos.filter(p => p.estado === "X"));
  });

  btnGris.addEventListener("click", () => {
    mostrarPedidos(pedidos);
  });


  btnNuevo.addEventListener("click", () => {
    const cliente = prompt("Nombre del cliente:");
    const total = parseFloat(prompt("Total de la factura:"));
    if (!cliente || isNaN(total)) {
      alert("Datos inválidos.");
      return;
    }
    const nuevoPedido = {
      id: pedidos.length + 1,
      fecha: new Date().toISOString().split("T")[0],
      cliente,
      total,
      estado: "✔",
    };
    pedidos.push(nuevoPedido);
    mostrarPedidos(pedidos);
  });

  tablaPedidos.addEventListener("click", (e) => {
    if (e.target.classList.contains("eliminar")) {
      const id = parseInt(e.target.closest("tr").children[0].textContent);
      pedidos = pedidos.filter(p => p.id !== id);
      mostrarPedidos(pedidos);
    }

    if (e.target.classList.contains("editar")) {
      const id = parseInt(e.target.closest("tr").children[0].textContent);
      const pedido = pedidos.find(p => p.id === id);
      const nuevoTotal = parseFloat(prompt("Nuevo total:", pedido.total));
      if (!isNaN(nuevoTotal)) {
        pedido.total = nuevoTotal;
        mostrarPedidos(pedidos);
      }
    }
  });
});
