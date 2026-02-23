/**
 * Aplicación de Gestión de Contactos
 * Utiliza LocalStorage para persistencia de datos
 * Iconos: Font Awesome
 */

// Constantes y configuración
const CLAVE_STORAGE = 'contactos_app';
const ELEMENTOS_DOM = {
    formulario: document.getElementById('formulario-contacto'),
    contactoId: document.getElementById('contacto-id'),
    nombre: document.getElementById('nombre'),
    email: document.getElementById('email'),
    fechaNacimiento: document.getElementById('fecha-nacimiento'),
    btnSubmit: document.getElementById('btn-submit'),
    btnCancelar: document.getElementById('btn-cancelar'),
    tituloFormulario: document.getElementById('titulo-formulario'),
    listaContactos: document.getElementById('lista-contactos'),
    mensajeVacio: document.getElementById('mensaje-vacio'),
    contadorContactos: document.getElementById('contador-contactos'),
    contenedorNotificaciones: document.getElementById('contenedor-notificaciones'),
    errores: {
        nombre: document.getElementById('error-nombre'),
        email: document.getElementById('error-email'),
        fecha: document.getElementById('error-fecha')
    }
};

// Estado de la aplicación
let modoEdicion = false;
let idEditando = null;

/**
 * Inicializa la aplicación al cargar el DOM
 */
document.addEventListener('DOMContentLoaded', () => {
    inicializarEventos();
    cargarContactos();
});

/**
 * Configura todos los eventos de la aplicación
 */
function inicializarEventos() {
    ELEMENTOS_DOM.formulario.addEventListener('submit', manejarEnvioFormulario);
    ELEMENTOS_DOM.btnCancelar.addEventListener('click', cancelarEdicion);
}

/**
 * Obtiene todos los contactos desde LocalStorage
 * @returns {Array} Array de contactos
 */
function obtenerContactos() {
    try {
        const contactosJson = localStorage.getItem(CLAVE_STORAGE);
        if (contactosJson === null) {
            return [];
        }
        return JSON.parse(contactosJson);
    } catch (error) {
        console.error('Error al obtener contactos:', error);
        return [];
    }
}

/**
 * Guarda todos los contactos en LocalStorage
 * @param {Array} contactos - Array de contactos a guardar
 */
function guardarContactos(contactos) {
    try {
        const contactosJson = JSON.stringify(contactos);
        localStorage.setItem(CLAVE_STORAGE, contactosJson);
        return true;
    } catch (error) {
        console.error('Error al guardar contactos:', error);
        mostrarNotificacion('Error al guardar los contactos', 'error');
        return false;
    }
}

/**
 * Genera un ID único para cada contacto
 * @returns {string} ID único
 */
function generarId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Valida los datos del formulario
 * @returns {boolean} true si es válido
 */
function validarFormulario() {
    let esValido = true;
    
    // Limpiar mensajes de error anteriores
    Object.values(ELEMENTOS_DOM.errores).forEach(el => {
        el.textContent = '';
    });
    
    // Validar nombre
    const nombre = ELEMENTOS_DOM.nombre.value.trim();
    if (nombre === '') {
        ELEMENTOS_DOM.errores.nombre.textContent = 'El nombre es obligatorio';
        esValido = false;
    } else if (nombre.length < 2) {
        ELEMENTOS_DOM.errores.nombre.textContent = 'El nombre debe tener al menos 2 caracteres';
        esValido = false;
    }
    
    // Validar email
    const email = ELEMENTOS_DOM.email.value.trim();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === '') {
        ELEMENTOS_DOM.errores.email.textContent = 'El email es obligatorio';
        esValido = false;
    } else if (!emailRegex.test(email)) {
        ELEMENTOS_DOM.errores.email.textContent = 'Ingrese un email válido';
        esValido = false;
    }
    
    // Validar fecha de nacimiento
    const fechaNacimiento = ELEMENTOS_DOM.fechaNacimiento.value;
    if (fechaNacimiento === '') {
        ELEMENTOS_DOM.errores.fecha.textContent = 'La fecha de nacimiento es obligatoria';
        esValido = false;
    } else {
        const fecha = new Date(fechaNacimiento);
        const hoy = new Date();
        if (fecha >= hoy) {
            ELEMENTOS_DOM.errores.fecha.textContent = 'La fecha debe ser anterior a hoy';
            esValido = false;
        }
    }
    
    return esValido;
}

/**
 * Maneja el envío del formulario (agregar o actualizar)
 * @param {Event} event - Evento del formulario
 */
function manejarEnvioFormulario(event) {
    event.preventDefault();
    
    if (!validarFormulario()) {
        return;
    }
    
    const nombre = ELEMENTOS_DOM.nombre.value.trim();
    const email = ELEMENTOS_DOM.email.value.trim();
    const fechaNacimiento = ELEMENTOS_DOM.fechaNacimiento.value;
    
    if (modoEdicion) {
        actualizarContacto(idEditando, nombre, email, fechaNacimiento);
    } else {
        agregarContacto(nombre, email, fechaNacimiento);
    }
}

