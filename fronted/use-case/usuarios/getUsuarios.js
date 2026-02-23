export const getUsuarios = async () => {
  const respuesta = await fetch('http://localhost:3001/usuarios');
  return await respuesta.json();
}