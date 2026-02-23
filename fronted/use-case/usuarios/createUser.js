// export const createUser = (documento, nombre, genero, ciudad, correo) => {
//   console.log(documento, nombre, genero, ciudad, correo);
// }

export const createUser = async (usuarioData) => {
  try {
    const respuesta = await fetch('http://localhost:3001/usuarios', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(usuarioData)
    });

    if (!respuesta.ok) throw new Error('Error al guardar');
    
    const resultado = await respuesta.json();
    return resultado;
  } catch (error) {
    console.error('Error al crear usuario:', error);
    return null;
  }
}