/**
 * Agrega un nuevo contacto
 * @param {string} nombre - Nombre del contacto
 * @param {string} email - Email del contacto
 * @param {string} fechaNacimiento - Fecha de nacimiento
 */
function agregarContacto(nombre, email, fechaNacimiento) {
    const contactos = obtenerContactos();
    
    // Verificar si el email ya existe
    const emailExistente = contactos.some(c => c.email.toLowerCase() === email.toLowerCase());
    if (emailExistente) {
        ELEMENTOS_DOM.errores.email.textContent = 'Ya existe un contacto con este email';
        mostrarNotificacion('El email ya está registrado', 'error');
        return;
    }
    
    const nuevoContacto = {
        id: generarId(),
        nombre: nombre,
        email: email,
        fechaNacimiento: fechaNacimiento,
        fechaCreacion: new Date().toISOString()
    };
    
    contactos.push(nuevoContacto);
    
    if (guardarContactos(contactos)) {
        mostrarNotificacion('Contacto agregado correctamente', 'exito');
        limpiarFormulario();
        cargarContactos();
    }
}

/**
 * Actualiza un contacto existente
 * @param {string} id - ID del contacto a actualizar
 * @param {string} nombre - Nuevo nombre
 * @param {string} email - Nuevo email
 * @param {string} fechaNacimiento - Nueva fecha de nacimiento
 */
function actualizarContacto(id, nombre, email, fechaNacimiento) {
    const contactos = obtenerContactos();
    const indice = contactos.findIndex(c => c.id === id);
    
    if (indice === -1) {
        mostrarNotificacion('Contacto no encontrado', 'error');
        return;
    }
    
    // Verificar si el email ya existe en otro contacto
    const emailExistente = contactos.some(c => 
        c.email.toLowerCase() === email.toLowerCase() && c.id !== id
    );
    if (emailExistente) {
        ELEMENTOS_DOM.errores.email.textContent = 'Ya existe otro contacto con este email';
        mostrarNotificacion('El email ya está registrado', 'error');
        return;
    }
    
    contactos[indice] = {
        ...contactos[indice],
        nombre: nombre,
        email: email,
        fechaNacimiento: fechaNacimiento,
        fechaActualizacion: new Date().toISOString()
    };
    
    if (guardarContactos(contactos)) {
        mostrarNotificacion('Contacto actualizado correctamente', 'exito');
        cancelarEdicion();
        cargarContactos();
    }
}

/**
 * Elimina un contacto
 * @param {string} id - ID del contacto a eliminar
 */
function eliminarContacto(id) {
    if (!confirm('¿Estás seguro de que deseas eliminar este contacto?')) {
        return;
    }
    
    const contactos = obtenerContactos();
    const contactosFiltrados = contactos.filter(c => c.id !== id);
    
    if (contactosFiltrados.length === contactos.length) {
        mostrarNotificacion('Contacto no encontrado', 'error');
        return;
    }
    
    if (guardarContactos(contactosFiltrados)) {
        mostrarNotificacion('Contacto eliminado correctamente', 'exito');
        
        // Si se estaba editando el contacto eliminado, cancelar edición
        if (modoEdicion && idEditando === id) {
            cancelarEdicion();
        }
        
        cargarContactos();
    }
}

/**
 * Carga y muestra todos los contactos CON ICONOS DE FONT AWESOME
 */
function cargarContactos() {
    const contactos = obtenerContactos();
    
    // Ordenar contactos por nombre
    contactos.sort((a, b) => a.nombre.localeCompare(b.nombre));
    
    // Actualizar contador
    ELEMENTOS_DOM.contadorContactos.textContent = 
        `${contactos.length} contacto${contactos.length !== 1 ? 's' : ''}`;
    
    // Mostrar u ocultar mensaje de vacío
    if (contactos.length === 0) {
        ELEMENTOS_DOM.mensajeVacio.style.display = 'block';
        ELEMENTOS_DOM.listaContactos.innerHTML = '';
        return;
    }
    
    ELEMENTOS_DOM.mensajeVacio.style.display = 'none';
    
    // Renderizar lista de contactos CON ICONOS
    ELEMENTOS_DOM.listaContactos.innerHTML = contactos.map(contacto => `
        <li class="contacto-item" data-id="${contacto.id}">
            <div class="info-contacto">
                <h3><i class="fas fa-user"></i> ${escapeHtml(contacto.nombre)}</h3>
                <p class="email"><i class="fas fa-envelope"></i> ${escapeHtml(contacto.email)}</p>
                <p><i class="fas fa-birthday-cake"></i> ${formatearFecha(contacto.fechaNacimiento)}</p>
            </div>
            <div class="acciones-contacto">
                <button class="btn btn-editar" onclick="editarContacto('${contacto.id}')" title="Editar">
                    <i class="fas fa-edit"></i> Editar
                </button>
                <button class="btn btn-eliminar" onclick="eliminarContacto('${contacto.id}')" title="Eliminar">
                    <i class="fas fa-trash"></i> Eliminar
                </button>
            </div>
        </li>
    `).join('');
}

