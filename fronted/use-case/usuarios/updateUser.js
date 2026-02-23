export const updateUser = async (id, usuarioData) => {
    try {
        const respuesta = await fetch(`http://localhost:3001/usuarios/${id}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(usuarioData)
        });

        if (!respuesta.ok) throw new Error('Error al actualizar');

        return await respuesta.json();
    } catch (error) {
        console.error('Error al actualizar usuario:', error);
        return null;
    }
}