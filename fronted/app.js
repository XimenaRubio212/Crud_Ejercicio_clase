// Importaciones
import { armarCiudades, armarGenero } from "./components/index.js";
import { armarCardUsuario } from "./components/usuarios.js";
import { validar } from "./helpers/validarFormulario.js";
import { ciudades, generos } from "./use-case/index.js";
import { getUsers } from "./use-case/usuarios/getUsers.js";
import { createUser } from "./use-case/usuarios/createUser.js";
import { getUserById } from "./use-case/usuarios/getuserById.js"
import { deleteUser } from "./use-case/usuarios/deleteUser.js"

// variables
const formulario = document.querySelector('form');
const documento = document.querySelector("#documento");
const nombre = document.querySelector("#nombre");
const correo = document.querySelector("#correo");
const divGeneros = document.getElementById("generos");
const ciudad = document.querySelector("#ciudadId");
const divUsuarios = document.querySelector("#usuarios");
let usuarioSeleccionado = null;

// NUEVAS VARIABLES PARA EDICIÓN
let editando = false;
let idParaEditar = null;

const reglas =
{
  documento: { required: true, min: 8, max: 10, mensaje: "El campo es obligatorio" },
  nombre: { required: true, mensaje: "El campo es obligatorio" },
  genero: { required: true, mensaje: "Por favor seleccione su genero" },
  ciudad: { required: true, mensaje: "Por favor seleccione su ciudad" },
  correo: { required: true, mensaje: "El campo es obligatorio" }
};

// Métodos

/**
 * Función para validar los campos del formulario formulario
 * 
 * @param {HTMLFormElement} form - Formulario a validar
 * @returns  {Object} - {esValido: boolean, documento: string, nombre: string, genero: string, ciuda: string, correo: string }
 */
const validarFormulario = (e) => {
  let respuesta = validar(e, reglas);
  documento.classList.remove('error')
  nombre.classList.remove('error')
  ciudad.classList.remove('error');
  divGeneros.classList.remove('error')
  correo.classList.remove('error')
  if (!respuesta.valido) {
    if (respuesta.errores.documento) {
      documento.classList.add('error')
    }
    if (respuesta.errores.nombre) {
      nombre.classList.add('error')
    }
    if (respuesta.errores.ciudad) {
      ciudad.classList.add('error')
    }
    if (respuesta.errores.genero) {
      divGeneros.classList.add('error')
    }
    if (respuesta.errores.correo) {
      correo.classList.add('error')
    }
  }
  if (!respuesta.valido) {
    return {
      esValido: respuesta.valido
    }
  } else {
    return {
      esValido: respuesta.valido,
      documento: documento.value,
      nombre: nombre.value,
      genero: e.querySelector('input[name="genero"]:checked').value,
      ciudad: ciudad.value,
      correo: correo.value
    }
  }
}

const crearUsuario = async (documento, nombre, genero, ciudad, correo) => {
  const data = await createUser(documento, nombre, genero, ciudad, correo);
  armarCardUsuario(divUsuarios, data);
  limpiarFormulario();
}

// NUEVA FUNCIÓN PARA PETICIÓN PUT
const peticionActualizar = async (id, datos) => {
  const resp = await fetch(`http://localhost:3000/usuarios/${id}`, {
    method: 'PUT',
    body: JSON.stringify(datos),
    headers: { 'Content-type': 'application/json; charset=UTF-8' }
  });
  return await resp.json();
}

const consultarUsuario = async (usuarioId) => {
  const data = await getUserById(usuarioId);
  
  // ACTIVAMOS MODO EDICIÓN
  editando = true;
  idParaEditar = usuarioId;

  documento.value = data.documento;
  nombre.value = data.nombre;
  correo.value = data.correo;
  formulario.elements['genero'].value = data.genero_id;
  ciudad.value = data.ciudad_id;
  
  if (usuarioSeleccionado) {
    formulario.querySelector('button').textContent = "Actualizar Datos";
  }
}

/**
 * Función para eliminar el usuario seleccionado
 * 
 * @param {Integer} usuarioId - Identificador del usuario
 */