/**
 * Prepara el formulario para editar un contacto
 * @param {string} id - ID del contacto a editar
 */
function editarContacto(id) {
    const contactos = obtenerContactos();
    const contacto = contactos.find(c => c.id === id);
    
    if (!contacto) {
        mostrarNotificacion('Contacto no encontrado', 'error');
        return;
    }
    
    // Llenar el formulario con los datos del contacto
    ELEMENTOS_DOM.contactoId.value = id;
    ELEMENTOS_DOM.nombre.value = contacto.nombre;
    ELEMENTOS_DOM.email.value = contacto.email;
    ELEMENTOS_DOM.fechaNacimiento.value = contacto.fechaNacimiento;
    
    // Cambiar a modo edición
    modoEdicion = true;
    idEditando = id;
    
    // Actualizar UI
    ELEMENTOS_DOM.tituloFormulario.innerHTML = '<i class="fas fa-user-edit"></i> Editar Contacto';
    ELEMENTOS_DOM.btnSubmit.innerHTML = '<i class="fas fa-save"></i> Guardar Cambios';
    ELEMENTOS_DOM.btnCancelar.style.display = 'flex';
    
    // Scroll al formulario
    ELEMENTOS_DOM.formulario.scrollIntoView({ behavior: 'smooth' });
    
    // Enfocar el primer campo
    ELEMENTOS_DOM.nombre.focus();
    
    mostrarNotificacion('Modo edición activado', 'info');
}

/**
 * Cancela el modo de edición
 */
function cancelarEdicion() {
    modoEdicion = false;
    idEditando = null;
    
    // Limpiar formulario
    limpiarFormulario();
    
    // Restaurar UI
    ELEMENTOS_DOM.tituloFormulario.innerHTML = '<i class="fas fa-user-plus"></i> Agregar Nuevo Contacto';
    ELEMENTOS_DOM.btnSubmit.innerHTML = '<i class="fas fa-plus-circle"></i> Agregar Contacto';
    ELEMENTOS_DOM.btnCancelar.style.display = 'none';
    
    // Limpiar mensajes de error
    Object.values(ELEMENTOS_DOM.errores).forEach(el => {
        el.textContent = '';
    });
}

/**
 * Limpia el formulario
 */
function limpiarFormulario() {
    ELEMENTOS_DOM.formulario.reset();
    ELEMENTOS_DOM.contactoId.value = '';
}

/**
 * Muestra una notificación temporal
 * @param {string} mensaje - Mensaje a mostrar
 * @param {string} tipo - Tipo de notificación (exito, error, info)
 */
function mostrarNotificacion(mensaje, tipo = 'info') {
    const notificacion = document.createElement('div');
    notificacion.className = `notificacion notificacion-${tipo}`;
    
    // Iconos según el tipo de notificación
    let icono = '';
    switch(tipo) {
        case 'exito':
            icono = '<i class="fas fa-check-circle"></i> ';
            break;
        case 'error':
            icono = '<i class="fas fa-exclamation-circle"></i> ';
            break;
        case 'info':
        default:
            icono = '<i class="fas fa-info-circle"></i> ';
            break;
    }
    
    notificacion.innerHTML = icono + mensaje;
    
    ELEMENTOS_DOM.contenedorNotificaciones.appendChild(notificacion);
    
    // Eliminar notificación después de 3 segundos
    setTimeout(() => {
        notificacion.style.opacity = '0';
        notificacion.style.transform = 'translateX(100px)';
        setTimeout(() => {
            notificacion.remove();
        }, 300);
    }, 3000);
}

/**
 * Escapa caracteres HTML para prevenir XSS
 * @param {string} texto - Texto a escapar
 * @returns {string} Texto escapado
 */
function escapeHtml(texto) {
    const div = document.createElement('div');
    div.textContent = texto;
    return div.innerHTML;
}

/**
 * Formatea una fecha para mostrarla en español
 * @param {string} fechaStr - Fecha en formato ISO
 * @returns {string} Fecha formateada
 */
function formatearFecha(fechaStr) {
    const fecha = new Date(fechaStr + 'T00:00:00');
    const opciones = { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return fecha.toLocaleDateString('es-ES', opciones);
}

// Hacer funciones disponibles globalmente para los onclick
window.editarContacto = editarContacto;
window.eliminarContacto = eliminarContacto;