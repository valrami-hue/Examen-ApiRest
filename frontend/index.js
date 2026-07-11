const API_URL = 'http://localhost:8000/api/products'; 
let modalBs;

document.addEventListener("DOMContentLoaded", () => {
 
    modalBs = new bootstrap.Modal(document.getElementById('modalProducto'));
    obtenerProductos();

   
    document.getElementById("formProducto").addEventListener("submit", function(e) {
        e.preventDefault();
        
        let formularioValido = this.checkValidity();
        const archivoImagen = document.getElementById("prodImagen").files[0];
        const productoId = document.getElementById("productoId").value;
        
      
        if (!productoId && !archivoImagen) {
            document.getElementById("prodImagen").classList.add("is-invalid");
            formularioValido = false;
        }

    
        if (archivoImagen) {
            const extensionesPermitidas = /(\.jpg|\.jpeg|\.png)$/i;
            if (!extensionesPermitidas.exec(archivoImagen.name)) {
                document.getElementById("prodImagen").classList.add("is-invalid");
                document.getElementById("errorImagenMsg").innerText = "Formato no soportado. Solo se admite PNG, JPG o JPEG.";
                formularioValido = false;
            }
        }

        if (!formularioValido) {
            this.classList.add('was-validated');
            return; 
        }

        guardarProducto();
    });
});

function cambiarVista(vista) {
    document.querySelectorAll('.nav-link').forEach(link => link.classList.remove('active'));
    if(vista === 'inventario') {
        document.getElementById('nav-inventario').classList.add('active');
    }
}


async function obtenerProductos() {
    try {
        const respuesta = await fetch(API_URL);
        if (!respuesta.ok) throw new Error("Error de conexión");
        const productos = await respuesta.json();
        
        const contenedor = document.getElementById("tablaProductos");
        contenedor.innerHTML = "";

        if(productos.length === 0) {
            contenedor.innerHTML = `<div class="candy-empty">🍭 Aún no hay dulces registrados. ¡Agrega el primero!</div>`;
            return;
        }

        productos.forEach(prod => {
            const urlImagen = prod.images ? `http://localhost:8000/storage/${prod.images.url}` : 'https://via.placeholder.com/230x150?text=Sin+imagen';
            
            contenedor.innerHTML += `
                <div class="candy-card">
                    <div class="candy-card-img-wrap">
                        <img src="${urlImagen}" class="candy-card-img" alt="${prod.name}">
                        <span class="candy-price-tag">$${parseFloat(prod.price).toFixed(2)}</span>
                    </div>
                    <div class="candy-card-body">
                        <h3 class="candy-card-title">${prod.name}</h3>
                        <p class="candy-card-desc">${prod.description}</p>
                        <div class="candy-card-footer">
                            <span class="badge-stock ${prod.stock > 0 ? 'in-stock':'out-stock'}">${prod.stock} unidades</span>
                            <div class="candy-card-actions">
                                <button class="btn-candy btn-edit" onclick="editarProducto(${prod.id})" title="Editar">✏️</button>
                                <button class="btn-candy btn-delete" onclick="eliminarProducto(${prod.id})" title="Borrar">🗑️</button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
    } catch (error) {
        mostrarAlerta("danger", "Imposible conectar con la API REST de Laravel. Verifica que el servidor artesanal esté activo.");
    }
}

function prepararCreacion() {
    document.getElementById("formProducto").reset();
    document.getElementById("formProducto").classList.remove('was-validated');
    document.getElementById("prodImagen").classList.remove('is-invalid');
    document.getElementById("productoId").value = "";
    document.getElementById("modalTitulo").innerText = "Registrar Nuevo Dulce";
    document.getElementById("erroresValidacion").classList.add("d-none");
}

async function guardarProducto() {
    const id = document.getElementById("productoId").value;
    const formData = new FormData();
    
    formData.append("name", document.getElementById("prodNombre").value);
    formData.append("description", document.getElementById("prodDescripcion").value);
    formData.append("price", document.getElementById("prodPrecio").value);
    formData.append("stock", document.getElementById("prodStock").value);
    
    const fileInput = document.getElementById("prodImagen");
    if (fileInput.files[0]) {
        formData.append("image", fileInput.files[0]);
    }

    let url = API_URL;
  
    if (id) {
        url = `${API_URL}/${id}`;
        formData.append("_method", "PUT"); 
    }

    try {
        const respuesta = await fetch(url, {
            method: "POST", 
            body: formData,
            headers: { 'Accept': 'application/json' }
        });

        const datos = await respuesta.json();

        if (respuesta.status === 422) { // Captura de la excepción de validación (422)
            const divErrores = document.getElementById("erroresValidacion");
            divErrores.innerHTML = Object.values(datos.errors).flat().join("<br>");
            divErrores.classList.remove("d-none");
            return;
        }

        if (!respuesta.ok) throw new Error("Fallo interno");

        modalBs.hide();
        mostrarAlerta("success", id ? "¡Registro de dulce actualizado!" : "¡Dulce guardado exitosamente en la API!");
        obtenerProductos();
    } catch (error) {
        mostrarAlerta("danger", "Error crítico al procesar la operación en la API REST.");
    }
}

async function editarProducto(id) {
    prepararCreacion();
    document.getElementById("modalTitulo").innerText = "Modificar Dulce #" + id;
    document.getElementById("productoId").value = id;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`);
        if (!respuesta.ok) throw new Error();
        const prod = await respuesta.json();

        document.getElementById("prodNombre").value = prod.name;
        document.getElementById("prodDescripcion").value = prod.description;
        document.getElementById("prodPrecio").value = prod.price;
        document.getElementById("prodStock").value = prod.stock;

        modalBs.show();
    } catch (error) {
        mostrarAlerta("danger", "No se pudieron recuperar las propiedades del dulce.");
    }
}

async function eliminarProducto(id) {
    if (!confirm("¿Confirmas la eliminación del dulce? Se purgará su relación polimórfica.")) return;

    try {
        const respuesta = await fetch(`${API_URL}/${id}`, {
            method: "DELETE",
            headers: { 'Accept': 'application/json' }
        });

        if (!respuesta.ok) throw new Error();

        mostrarAlerta("success", "El dulce y su imagen fueron removidos con éxito.");
        obtenerProductos();
    } catch (error) {
        mostrarAlerta("danger", "Fallo al solicitar la destrucción del registro.");
    }
}

function mostrarAlerta(tipo, mensaje) {
    const alerta = document.getElementById("alertaGlobal");
    alerta.className = `alert alert-${tipo} text-center shadow-sm`;
    alerta.innerText = mensaje;
    alerta.classList.remove("d-none");
    setTimeout(() => alerta.classList.add("d-none"), 4000);
}
