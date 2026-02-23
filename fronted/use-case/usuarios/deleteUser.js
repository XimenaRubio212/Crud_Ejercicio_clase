export const deleteUser = async (id) => {
    try {
        const respuesta = await fetch(`http://localhost:3001/usuarios/${id}`, {
        method: 'DELETE',
        });
        return respuesta.ok;
    } catch (error) {
        console.error('Error al eliminar usuario:', error);
        return null;
    }
}