const eliminarUsuario = (usuarioId) => {
  // Agregamos la clase eliminando para dar una animación
  usuarioSeleccionado.classList.add('eliminando')
  // Escuchamos el evento que genera la eliminación del elemento
  usuarioSeleccionado.addEventListener('transitionend', () => {
    if (usuarioSeleccionado) {
      // Validamos si el usuario fue eliminado
      if (deleteUser(usuarioId)) {
        // Eliminamos el elemento seleccionado
        usuarioSeleccionado.remove()
        // Limpiamos el elemento selecionado
        usuarioSeleccionado = null;
      }
    }
  }, { once: true }); // 'once' asegura que el evento se dispare solo una vez
}

const limpiarFormulario = () => {
  formulario.reset();
  editando = false;
  idParaEditar = null;
  usuarioSeleccionado = null;
  formulario.querySelector('button').textContent = "Enviar";
}

// Eventos

// Evento que se ejecuta al momento de terminar de cargar la página
document.addEventListener("DOMContentLoaded", async () => {
  let datosCiudades = await ciudades();
  let datosGeneros = await generos();
  let usuarios = await getUsers();
  armarGenero(divGeneros, datosGeneros);
  armarCiudades(ciudad, datosCiudades)
  // Recorre los usuarios que llegan de la API
  usuarios.forEach(usuario => {
    armarCardUsuario(divUsuarios, usuario)
  });
})

// EVENTO SUBMIT ACTUALIZADO CON LÓGICA DE EDICIÓN
formulario.addEventListener("submit", async (e) => {
  e.preventDefault()
  const { esValido, documento, nombre, genero, ciudad, correo } = validarFormulario(e.target);
  if (!esValido) return;

  if (editando) {
    // --- LÓGICA DE ACTUALIZACIÓN CON MANIPULACIÓN DE DOM ---
    const datosActualizados = {
        documento, 
        nombre, 
        genero_id: genero, 
        ciudad_id: ciudad, 
        correo
    };

    // 1. Enviamos la actualización a la API
    await peticionActualizar(idParaEditar, datosActualizados);

    // 2. MANIPULACIÓN DIRECTA DEL DOM
    // Buscamos los elementos dentro de la tarjeta guardada y cambiamos su texto
    // (Asegúrate de que en armarCardUsuario estas clases existan o cámbialas por las tuyas)
    usuarioSeleccionado.querySelector('.nombre-val').textContent = nombre;
    usuarioSeleccionado.querySelector('.documento-val').textContent = documento;
    usuarioSeleccionado.querySelector('.genero-val').textContent = genero;
    usuarioSeleccionado.querySelector('.ciudad-val').textContent = ciudad;
    usuarioSeleccionado.querySelector('.correo-val').textContent = correo;

    alert("Usuario actualizado correctamente");
    limpiarFormulario();
    
  } else {
    // Lógica original de crear
    crearUsuario(documento, nombre, genero, ciudad, correo)
  }
});

// Evento para detectar los clicks de la lista de usuarios
divUsuarios.addEventListener('click', (e) => {
  // Detectamos si el evento fue geneado en un elemento con la clase btn
  const btn = e.target.closest('.btn');
  // Si el evento no fue generado desde un elemento con la clase btn lo ignoramos
  if (!btn) return;
  // Buscamos entre los ancestros la card con el atributo data-card-id
  const card = btn.closest('.card[data-card-id]');
  // Validamos que la card exista
  if (card) {
    usuarioSeleccionado = card;
    const cardId = card.dataset.cardId;
    // identificamos que botón genero el evento dentro de la card
    if (btn.classList.contains('delete')) {
      // Preguntamos si desea eliminar el usuario seleccionado
      if (confirm('¿Desea eliminar el usuaro seleccionado, no podremos recuperar la información?')) {
        // Llamamos la función para eliminar el usuario seleccionado
        eliminarUsuario(cardId)
      } else {
        // Limpiamos el elemento selecionado
        usuarioSeleccionado = null
      }
    }
    if (btn.classList.contains('edit')) {
      consultarUsuario(cardId)
    }
  }
});