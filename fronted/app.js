import { armarCiudades, armarGenero, AgregarUsuario } from "./components/index.js";
import { validar } from "./helpers/validarFormulario.js";
import { ciudades, generos } from "./use-case/index.js";
import { createUser } from "./use-case/usuarios/createUser.js";
import { getUsuarios } from "./use-case/usuarios/getUsuarios.js";
import { deleteUser } from "./use-case/usuarios/deleteUser.js";
import { updateUser } from "./use-case/usuarios/updateUser.js";

const formulario = document.querySelector('form');
const documento = document.querySelector("#documento");
const nombre = document.querySelector("#nombre");
const correo = document.querySelector("#correo");
const divGeneros = document.getElementById("generos");
const ciudad = document.querySelector("#ciudadId");
const contenedorUsuarios = document.getElementById("lista-usuarios");
const btnSubmit = formulario.querySelector('.btn');

// Variable para saber si estamos editando y qué id
let usuarioEditandoId = null;

const reglas = {
  documento: { required: true, min: 8, max: 10, mensaje: "El campo es obligatorio" },
  nombre: { required: true, mensaje: "El campo es obligatorio" },
  genero: { required: true, mensaje: "Por favor seleccione su genero" },
  ciudad: { required: true, mensaje: "Por favor seleccione su ciudad" },
  correo: { required: true, mensaje: "El campo es obligatorio" }
};

const validarFormulario = (e) => {
  let respuesta = validar(e, reglas);
  documento.classList.remove('error');
  nombre.classList.remove('error');
  ciudad.classList.remove('error');
  divGeneros.classList.remove('error');
  correo.classList.remove('error');

  if (!respuesta.valido) {
    if (respuesta.errores.documento) documento.classList.add('error');
    if (respuesta.errores.nombre) nombre.classList.add('error');
    if (respuesta.errores.ciudad) ciudad.classList.add('error');
    if (respuesta.errores.genero) divGeneros.classList.add('error');
    if (respuesta.errores.correo) correo.classList.add('error');
    return { esValido: false };
  }

  return {
    esValido: true,
    documento: documento.value,
    nombre: nombre.value,
    genero: e.querySelector('input[name="genero"]:checked').value,
    ciudad: ciudad.value,
    correo: correo.value
  };
};

const cargarUsuarios = async () => {
  contenedorUsuarios.innerHTML = '';
  
  // Traer usuarios, ciudades y géneros al mismo tiempo
  const [usuarios, datosCiudades, datosGeneros] = await Promise.all([
    getUsuarios(),
    ciudades(),
    generos()
  ]);

  usuarios.forEach(usuario => {
    // Buscar el nombre del género y la ciudad por su id
    const generoEncontrado = datosGeneros.find(g => g.id == usuario.genero_id);
    const ciudadEncontrada = datosCiudades.find(c => c.id == usuario.ciudad_id);

    // Agregar los nombres al objeto usuario antes de renderizar
    const usuarioCompleto = {
      ...usuario,
      genero_nombre: generoEncontrado ? generoEncontrado.genero : 'Sin género',
      ciudad_nombre: ciudadEncontrada ? ciudadEncontrada.ciudad : 'Sin ciudad',
    };

    AgregarUsuario(contenedorUsuarios, usuarioCompleto);

    const btnEliminar = contenedorUsuarios.querySelector(`[data-id="${usuario.id}"].btn-eliminar`);
    const btnEditar = contenedorUsuarios.querySelector(`[data-id="${usuario.id}"].btn-editar`);

    btnEliminar.addEventListener('click', async () => {
      if (confirm(`¿Deseas eliminar a ${usuario.nombre}?`)) {
        await deleteUser(usuario.id);
        await cargarUsuarios();
      }
    });

    btnEditar.addEventListener('click', () => {
      usuarioEditandoId = usuario.id;
      documento.value = usuario.documento;
      nombre.value = usuario.nombre;
      correo.value = usuario.correo;

      const radioGenero = formulario.querySelector(`input[name="genero"][value="${usuario.genero_id}"]`);
      if (radioGenero) radioGenero.checked = true;

      ciudad.value = usuario.ciudad_id;
      btnSubmit.textContent = 'Actualizar';
      formulario.scrollIntoView({ behavior: 'smooth' });
    });
  });
};

document.addEventListener("DOMContentLoaded", async () => {
  let datosCiudades = await ciudades();
  let datosGeneros = await generos();
  armarGenero(divGeneros, datosGeneros);
  armarCiudades(ciudad, datosCiudades);
  await cargarUsuarios();
});

formulario.addEventListener("submit", async (e) => {
  e.preventDefault();

  const datosValidados = validarFormulario(e.target);
  if (!datosValidados.esValido) return;

  const usuarioData = {
    documento: datosValidados.documento,
    nombre: datosValidados.nombre,
    genero_id: parseInt(datosValidados.genero),
    ciudad_id: parseInt(datosValidados.ciudad),
    correo: datosValidados.correo
  };

  // Si hay un id guardado, actualizamos, si no, creamos
  if (usuarioEditandoId) {
    const resultado = await updateUser(usuarioEditandoId, usuarioData);
    if (resultado) {
      alert('Usuario actualizado correctamente');
      usuarioEditandoId = null;
      btnSubmit.textContent = 'Enviar';
      formulario.reset();
      await cargarUsuarios();
    } else {
      alert('Error al actualizar el usuario');
    }
  } else {
    const resultado = await createUser(usuarioData);
    if (resultado) {
      alert('Usuario guardado correctamente');
      formulario.reset();
      await cargarUsuarios();
    } else {
      alert('Error al guardar el usuario');
    }
  }
});