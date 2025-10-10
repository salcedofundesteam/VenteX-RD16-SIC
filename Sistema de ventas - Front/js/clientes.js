document.addEventListener("DOMContentLoaded", () => {
  const tablaClientes = document.getElementById("tablaClientes");
  const btnNuevo = document.querySelector(".nuevo");
  const inputBuscar = document.getElementById("buscarCliente");

  let clientes = [
    { id: 1, nombre: "Juan Pérez", telefono: "809-555-1234", email: "juan@example.com", direccion: "Santo Domingo" },
    { id: 2, nombre: "María López", telefono: "829-222-9876", email: "maria@example.com", direccion: "Santiago" },
    { id: 3, nombre: "Carlos Díaz", telefono: "849-333-6543", email: "carlos@example.com", direccion: "La Romana" },
  ];

  function mostrarClientes(lista) {
    tablaClientes.innerHTML = "";
    lista.forEach(c => {
      const fila = document.createElement("tr");
      fila.innerHTML = `
        <td>${c.id}</td>
        <td>${c.nombre}</td>
        <td>${c.telefono}</td>
        <td>${c.email}</td>
        <td>${c.direccion}</td>
        <td>
          <button class="editar">Editar</button>
          <button class="eliminar">Eliminar</button>
        </td>
      `;
      tablaClientes.appendChild(fila);
    });
  }

  mostrarClientes(clientes);


  inputBuscar.addEventListener("keyup", () => {
    const texto = inputBuscar.value.toLowerCase();
    const filtrados = clientes.filter(c =>
      c.nombre.toLowerCase().includes(texto) ||
      c.email.toLowerCase().includes(texto) ||
      c.telefono.includes(texto)
    );
    mostrarClientes(filtrados);
  });

  btnNuevo.addEventListener("click", () => {
    const nombre = prompt("Nombre del cliente:");
    const telefono = prompt("Teléfono:");
    const email = prompt("Correo electrónico:");
    const direccion = prompt("Dirección:");

    if (!nombre || !telefono) {
      alert("Debe ingresar al menos nombre y teléfono.");
      return;
    }

    const nuevo = {
      id: clientes.length + 1,
      nombre,
      telefono,
      email: email || "N/A",
      direccion: direccion || "N/A",
    };

    clientes.push(nuevo);
    mostrarClientes(clientes);
  });


  tablaClientes.addEventListener("click", (e) => {
    const fila = e.target.closest("tr");
    const id = parseInt(fila.children[0].textContent);
    const cliente = clientes.find(c => c.id === id);

    if (e.target.classList.contains("eliminar")) {
      if (confirm(`¿Eliminar a ${cliente.nombre}?`)) {
        clientes = clientes.filter(c => c.id !== id);
        mostrarClientes(clientes);
      }
    }

    if (e.target.classList.contains("editar")) {
      const nuevoNombre = prompt("Nuevo nombre:", cliente.nombre);
      const nuevoTelefono = prompt("Nuevo teléfono:", cliente.telefono);
      const nuevoEmail = prompt("Nuevo correo:", cliente.email);
      const nuevaDireccion = prompt("Nueva dirección:", cliente.direccion);

      cliente.nombre = nuevoNombre || cliente.nombre;
      cliente.telefono = nuevoTelefono || cliente.telefono;
      cliente.email = nuevoEmail || cliente.email;
      cliente.direccion = nuevaDireccion || cliente.direccion;

      mostrarClientes(clientes);
    }
  });
});
