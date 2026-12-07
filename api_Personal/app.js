// Base de usuarios autorizados (proporcionada por tu profesora)
const base = [
    { user: 'admin', password: '123', rol: 'Administrador', url: 'admin.html' },
    { user: 'cliente', password: '456', rol: 'cliente', url: 'cliente.html' },
];

// 1. INICIALIZAR API JSON EN LOCALSTORAGE
async function inicializarApiProductos() {
    if (!localStorage.getItem("productosBarbie")) {
        try {
            const respuesta = await fetch("productos.json");
            const datos = await respuesta.json();
            localStorage.setItem("productosBarbie", JSON.stringify(datos));
        } catch (error) {
            console.error("Error al consumir la API JSON:", error);
        }
    }
}
inicializarApiProductos();

function iniciarSesion(e) {
    e.preventDefault();

    const inputUser = document.getElementById('inputUser').value.trim();
    const inputPass = document.getElementById('inputPass').value.trim();
    const errorMsg = document.getElementById('errorMsg');

    const usuarioAutenticado = base.find(
        u => u.user === inputUser && u.password === inputPass
    );

    if (usuarioAutenticado) {
        if (errorMsg) errorMsg.classList.add('d-none');

        sessionStorage.setItem(
            'sessionActiva',
            JSON.stringify(usuarioAutenticado)
        );

        registrarAcceso();
        window.location.href = usuarioAutenticado.url;

    } else {
        if (errorMsg) errorMsg.classList.remove('d-none');
    }
}

function saltarLoginSiAutenticado() {
    const sesion = JSON.parse(sessionStorage.getItem('sessionActiva'));

    if (sesion && sesion.url) {
        alert("Ya tienes una sesión iniciada como " + sesion.rol);
        window.location.href = sesion.url;
    }
}

function protegerRuta(rolEsperado) {
    const rawSesion = sessionStorage.getItem('sessionActiva');

    if (!rawSesion) {
        window.location.href = 'index.html';
        return;
    }

    const sesion = JSON.parse(rawSesion);

    if (!sesion || sesion.rol !== rolEsperado) {
        window.location.href = 'index.html';
        return;
    }

    const infoUsuario = document.getElementById('infoUsuario');
    if (infoUsuario) {
        infoUsuario.textContent = `${sesion.user} (${sesion.rol})`;
    }
}

function registrarAcceso() {
    let historial = JSON.parse(
        sessionStorage.getItem('historialAccesos')
    ) || [];

    const fecha = new Date();
    const fechaHora = fecha.getFullYear() + '-' +
        String(fecha.getMonth() + 1).padStart(2, '0') + '-' +
        String(fecha.getDate()).padStart(2, '0') + ' ' +
        String(fecha.getHours()).padStart(2, '0') + ':' +
        String(fecha.getMinutes()).padStart(2, '0') + ':' +
        String(fecha.getSeconds()).padStart(2, '0');

    const numeroAcceso = historial.length + 1;
    const nuevoAcceso = `Acceso ${numeroAcceso}: ${fechaHora}`;

    historial.push(nuevoAcceso);
    sessionStorage.setItem('historialAccesos', JSON.stringify(historial));
}

function cerrarSesion() {
    const confirmar = confirm("¿Estás seguro de que deseas cerrar sesión?");
    if (confirmar) {
        sessionStorage.removeItem('sessionActiva');
        window.location.href = 'index.html';
    }
}


// Modulo Crud

function obtenerProductos() {
    return JSON.parse(localStorage.getItem("productosBarbie")) || [];
}

function guardarProductos(lista) {
    localStorage.setItem("productosBarbie", JSON.stringify(lista));
}

// --- Administrador (admin.html) ---
function cargarTablaAdmin() {
    const productos = obtenerProductos();
    const tbody = document.getElementById("tablaProductos");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    productos.forEach(p => {
        tbody.innerHTML += `
            <tr>
                <td><img src="${p.imagen}" alt="${p.nombre}" width="40" height="40" class="rounded"></td>
                <td>${p.nombre}</td>
                <td>${p.categoria}</td>
                <td>$${p.precio}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editarProducto(${p.id})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarProducto(${p.id})">Eliminar</button>
                </td>
            </tr>
        `;
    });
}

const formProducto = document.getElementById("formProducto");
if (formProducto) {
    formProducto.addEventListener("submit", function (e) {
        e.preventDefault();
        const id = document.getElementById("productoId").value;
        const nombre = document.getElementById("nombre").value;
        const categoria = document.getElementById("categoria").value;
        const precio = parseFloat(document.getElementById("precio").value);
        const imagen = document.getElementById("imagen").value;

        let productos = obtenerProductos();

        if (id) {
            const index = productos.findIndex(p => p.id == id);
            productos[index] = { id: Number(id), nombre, categoria, precio, imagen };
        } else {
            const nuevo = { id: Date.now(), nombre, categoria, precio, imagen };
            productos.push(nuevo);
        }

        guardarProductos(productos);
        formProducto.reset();
        document.getElementById("productoId").value = "";
        cargarTablaAdmin();
    });
}

function eliminarProducto(id) {
    if (confirm("¿Deseas eliminar este producto?")) {
        let productos = obtenerProductos();
        productos = productos.filter(p => p.id !== id);
        guardarProductos(productos);
        cargarTablaAdmin();
    }
}

function editarProducto(id) {
    const productos = obtenerProductos();
    const p = productos.find(item => item.id === id);
    if (p) {
        document.getElementById("productoId").value = p.id;
        document.getElementById("nombre").value = p.nombre;
        document.getElementById("categoria").value = p.categoria;
        document.getElementById("precio").value = p.precio;
        document.getElementById("imagen").value = p.imagen;
    }
}


// --- Cliente / Usuario Final (cliente.html) ---
function cargarCatalogoCliente() {
    const productos = obtenerProductos();
    const contenedor = document.getElementById("contenedorCatalogo");
    if (!contenedor) return;

    contenedor.innerHTML = "";
    productos.forEach(p => {
        contenedor.innerHTML += `
            <div class="col-md-4 mb-3">
                <div class="card h-100 shadow-sm">
                    <img src="${p.imagen}" class="card-img-top" style="height:150px; object-fit:cover;" alt="${p.nombre}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title h6">${p.nombre}</h5>
                        <p class="card-text text-muted small">$${p.precio} MXN</p>
                        <button class="btn btn-primary btn-sm mt-auto" onclick="comprarProducto('${p.nombre}', ${p.precio})">Comprar</button>
                    </div>
                </div>
            </div>
        `;
    });
}

function comprarProducto(nombre, precio) {
    alert(`¡Has comprado con éxito: ${nombre} por $${precio} MXN! Se ha generado tu factura digital.`);
}